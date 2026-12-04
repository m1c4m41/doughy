import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Pearl, Shell } from './art';
import DecorSheet from './Decor';
import { contributeToGoal, removeGoal, saveGoal, useData } from './db';
import { Bar, Btn, Card, DateField, EmojiBadge, EmojiPicker, ErrorText, Field, Sheet, T, parseMoney } from './kit';
import { fmtMoney, goalPlan, goalSaved, pearlsAvailable, pouch, todayStr } from './logic';
import { C } from './theme';
import { confirmDestructive } from './ui';
import { lostMessage, notify } from './ui';

const STATUS = {
  done: { text: 'Complete! 🎉', color: C.mintDeep },
  ontrack: { text: 'On track', color: C.mintDeep },
  behind: { text: 'A little behind', color: '#E8A25F' },
  overdue: { text: 'Past its date', color: C.danger },
} as const;

export default function Goals() {
  const data = useData();
  const today = todayStr();
  const [edit, setEdit] = useState<string | 'new' | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('✈️');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [err, setErr] = useState('');
  const [put, setPut] = useState<string | null>(null);
  const [amt, setAmt] = useState('');
  const [shop, setShop] = useState(false);

  const open = (id: string | 'new') => {
    const g = data.goals.find((x) => x.id === id);
    setName(g?.name ?? '');
    setEmoji(g?.emoji ?? '✈️');
    setTarget(g ? String(g.target) : '');
    setDeadline(g?.deadline ?? '');
    setErr('');
    setEdit(id);
  };
  const save = () => {
    const r = saveGoal({ id: edit === 'new' ? undefined : (edit as string), name, emoji, target: parseMoney(target), deadline });
    if (!r.ok) return setErr(r.error);
    setEdit(null);
  };
  const contribute = (sign: 1 | -1 = 1) => {
    if (!put) return;
    const r = contributeToGoal(put, sign * parseMoney(amt));
    if (!r.ok) return setErr(r.error);
    setPut(null);
    setAmt('');
    setErr('');
    if (r.lost && r.lost.length) notify('Pearls taken back', lostMessage(r.lost));
    if (r.completed) notify('Goal reached! 🎉', 'The otter earned 10 bonus pearls. Visit the shop to decorate!');
  };
  const pg = data.goals.find((g) => g.id === put);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <T v="title" style={{ flex: 1 }}>Save up 🌟</T>
        <Btn small tone="soft" label={`🛍️ Shop · ${pearlsAvailable(data)} pearls`} onPress={() => setShop(true)} />
      </View>
      <Card tint="#F1EDFD" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pearl size={30} />
        <T v="small" style={{ flex: 1 }}>Every 5 shells you save toward a goal turns into a pearl, with 10 bonus pearls when you finish. Spend pearls on city decorations.</T>
      </Card>
      {data.goals.map((g) => {
        const saved = goalSaved(data, g.id);
        const p = goalPlan(g, saved, today);
        const st = STATUS[p.status];
        return (
          <Card key={g.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <EmojiBadge emoji={g.emoji} color={C.lilac} />
              <View style={{ flex: 1 }}>
                <T v="h2">{g.name}</T>
                <T v="small">{fmtMoney(saved)} of {fmtMoney(g.target)} · by {g.deadline}</T>
              </View>
            </View>
            <Bar pct={p.pct} color={C.lilacDeep} height={12} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T v="small" style={{ color: st.color, fontWeight: '800' }}>{st.text}</T>
              {p.status !== 'done' && p.status !== 'overdue' ? <T v="small">Save ~{fmtMoney(Math.ceil(p.perMonth))}/mo or ~{fmtMoney(Math.ceil(p.perWeek))}/wk</T> : null}
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn small tone="mint" label="Add shells" onPress={() => { setErr(''); setAmt(''); setPut(g.id); }} />
              <Btn small tone="soft" label="Edit" onPress={() => open(g.id)} />
            </View>
          </Card>
        );
      })}
      <Btn label="+ New goal" onPress={() => open('new')} />

      <Sheet visible={edit !== null} onClose={() => setEdit(null)} title={edit === 'new' ? 'New goal' : 'Edit goal'}>
        <Field label="Name" value={name} onChangeText={setName} placeholder="Japan trip" maxLength={24} />
        <Field label="Target ($)" value={target} onChangeText={setTarget} keyboardType="decimal-pad" placeholder="2000" />
        <DateField label="Finish by" value={deadline} onChange={setDeadline} min={today} />
        <EmojiPicker value={emoji} onChange={setEmoji} />
        <ErrorText>{err}</ErrorText>
        <Btn label="Save" onPress={save} />
        {edit !== 'new' ? (
          <Btn
            tone="danger"
            label="Close goal"
            onPress={() =>
              confirmDestructive('Close this goal?', 'Its saved shells return to the pouch. Pearls you already earned stay.', 'Close', () => {
                removeGoal(edit as string);
                setEdit(null);
              })
            }
          />
        ) : null}
      </Sheet>

      <Sheet visible={put !== null} onClose={() => setPut(null)} title={pg ? `${pg.emoji} ${pg.name}` : ''}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Shell size={22} />
          <T v="small">Pouch: {fmtMoney(pouch(data))}</T>
        </View>
        <Field label="Shells to save" value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder="50" />
        <ErrorText>{err}</ErrorText>
        <Btn label="Save these shells" onPress={() => contribute(1)} />
        <Btn label="Take back to pouch" tone="soft" onPress={() => contribute(-1)} />
        <T v="tiny">Taking shells back also takes back the pearls they earned. If you already spent those pearls, your newest friend goes home or decoration breaks, and you buy it again with pearls.</T>
      </Sheet>
      <DecorSheet visible={shop} onClose={() => setShop(false)} />
    </ScrollView>
  );
}
