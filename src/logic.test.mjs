// Run: node --test src/logic.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from './logic.ts';

const base = () => ({
  version: 2, nextId: 1, txns: [], budgets: {}, otterName: 'Otto', onboarded: true, income: null,
  envelopes: [], bills: [], goals: [], ledger: [], contributedTotal: 0, bonusPearls: 0, pearlsSpent: 0, thriftPearls: {},
  ownedDecor: [], placed: [],
});
const withPouch = (n) => ({ ...base(), ledger: [{ id: 's', date: '2026-01-01', kind: 'start', amount: n }] });
const env = (id, name, createdOn = '2026-01-01') => ({ id, name, emoji: 'x', color: '#fff', createdOn });

test('dates: month-end schedules keep their anchor day', () => {
  assert.equal(L.advance('monthly', '2026-01-31', '2026-01-31'), '2026-02-28');
  assert.equal(L.advance('monthly', '2026-02-28', '2026-01-31'), '2026-03-31');
  assert.equal(L.advance('monthly', '2026-12-15', '2026-12-15'), '2027-01-15');
  assert.equal(L.advance('yearly', '2028-02-29', '2028-02-29'), '2029-02-28');
  assert.equal(L.advance('yearly', '2031-02-28', '2028-02-29'), '2032-02-29');
  assert.equal(L.advance('weekly', '2026-12-28', '2026-12-28'), '2027-01-04');
  assert.equal(L.advance('biweekly', '2026-12-18', '2026-12-18'), '2027-01-01');
});

test('dates: daysBetween and shiftMonth', () => {
  assert.equal(L.daysBetween('2026-03-07', '2026-03-09'), 2);
  assert.equal(L.daysBetween('2026-03-01', '2026-04-01'), 31);
  assert.equal(L.daysBetween('2026-03-09', '2026-03-07'), -2);
  assert.equal(L.shiftMonth('2026-01', -1), '2025-12');
  assert.equal(L.shiftMonth('2026-12', 1), '2027-01');
});

test('income: the paycheck schedule only moves forward, shells come from real deposits', () => {
  const d = { ...base(), income: { name: 'Job', amount: 1000, frequency: 'biweekly', nextDate: '2026-12-01', anchor: '2026-12-01' } };
  const r = L.processDue(d, '2026-12-30'); // Dec 1, 15, 29 pass
  assert.equal(r.incomeCount, 0);
  assert.equal(L.pouch(r.data), 0, 'an estimate never adds shells');
  assert.equal(r.data.income.nextDate, '2027-01-12');
  assert.equal(L.processDue(r.data, '2026-12-30').data, r.data, 'untouched data is returned as is');
  assert.equal(L.processDue({ ...d, income: { ...d.income, nextDate: '2026-12-20' } }, '2026-12-19').data.income.nextDate, '2026-12-20');
});

test('calc: calculator lines', () => {
  assert.equal(L.calc('20+4.5×2'), 29);
  assert.equal(L.calc('100/4-5'), 20);
  assert.equal(L.calc('-5+10'), 5);
  assert.equal(L.calc('12.50'), 12.5);
  assert.equal(L.calc('5+'), null);
  assert.equal(L.calc('4÷0'), null);
  assert.equal(L.calc('abc'), null);
  assert.equal(L.calc('1/3*3'), 1);
});

test('whale: collects due bills, can leave the pouch short, never repeats', () => {
  const d = {
    ...withPouch(100),
    bills: [{ id: 'rent', name: 'Rent', emoji: 'h', amount: 1500, frequency: 'monthly', nextDate: '2026-12-01', anchor: '2026-12-01' }],
  };
  const r = L.processDue(d, '2026-12-03');
  assert.equal(r.visits.length, 1);
  assert.equal(r.visits[0].amount, 1500);
  assert.equal(L.pouch(r.data), -1400);
  assert.equal(r.data.bills[0].nextDate, '2027-01-01');
  assert.equal(L.processDue(r.data, '2026-12-03').visits.length, 0);
});

