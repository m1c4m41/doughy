// Web-only bank sync through Plaid Link + the sync worker (see worker/index.js).
// Plaid access tokens are useless without the Plaid secret, which lives only on the worker.
import { toast } from './ui';
import { applySync } from './db';
import type { AccountKind, BankAccount, SyncTxn } from './types';

const CFG_KEY = 'budget.plaid.cfg';
const ITEMS_KEY = 'budget.plaid.items';
const LINK_KEY = 'budget.plaid.linkToken';

type Cfg = { url: string; key: string };
type Item = { accessToken: string; itemId: string; cursor?: string };
type WireTxn = {
  id: string;
  date: string;
  name: string;
  amount: number;
  pending: boolean;
  account?: string | null;
  time?: string | null;
  category: string | null;
  detail: string | null;
};

// Not a secret: the worker rejects every request that lacks your sync key.
const DEFAULT_URL = 'https://doughy-sync.doughybudget.workers.dev';

export function getConfig(): Cfg {
  try {
    const c = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
    return { url: c.url || DEFAULT_URL, key: c.key || '' };
  } catch {
    return { url: DEFAULT_URL, key: '' };
  }
}

export function saveConfig(c: Cfg) {
  localStorage.setItem(CFG_KEY, JSON.stringify({ url: c.url.trim(), key: c.key.trim() }));
}

function getItems(): Item[] {
  try {
    return JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveItems(items: Item[]) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

export const linkedCount = () => getItems().length;

/** For the transfer file. Access tokens are useless without the Plaid secret held by the worker. */
export const exportItems = (): Item[] => getItems();

/** Restores bank connections from a transfer file; ignores anything malformed. */
export function importItems(raw: unknown): number {
  if (!Array.isArray(raw)) return 0;
  const items: Item[] = [];
  for (const r of raw) {
    if (r && typeof r.accessToken === 'string' && typeof r.itemId === 'string') {
      items.push({
        accessToken: r.accessToken,
        itemId: r.itemId,
        ...(typeof r.cursor === 'string' ? { cursor: r.cursor } : {}),
      });
    }
  }
  if (items.length) saveItems(items);
  return items.length;
}

/** Forget linked banks on this device (does not revoke them at Plaid). */
export function clearPlaid() {
  localStorage.removeItem(ITEMS_KEY);
  localStorage.removeItem(LINK_KEY);
}

async function api<T>(path: string, body: object = {}): Promise<T> {
  const { url, key } = getConfig();
  if (!url) throw new Error('Enter the sync server address first.');
  const base = url.replace(/\/+$/, '');
  if (!/^https:\/\//.test(base) && !/^http:\/\/localhost[:/]?/.test(base)) {
    throw new Error('The sync server address must start with https://');
  }
  const res = await fetch(base + path, {
    method: 'POST',
    // The key is optional: the worker only demands it if an APP_KEY secret is set.
    headers: { 'content-type': 'application/json', ...(key ? { 'x-app-key': key } : {}) },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data.code === 'PRODUCT_NOT_READY') {
      throw new Error('The bank is still preparing your transactions. Try Sync again in a minute.');
    }
    throw new Error(data.error || `Sync server error (${res.status})`);
  }
  return data as T;
}

/** Checks the sync key against the worker without touching Plaid Link. */
export async function testConnection(): Promise<string> {
  const { key } = getConfig();
  try {
    const d = await api<{
      keyRequired?: boolean;
      plaidEnv: string;
      clientIdLength: number;
      secretLength: number;
      clientIdFingerprint?: string;
      secretFingerprint?: string;
    }>('/diagnose');
    const fps = d.clientIdFingerprint
      ? ` Fingerprints: client ${d.clientIdFingerprint}, secret ${d.secretFingerprint}.`
      : '';
    const plaid = `Plaid mode: ${d.plaidEnv}, client ID ${d.clientIdLength} chars, secret ${d.secretLength} chars.${fps}`;
    if (d.keyRequired === false) return `Server reachable. It does not require a sync key. ${plaid}`;
    if (d.keyRequired === true) return `Key accepted (${key.length} characters). ${plaid}`;
    return `Server reachable and accepted the request. ${plaid}`;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/sync key/i.test(msg)) {
      return key
        ? `Key rejected: the ${key.length}-character key in this app does not match the key stored on the server.`
        : 'Key rejected: the server needs a sync key and this app has none. Paste it into the key box.';
    }
    if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) {
      return 'Could not reach the server. Check the address and your connection.';
    }
    return msg;
  }
}

