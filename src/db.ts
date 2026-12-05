// The app's one source of truth, saved in this browser's localStorage.
// (The old Expo-Go/SQLite path is gone: the app is a web app now.)
import { useSyncExternalStore } from 'react';
import { RECIPES, THEMES } from './bakery';
import * as L from './logic';
import { MAX_PLACED, STARTER_ENVELOPES, isFriend } from './types';
import type { AppData, BankAccount, Bill, Envelope, Frequency, Goal, Income, IncomeFrequency, LedgerEntry, SyncTxn, Txn } from './types';

export type { AppData, Txn, SyncTxn, Envelope, Bill, Goal, Income } from './types';

const KEY = 'budget.data.v1'; // same key as before so existing data carries over
const PRE_V2_COPY = 'budget.data.v1.pre-v2';

export function emptyData(): AppData {
  return {
    version: 2,
    nextId: 1,
    txns: [],
    budgets: {},
    otterName: 'Otto',
    onboarded: false,
    income: null,
    envelopes: [],
    bills: [],
    goals: [],
    ledger: [],
    contributedTotal: 0,
    bonusPearls: 0,
    pearlsSpent: 0,
    thriftPearls: {},
    ownedDecor: [],
    placed: [],
    theme: 't-classic',
    bakery: true,
    categoryLinks: {},
    merchantRules: {},
    accounts: {},
  };
}

// ---------- reading anything (saved data, backups) safely ----------

const isStr = (x: unknown): x is string => typeof x === 'string';
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
function list<T>(x: unknown, f: (v: any) => T | null): T[] {
  return Array.isArray(x) ? x.map(f).filter((v): v is T => v !== null) : [];
}
const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
const FREQS: Frequency[] = ['weekly', 'biweekly', 'monthly', 'yearly'];

/** What the old underwater decorations and sea friends cost, so they can be refunded. */
const LEGACY_COSTS: Record<string, number> = {
  coral: 2, seaweed: 2, starfish: 3, chest: 5, lantern: 6, shellhouse: 12, castle: 20,
  'f-fish': 2, 'f-clown': 3, 'f-bluetang': 4, 'f-yellowtang': 4, 'f-moorish': 5, 'f-boxfish': 6, 'f-angel': 7, 'f-seahorse': 8,
  'f-jelly': 6, 'f-octopus': 10, 'f-turtle': 12, 'f-manta': 14, 'f-dolphin': 18, 'f-narwhal': 22,
};

