// Pure money rules for the otter's bakery. No React, no storage: easy to test.
import type { AppData, Bill, Envelope, Frequency, Goal, Placed, Txn } from './types';
import { MAX_PLACED, SAND, isFriend } from './types.ts';

export const SHELLS_PER_PEARL = 5;
export const GOAL_BONUS_PEARLS = 10;
export const BILL_BONUS_PEARLS = 3; // when the whale collects a bill you had fully set aside
const EPS = 0.005;

export const round2 = (n: number) => Math.round(n * 100) / 100;

// ---------- dates (all "YYYY-MM-DD" in local time) ----------

const pad = (n: number) => String(n).padStart(2, '0');

export function todayStr(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parts(s: string) {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m, d };
}

export const isDateStr = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export function daysInMonth(y: number, m: number): number {
  return new Date(y, m, 0).getDate(); // m is 1-12
}

export function addDays(s: string, n: number): string {
  const { y, m, d } = parts(s);
  return todayStr(new Date(y, m - 1, d + n));
}

/** Whole days from a to b (b minus a). */
export function daysBetween(a: string, b: string): number {
  const pa = parts(a);
  const pb = parts(b);
  return Math.round((Date.UTC(pb.y, pb.m - 1, pb.d) - Date.UTC(pa.y, pa.m - 1, pa.d)) / 86400000);
}