test('whale: a weekly bill missed for 3 weeks makes 3 visits', () => {
  const d = { ...withPouch(500), bills: [{ id: 'g', name: 'Gym', emoji: 'g', amount: 10, frequency: 'weekly', nextDate: '2026-12-01', anchor: '2026-12-01' }] };
  const r = L.processDue(d, '2026-12-16'); // 1, 8, 15
  assert.equal(r.visits.length, 3);
  assert.equal(L.pouch(r.data), 470);
});

test('upcoming visits repeat inside the window and skip the past', () => {
  const d = { ...base(), bills: [{ id: 'g', name: 'Gym', emoji: 'g', amount: 10, frequency: 'weekly', nextDate: '2026-12-05', anchor: '2026-12-05' }] };
  const u = L.upcomingVisits(d, '2026-12-03', 20); // 5, 12, 19
  assert.deepEqual(u.map((x) => x.date), ['2026-12-05', '2026-12-12', '2026-12-19']);
});

test('envelopes: allocate, spend, take back', () => {
  let d = { ...withPouch(300), envelopes: [env('a', 'Dining')] };
  let r = L.allocate(d, 'a', 100, '2026-12-01');
  assert.ok(r.ok);
  d = r.data;
  assert.equal(L.pouch(d), 200);
  d = { ...d, txns: [{ id: 1, date: '2026-12-02', description: 'Pizza', amount: -30, category: 'Dining' }] };
  assert.equal(L.envelopeBalance(d, d.envelopes[0]), 70);
  assert.equal(L.allocate(d, 'a', -80, '2026-12-02').ok, false, 'cannot take back shells already spent');
  r = L.allocate(d, 'a', -70, '2026-12-02');
  assert.ok(r.ok);
  assert.equal(L.pouch(r.data), 270);
  assert.equal(L.envelopeBalance(r.data, r.data.envelopes[0]), 0);
});

test('envelopes: cannot allocate more than the pouch holds', () => {
  const d = { ...withPouch(50), envelopes: [env('a', 'Dining')] };
  assert.equal(L.allocate(d, 'a', 50.01, '2026-12-01').ok, false);
  assert.ok(L.allocate(d, 'a', 50, '2026-12-01').ok);
  assert.equal(L.allocate(d, 'a', 0, '2026-12-01').ok, false);
});

test('envelopes: spending before the envelope existed is ignored; refunds add back', () => {
  const d = {
    ...withPouch(0), envelopes: [env('a', 'Dining', '2026-12-01')],
    txns: [
      { id: 1, date: '2026-11-20', description: 'old', amount: -99, category: 'Dining' },
      { id: 2, date: '2026-12-02', description: 'new', amount: -40, category: 'Dining' },
      { id: 3, date: '2026-12-03', description: 'refund', amount: 10, category: 'Dining' },
    ],
  };
  assert.equal(L.envelopeSpent(d, d.envelopes[0]), 30);
  assert.equal(L.envelopeSpent(d, d.envelopes[0], '2026-12'), 30);
  assert.equal(L.envelopeSpent(d, d.envelopes[0], '2026-11'), 0);
});

test('envelopes: rename carries transactions and rejects clashes', () => {
  const d = { ...base(), envelopes: [env('a', 'Dining'), env('b', 'Fun')], txns: [{ id: 1, date: '2026-12-02', description: 'x', amount: -5, category: 'Dining' }] };
  const r = L.renameEnvelope(d, 'a', { name: 'Eating Out' });
  assert.ok(r.ok);
  assert.equal(r.data.txns[0].category, 'Eating Out');
  assert.equal(L.renameEnvelope(d, 'a', { name: 'fun' }).ok, false);
  assert.equal(L.renameEnvelope(d, 'a', { name: 'Bills' }).ok, false);
  assert.equal(L.renameEnvelope(d, 'a', { name: '  ' }).ok, false);
});