/** Turns untrusted JSON into valid AppData, dropping anything malformed. */
export function sanitize(raw: any): AppData {
  const d = emptyData();
  if (!raw || typeof raw !== 'object') return d;
  d.txns = list(raw.txns, (t): Txn | null =>
    t && L.isDateStr(t.date) && isStr(t.description) && isNum(t.amount) && isStr(t.category)
      ? { id: 0, date: t.date, description: t.description, amount: t.amount, category: t.category, ...(isStr(t.plaidId) ? { plaidId: t.plaidId } : {}), ...(t.pending === true ? { pending: true } : {}), ...(isStr(t.account) ? { account: t.account } : {}), ...(isStr(t.time) ? { time: t.time } : {}) }
      : null
  ).map((t, i) => ({ ...t, id: i + 1 }));
  d.nextId = d.txns.length + 1;
  if (raw.version !== 2) return d; // old files only carried transactions

  d.otterName = isStr(raw.otterName) && raw.otterName.trim() ? raw.otterName.trim().slice(0, 20) : 'Otto';
  d.onboarded = raw.onboarded === true;
  const i = raw.income;
  if (i && isStr(i.name) && isNum(i.amount) && i.amount > 0 && ['weekly', 'biweekly', 'monthly'].includes(i.frequency) && L.isDateStr(i.nextDate) && L.isDateStr(i.anchor)) {
    d.income = { name: i.name, amount: i.amount, frequency: i.frequency, nextDate: i.nextDate, anchor: i.anchor };
  }
  d.envelopes = list(raw.envelopes, (e): Envelope | null =>
    e && isStr(e.id) && isStr(e.name) && isStr(e.emoji) && isStr(e.color) && L.isDateStr(e.createdOn)
      ? { id: e.id, name: e.name, emoji: e.emoji, color: e.color, createdOn: e.createdOn }
      : null
  );
  d.bills = list(raw.bills, (b): Bill | null =>
    b && isStr(b.id) && isStr(b.name) && isStr(b.emoji) && isNum(b.amount) && FREQS.includes(b.frequency) && L.isDateStr(b.nextDate) && L.isDateStr(b.anchor)
      ? { id: b.id, name: b.name, emoji: b.emoji, amount: b.amount, frequency: b.frequency, nextDate: b.nextDate, anchor: b.anchor, }
      : null
  );
  d.goals = list(raw.goals, (g): Goal | null =>
    g && isStr(g.id) && isStr(g.name) && isStr(g.emoji) && isNum(g.target) && L.isDateStr(g.deadline) && L.isDateStr(g.createdOn)
      ? { id: g.id, name: g.name, emoji: g.emoji, target: g.target, deadline: g.deadline, createdOn: g.createdOn, bonusPaid: g.bonusPaid === true }
      : null
  );
  d.ledger = list(raw.ledger, (e): LedgerEntry | null =>
    e && isStr(e.id) && L.isDateStr(e.date) && ['start', 'income', 'envelope', 'bill', 'goal', 'reserve'].includes(e.kind) && isNum(e.amount)
      ? { id: e.id, date: e.date, kind: e.kind, amount: e.amount, ...(isStr(e.ref) ? { ref: e.ref } : {}), ...(isStr(e.note) ? { note: e.note } : {}) }
      : null
  );
  d.contributedTotal = isNum(raw.contributedTotal) ? Math.max(0, raw.contributedTotal) : 0;
  if (raw.thriftPearls && typeof raw.thriftPearls === 'object') {
    for (const [m, v] of Object.entries(raw.thriftPearls as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}$/.test(m) && isNum(v) && v > 0) d.thriftPearls[m] = Math.min(100, Math.floor(v));
    }
  }
  d.bonusPearls = isNum(raw.bonusPearls) ? Math.max(0, Math.floor(raw.bonusPearls)) : 0;
  if (raw.accounts && typeof raw.accounts === 'object') {
    for (const [id, a] of Object.entries(raw.accounts as Record<string, any>).slice(0, 40)) {
      if (a && isStr(a.name) && ['checking', 'savings', 'card', 'other'].includes(a.kind)) d.accounts[id] = { name: a.name.slice(0, 60), mask: isStr(a.mask) ? a.mask.slice(0, 8) : '', kind: a.kind };
    }
  }
  for (const key of ['categoryLinks', 'merchantRules'] as const) {
    const src = raw[key];
    if (src && typeof src === 'object') {
      for (const [k, v] of Object.entries(src as Record<string, unknown>).slice(0, 400)) {
        if (isStr(v) && k.length <= 60 && v.length <= 60) d[key][k] = v;
      }
    }
  }
  for (const [cat, id] of Object.entries(d.categoryLinks)) if (!d.envelopes.some((e) => e.id === id)) delete d.categoryLinks[cat];
  d.pearlsSpent = isNum(raw.pearlsSpent) ? Math.max(0, Math.floor(raw.pearlsSpent)) : 0;
  // earlier versions had "fish" and "jelly" as decorations; they swim now
  d.ownedDecor = list(raw.ownedDecor, (x): string | null => (isStr(x) ? (x === 'fish' ? 'f-fish' : x === 'jelly' ? 'f-jelly' : x) : null));
  // The city became a bakery: the old sea friends and decorations go back and their pearls are refunded as shells.
  d.bakery = true;
  if (raw.bakery !== true) {
    const refund = d.ownedDecor.reduce((n, id) => n + (LEGACY_COSTS[id] ?? 0), 0);
    d.ownedDecor = d.ownedDecor.filter((id) => id.startsWith('r-') || id.startsWith('t-'));
    d.placed = [];
    d.pearlsSpent = Math.max(0, d.pearlsSpent - refund);
    raw = { ...raw, placed: [], slots: [] };
  }
  d.ownedDecor = d.ownedDecor.filter((id, i, a) => (id.startsWith('r-') || id.startsWith('t-')) && a.indexOf(id) === i && (RECIPES.some((r) => r.id === id) || THEMES.some((t) => t.id === id)));
  d.theme = isStr(raw.theme) && (raw.theme === 't-classic' || d.ownedDecor.includes(raw.theme)) ? raw.theme : 't-classic';
  let rawPlaced: any[];
  if (Array.isArray(raw.placed)) rawPlaced = raw.placed;
  else {
    // older saves had six fixed spots on the sand
    const sx = [40, 100, 160, 220, 280, 328];
    const sy = [452, 466, 474, 474, 466, 452];
    rawPlaced = (Array.isArray(raw.slots) ? raw.slots : []).slice(0, 6).map((id: unknown, i: number) => (isStr(id) ? { id, x: sx[i], y: sy[i] } : null));
  }
  const used: Record<string, number> = {};
  for (const p of rawPlaced) {
    if (!p || typeof p !== 'object' || !isStr(p.id) || isFriend(p.id) || !isNum(p.x) || !isNum(p.y) || d.placed.length >= MAX_PLACED) continue;
    const owned = d.ownedDecor.filter((o) => o === p.id).length;
    if ((used[p.id] ?? 0) >= owned) continue;
    used[p.id] = (used[p.id] ?? 0) + 1;
    d.placed.push({
      uid: isStr(p.uid) && !d.placed.some((q) => q.uid === p.uid) ? p.uid : uid('p'),
      id: p.id,
      x: Math.min(336, Math.max(24, p.x)),
      y: Math.min(488, Math.max(458, p.y)),
    });
  }
  return d;
}