function loadPlaidScript(): Promise<void> {
  const w = window as unknown as { Plaid?: unknown };
  if (w.Plaid) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load Plaid Link. Check your connection.'));
    document.head.appendChild(s);
  });
}

/** Opens Plaid Link; resolves with a public token, or null if the user closed it. */
async function openLink(linkToken: string, receivedRedirectUri?: string): Promise<string | null> {
  await loadPlaidScript();
  const Plaid = (window as unknown as { Plaid: any }).Plaid;
  return new Promise((resolve, reject) => {
    try {
      const handler = Plaid.create({
        token: linkToken,
        receivedRedirectUri,
        onSuccess: (publicToken: string) => resolve(publicToken),
        onExit: (err: { error_code?: string; error_message?: string; display_message?: string } | null) => {
          if (err) {
            // Surface Plaid's own explanation instead of a silent "cancelled".
            reject(
              new Error(
                `Plaid: ${err.display_message || err.error_message || 'error'}${err.error_code ? ` (${err.error_code})` : ''}`
              )
            );
          } else {
            resolve(null);
          }
        },
      });
      handler.open();
    } catch (e) {
      reject(e instanceof Error ? e : new Error(String(e)));
    }
  });
}

// Paying a card or moving money between your own accounts is kept, but filed as "Transfer" so it never counts as spending twice.
const TRANSFER_DETAIL = new Set([
  'LOAN_PAYMENTS_CREDIT_CARD_PAYMENT',
  'TRANSFER_IN_ACCOUNT_TRANSFER',
  'TRANSFER_OUT_ACCOUNT_TRANSFER',
]);

export function mapCategory(primary: string | null, detail: string | null): string {
  if (detail && TRANSFER_DETAIL.has(detail)) return 'Transfer';
  if (detail === 'FOOD_AND_DRINK_GROCERIES') return 'Groceries';
  switch (primary) {
    case 'INCOME':
      return 'Income';
    case 'FOOD_AND_DRINK':
      return 'Dining';
    case 'ENTERTAINMENT':
      return 'Entertainment';
    case 'GENERAL_MERCHANDISE':
    case 'HOME_IMPROVEMENT':
    case 'PERSONAL_CARE':
      return 'Shopping';
    case 'MEDICAL':
      return 'Health';
    case 'TRANSPORTATION':
    case 'TRAVEL':
      return 'Transport';
    case 'RENT_AND_UTILITIES':
    case 'LOAN_PAYMENTS':
    case 'BANK_FEES':
    case 'GENERAL_SERVICES':
      return 'Bills';
    default:
      return 'Other';
  }
}

export function toSyncTxn(t: WireTxn): SyncTxn | null {
  return {
    plaidId: t.id,
    date: t.date,
    description: t.name,
    amount: -t.amount, // Plaid: positive = money out. This app: negative = spending.
    category: mapCategory(t.category, t.detail),
    ...(t.pending ? { pending: true } : {}),
    ...(t.account ? { account: t.account } : {}),
    ...(t.time ? { time: t.time } : {}),
  };
}

type WireAccount = { id: string; name: string; mask: string; type: string; subtype: string };

export function accountKind(a: { type: string; subtype: string }): AccountKind {
  if (a.type === 'credit') return 'card';
  if (a.subtype === 'checking') return 'checking';
  if (['savings', 'cd', 'money market', 'cash management'].includes(a.subtype)) return 'savings';
  return 'other';
}

type SyncResponse = {
  accounts?: WireAccount[];
  added: WireTxn[];
  modified: WireTxn[];
  removed: string[];
  next_cursor: string;
};

async function syncItem(item: Item, announce: boolean) {
  const r = await api<SyncResponse>('/sync', { access_token: item.accessToken, cursor: item.cursor });
  const upserts = [...r.added, ...r.modified].map(toSyncTxn).filter((x): x is SyncTxn => x !== null);
  const accounts: Record<string, BankAccount> = {};
  for (const a of r.accounts ?? []) accounts[a.id] = { name: a.name, mask: a.mask, kind: accountKind(a) };
  const res = await applySync(upserts, r.removed, announce, accounts);
  item.cursor = r.next_cursor;
  return { ...res, gotAccounts: (r.accounts ?? []).length > 0 };
}