test('closing an envelope returns its leftover shells', () => {
  let d = { ...withPouch(100), envelopes: [env('a', 'Dining')] };
  d = L.allocate(d, 'a', 60, '2026-12-01').data;
  const closed = L.closeEnvelope(d, 'a', '2026-12-05');
  assert.equal(L.pouch(closed), 100);
  assert.equal(closed.envelopes.length, 0);
});

test('goals: saving, pearls, one-time completion bonus', () => {
  let d = { ...withPouch(1000), goals: [{ id: 'g', name: 'Trip', emoji: 't', target: 100, deadline: '2027-06-01', createdOn: '2026-12-01', bonusPaid: false }] };
  let r = L.contribute(d, 'g', 47, '2026-12-02');
  assert.ok(r.ok);
  d = r.data;
  assert.equal(L.goalSaved(d, 'g'), 47);
  assert.equal(L.pearlsEarned(d), 9, '47 shells = 9 pearls');
  assert.equal(r.extra.completed, false);
  r = L.contribute(d, 'g', 53, '2026-12-03');
  d = r.data;
  assert.equal(r.extra.completed, true);
  assert.equal(L.pearlsEarned(d), 20 + L.GOAL_BONUS_PEARLS);
  r = L.contribute(d, 'g', 10, '2026-12-04');
  assert.equal(r.extra.completed, false, 'bonus is paid only once');
  assert.equal(L.pearlsEarned(r.data), 22 + L.GOAL_BONUS_PEARLS);
  assert.equal(L.contribute(withPouch(5), 'g', 6, 'x').ok, false);
});

test('goals: closing returns shells but keeps earned pearls', () => {
  let d = { ...withPouch(100), goals: [{ id: 'g', name: 'Trip', emoji: 't', target: 500, deadline: '2027-06-01', createdOn: '2026-12-01', bonusPaid: false }] };
  d = L.contribute(d, 'g', 50, '2026-12-02').data;
  const closed = L.closeGoal(d, 'g', '2026-12-03');
  assert.equal(L.pouch(closed), 100);
  assert.equal(L.pearlsEarned(closed), 10);
});

test('goal plan: pace, status', () => {
  const g = { id: 'g', name: 'Trip', emoji: 't', target: 1200, deadline: '2027-12-01', createdOn: '2026-12-01', bonusPaid: false };
  const p = L.goalPlan(g, 0, '2026-12-01');
  assert.ok(Math.abs(p.perMonth - 100) < 1, `~100/mo, got ${p.perMonth}`);
  assert.equal(p.status, 'ontrack');
  assert.equal(L.goalPlan(g, 0, '2027-06-01').status, 'behind');
  assert.equal(L.goalPlan(g, 1200, '2027-06-01').status, 'done');
  assert.equal(L.goalPlan(g, 100, '2028-01-01').status, 'overdue');
  assert.equal(L.goalPlan(g, 1200, '2027-06-01').perMonth, 0);
});