// ---------- the store ----------

const storage: Storage | null = (() => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
})();

function load(): AppData {
  try {
    const text = storage?.getItem(KEY);
    if (!text) return emptyData();
    const raw = JSON.parse(text);
    if (raw?.version !== 2 && !storage?.getItem(PRE_V2_COPY)) storage?.setItem(PRE_V2_COPY, text); // safety copy before migrating
    return sanitize(raw);
  } catch {
    return emptyData();
  }
}

let data: AppData = load();
if (data.version === 2) {
  try {
    const raw = storage?.getItem(KEY);
    if (raw && JSON.parse(raw).version !== 2) storage?.setItem(KEY, JSON.stringify(data)); // finish the migration
  } catch {
    // ignore
  }
}
const listeners = new Set<() => void>();

function set(next: AppData) {
  if (next === data) return;
  next = L.coverOverspends(next, L.todayStr());
  data = next;
  try {
    storage?.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Could not save', e);
  }
  listeners.forEach((l) => l());
}

export const getData = () => data;
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const useData = (): AppData => useSyncExternalStore(subscribe, getData, getData);

export type Ok = { ok: true } | { ok: false; error: string };
const apply = (r: L.Result): Ok => {
  if (r.ok) set(r.data);
  return r.ok ? { ok: true } : r;
};
const today = () => L.todayStr();

// ---------- getting started ----------

export function completeOnboarding(p: {
  otterName: string;
  startingShells: number;
  income: { name: string; amount: number; frequency: IncomeFrequency; nextDate: string } | null;
  envelopeNames: string[];
}): Ok {
  const t = today();
  if (p.income && !(p.income.amount > 0)) return { ok: false, error: 'Enter your paycheck amount.' };
  if (p.income && !L.isDateStr(p.income.nextDate)) return { ok: false, error: 'Pick your next payday.' };
  if (p.income && p.income.nextDate < t) return { ok: false, error: 'Pick today or a future payday.' };
  const envelopes: Envelope[] = STARTER_ENVELOPES.filter((e) => p.envelopeNames.includes(e.name)).map((e) => ({ id: uid('e'), ...e, createdOn: t }));
  const ledger: LedgerEntry[] = p.startingShells > 0 ? [{ id: uid('s'), date: t, kind: 'start', amount: L.round2(p.startingShells), note: 'Starting fish' }] : [];
  set({
    ...data,
    onboarded: true,
    otterName: p.otterName.trim().slice(0, 20) || 'Otto',
    income: p.income ? { ...p.income, name: p.income.name.trim() || 'Work', anchor: p.income.nextDate } : null,
    envelopes,
    ledger,
  });
  return { ok: true };
}