function addMonthsAnchored(s: string, months: number, anchorDay: number): string {
  const { y, m } = parts(s);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${pad(nm)}-${pad(Math.min(anchorDay, daysInMonth(ny, nm)))}`;
}

/** The date after `current` for a schedule. The anchor keeps "the 31st" from drifting to the 28th. */
export function advance(freq: Frequency, current: string, anchor: string): string {
  switch (freq) {
    case 'weekly':
      return addDays(current, 7);
    case 'biweekly':
      return addDays(current, 14);
    case 'monthly':
      return addMonthsAnchored(current, 1, parts(anchor).d);
    case 'yearly':
      return addMonthsAnchored(current, 12, parts(anchor).d);
  }
}

export const monthOf = (date: string) => date.slice(0, 7);

export function shiftMonth(month: string, delta: number): string {
  const { y, m } = parts(month + '-01');
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
}

// ---------- the pouch and the ledger ----------

export function pouch(data: AppData): number {
  return round2(data.ledger.reduce((s, e) => s + e.amount, 0));
}

export function envelopeAllocated(data: AppData, id: string): number {
  return round2(-data.ledger.filter((e) => e.kind === 'envelope' && e.ref === id).reduce((s, e) => s + e.amount, 0));
}

/** Spending in an envelope since it was created (refunds count against it). */
/** Lowercase shop name from bank text: first two words, no numbers, so "STARBUCKS #123 SEATTLE" and "Starbucks 456" match. */
export function merchantKey(description: string): string {
  return description.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w.length > 1).slice(0, 2).join(' ');
}

/**
 * What category past transactions from the same shop (and the same direction, spending or money in) ended up in.
 * Picks the most common one; ties go to the most recent. Returns undefined when the shop is new.
 */
export function learnedCategory(txns: { date: string; description: string; amount: number; category: string }[], description: string, amount: number): string | undefined {
  const key = merchantKey(description);
  if (!key) return undefined;
  const counts = new Map<string, { n: number; last: string }>();
  for (const t of txns) {
    if (merchantKey(t.description) !== key || t.amount > 0 !== amount > 0) continue;
    const c = counts.get(t.category) ?? { n: 0, last: '' };
    counts.set(t.category, { n: c.n + 1, last: t.date > c.last ? t.date : c.last });
  }
  let best: string | undefined;
  let bestV = { n: 0, last: '' };
  for (const [cat, v] of counts) if (v.n > bestV.n || (v.n === bestV.n && v.last > bestV.last)) { best = cat; bestV = v; }
  return best;
}

/** The envelope that pays for a spending category: one you linked it to, otherwise the one with the same name. */
export function envelopeFor(data: AppData, category: string): Envelope | undefined {
  const linked = data.categoryLinks?.[category];
  return (linked ? data.envelopes.find((e) => e.id === linked) : undefined) ?? data.envelopes.find((e) => e.name === category);
}

export function envelopeSpent(data: AppData, env: Envelope, month?: string): number {
  return round2(
    data.txns
      .filter((t) => envelopeFor(data, t.category)?.id === env.id && t.date >= env.createdOn && (!month || monthOf(t.date) === month))
      .reduce((s, t) => s - t.amount, 0)
  );
}

export function envelopeBalance(data: AppData, env: Envelope): number {
  return round2(envelopeAllocated(data, env.id) - envelopeSpent(data, env)) + 0;
}

/** Shells set aside for a bill so the whale's visit does not catch the pouch short. */
export function billReserved(data: AppData, id: string): number {
  return round2(-data.ledger.filter((e) => e.kind === 'reserve' && e.ref === id).reduce((s, e) => s + e.amount, 0)) + 0;
}

export function goalSaved(data: AppData, id: string): number {
  return round2(-data.ledger.filter((e) => e.kind === 'goal' && e.ref === id).reduce((s, e) => s + e.amount, 0));
}

export const pearlsEarned = (data: AppData) => Math.floor(data.contributedTotal / SHELLS_PER_PEARL + EPS) + data.bonusPearls + thriftTotal(data);
export const pearlsAvailable = (data: AppData) => Math.max(0, pearlsEarned(data) - data.pearlsSpent);

// ---------- income and whale visits ----------

export type Visit = { billId: string; name: string; emoji: string; amount: number; date: string; fromReserve: number; pearls: number };
export type ThriftAward = { month: string; pearls: number; spent: number; income: number };
export type DueResult = { data: AppData; incomeTotal: number; incomeCount: number; visits: Visit[]; thrift?: ThriftAward | null };

/**
 * Pays every paycheck and collects every bill that has come due up to `today`. Each pay date and bill
 * date is processed once because the schedule's nextDate moves forward as it goes.
 */
export function processDue(data: AppData, today: string): DueResult {
  const ledger = data.ledger.slice();
  let incomeTotal = 0;
  let incomeCount = 0;
  let moved = false;
  const visits: Visit[] = [];

  let income = data.income;
  if (income) {
    let next = income.nextDate;
    for (let guard = 0; next <= today && guard < 500; guard++) {
      // the schedule is only an estimate of the next payday: real deposits reach the pouch from the bank sync
      next = advance(income.frequency, next, income.anchor);
    }
    if (next !== income.nextDate) {
      income = { ...income, nextDate: next };
      moved = true;
    }
  }

  let bonus = 0;
  let changed = moved;
  const bills = data.bills.map((b) => {
    let next = b.nextDate;
    let reserve = billReserved(data, b.id);
    for (let guard = 0; next <= today && guard < 500; guard++) {
      const used = round2(Math.min(reserve, b.amount));
      if (used > EPS) {
        ledger.push({ id: `res-${b.id}-${next}`, date: next, kind: 'reserve', ref: b.id, amount: used, note: `${b.name} set-aside used` });
        reserve = round2(reserve - used);
      }
      ledger.push({ id: `bill-${b.id}-${next}`, date: next, kind: 'bill', ref: b.id, amount: -b.amount, note: b.name });
      const pearls = used + EPS >= b.amount ? BILL_BONUS_PEARLS : 0;
      bonus += pearls;
      visits.push({ billId: b.id, name: b.name, emoji: b.emoji, amount: b.amount, date: next, fromReserve: used, pearls });
      next = advance(b.frequency, next, b.anchor);
    }
    if (next === b.nextDate) return b;
    changed = true;
    return { ...b, nextDate: next };
  });

  if (!changed) return { data, incomeTotal: 0, incomeCount: 0, visits: [] };
  visits.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { data: { ...data, income, bills, ledger, bonusPearls: data.bonusPearls + bonus }, incomeTotal: round2(incomeTotal), incomeCount, visits };
}

// ---------- thrifty months ----------

export const THRIFT_LIMIT = 0.3; // spend under 30% of the month's income...
export const THRIFT_PEARLS = 5; // ...and the otter earns this many pearls

export type Thrift = { income: number; spent: number; ratio: number; under: boolean; hasSpending: boolean };

/** Income that reached the pouch in a month vs. spending (bills the whale collects don't count as spending). */
export function thriftStatus(data: AppData, month: string): Thrift {
  const income = round2(data.ledger.filter((e) => e.kind === 'income' && monthOf(e.date) === month).reduce((s, e) => s + e.amount, 0));
  const { slices } = distribution(data.txns, month);
  const spent = round2(slices.filter((s) => s.category !== 'Bills').reduce((s, x) => s + x.total, 0));
  const hasSpending = data.txns.some((t) => monthOf(t.date) === month && t.amount < 0);
  const ratio = income > 0 ? spent / income : 0;
  return { income, spent, ratio, hasSpending, under: income > 0 && hasSpending && spent < income * THRIFT_LIMIT - EPS };
}

export const thriftTotal = (data: AppData) => Object.values(data.thriftPearls).reduce((s, v) => s + v, 0);

/**
 * Keeps this month's and last month's pearl bonus up to date every time it is called. The bonus is
 * THRIFT_PEARLS while spending stays under the limit. If spending climbs back over, unspent bonus pearls
 * are taken back (pearls already spent on decorations are safe).
 */
export function syncThrift(data: AppData, today: string): { data: AppData; award: ThriftAward | null } {
  const now = monthOf(today);
  let next = data;
  let award: ThriftAward | null = null;
  for (const month of [shiftMonth(now, -1), now]) {
    const st = thriftStatus(next, month);
    const old = next.thriftPearls[month] ?? 0;
    let want = st.under ? THRIFT_PEARLS : 0;
    if (want < old) want = Math.max(want, old - Math.max(0, pearlsAvailable(next)));
    if (want === old) continue;
    const thriftPearls = { ...next.thriftPearls };
    if (want > 0) thriftPearls[month] = want;
    else delete thriftPearls[month];
    next = { ...next, thriftPearls };
    if (want > old) award = { month, pearls: want - old, spent: st.spent, income: st.income };
  }
  return { data: next, award };
}

export type Upcoming = { bill: Bill; date: string };

/** Every whale visit from today through `days` days ahead (a weekly bill shows up each week). */
export function upcomingVisits(data: AppData, today: string, days: number): Upcoming[] {
  const end = addDays(today, days);
  const out: Upcoming[] = [];
  for (const bill of data.bills) {
    let next = bill.nextDate;
    for (let guard = 0; next <= end && guard < 200; guard++) {
      if (next >= today) out.push({ bill, date: next });
      next = advance(bill.frequency, next, bill.anchor);
    }
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

// ---------- goals ----------

export type GoalStatus = 'done' | 'ontrack' | 'behind' | 'overdue';
export type GoalPlan = {
  remaining: number;
  daysLeft: number;
  perMonth: number;
  perWeek: number;
  expected: number;
  status: GoalStatus;
  pct: number;
};

export function goalPlan(goal: Goal, saved: number, today: string): GoalPlan {
  const remaining = Math.max(0, round2(goal.target - saved));
  const daysLeft = daysBetween(today, goal.deadline);
  const monthsLeft = daysLeft / 30.4375;
  const perMonth = remaining === 0 ? 0 : monthsLeft > 1 ? round2(remaining / monthsLeft) : remaining;
  const perWeek = remaining === 0 ? 0 : daysLeft > 7 ? round2(remaining / (daysLeft / 7)) : remaining;
  const span = Math.max(1, daysBetween(goal.createdOn, goal.deadline));
  const elapsed = Math.min(span, Math.max(0, daysBetween(goal.createdOn, today)));
  const expected = round2((goal.target * elapsed) / span);
  let status: GoalStatus;
  if (saved + EPS >= goal.target) status = 'done';
  else if (daysLeft < 0) status = 'overdue';
  else status = saved + EPS >= expected ? 'ontrack' : 'behind';
  return { remaining, daysLeft, perMonth, perWeek, expected, status, pct: goal.target > 0 ? Math.min(1, saved / goal.target) : 0 };
}

// ---------- moving shells around ----------

export type Result = { ok: true; data: AppData; extra?: Record<string, unknown> } | { ok: false; error: string };

const newId = (prefix: string, data: AppData) => `${prefix}${Date.now().toString(36)}${data.ledger.length}${Math.floor(Math.random() * 1e4).toString(36)}`;

/** amount > 0 hands fish from the pouch to the envelope; amount < 0 takes unspent shells back. */
export function allocate(data: AppData, envId: string, amount: number, today: string): Result {
  const env = data.envelopes.find((e) => e.id === envId);
  if (!env) return { ok: false, error: 'That envelope is gone.' };
  amount = round2(amount);
  if (!(Math.abs(amount) > EPS)) return { ok: false, error: 'Enter an amount.' };
  if (amount > 0 && amount > pouch(data) + EPS) return { ok: false, error: 'Not enough fish in the pouch.' };
  if (amount < 0 && -amount > Math.max(0, envelopeBalance(data, env)) + EPS) {
    return { ok: false, error: "That's more than is left in this envelope." };
  }
  const entry = { id: newId('env', data), date: today, kind: 'envelope' as const, ref: envId, amount: -amount, note: env.name };
  return { ok: true, data: { ...data, ledger: [...data.ledger, entry] } };
}

/** Puts shells from the pouch toward a goal. Reaching the target pays a one-time pearl bonus. */
export function contribute(data: AppData, goalId: string, amount: number, today: string): Result {
  const goal = data.goals.find((g) => g.id === goalId);
  if (!goal) return { ok: false, error: 'That goal is gone.' };
  amount = round2(amount);
  if (!(Math.abs(amount) > EPS)) return { ok: false, error: 'Enter an amount.' };
  if (amount > pouch(data) + EPS) return { ok: false, error: 'Not enough fish in the pouch.' };
  if (amount < 0 && -amount > goalSaved(data, goalId) + EPS) return { ok: false, error: "That's more than is saved in this goal." };
  const entry = { id: newId('goal', data), date: today, kind: 'goal' as const, ref: goalId, amount: -amount, note: goal.name };
  // taking shells back also takes back the pearls they earned, so saving and unsaving can't farm pearls
  let next: AppData = { ...data, ledger: [...data.ledger, entry], contributedTotal: Math.max(0, round2(data.contributedTotal + amount)) };
  if (amount < 0) return { ok: true, data: next, extra: { completed: false } };
  let completed = false;
  if (!goal.bonusPaid && goalSaved(next, goalId) + EPS >= goal.target) {
    completed = true;
    next = {
      ...next,
      bonusPearls: next.bonusPearls + GOAL_BONUS_PEARLS,
      goals: next.goals.map((g) => (g.id === goalId ? { ...g, bonusPaid: true } : g)),
    };
  }
  return { ok: true, data: next, extra: { completed } };
}

/** amount > 0 sets fish aside from the pouch for a bill; amount < 0 takes unused ones back. */
export function reserveForBill(data: AppData, billId: string, amount: number, today: string): Result {
  const bill = data.bills.find((b) => b.id === billId);
  if (!bill) return { ok: false, error: 'That bill is gone.' };
  amount = round2(amount);
  if (!(Math.abs(amount) > EPS)) return { ok: false, error: 'Enter an amount.' };
  if (amount > 0 && amount > pouch(data) + EPS) return { ok: false, error: 'Not enough fish in the pouch.' };
  if (amount < 0 && -amount > billReserved(data, billId) + EPS) return { ok: false, error: "That's more than is set aside." };
  const entry = { id: newId('rsv', data), date: today, kind: 'reserve' as const, ref: billId, amount: -amount, note: bill.name };
  return { ok: true, data: { ...data, ledger: [...data.ledger, entry] } };
}

/** An envelope that went below zero borrows from the others (fullest first) so you can see what is really left. */
export function coverOverspends(data: AppData, today: string): AppData {
  let next = data;
  for (const over of data.envelopes) {
    let need = -envelopeBalance(next, over);
    if (!(need > EPS)) continue;
    const donors = next.envelopes.filter((e) => e.id !== over.id && envelopeBalance(next, e) > EPS).sort((a, b) => envelopeBalance(next, b) - envelopeBalance(next, a));
    for (const d of donors) {
      if (!(need > EPS)) break;
      const take = round2(Math.min(need, envelopeBalance(next, d)));
      if (!(take > EPS)) continue;
      const base = next.ledger.length;
      next = {
        ...next,
        ledger: [
          ...next.ledger,
          { id: `cov-${over.id}-${d.id}-${base}`, date: today, kind: 'envelope' as const, ref: d.id, amount: take, note: `${d.name} covered ${over.name}` },
          { id: `cov-${d.id}-${over.id}-${base + 1}`, date: today, kind: 'envelope' as const, ref: over.id, amount: -take, note: `${over.name} covered by ${d.name}` },
        ],
      };
      need = round2(need - take);
    }
  }
  return next;
}

/** Friendly in-app messages for bank transactions that just arrived (spending only). */
export function spendMessages(before: AppData, after: AppData, fresh: { date: string; amount: number; category: string }[]): string[] {
  const seen = new Set(before.ledger.map((e) => e.id));
  const covers: { from: string; to: string }[] = [];
  const entries = after.ledger.filter((e) => !seen.has(e.id));
  entries.forEach((e, i) => {
    if (!e.id.startsWith('cov-') || !(e.amount > 0)) return;
    const donor = after.envelopes.find((x) => x.id === e.ref);
    const over = after.envelopes.find((x) => x.id === entries[i + 1]?.ref);
    if (donor && over) covers.push({ from: donor.name, to: over.name });
  });
  const spends = fresh.filter((t) => t.amount < -EPS && t.category !== 'Transfer' && !(t as { pending?: boolean }).pending);
  const out: string[] = [];
  spends.forEach((t, i) => {
    const env = envelopeFor(after, t.category);
    const lastInCat = !spends.slice(i + 1).some((u) => envelopeFor(after, u.category)?.id === env?.id);
    const from = lastInCat && env ? [...new Set(covers.filter((c) => c.to === env.name).map((c) => c.from))] : [];
    const amt = fmtMoney(round2(-t.amount));
    out.push(
      from.length
        ? `oops! you just spent ${amt} on ${t.category} and took from ${from.join(' and ')}. check app to see your budget!`
        : `you just spent ${amt} on ${t.category}! check the app to see how much of your budget you have less~`
    );
  });
  return out;
}

/** Deleting a bill gives its set-aside shells back to the pouch. */
export function closeBill(data: AppData, billId: string, today: string): AppData {
  const back = billReserved(data, billId);
  const ledger = back > EPS ? [...data.ledger, { id: newId('rsvx', data), date: today, kind: 'reserve' as const, ref: billId, amount: back, note: 'Bill removed' }] : data.ledger;
  return { ...data, ledger, bills: data.bills.filter((b) => b.id !== billId) };
}

/** Closing an envelope or goal returns its remaining shells to the pouch. */
export function closeEnvelope(data: AppData, envId: string, today: string): AppData {
  const env = data.envelopes.find((e) => e.id === envId);
  if (!env) return data;
  const back = Math.max(0, envelopeBalance(data, env));
  const ledger = back > EPS ? [...data.ledger, { id: newId('envx', data), date: today, kind: 'envelope' as const, ref: envId, amount: back, note: `${env.name} closed` }] : data.ledger;
  return { ...data, ledger, envelopes: data.envelopes.filter((e) => e.id !== envId) };
}

export function closeGoal(data: AppData, goalId: string, today: string): AppData {
  const goal = data.goals.find((g) => g.id === goalId);
  if (!goal) return data;
  const back = goalSaved(data, goalId);
  const ledger = back > EPS ? [...data.ledger, { id: newId('goalx', data), date: today, kind: 'goal' as const, ref: goalId, amount: back, note: `${goal.name} closed` }] : data.ledger;
  return { ...data, ledger, goals: data.goals.filter((g) => g.id !== goalId) };
}

/** null if the name is fine, otherwise what is wrong with it. */
export function checkEnvelopeName(data: AppData, rawName: string, exceptId?: string): string | null {
  const name = rawName.trim();
  if (!name) return 'Give it a name.';
  if (name.length > 24) return 'Keep the name under 24 letters.';
  if (data.envelopes.some((e) => e.id !== exceptId && e.name.toLowerCase() === name.toLowerCase())) {
    return 'You already have an envelope with that name.';
  }
  if (['bills', 'income', 'reimbursement', 'transfer', 'other'].includes(name.toLowerCase())) return `"${name}" is a reserved name.`;
  return null;
}

export function renameEnvelope(data: AppData, envId: string, patch: Partial<Pick<Envelope, 'name' | 'emoji' | 'color'>>): Result {
  const env = data.envelopes.find((e) => e.id === envId);
  if (!env) return { ok: false, error: 'That envelope is gone.' };
  const name = (patch.name ?? env.name).trim();
  const problem = checkEnvelopeName(data, name, envId);
  if (problem) return { ok: false, error: problem };
  const txns = name === env.name ? data.txns : data.txns.map((t) => (t.category === env.name ? { ...t, category: name } : t));
  return { ok: true, data: { ...data, txns, envelopes: data.envelopes.map((e) => (e.id === envId ? { ...e, ...patch, name } : e)) } };
}

/** Corrects the pouch to the number you actually have (for a typo in the starting shells, say). */
export function setPouch(data: AppData, target: number, today: string): Result {
  if (!Number.isFinite(target)) return { ok: false, error: 'Enter a number.' };
  const diff = round2(target - pouch(data));
  if (!(Math.abs(diff) > EPS)) return { ok: true, data };
  const entry = { id: newId('adj', data), date: today, kind: 'start' as const, amount: diff, note: 'Pouch adjusted' };
  return { ok: true, data: { ...data, ledger: [...data.ledger, entry] } };
}

// ---------- decorations ----------

// ---------- the bakery: recipes, themes and customers ----------

/** Recipes everyone starts with. */
export const FREE_RECIPE_IDS = ['r-loaf'];
export const CLASSIC_THEME = 't-classic';
/** Everything you could sell: the free recipes plus the ones you learned (each only once). */
export const ownedRecipes = (data: AppData): string[] => [...FREE_RECIPE_IDS, ...data.ownedDecor.filter((x, i, a) => x.startsWith('r-') && a.indexOf(x) === i && !FREE_RECIPE_IDS.includes(x))];
export const ownedThemes = (data: AppData): string[] => [CLASSIC_THEME, ...data.ownedDecor.filter((x, i, a) => x.startsWith('t-') && a.indexOf(x) === i && x !== CLASSIC_THEME)];
/** All the money you have tucked away: pouch, envelopes, goals and whale set-asides. */
export function savedTotal(data: AppData): number {
  const env = data.envelopes.reduce((s, e) => s + envelopeBalance(data, e), 0);
  const goals = data.goals.reduce((s, g) => s + goalSaved(data, g.id), 0);
  const bills = data.bills.reduce((s, b) => s + billReserved(data, b.id), 0);
  return round2(Math.max(0, pouch(data)) + Math.max(0, env) + goals + bills);
}
/** The more you have saved, the more animal friends come in to buy pastries. */
export const CUSTOMER_STEPS = [25, 75, 150, 300, 500, 800, 1200, 2000];
export const customerCount = (saved: number) => CUSTOMER_STEPS.filter((t) => saved >= t).length;

export const ownedCount = (data: AppData, id: string) => data.ownedDecor.filter((x) => x === id).length;
export const bagCount = (data: AppData, id: string) => ownedCount(data, id) - data.placed.filter((p) => p.id === id).length;
export const clampSpot = (x: number, y: number) => ({
  x: Math.min(SAND.maxX, Math.max(SAND.minX, x)),
  y: Math.min(SAND.maxY, Math.max(SAND.minY, y)),
});

/** Every purchase is a new copy; you can own as many of the same thing as you like. Stand-up decorations are placed right away while there is room. */
export function buyDecor(data: AppData, decorId: string, cost: number): Result {
  if (pearlsAvailable(data) < cost) return { ok: false, error: `Needs ${cost} shells.` };
  let next: AppData = { ...data, ownedDecor: [...data.ownedDecor, decorId], pearlsSpent: data.pearlsSpent + cost };
  if (!isFriend(decorId) && next.placed.length < MAX_PLACED) {
    const x = [60, 120, 180, 240, 300].find((c) => next.placed.every((p) => Math.abs(p.x - c) > 36)) ?? 180;
    next = placeDecor(next, decorId, x, 468);
  }
  return { ok: true, data: next };
}

/**
 * If pearls were taken back (shells pulled out of a goal) and the otter has now spent more than it has,
 * the most recent purchases are lost: friends go home and decorations break. They can be bought again.
 */
export function loseItemsForDeficit(data: AppData, costOf: (id: string) => number): { data: AppData; lost: string[] } {
  let next = data;
  const lost: string[] = [];
  while (next.pearlsSpent > pearlsEarned(next) && next.ownedDecor.length > 0) {
    const id = next.ownedDecor[next.ownedDecor.length - 1];
    const owned = next.ownedDecor.slice(0, -1);
    let seen = 0;
    const placed = next.placed.filter((p) => p.id !== id || ++seen <= owned.filter((o) => o === id).length);
    next = { ...next, ownedDecor: owned, placed, pearlsSpent: Math.max(0, next.pearlsSpent - costOf(id)) };
    lost.push(id);
  }
  return { data: next, lost };
}

/** Stand a decoration from the bag in the city. Up to MAX_PLACED at a time. */
export function placeDecor(data: AppData, decorId: string, x: number, y: number): AppData {
  if (isFriend(decorId) || bagCount(data, decorId) <= 0 || data.placed.length >= MAX_PLACED) return data;
  const spot = clampSpot(x, y);
  const uid = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return { ...data, placed: [...data.placed, { uid, id: decorId, ...spot }] };
}

export function movePlaced(data: AppData, uid: string, x: number, y: number): AppData {
  if (!data.placed.some((p) => p.uid === uid)) return data;
  const spot = clampSpot(x, y);
  return { ...data, placed: data.placed.map((p): Placed => (p.uid === uid ? { ...p, ...spot } : p)) };
}

/** Back into the bag (you still own it). */
export function removePlaced(data: AppData, uid: string): AppData {
  return { ...data, placed: data.placed.filter((p) => p.uid !== uid) };
}

// ---------- the notebook and spending split ----------

export type Slice = { category: string; total: number; pct: number };

/** Spending by category for a month (income excluded; refunds reduce a category). */
export function distribution(txns: Txn[], month: string): { slices: Slice[]; total: number } {
  const totals = new Map<string, number>();
  for (const t of txns) {
    if (monthOf(t.date) !== month || t.category === 'Income' || t.category === 'Reimbursement' || t.category === 'Transfer') continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) - t.amount);
  }
  const rows = [...totals.entries()].filter(([, v]) => v > EPS).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const total = round2(rows.reduce((s, [, v]) => s + v, 0));
  return { total, slices: rows.map(([category, v]) => ({ category, total: round2(v), pct: total > 0 ? v / total : 0 })) };
}

export function fmtMoney(n: number): string {
  const whole = Math.abs(n - Math.round(n)) < EPS;
  const s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  return `${n < -EPS ? '-' : ''}$${s}`;
}

/** Works out a calculator line like "20+4.5×2" (also * and /); null when it makes no sense. */
export function calc(expr: string): number | null {
  const tokens = expr.replace(/\s+/g, '').replace(/\*/g, '×').replace(/\//g, '÷').match(/\d*\.?\d+|\d+\.|[+\-×÷]/g);
  if (!tokens || tokens.join('') !== expr.replace(/\s+/g, '').replace(/\*/g, '×').replace(/\//g, '÷')) return null;
  const terms: number[] = [];
  let sign = 1;
  let cur: number | null = null;
  let op = '';
  const flush = () => {
    if (cur === null) return false;
    terms.push(sign * cur);
    cur = null;
    return true;
  };
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^[\d.]/.test(t)) {
      const n = parseFloat(t);
      if (cur === null) cur = n;
      else if (op === '×') cur *= n;
      else if (op === '÷') {
        if (n === 0) return null;
        cur /= n;
      } else return null;
      op = '';
    } else if (t === '×' || t === '÷') {
      if (cur === null || op) return null;
      op = t;
    } else {
      if (op) return null;
      if (cur === null) {
        if (t === '-' && (i === 0 || terms.length === 0 && i === 0)) sign = -1;
        else return null;
        continue;
      }
      flush();
      sign = t === '-' ? -1 : 1;
    }
  }
  if (op || !flush()) return null;
  const total = round2(terms.reduce((a, b) => a + b, 0));
  return Number.isFinite(total) ? total + 0 : null;
}
