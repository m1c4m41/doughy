import type { Txn } from './types';

// Web/PWA storage: one JSON blob in localStorage on this device. Same API as db.ts.
import type { SyncTxn } from './types';
export type { Txn, SyncTxn } from './types';
export { CATEGORIES } from './types';

const KEY = 'budget.data.v1';

type Data = {
  nextId: number;
  txns: Txn[];
  budgets: Record<string, number>;
};

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Data;
  } catch {
    // corrupted or unavailable storage: start empty
  }
  return { nextId: 1, txns: [], budgets: {} };
}

function save(d: Data) {
  localStorage.setItem(KEY, JSON.stringify(d));
}

export async function addTransactions(rows: Omit<Txn, 'id'>[]): Promise<number> {
  const d = load();
  const seen = new Set(d.txns.map((t) => `${t.date}|${t.description}|${t.amount}`));
  let added = 0;
  for (const r of rows) {
    const k = `${r.date}|${r.description}|${r.amount}`;
    if (seen.has(k)) continue;
    seen.add(k);
    d.txns.push({ ...r, id: d.nextId++ });
    added++;
  }
  save(d);
  return added;
}

/** Insert-or-update bank transactions by plaidId, and delete ones the bank removed. */
export async function applySync(
  upserts: SyncTxn[],
  removedIds: string[]
): Promise<{ added: number; updated: number; removed: number }> {
  const d = load();
  const byPlaid = new Map(d.txns.filter((t) => t.plaidId).map((t) => [t.plaidId as string, t]));
  let added = 0;
  let updated = 0;
  for (const u of upserts) {
    const existing = byPlaid.get(u.plaidId);
    if (existing) {
      // Keep the category you may have changed by hand.
      existing.date = u.date;
      existing.description = u.description;
      existing.amount = u.amount;
      updated++;
    } else {
      const t: Txn = { ...u, id: d.nextId++ };
      d.txns.push(t);
      byPlaid.set(u.plaidId, t);
      added++;
    }
  }
  const gone = new Set(removedIds);
  const before = d.txns.length;
  d.txns = d.txns.filter((t) => !(t.plaidId && gone.has(t.plaidId)));
  save(d);
  return { added, updated, removed: before - d.txns.length };
}

export async function listTransactions(month: string): Promise<Txn[]> {
  return load()
    .txns.filter((t) => t.date.slice(0, 7) === month)
    .sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
}

export async function setCategory(id: number, category: string) {
  const d = load();
  const t = d.txns.find((x) => x.id === id);
  if (t) t.category = category;
  save(d);
}

export async function getBudgets(): Promise<Record<string, number>> {
  return load().budgets;
}

export async function setBudget(category: string, limit: number) {
  const d = load();
  if (limit <= 0) delete d.budgets[category];
  else d.budgets[category] = limit;
  save(d);
}

/** Everything in the app as JSON text (bank connections are NOT included). */
export async function exportData(): Promise<string> {
  const d = load();
  return JSON.stringify({ app: 'budget', version: 1, exportedAt: new Date().toISOString(), txns: d.txns, budgets: d.budgets }, null, 2);
}

/** Replaces all data with a backup. Throws on anything that doesn't look like one. */
export async function importData(json: string): Promise<number> {
  let parsed: any;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('That file is not a valid backup.');
  }
  if (!parsed || parsed.app !== 'budget' || !Array.isArray(parsed.txns)) {
    throw new Error('That file is not a Budget backup.');
  }
  const txns: Txn[] = [];
  let nextId = 1;
  for (const t of parsed.txns) {
    if (
      typeof t?.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(t.date) ||
      typeof t.description !== 'string' ||
      typeof t.amount !== 'number' ||
      !Number.isFinite(t.amount) ||
      typeof t.category !== 'string'
    ) {
      throw new Error('The backup has a damaged transaction, so nothing was restored.');
    }
    txns.push({
      id: nextId++,
      date: t.date,
      description: t.description,
      amount: t.amount,
      category: t.category,
      ...(typeof t.plaidId === 'string' ? { plaidId: t.plaidId } : {}),
    });
  }
  const budgets: Record<string, number> = {};
  for (const [k, v] of Object.entries(parsed.budgets ?? {})) {
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) budgets[k] = v;
  }
  save({ nextId, txns, budgets });
  return txns.length;
}

export async function wipeAll() {
  save({ nextId: 1, txns: [], budgets: {} });
}