export function setOtterName(name: string) {
  set({ ...data, otterName: name.trim().slice(0, 20) || 'Otto' });
}

/** Pay paychecks and collect bills that came due. Returns what happened so the app can celebrate. */
export function processToday(): L.DueResult {
  const r = L.processDue(data, today());
  const t = L.syncThrift(r.data, today());
  set(t.data);
  return { ...r, data: t.data, thrift: t.award };
}

// ---------- income ----------

export function saveIncome(p: { name: string; amount: number; frequency: IncomeFrequency; nextDate: string } | null): Ok {
  if (!p) {
    set({ ...data, income: null });
    return { ok: true };
  }
  if (!(p.amount > 0)) return { ok: false, error: 'Enter your paycheck amount.' };
  if (!L.isDateStr(p.nextDate)) return { ok: false, error: 'Pick your next payday.' };
  const same = data.income && data.income.nextDate === p.nextDate;
  if (!same && p.nextDate < today()) return { ok: false, error: 'Pick today or a future payday.' };
  set({ ...data, income: { name: p.name.trim() || 'Work', amount: L.round2(p.amount), frequency: p.frequency, nextDate: p.nextDate, anchor: same ? data.income!.anchor : p.nextDate } });
  return { ok: true };
}

// ---------- envelopes ----------

export function addEnvelope(p: { name: string; emoji: string; color: string }): Ok {
  const problem = L.checkEnvelopeName(data, p.name);
  if (problem) return { ok: false, error: problem };
  set({ ...data, envelopes: [...data.envelopes, { id: uid('e'), name: p.name.trim(), emoji: p.emoji, color: p.color, createdOn: today() }] });
  return { ok: true };
}
export const updateEnvelope = (id: string, patch: Partial<Pick<Envelope, 'name' | 'emoji' | 'color'>>): Ok => apply(L.renameEnvelope(data, id, patch));
export const allocateToEnvelope = (id: string, amount: number): Ok => apply(L.allocate(data, id, amount, today()));
export function removeEnvelope(id: string) {
  set(L.closeEnvelope(data, id, today()));
}

// ---------- the whale's bills ----------

export function saveBill(p: { id?: string; name: string; emoji: string; amount: number; frequency: Frequency; nextDate: string }): Ok {
  if (!p.name.trim()) return { ok: false, error: 'Give the bill a name.' };
  if (!(p.amount > 0)) return { ok: false, error: 'Enter the amount.' };
  if (!L.isDateStr(p.nextDate)) return { ok: false, error: 'Pick the next date the whale comes.' };
  const existing = p.id ? data.bills.find((b) => b.id === p.id) : undefined;
  if (p.id && !existing) return { ok: false, error: 'That bill is gone.' };
  const moved = !existing || existing.nextDate !== p.nextDate;
  if (moved && p.nextDate < today()) return { ok: false, error: 'Pick today or a future date.' };
  const bill: Bill = {
    id: existing?.id ?? uid('b'),
    name: p.name.trim(),
    emoji: p.emoji,
    amount: L.round2(p.amount),
    frequency: p.frequency,
    nextDate: p.nextDate,
    anchor: moved ? p.nextDate : existing!.anchor,
  };
  set({ ...data, bills: existing ? data.bills.map((b) => (b.id === bill.id ? bill : b)) : [...data.bills, bill] });
  return { ok: true };
}
export function removeBill(id: string) {
  set(L.closeBill(data, id, today()));
}

// ---------- goals ----------

