import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Whale } from './art';
import { removeBill, reserveForWhale, saveBill, useData } from './db';
import { Bar, Btn, Card, DateField, EmojiBadge, EmojiPicker, ErrorText, Field, Segmented, Sheet, T, parseMoney } from './kit';
import { BILL_BONUS_PEARLS, billReserved, daysBetween, fmtMoney, pouch, todayStr, upcomingVisits } from './logic';
import { C } from './theme';
import type { Frequency } from './types';
import { confirmDestructive, notify } from './ui';

const FREQ: { value: Frequency; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: '2 weeks' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];
const freqWord = (f: Frequency) => ({ weekly: 'every week', biweekly: 'every 2 weeks', monthly: 'every month', yearly: 'every year' }[f]);

export default function WhaleScreen() {
  const data = useData();
  const today = todayStr();
  const [edit, setEdit] = useState<string | 'new' | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🏠');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<Frequency>('monthly');
  const [date, setDate] = useState(today);
  const [err, setErr] = useState('');
  const [aside, setAside] = useState<string | null>(null);
  const [asideAmt, setAsideAmt] = useState('');

  const open = (id: string | 'new') => {
    const b = data.bills.find((x) => x.id === id);
    setName(b?.name ?? '');
    setEmoji(b?.emoji ?? '🏠');
    setAmount(b ? String(b.amount) : '');
    setFreq(b?.frequency ?? 'monthly');
    setDate(b?.nextDate ?? today);
    setErr('');
    setEdit(id);
  };
  const save = () => {
    const r = saveBill({ id: edit === 'new' ? undefined : (edit as string), name, emoji, amount: parseMoney(amount), frequency: freq, nextDate: date });
    if (!r.ok) return setErr(r.error);
    setEdit(null);
  };
  const monthly = data.bills.reduce((s, b) => s + b.amount * { weekly: 52 / 12, biweekly: 26 / 12, monthly: 1, yearly: 1 / 12 }[b.frequency], 0);
  const sorted = [...data.bills].sort((a, b) => (a.nextDate < b.nextDate ? -1 : 1));

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }}>
      <T v="title">The whale 🐋</T>
      <Card tint="#7FA8E8" style={{ overflow: 'hidden', alignItems: 'center', paddingBottom: 14 }}>
        <Whale size={290} />
        <T v="h2" style={{ color: '#fff' }}>The whale swims by</T>
        <T v="small" style={{ color: '#EAF2FF', textAlign: 'center' }}>
          It collects shells on each due date for rent, insurance, utilities and subscriptions.
        </T>
        {data.bills.length > 0 ? <T v="h2" style={{ color: '#fff' }}>About {fmtMoney(Math.round(monthly))} a month</T> : null}
      </Card>
      {sorted.map((b) => {
        const d = daysBetween(today, b.nextDate);
        return (
          <Card key={b.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <EmojiBadge emoji={b.emoji} color={C.sky} />
              <View style={{ flex: 1 }}>
                <T v="h2">{b.name}</T>
                <T v="small">{fmtMoney(b.amount)} {freqWord(b.frequency)}</T>
                <T v="tiny">Next visit: {b.nextDate} ({d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`})</T>
              </View>
              <Btn small tone="soft" label="Edit" onPress={() => open(b.id)} />
            </View>
            <Bar pct={billReserved(data, b.id) / b.amount} color={C.skyDeep} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <T v="small" style={{ flex: 1 }}>
                {fmtMoney(billReserved(data, b.id))} set aside of {fmtMoney(b.amount)}
              </T>
              <Btn small tone="mint" label="Set aside shells" onPress={() => { setErr(''); setAsideAmt(''); setAside(b.id); }} />
            </View>
          </Card>
        );
      })}
      <Btn label="+ Add a recurring bill" onPress={() => open('new')} />
      {upcomingVisits(data, today, 31).length > 0 ? <T v="tiny" style={{ textAlign: 'center' }}>{upcomingVisits(data, today, 31).length} visits in the next 31 days</T> : null}

      <Sheet visible={aside !== null} onClose={() => setAside(null)} title="Set aside for the whale">
        {(() => {
          const b = data.bills.find((x) => x.id === aside);
          if (!b) return null;
          const need = Math.max(0, b.amount - billReserved(data, b.id));
          return (
            <>
              <T v="small">
                {b.emoji} {b.name}: {fmtMoney(b.amount)} due {b.nextDate}. Set aside: {fmtMoney(billReserved(data, b.id))}. Pouch: {fmtMoney(pouch(data))}. The whale takes from your set-aside first.
              </T>
              <Field label="Shells" value={asideAmt} onChangeText={setAsideAmt} keyboardType="decimal-pad" placeholder={String(need)} />
              <ErrorText>{err}</ErrorText>
              <Btn label="Set aside" onPress={() => { const r = reserveForWhale(b.id, parseMoney(asideAmt)); if (!r.ok) return setErr(r.error); setAside(null); if (r.filled) notify('Whale bill covered! 🐋', `${b.name} is fully set aside. The otter earned ${BILL_BONUS_PEARLS} bonus pearls.`); }} />
              <Btn label="Take back to pouch" tone="soft" onPress={() => { const r = reserveForWhale(b.id, -parseMoney(asideAmt)); if (!r.ok) return setErr(r.error); setAside(null); }} />
            </>
          );
        })()}
      </Sheet>

      <Sheet visible={edit !== null} onClose={() => setEdit(null)} title={edit === 'new' ? 'New recurring bill' : 'Edit bill'}>
        <Field label="Name" value={name} onChangeText={setName} placeholder="Rent" maxLength={24} />
        <Field label="Amount per visit ($)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="1200" />
        <View style={{ gap: 5 }}>
          <T v="small" style={{ fontWeight: '700' }}>How often does the whale come?</T>
          <Segmented options={FREQ} value={freq} onChange={setFreq} />
        </View>
        <DateField label="Next visit" value={date} onChange={setDate} />
        <EmojiPicker value={emoji} onChange={setEmoji} />
        <ErrorText>{err}</ErrorText>
        <Btn label="Save" onPress={save} />
        {edit !== 'new' ? (
          <Btn
            tone="danger"
            label="Delete bill"
            onPress={() =>
              confirmDestructive('Delete this bill?', 'The whale will stop visiting for it. Past payments stay in your history.', 'Delete', () => {
                removeBill(edit as string);
                setEdit(null);
              })
            }
          />
        ) : null}
      </Sheet>
    </ScrollView>
  );
}
