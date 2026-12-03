export type Txn = {
  id: number;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number; // negative = spending, positive = income
  category: string;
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