export function saveGoal(p: { id?: string; name: string; emoji: string; target: number; deadline: string }): Ok {
  if (!p.name.trim()) return { ok: false, error: 'Give the goal a name.' };
  if (!(p.target > 0)) return { ok: false, error: 'Enter how much you want to save.' };
  if (!L.isDateStr(p.deadline)) return { ok: false, error: 'Pick a finish date.' };
  const existing = p.id ? data.goals.find((g) => g.id === p.id) : undefined;
  if (p.id && !existing) return { ok: false, error: 'That goal is gone.' };
  if ((!existing || existing.deadline !== p.deadline) && p.deadline <= today()) return { ok: false, error: 'Pick a finish date after today.' };
  const goal: Goal = {
    id: existing?.id ?? uid('g'),
    name: p.name.trim(),
    emoji: p.emoji,
    target: L.round2(p.target),
    deadline: p.deadline,
    createdOn: existing?.createdOn ?? today(),
    bonusPaid: existing?.bonusPaid ?? false,
  };
  set({ ...data, goals: existing ? data.goals.map((g) => (g.id === goal.id ? goal : g)) : [...data.goals, goal] });
  return { ok: true };
}
export function contributeToGoal(id: string, amount: number): Ok & { completed?: boolean; lost?: { name: string; theme: boolean }[] } {
  const r = L.contribute(data, id, amount, today());
  if (!r.ok) return r;
  const costOf = (x: string) => RECIPES.find((f) => f.id === x)?.cost ?? THEMES.find((t) => t.id === x)?.cost ?? 0;
  const nameOf = (x: string) => RECIPES.find((f) => f.id === x)?.name ?? THEMES.find((t) => t.id === x)?.name ?? 'Something';
  const { data: after, lost } = L.loseItemsForDeficit(r.data, costOf);
  const fixed = after.theme !== 't-classic' && !after.ownedDecor.includes(after.theme) ? { ...after, theme: 't-classic' } : after;
  set(fixed);
  return { ok: true, completed: r.extra?.completed === true, lost: lost.map((x) => ({ name: nameOf(x), theme: x.startsWith('t-') })) };
}
export function removeGoal(id: string) {
  set(L.closeGoal(data, id, today()));
}

// ---------- decorations ----------

/** Cash you got outside the bank goes straight into the pouch. */
export function addCash(amount: number, note = 'Cash'): Ok {
  if (!(amount > 0)) return { ok: false, error: 'Enter how much cash came in.' };
  set({ ...data, ledger: [...data.ledger, { id: uid('cash'), date: today(), kind: 'income', amount: L.round2(amount), note: note.trim() || 'Cash' }] });
  return { ok: true };
}

export const adjustPouch = (target: number): Ok => apply(L.setPouch(data, target, today()));
export const reserveForWhale = (id: string, amount: number): Ok => apply(L.reserveForBill(data, id, amount, today()));
/** Switch the cafe theme (the classic one is always yours). */
export function setTheme(id: string): Ok {
  if (id !== 't-classic' && !data.ownedDecor.includes(id)) return { ok: false, error: 'Learn that theme first.' };
  set({ ...data, theme: id });
  return { ok: true };
}
export const buyDecorItem = (id: string, cost: number): Ok => apply(L.buyDecor(data, id, cost));
export const placeDecorItem = (id: string, x: number, y: number) => set(L.placeDecor(data, id, x, y));
export const movePlacedItem = (uid: string, x: number, y: number) => set(L.movePlaced(data, uid, x, y));
export const removePlacedItem = (uid: string) => set(L.removePlaced(data, uid));

// ---------- transactions ----------

export function setCategory(id: number, category: string) {
  const t = data.txns.find((x) => x.id === id);
  // remember the choice so the same shop lands in this category next time
  const key = t ? L.merchantKey(t.description) : '';
  const rules = key ? { ...data.merchantRules, [key]: category } : data.merchantRules;
  const keys = Object.keys(rules);
  if (keys.length > 300) delete rules[keys[0]];
  set({ ...data, merchantRules: rules, txns: data.txns.map((x) => (x.id === id ? { ...x, category } : x)) });
}

/** CSV import. Rows with the same date, description and amount are treated as the same purchase. */
export async function addTransactions(rows: Omit<Txn, 'id'>[]): Promise<number> {
  const seen = new Set(data.txns.map((t) => `${t.date}|${t.description}|${t.amount}`));
  const txns = data.txns.slice();
  let nextId = data.nextId;
  let added = 0;
  for (const r of rows) {
    const k = `${r.date}|${r.description}|${r.amount}`;
    if (seen.has(k)) continue;
    seen.add(k);
    txns.push({ ...r, id: nextId++ });
    added++;
  }
  set({ ...data, txns, nextId });
  return added;
}

/** Bank sync: insert or update by plaidId, and delete what the bank removed. */
/** Which bank categories send their spending to this envelope (besides one with the same name). */
export function setEnvelopeLink(envId: string, category: string, on: boolean) {
  const links = { ...data.categoryLinks };
  if (on) links[category] = envId;
  else if (links[category] === envId) delete links[category];
  set({ ...data, categoryLinks: links });
}

