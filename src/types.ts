export type Txn = {
  id: number;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number; // negative = spending, positive = money in
  category: string; // an envelope name, or Bills / Income / Other
  plaidId?: string;
};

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

export const SLOT_COUNT = 8;
/** Spots 6 and 7 are open water; spots 0-5 are on the sand. */
export const HIGH_SLOTS = [6, 7];
/** Decorations that hang in the water instead of standing on the sand. */
export const FLOATING_DECOR = ['jelly', 'fish'];
/** Sea friends (ids start with f-) swim around the whole city; they don't sit in a spot. */
export const isFriend = (id: string) => id.startsWith('f-');
export const slotAccepts = (slot: number, decorId: string) => !isFriend(decorId) && HIGH_SLOTS.includes(slot) === FLOATING_DECOR.includes(decorId);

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
  ownedDecor: string[];
  slots: (string | null)[]; // decoration id per spot in the city
};

export const SPECIAL_CATEGORIES = ['Bills', 'Income', 'Reimbursement', 'Other'] as const;

export const STARTER_ENVELOPES: { name: string; emoji: string; color: string }[] = [
  { name: 'Groceries', emoji: '🥬', color: '#BDE8CF' },
  { name: 'Dining', emoji: '🍜', color: '#FFD3B5' },
  { name: 'Shopping', emoji: '🛍️', color: '#FFB8C8' },
  { name: 'Fun Money', emoji: '🎈', color: '#FFEFA8' },
  { name: 'Entertainment', emoji: '🎬', color: '#D5CBF5' },
  { name: 'Transport', emoji: '🚌', color: '#B9D6F2' },
  { name: 'Health', emoji: '💊', color: '#C6EEF2' },
];