test('decor: buy needs pearls, places on the sand, copies allowed, six at most', () => {
  let d = { ...base(), contributedTotal: 500 }; // 100 pearls
  assert.equal(L.buyDecor({ ...base(), contributedTotal: 50 }, 'coral', 20).ok, false);
  d = L.buyDecor(d, 'coral', 2).data;
  d = L.buyDecor(d, 'coral', 2).data;
  assert.equal(L.ownedCount(d, 'coral'), 2, 'two copies');
  assert.equal(d.placed.length, 2);
  assert.notEqual(d.placed[0].x, d.placed[1].x, 'spread out');
  assert.equal(L.pearlsAvailable(d), 96);
  for (let i = 0; i < 6; i++) d = L.buyDecor(d, 'chest', 5).data;
  assert.equal(d.placed.length, 6, 'capped at six');
  assert.equal(L.ownedCount(d, 'chest'), 6, 'extras stay in the bag');
  assert.equal(L.bagCount(d, 'chest'), 2);
  assert.equal(L.placeDecor(d, 'chest', 100, 460), d, 'city full');
  const uid = d.placed[0].uid;
  d = L.removePlaced(d, uid);
  assert.equal(d.placed.length, 5);
  assert.equal(L.bagCount(d, 'coral'), 1);
  d = L.placeDecor(d, 'chest', 5, 999);
  assert.equal(d.placed.length, 6);
  const last = d.placed[5];
  assert.equal(last.x, 24, 'clamped to the sand');
  assert.equal(last.y, 488);
  assert.equal(L.movePlaced(d, last.uid, 200, 460).placed[5].x, 200);
  assert.equal(L.placeDecor({ ...base(), ownedDecor: ['castle'] }, 'jelly', 100, 460).placed.length, 0, 'cannot place what you do not own');
});

test('decor: friends can be bought without limit and never take a spot', () => {
  let d = { ...base(), contributedTotal: 500 };
  for (let i = 0; i < 4; i++) d = L.buyDecor(d, 'f-clown', 3).data;
  assert.equal(L.ownedCount(d, 'f-clown'), 4);
  assert.equal(d.placed.length, 0);
});

test('distribution: spending split excludes income, handles refunds', () => {
  const t = [
    { id: 1, date: '2026-12-01', description: 'a', amount: -60, category: 'Dining' },
    { id: 2, date: '2026-12-02', description: 'b', amount: -40, category: 'Groceries' },
    { id: 3, date: '2026-12-03', description: 'pay', amount: 2000, category: 'Income' },
    { id: 4, date: '2026-12-04', description: 'refund', amount: 20, category: 'Dining' },
    { id: 5, date: '2026-11-04', description: 'old', amount: -500, category: 'Dining' },
  ];
  const { slices, total } = L.distribution(t, '2026-12');
  assert.equal(total, 80);
  assert.deepEqual(slices.map((s) => [s.category, s.total]), [['Dining', 40], ['Groceries', 40]], 'ties sort by name');
  assert.ok(Math.abs(slices.reduce((s, x) => s + x.pct, 0) - 1) < 1e-9);
  assert.deepEqual(L.distribution(t, '2026-10'), { total: 0, slices: [] });
});

test('money format', () => {
  assert.equal(L.fmtMoney(1240), '$1,240');
  assert.equal(L.fmtMoney(1240.5), '$1,240.50');
  assert.equal(L.fmtMoney(-12.34), '-$12.34');
  assert.equal(L.fmtMoney(0), '$0');
});

test('floating point: many small allocations never leave dust in the pouch', () => {
  let d = { ...withPouch(10), envelopes: [env('a', 'Dining')] };
  for (let i = 0; i < 100; i++) d = L.allocate(d, 'a', 0.1, '2026-12-01').data;
  assert.equal(L.pouch(d), 0);
  assert.equal(L.envelopeAllocated(d, 'a'), 10);
});

test('setPouch corrects the pouch to the typed number', () => {
  const d = { ...L.pouch ? {} : {}, ledger: [{ id: 'a', date: '2026-01-01', kind: 'start', amount: 500 }], envelopes: [], goals: [], bills: [], txns: [], contributedTotal: 0, bonusPearls: 0, pearlsSpent: 0 };
  const r = L.setPouch(d, 50, '2026-01-02');
  assert.equal(r.ok, true);
  assert.equal(L.pouch(r.data), 50);
  assert.equal(L.setPouch(d, NaN, '2026-01-02').ok, false);
});

test('reimbursements are left out of the spending split', () => {
  const txns = [
    { id: 1, date: '2026-12-01', description: 'dinner', amount: -60, category: 'Dining' },
    { id: 2, date: '2026-12-02', description: 'Venmo from Sam', amount: 30, category: 'Reimbursement' },
  ];
  const r = L.distribution(txns, '2026-12');
  assert.equal(r.total, 60);
  assert.equal(r.slices.length, 1);
});