export async function applySync(upserts: SyncTxn[], removedIds: string[], announce = false, accounts: Record<string, BankAccount> = {}): Promise<{ added: number; updated: number; removed: number; messages: string[] }> {
  const txns = data.txns.map((t) => ({ ...t }));
  const byPlaid = new Map(txns.filter((t) => t.plaidId).map((t) => [t.plaidId as string, t]));
  let nextId = data.nextId;
  let added = 0;
  let updated = 0;
  const fresh: Txn[] = [];
  for (const u of upserts) {
    const existing = byPlaid.get(u.plaidId);
    if (existing) {
      // Keep the category you may have changed by hand.
      existing.date = u.date;
      existing.description = u.description;
      existing.amount = u.amount;
      if (u.pending) existing.pending = true;
      else delete existing.pending;
      if (u.account) existing.account = u.account;
      if (u.time) existing.time = u.time;
      updated++;
    } else {
      // your own fix for this shop wins; otherwise copy what past transactions from it were filed under
      const rule = data.merchantRules[L.merchantKey(u.description)];
      const keepBank = u.category === 'Transfer' || u.category === 'Income';
      const learned = rule ?? (keepBank ? undefined : L.learnedCategory(txns, u.description, u.amount));
      const t: Txn = { ...u, ...(learned ? { category: learned } : {}), id: nextId++ };
      txns.push(t);
      byPlaid.set(u.plaidId, t);
      added++;
      fresh.push(t);
    }
  }
  const gone = new Set(removedIds);
  const kept = txns.filter((t) => !(t.plaidId && gone.has(t.plaidId)));
  const before = data;
  // money in goes straight to the pouch: posted deposits from the week of 2026-11-30 on (earlier ones were added by hand), once each, own-account transfers excluded
  const depositCutoff = '2026-11-30';
  const keptIds = new Set(kept.map((t) => t.plaidId).filter(Boolean));
  const ledger = data.ledger.filter((e) => !(e.id.startsWith('bank-') && (!keptIds.has(e.ref) || e.date < depositCutoff)));
  const have = new Set(ledger.map((e) => e.id));
  for (const t of kept) {
    if (!t.plaidId || t.pending || t.amount <= 0 || t.category === 'Transfer' || t.date < depositCutoff || have.has(`bank-${t.plaidId}`)) continue;
    ledger.push({ id: `bank-${t.plaidId}`, date: t.date, kind: 'income', ref: t.plaidId, amount: L.round2(t.amount), note: t.description });
  }
  set({ ...data, txns: kept, nextId, ledger, accounts: { ...data.accounts, ...accounts } });
  // only recent spending, and never on the very first sync (that would announce months of history)
  const cutoff = L.addDays(L.todayStr(), -7);
  const recent = fresh.filter((u) => u.date >= cutoff);
  const messages = announce ? L.spendMessages(before, data, recent) : [];
  return { added, updated, removed: txns.length - kept.length, messages };
}

// ---------- backup and reset ----------

export async function exportData(): Promise<string> {
  return JSON.stringify({ app: 'budget', exportedAt: new Date().toISOString(), ...data }, null, 2);
}

/** Restores a backup. An older backup (transactions only) keeps your envelopes, bills and goals. */
export async function importData(json: string): Promise<number> {
  let parsed: any;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('That file is not a valid backup. Pick the .json file named doughy-backup or doughy-transfer.');
  }
  if (!parsed || parsed.app !== 'budget' || !Array.isArray(parsed.txns)) throw new Error('That file is not a doughy backup.');
  const bad = parsed.txns.some((t: any) => !(t && L.isDateStr(t.date) && isStr(t.description) && isNum(t.amount) && isStr(t.category)));
  if (bad) throw new Error('The backup has a damaged transaction, so nothing was restored.');
  const incoming = sanitize(parsed);
  set(parsed.version === 2 ? incoming : { ...data, txns: incoming.txns, nextId: incoming.nextId });
  return incoming.txns.length;
}

export async function wipeAll() {
  set(emptyData());
}
