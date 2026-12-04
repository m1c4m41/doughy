import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { setCategory, useData } from './db';
import { Bar, Btn, Card, Chip, Segmented, Sheet, T } from './kit';
import { THRIFT_LIMIT, THRIFT_PEARLS, distribution, fmtMoney, monthOf, shiftMonth, thriftStatus, todayStr } from './logic';
import { C } from './theme';
import { SPECIAL_CATEGORIES } from './types';

const SPECIAL_COLOR: Record<string, string> = { Bills: C.skyDeep, Income: C.mintDeep, Reimbursement: '#8FD3D9', Transfer: '#B8C4D6', Other: '#C9CBE0' };
const KIND_COLOR: Record<string, string> = { checking: '#BDE8CF', savings: '#D5CBF5', card: '#FFD3B5', other: '#C9CBE0' };
const FALLBACK = ['#FFB3C6', '#BDE8CF', '#FFD3B5', '#D5CBF5', '#B9D6F2', '#FFEFA8', '#C6EEF2', '#F6C6E3'];
const monthLabel = (m: string) => new Date(`${m}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

function Donut({ slices, total }: { slices: { color: string; pct: number }[]; total: number }) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <View style={{ width: 190, height: 190, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={190} height={190} viewBox="0 0 190 190">
        <G transform="rotate(-90 95 95)">
          <Circle cx={95} cy={95} r={r} stroke="#EDF1F7" strokeWidth={26} fill="none" />
          {slices.map((s, i) => {
            const len = Math.max(0, s.pct * circ - (slices.length > 1 ? 2 : 0));
            const el = (
              <Circle key={i} cx={95} cy={95} r={r} stroke={s.color} strokeWidth={26} fill="none" strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-offset} />
            );
            offset += s.pct * circ;
            return el;
          })}
        </G>
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <T v="tiny">Spent</T>
        <T v="title" style={{ fontSize: 22 }}>{fmtMoney(total)}</T>
      </View>
    </View>
  );
}

export default function Notebook() {
  const data = useData();
  const [month, setMonth] = useState(monthOf(todayStr()));
  const [pick, setPick] = useState<number | null>(null);
  const [tab, setTab] = useState<'posted' | 'pending'>('posted');
  const [kind, setKind] = useState<string>('all');

  const colorOf = useMemo(() => {
    const m = new Map<string, string>();
    data.envelopes.forEach((e) => m.set(e.name, e.color));
    return (cat: string, i = 0) => SPECIAL_COLOR[cat] ?? m.get(cat) ?? FALLBACK[i % FALLBACK.length];
  }, [data.envelopes]);

  const { slices, total } = distribution(data.txns, month);
  const th = thriftStatus(data, month);
  const isNow = month === monthOf(todayStr());
  const byNewest = (a: { date: string; id: number; time?: string }, b: { date: string; id: number; time?: string }) =>
    a.date !== b.date ? (a.date < b.date ? 1 : -1) : a.time && b.time && a.time !== b.time ? (a.time < b.time ? 1 : -1) : b.id - a.id;
  const pendingAll = data.txns.filter((t) => t.pending).sort(byNewest);
  const list = tab === 'pending' ? pendingAll : data.txns.filter((t) => !t.pending && monthOf(t.date) === month).sort(byNewest);
  const cats = [...data.envelopes.map((e) => e.name), ...SPECIAL_CATEGORIES];
  const picked = data.txns.find((t) => t.id === pick);

  const acctOf = (t: { account?: string }) => (t.account ? data.accounts[t.account] : undefined);
  const kindName: Record<string, string> = { checking: 'Checking', savings: 'Savings', card: 'Card', other: 'Other' };
  const tabKind = (t: { account?: string }) => { const k = acctOf(t)?.kind ?? 'other'; return k === 'card' ? 'other' : k; };
  const kindsSeen = (['checking', 'savings', 'other'] as const).filter((k) => data.txns.some((t) => !t.pending && tabKind(t) === k));
  const kindOptions = kindsSeen.length > 1 || Object.keys(data.accounts).length > 0 ? [{ value: 'all', label: 'All' }, ...kindsSeen.map((k) => ({ value: k as string, label: kindName[k] }))] : [];
  const shown = tab === 'posted' && kind !== 'all' ? list.filter((t) => tabKind(t) === kind) : list;
  const pendingGroups = (() => {
    const m = new Map<string, { key: string; label: string; sub: string; kind: 'checking' | 'savings' | 'card' | 'other'; total: number; items: typeof pendingAll }>();
    for (const t of pendingAll) {
      const a = acctOf(t);
      const key = t.account ?? 'none';
      if (!m.has(key)) m.set(key, { key, label: a ? kindName[a.kind] : 'Account unknown', sub: a ? '' : 'Sync again to learn which account', kind: a?.kind ?? 'other', total: 0, items: [] });
      const g = m.get(key)!;
      g.items.push(t);
      g.total += t.amount;
    }
    return [...m.values()];
  })();
  const timeOf = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };
  const rowFor = (t: (typeof data.txns)[number], withAccount: boolean) => {
    const a = acctOf(t);
    const time = timeOf(t.time);
    return (
      <View key={t.id}>
        {rowHead(t)}
        <Pressable onPress={() => setPick(t.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 9, borderTopWidth: 1, borderTopColor: '#F1EBD8' }}>
          <View style={{ flex: 1, gap: 3 }}>
            <T v="body" numberOfLines={1}>{t.description}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Chip label={t.category} color={colorOf(t.category)} />
              {time ? <T v="tiny">{time}</T> : null}
              {withAccount && a && a.kind !== 'card' ? <T v="tiny">{kindName[a.kind]}</T> : null}
            </View>
          </View>
          <T v="body" style={{ fontWeight: '700', color: t.amount > 0 ? '#4FAE82' : C.ink }}>{t.amount > 0 ? '+' : ''}{fmtMoney(t.amount)}</T>
        </Pressable>
      </View>
    );
  };
  let lastDate = '';
  const rowHead = (t: { date: string }) => {
    const head = t.date !== lastDate;
    lastDate = t.date;
    return head ? <T v="tiny" style={{ paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4, fontWeight: '800' }}>{t.date}</T> : null;
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }}>
      <T v="title">Notebook 📒</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Btn small tone="soft" label="‹" onPress={() => setMonth(shiftMonth(month, -1))} />
        <T v="h2">{monthLabel(month)}</T>
        <Btn small tone="soft" label="›" onPress={() => setMonth(shiftMonth(month, 1))} />
      </View>

      {th.income > 0 ? (
        <Card tint="#F1EDFD">
          <T v="h2">🌟 Thrifty month bonus</T>
          <Bar pct={th.ratio / 0.6} color={th.ratio < THRIFT_LIMIT ? C.mintDeep : C.coralDeep} height={12} />
          <T v="small">
            Spent {fmtMoney(th.spent)} of {fmtMoney(th.income)} earned ({Math.round(th.ratio * 100)}%).{' '}
            {isNow
              ? `Stay under ${Math.round(THRIFT_LIMIT * 100)}% to earn ${THRIFT_PEARLS} pearls. They update as you spend.`
              : th.under
                ? `Under ${Math.round(THRIFT_LIMIT * 100)}%, nice!`
                : `Over ${Math.round(THRIFT_LIMIT * 100)}% this time.`}
          </T>
          <T v="tiny">Bills the whale collects don't count as spending. If you go over, pearls you haven't spent yet are taken back.</T>
        </Card>
      ) : null}

      <Card style={{ alignItems: 'center' }}>
        <T v="h2" style={{ alignSelf: 'flex-start' }}>Where the shells went</T>
        {slices.length === 0 ? (
          <T v="small" style={{ paddingVertical: 24 }}>No spending this month yet.</T>
        ) : (
          <>
            <Donut total={total} slices={slices.map((s, i) => ({ color: colorOf(s.category, i), pct: s.pct }))} />
            <View style={{ width: '100%', gap: 8 }}>
              {slices.map((s, i) => (
                <View key={s.category} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: colorOf(s.category, i) }} />
                  <T v="body" style={{ flex: 1 }}>{s.category}</T>
                  <T v="small">{Math.round(s.pct * 100)}%</T>
                  <T v="body" style={{ fontWeight: '700', minWidth: 70, textAlign: 'right' }}>{fmtMoney(s.total)}</T>
                </View>
              ))}
            </View>
          </>
        )}
      </Card>

      <Card style={{ backgroundColor: '#FFFDF4', gap: 0, padding: 0, overflow: 'hidden' }}>
        <View style={{ padding: 14, gap: 8 }}>
          <Segmented options={[{ value: 'posted', label: 'Transactions' }, { value: 'pending', label: `Pending${pendingAll.length ? ` (${pendingAll.length})` : ''}` }]} value={tab} onChange={setTab} />
          {tab === 'posted' && kindOptions.length > 1 ? <Segmented options={kindOptions} value={kind} onChange={setKind} /> : null}
          <T v="tiny">{tab === 'pending' ? 'Waiting for your bank to finish posting these. They move to Transactions on their own.' : 'Newest first. Tap one to change its category.'}</T>
        </View>
        {tab === 'posted' && shown.length === 0 ? <T v="small" style={{ padding: 14, paddingTop: 0 }}>Nothing here. Connect your bank or import a CSV from settings.</T> : null}
        {tab === 'posted' ? shown.map((t) => rowFor(t, true)) : null}
      </Card>

      {tab === 'pending' && pendingAll.length === 0 ? (
        <Card style={{ backgroundColor: '#FFFDF4' }}>
          <T v="small">Nothing pending right now.</T>
        </Card>
      ) : null}
      {tab === 'pending'
        ? pendingGroups.map((g) => (
            <Card key={g.key} style={{ backgroundColor: '#FFFDF4', gap: 0, padding: 0, overflow: 'hidden' }}>
              <View style={{ padding: 14, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {g.kind === 'card' ? null : <Chip label={g.label} color={KIND_COLOR[g.kind]} />}
                <T v="tiny" style={{ flex: 1 }}>{g.sub}</T>
                <T v="small" style={{ fontWeight: '700' }}>{fmtMoney(g.total)}</T>
              </View>
              {(() => {
                lastDate = '';
                return g.items.map((t) => rowFor(t, false));
              })()}
            </Card>
          ))
        : null}

      <Sheet visible={picked !== undefined} onClose={() => setPick(null)} title="Pick a category">
        {picked ? <T v="small">{picked.description} · {fmtMoney(picked.amount)}</T> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {cats.map((c) => (
            <Chip key={c} label={c} color={colorOf(c)} selected={picked?.category === c} onPress={() => { setCategory(picked!.id, c); setPick(null); }} />
          ))}
        </View>
      </Sheet>
    </ScrollView>
  );
}