test('thrift pearls follow spending live and spent pearls are safe', () => {
  const base = {
    ledger: [{ id: 'i', date: '2026-12-01', kind: 'income', amount: 1000 }],
    txns: [{ id: 1, date: '2026-12-02', description: 'x', amount: -200, category: 'Dining' }, { id: 2, date: '2026-12-02', description: 'rent', amount: -900, category: 'Bills' }],
    thriftPearls: {}, contributedTotal: 0, bonusPearls: 0, pearlsSpent: 0,
  };
  const a = L.syncThrift(base, '2026-12-03');
  assert.equal(a.award.pearls, 5);
  assert.equal(L.pearlsAvailable(a.data), 5);
  assert.equal(L.syncThrift(a.data, '2026-12-03').award, null);
  const over = { ...a.data, txns: [{ id: 1, date: '2026-12-02', description: 'x', amount: -400, category: 'Dining' }] };
  assert.equal(L.pearlsAvailable(L.syncThrift(over, '2026-12-04').data), 0);
  const spent = { ...over, pearlsSpent: 5 };
  assert.equal(L.pearlsAvailable(L.syncThrift(spent, '2026-12-04').data), 0);
  assert.equal(L.thriftTotal(L.syncThrift(spent, '2026-12-04').data), 5);
  assert.equal(L.syncThrift({ ...base, txns: [] }, '2026-12-03').award, null);
});

test('whale uses set-aside shells first, and deleting a bill returns them', () => {
  let d = { ...base(), ledger: [{ id: 's', date: '2026-12-01', kind: 'start', amount: 1000 }], bills: [{ id: 'b1', name: 'Rent', emoji: '🏠', amount: 600, frequency: 'monthly', nextDate: '2026-12-10', anchor: '2026-12-10' }] };
  let r = L.reserveForBill(d, 'b1', 400, '2026-12-02');
  assert.equal(r.ok, true);
  d = r.data;
  assert.equal(L.pouch(d), 600);
  assert.equal(L.billReserved(d, 'b1'), 400);
  assert.equal(L.reserveForBill(d, 'b1', 5000, '2026-12-02').ok, false);
  assert.equal(L.reserveForBill(d, 'b1', -500, '2026-12-02').ok, false);
  const due = L.processDue(d, '2026-12-10');
  assert.equal(due.visits[0].fromReserve, 400);
  assert.equal(L.pouch(due.data), 400);
  assert.equal(L.billReserved(due.data, 'b1'), 0);
  const kept = L.closeBill(d, 'b1', '2026-12-03');
  assert.equal(L.pouch(kept), 1000);
  assert.equal(kept.bills.length, 0);
});

test('whale pays a pearl bonus only for bills fully set aside', async () => {
  const L = await import('./logic.ts');
  const bill = (id, nd) => ({ id, name: id, emoji: '🏠', amount: 100, frequency: 'monthly', nextDate: nd, anchor: nd });
  const d = { ledger: [{ id: 'i', date: '2026-01-01', kind: 'income', amount: 500 }, { id: 'r1', date: '2026-01-02', kind: 'reserve', ref: 'a', amount: -100 }, { id: 'r2', date: '2026-01-02', kind: 'reserve', ref: 'b', amount: -60 }], bills: [bill('a', '2026-02-01'), bill('b', '2026-02-01')], income: null, bonusPearls: 0, goals: [], envelopes: [], txns: [], contributedTotal: 0 };
  assert.equal(L.reserveForBill(d, 'a', 0.5, '2026-01-03').data.bonusPearls, 0);
  const r = L.processDue(d, '2026-02-01');
  assert.equal(r.data.bonusPearls, L.BILL_BONUS_PEARLS);
  assert.deepEqual(r.visits.map((v) => v.pearls), [L.BILL_BONUS_PEARLS, 0]);
});

