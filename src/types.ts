export type Txn = {
  id: number;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number; // negative = spending, positive = money in
  category: string; // an envelope name, or Bills / Income / Other
  plaidId?: string;
  pending?: boolean; // the bank has not finished posting it yet
  account?: string; // which bank account (a key of AppData.accounts)
  time?: string; // full date and time from the bank, when it gives one
};

export type AccountKind = 'checking' | 'savings' | 'card' | 'other';
export type BankAccount = { name: string; mask: string; kind: AccountKind };

/** A transaction pulled from a bank sync. plaidId makes re-syncing idempotent. */
export type SyncTxn = Omit<Txn, 'id'> & { plaidId: string };

export type Frequency = 'weekly' | 'biweekly' | 'monthly' | 'yearly';
export type IncomeFrequency = 'weekly' | 'biweekly' | 'monthly';

/** A jar the otter hands shells to, e.g. Dining. Spending in a matching category drains it. */
export type Envelope = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  createdOn: string; // spending only counts from this date on
};

/** Paycheck schedule: the otter comes home from work on these days. */
export type Income = {
  name: string;
  amount: number;
  frequency: IncomeFrequency;
  nextDate: string;
  anchor: string; // first payday, so "the 31st" stays the 31st
};

/** A recurring payment the whale collects. */
export type Bill = {
  id: string;
  name: string;
  emoji: string;
  amount: number;
  frequency: Frequency;
  nextDate: string;
  anchor: string;
};

/** A savings goal with a deadline. */
export type Goal = {
  id: string;
  name: string;
  emoji: string;
  target: number;
  deadline: string;
  createdOn: string;
  bonusPaid: boolean;
};

/**
 * Every move of shells in or out of the pouch. amount is the change to the pouch:
 * positive = shells come in (paycheck), negative = shells go out (envelope, whale, goal).
 */
export type LedgerKind = 'start' | 'income' | 'envelope' | 'bill' | 'goal' | 'reserve';
export type LedgerEntry = {
  id: string;
  date: string;
  kind: LedgerKind;
  ref?: string; // envelope / bill / goal id
  amount: number;
  note?: string;
};

/** The city holds at most this many decorations at a time. */
export const MAX_PLACED = 6;
/** Where decorations may stand: along the sand. */
export const SAND = { minX: 24, maxX: 336, minY: 458, maxY: 488 };
/** Sea friends (ids start with f-) swim around the whole city; you can own as many as you like. */
/** Old sea friends, and the new recipes and themes, are owned once and never stand in the city. */
export const isFriend = (id: string) => id.startsWith('f-') || id.startsWith('r-') || id.startsWith('t-');
export type Placed = { uid: string; id: string; x: number; y: number };

export type AppData = {
  version: 2;
  nextId: number;
  txns: Txn[];
  budgets: Record<string, number>; // legacy, unused
  otterName: string;
  onboarded: boolean;
  income: Income | null;
  envelopes: Envelope[];
  bills: Bill[];
  goals: Goal[];
  ledger: LedgerEntry[];
  contributedTotal: number; // total ever saved into goals; never goes down
  bonusPearls: number; // goal-completion bonuses
  pearlsSpent: number;
  thriftPearls: Record<string, number>; // pearls earned per month (YYYY-MM) for spending under 30% of income
  ownedDecor: string[]; // recipes (r-...) and cafe themes (t-...) learned
  placed: Placed[]; // old city decorations (no longer used)
  theme: string; // the cafe theme in use
  bakery: boolean; // the old underwater purchases were refunded
  accounts: Record<string, BankAccount>; // bank accounts seen by the sync
  categoryLinks: Record<string, string>; // bank category name -> the envelope its spending comes out of
  merchantRules: Record<string, string>; // shop name (as in the bank text) -> the category you chose for it
};

/** The categories the bank sync can assign. */
export const BANK_CATEGORIES = ['Groceries', 'Dining', 'Entertainment', 'Shopping', 'Health', 'Transport', 'Bills', 'Other'] as const;

export const SPECIAL_CATEGORIES = ['Bills', 'Income', 'Reimbursement', 'Transfer', 'Other'] as const;

export const STARTER_ENVELOPES: { name: string; emoji: string; color: string }[] = [
  { name: 'Groceries', emoji: '🥬', color: '#BDE8CF' },
  { name: 'Dining', emoji: '🍜', color: '#FFD3B5' },
  { name: 'Shopping', emoji: '🛍️', color: '#FFB8C8' },
  { name: 'Fun Money', emoji: '🎈', color: '#FFEFA8' },
  { name: 'Entertainment', emoji: '🎬', color: '#D5CBF5' },
  { name: 'Transport', emoji: '🚌', color: '#B9D6F2' },
  { name: 'Health', emoji: '💊', color: '#C6EEF2' },
];