const LAST_KEY = 'budget.plaid.last';
const BACKFILL_KEY = 'budget.plaid.acct3';
let syncing = false;
export function lastSyncInfo(): { at: number; msg: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(LAST_KEY) ?? 'null');
    return v && typeof v.at === 'number' ? v : null;
  } catch {
    return null;
  }
}
const noteSync = (msg: string) => {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify({ at: Date.now(), msg }));
  } catch {}
};

/** Quiet background refresh: runs when the app opens or comes back, at most every 5 minutes. Returns null when it skipped. */
export async function autoSync(): Promise<string | null> {
  if (syncing || !getItems().length) return null;
  const last = lastSyncInfo();
  if (last && Date.now() - last.at < 5 * 60 * 1000) return null;
  try {
    return await syncAll();
  } catch (e) {
    noteSync(`Auto-sync failed: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

export async function syncAll(): Promise<string> {
  const items = getItems();
  if (!items.length) throw new Error('No bank connected yet.');
  if (syncing) throw new Error('A sync is already running.');
  syncing = true;
  try {
    const msg = await syncAllItems(items);
    noteSync(msg);
    return msg;
  } finally {
    syncing = false;
  }
}

async function syncAllItems(items: Item[]): Promise<string> {
  let added = 0;
  let updated = 0;
  let removed = 0;
  // Older versions skipped pending items, transfers and card payments. Read everything once more to fill those in.
  // The sync server must also be the newer version that names each account; until it is, retry at most once a day.
  const lastTry = Number(localStorage.getItem(BACKFILL_KEY + '.try') ?? 0);
  const backfill = !localStorage.getItem(BACKFILL_KEY) && Date.now() - lastTry > 24 * 3600 * 1000;
  let gotAccounts = false;
  if (backfill) {
    for (const it of items) delete it.cursor;
    try {
      localStorage.setItem(BACKFILL_KEY + '.try', String(Date.now()));
    } catch {}
  }
  const announce = !backfill && lastSyncInfo() !== null; // the first sync loads history quietly
  for (const item of items) {
    const r = await syncItem(item, announce);
    if (r.gotAccounts) gotAccounts = true;
    r.messages.slice(0, 4).forEach((m) => toast(m));
    if (r.messages.length > 4) toast(`and ${r.messages.length - 4} more new transactions. check the app!`);
    saveItems(items); // persist the new cursor after each bank
    added += r.added;
    updated += r.updated;
    removed += r.removed;
  }
  if (backfill && gotAccounts) {
    try {
      localStorage.setItem(BACKFILL_KEY, '1');
    } catch {}
  }
  return `${added} new, ${updated} updated, ${removed} removed.`;
}

async function finishLink(publicToken: string): Promise<string> {
  const ex = await api<{ access_token: string; item_id: string }>('/exchange', {
    public_token: publicToken,
  });
  const items = getItems();
  const item: Item = { accessToken: ex.access_token, itemId: ex.item_id };
  items.push(item);
  saveItems(items);
  localStorage.removeItem(LINK_KEY);
  try {
    return `Bank connected. ${await syncAll()}`;
  } catch (e) {
    return `Bank connected. ${e instanceof Error ? e.message : 'Press Sync now to load transactions.'}`;
  }
}

export async function connectBank(): Promise<string> {
  const { link_token } = await api<{ link_token: string }>('/link-token');
  localStorage.setItem(LINK_KEY, link_token); // needed to resume after an OAuth bank redirect
  const publicToken = await openLink(link_token);
  if (!publicToken) return 'Connection cancelled.';
  return finishLink(publicToken);
}

export const returningFromBank = () => /[?&]oauth_state_id=/.test(window.location.search);

/** Call on startup: finishes the flow when a bank sends you back to the app after login. */
export async function resumeOAuth(): Promise<string> {
  const linkToken = localStorage.getItem(LINK_KEY);
  const redirected = window.location.href;
  window.history.replaceState(null, '', window.location.pathname);
  if (!linkToken) {
    throw new Error(
      'Came back from your bank, but this app window has no record of starting the connection. Try Connect again.'
    );
  }
  const publicToken = await openLink(linkToken, redirected);
  if (!publicToken) return 'Connection cancelled.';
  return finishLink(publicToken);
}
