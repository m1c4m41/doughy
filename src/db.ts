import * as SQLite from 'expo-sqlite';

import type { Txn } from './types';

// Native (iOS/Android) storage. The web/PWA build uses db.web.ts instead:
// Metro picks the .web.ts file automatically on web.
export type { Txn, SyncTxn } from './types';
export { CATEGORIES } from './types';

// Backup/restore is only wired up for the web/PWA build.
export async function exportData(): Promise<string> {
  throw new Error('Backup is only available in the web app.');
}
export async function importData(_json: string): Promise<number> {
  throw new Error('Backup is only available in the web app.');
}

// Bank sync is only wired up for the web/PWA build.
export async function applySync(
  _upserts: import('./types').SyncTxn[],
  _removedIds: string[]
): Promise<{ added: number; updated: number; removed: number }> {
  throw new Error('Bank sync is only available in the web app.');
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function db() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const d = await SQLite.openDatabaseAsync('budget.db');
      await d.execAsync(`
        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL,
          description TEXT NOT NULL,
          amount REAL NOT NULL,
          category TEXT NOT NULL,
          UNIQUE(date, description, amount)
        );
        CREATE TABLE IF NOT EXISTS budgets (
          category TEXT PRIMARY KEY,
          limit_amt REAL NOT NULL
        );
      `);
      return d;
    })();
  }
  return dbPromise;
}

export async function addTransactions(rows: Omit<Txn, 'id'>[]): Promise<number> {
  const d = await db();
  let added = 0;
  await d.withTransactionAsync(async () => {
    for (const r of rows) {
      const res = await d.runAsync(
        'INSERT OR IGNORE INTO transactions (date, description, amount, category) VALUES (?, ?, ?, ?)',
        r.date,
        r.description,
        r.amount,
        r.category
      );
      added += res.changes;
    }
  });
  return added;
}

export async function listTransactions(month: string): Promise<Txn[]> {
  const d = await db();
  return d.getAllAsync<Txn>(
    'SELECT * FROM transactions WHERE substr(date, 1, 7) = ? ORDER BY date DESC, id DESC',
    month
  );
}

export async function setCategory(id: number, category: string) {
  const d = await db();
  await d.runAsync('UPDATE transactions SET category = ? WHERE id = ?', category, id);
}

export async function getBudgets(): Promise<Record<string, number>> {
  const d = await db();
  const rows = await d.getAllAsync<{ category: string; limit_amt: number }>(
    'SELECT category, limit_amt FROM budgets'
  );
  return Object.fromEntries(rows.map((r) => [r.category, r.limit_amt]));
}

export async function setBudget(category: string, limit: number) {
  const d = await db();
  if (limit <= 0) {
    await d.runAsync('DELETE FROM budgets WHERE category = ?', category);
  } else {
    await d.runAsync(
      'INSERT INTO budgets (category, limit_amt) VALUES (?, ?) ON CONFLICT(category) DO UPDATE SET limit_amt = excluded.limit_amt',
      category,
      limit
    );
  }
}

export async function wipeAll() {
  const d = await db();
  await d.execAsync('DELETE FROM transactions; DELETE FROM budgets;');
}
