import type { Txn } from './db';

type NewTxn = Omit<Txn, 'id'>;

const RULES: [RegExp, string][] = [
  [/payroll|salary|direct dep|deposit/i, 'Income'],
  [/grocer|whole foods|trader joe|safeway|kroger|aldi|market/i, 'Groceries'],
  [/restaurant|cafe|coffee|starbucks|doordash|ubereats|grubhub|pizza|mcdonald|chipotle/i, 'Dining'],
  [/uber|lyft|mbta|transit|shell|chevron|gas|parking|metro/i, 'Transport'],
  [/amazon|target|walmart|best buy|apple store|ikea/i, 'Shopping'],
  [/rent|electric|utility|comcast|verizon|t-mobile|at&t|insurance|internet/i, 'Bills'],
  [/netflix|spotify|hulu|steam|cinema|theater|disney/i, 'Entertainment'],
  [/pharmacy|cvs|walgreens|clinic|doctor|dental|hospital/i, 'Health'],
];

export function guessCategory(description: string, amount: number): string {
  if (amount > 0 && /zelle|venmo|cash ?app|paypal/i.test(description)) return 'Reimbursement';
  for (const [re, cat] of RULES) {
    if (re.test(description)) return cat;
  }
  return amount > 0 ? 'Income' : 'Other';
}

/** Minimal RFC-4180-style parser (quoted fields, escaped quotes, CRLF). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  return rows;
}

function toIsoDate(s: string): string | null {
  const t = s.trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m) {
    const y = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${y}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  }
  return null;
}

function toNumber(s: string | undefined): number | null {
  if (s === undefined) return null;
  let t = s.trim();
  if (!t) return null;
  const neg = /^\(.*\)$/.test(t) || t.startsWith('-');
  t = t.replace(/[^0-9.]/g, '');
  if (!t) return null;
  const n = parseFloat(t);
  return Number.isNaN(n) ? null : neg ? -n : n;
}

/**
 * Turns a bank CSV export into transactions. Looks for date, description and
 * either a single amount column or separate debit/credit columns.
 */
export function csvToTransactions(text: string): NewTxn[] {
  const rows = parseCsv(text);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const find = (...keys: string[]) =>
    header.findIndex((h) => keys.some((k) => h.includes(k)));

  const dateIdx = find('date');
  const descIdx = find('description', 'memo', 'payee', 'name', 'details');
  const amtIdx = header.findIndex((h) => h === 'amount' || h.includes('amount'));
  const debitIdx = find('debit', 'withdrawal');
  const creditIdx = find('credit', 'deposit');
  if (dateIdx < 0 || descIdx < 0 || (amtIdx < 0 && debitIdx < 0 && creditIdx < 0)) {
    throw new Error(
      'Could not find columns. The CSV needs a date, a description, and an amount (or debit/credit) column.'
    );
  }

  const out: NewTxn[] = [];
  for (const r of rows.slice(1)) {
    const date = toIsoDate(r[dateIdx] ?? '');
    if (!date) continue;
    let amount: number | null = null;
    if (amtIdx >= 0) {
      amount = toNumber(r[amtIdx]);
    } else {
      const debit = toNumber(r[debitIdx]);
      const credit = toNumber(r[creditIdx]);
      amount = (credit ? Math.abs(credit) : 0) - (debit ? Math.abs(debit) : 0);
    }
    if (amount === null) continue;
    const description = (r[descIdx] ?? '').trim() || 'Unknown';
    out.push({ date, description, amount, category: guessCategory(description, amount) });
  }
  return out;
}