test('overspent envelope borrows from the fullest others; goal take-back returns shells and pearls', async () => {
  const L = await import('./logic.ts');
  const env = (id, name) => ({ id, name, emoji: 'x', color: '#fff', createdOn: '2026-01-01' });
  let d = { ledger: [{ id: 'i', date: '2026-01-01', kind: 'income', amount: 100 }, { id: 'a', date: '2026-01-01', kind: 'envelope', ref: 'e1', amount: -30 }, { id: 'b', date: '2026-01-01', kind: 'envelope', ref: 'e2', amount: -20 }, { id: 'c', date: '2026-01-01', kind: 'envelope', ref: 'e3', amount: -10 }],
    envelopes: [env('e1', 'A'), env('e2', 'B'), env('e3', 'C')], bills: [], goals: [], txns: [{ id: 't', date: '2026-01-02', amount: -45, category: 'C' }], bonusPearls: 0, contributedTotal: 0 };
  const pouch0 = L.pouch(d);
  const r = L.coverOverspends(d, '2026-01-02');
  const bal = Object.fromEntries(r.envelopes.map((e) => [e.name, L.envelopeBalance(r, e)]));
  assert.deepEqual(bal, { A: 0, B: 15, C: 0 });
  assert.equal(L.pouch(r), pouch0);
  assert.equal(L.coverOverspends(r, '2026-01-02'), r);
});

test('taking shells out of a goal can make the newest purchases go away', async () => {
  const L = await import('./logic.ts');
  let d = { ledger: [{ id: 'i', date: '2026-01-01', kind: 'income', amount: 100 }], goals: [{ id: 'g', name: 'G', emoji: 'x', target: 500, deadline: '2027-01-01', createdOn: '2026-01-01', bonusPaid: false }], bills: [], envelopes: [], txns: [], bonusPearls: 0, contributedTotal: 0, ownedDecor: [], placed: [], pearlsSpent: 0, thriftPearls: {} };
  d = L.contribute(d, 'g', 50, '2026-01-02').data; // 10 pearls
  d = L.buyDecor(d, 'coral', 2).data;
  d = L.buyDecor(d, 'f-clown', 3).data;
  d = L.buyDecor(d, 'f-turtle', 5).data; // spent 10
  const back = L.contribute(d, 'g', -30, '2026-01-03'); // 4 pearls left, spent 10
  const r = L.loseItemsForDeficit(back.data, (id) => ({ coral: 2, 'f-clown': 3, 'f-turtle': 5 }[id]));
  assert.deepEqual(r.lost, ['f-turtle', 'f-clown']);
  assert.equal(r.data.pearlsSpent, 2);
  assert.deepEqual(r.data.ownedDecor, ['coral']);
});

test('spend messages: plain spend, and spend that borrowed from another envelope', async () => {
  const L = await import('./logic.ts');
  const env = (id, name) => ({ id, name, emoji: 'x', color: '#fff', createdOn: '2026-01-01' });
  const before = { ledger: [{ id: 'a', date: '2026-01-01', kind: 'envelope', ref: 'e1', amount: -50 }, { id: 'b', date: '2026-01-01', kind: 'envelope', ref: 'e2', amount: -10 }], envelopes: [env('e1', 'Fun'), env('e2', 'Dining')], txns: [], bills: [] };
  const plain = L.spendMessages(before, before, [{ date: '2026-01-02', amount: -5, category: 'Dining' }, { date: '2026-01-02', amount: 20, category: 'Other' }]);
  assert.deepEqual(plain, ['you just spent $5 on Dining! check the app to see how much of your budget you have less~']);
  const after = { ...before, txns: [{ id: 't', date: '2026-01-02', amount: -25, category: 'Dining' }] };
  const covered = L.coverOverspends(after, '2026-01-02');
  const m = L.spendMessages(before, covered, [{ date: '2026-01-02', amount: -25, category: 'Dining' }]);
  assert.deepEqual(m, ['oops! you just spent $25 on Dining and took from Fun. check app to see your budget!']);
});

