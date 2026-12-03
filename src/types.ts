export type Txn = {
  id: number;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number; // negative = spending, positive = income
  category: string;
  plaidId?: string;
};

export const CATEGORIES = [
  'Groceries',
  'Dining',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Income',
  'Other',
] as const;

/** A transaction pulled from a bank sync. plaidId makes re-syncing idempotent. */
export type SyncTxn = Omit<Txn, 'id'> & { plaidId: string };