test('merchant keys match across bank text; linked categories draw from the linked envelope', async () => {
  const L = await import('./logic.ts');
  assert.equal(L.merchantKey('STARBUCKS #1234 SEATTLE WA'), 'starbucks seattle');
  assert.equal(L.merchantKey('Starbucks 99 Seattle'), 'starbucks seattle');
  const env = (id, name) => ({ id, name, emoji: 'x', color: '#fff', createdOn: '2026-01-01' });
  const d = { ledger: [{ id: 'a', date: '2026-01-01', kind: 'envelope', ref: 'e1', amount: -50 }], envelopes: [env('e1', 'Eating out')], bills: [], categoryLinks: { Dining: 'e1' }, txns: [{ id: 1, date: '2026-01-02', amount: -12, category: 'Dining' }] };
  assert.equal(L.envelopeBalance(d, d.envelopes[0]), 38);
  assert.equal(L.envelopeFor({ ...d, categoryLinks: {} }, 'Dining'), undefined);
});

test('transfers and pending items are kept but never count as spending', async () => {
  const L = await import('./logic.ts');
  const d = { txns: [
    { id: 1, date: '2026-03-02', description: 'Card payment', amount: -300, category: 'Transfer' },
    { id: 2, date: '2026-03-03', description: 'Cafe', amount: -8, category: 'Dining', pending: true },
    { id: 3, date: '2026-03-04', description: 'Pay', amount: 900, category: 'Income' },
  ] };
  const dist = L.distribution(d.txns, '2026-03');
  assert.deepEqual(dist.slices.map((s) => s.category), ['Dining']);
  assert.equal(L.spendMessages({ ledger: [], envelopes: [], bills: [], txns: [] }, { ledger: [], envelopes: [], bills: [], txns: [] }, d.txns).length, 0);
});

test('learnedCategory copies what past transactions from the same shop were filed under', async () => {
  const L = await import('./logic.ts');
  const past = [
    { date: '2026-01-01', description: 'COFFEE HUT #12 SEATTLE', amount: -5, category: 'Dining' },
    { date: '2026-01-05', description: 'Coffee Hut 99 Seattle', amount: -4, category: 'Dining' },
    { date: '2026-01-06', description: 'Coffee Hut 7 Seattle', amount: -4, category: 'Other' },
    { date: '2026-01-07', description: 'Coffee Hut refund Seattle', amount: 4, category: 'Income' },
  ];
  assert.equal(L.learnedCategory(past, 'COFFEE HUT #44 SEATTLE', -6), 'Dining');
  assert.equal(L.learnedCategory(past, 'Brand New Shop', -6), undefined);
});

test('bakery: customers grow with savings, recipes and themes are owned once', () => {
  assert.equal(L.customerCount(0), 0);
  assert.equal(L.customerCount(25), 1);
  assert.equal(L.customerCount(499), 4);
  assert.equal(L.customerCount(100000), 8);
  const d = { ...base(), ownedDecor: ['r-croissant', 'r-croissant', 't-pink'], ledger: [{ id: 'i', date: '2026-01-01', kind: 'income', amount: 300 }] };
  assert.deepEqual(L.ownedRecipes(d), ['r-loaf', 'r-croissant']);
  assert.deepEqual(L.ownedThemes(d), ['t-classic', 't-pink']);
  assert.equal(L.savedTotal(d), 300);
  assert.equal(L.customerCount(L.savedTotal(d)), 4);
  const bought = L.buyDecor({ ...d, bonusPearls: 50 }, 'r-cake', 14);
  assert.equal(bought.ok, true);
  assert.equal(bought.data.placed.length, 0, 'recipes never stand in the city');
});
