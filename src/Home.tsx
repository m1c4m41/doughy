// The bakery: the otter baker, animal customers, pouch, envelopes, upcoming landlord visits.
import { useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import Svg from 'react-native-svg';
import { Fish, Otter, Seashell } from './art';
import { Bakery } from './Ambient';
import { SCENE_H, SCENE_W, SceneBackdrop, useSold } from './bakery';
import ShopSheet from './Decor';
import { lostMessage, notify } from './ui';
import { addCash, adjustPouch, allocateToEnvelope, contributeToGoal, reserveForWhale, useData } from './db';
import { Bar, Btn, Card, EmojiBadge, ErrorText, Field, Sheet, T, parseMoney } from './kit';
import { billReserved, calc, daysBetween, envelopeBalance, fmtMoney, goalPlan, goalSaved, ownedRecipes, pearlsAvailable, pouch, todayStr, upcomingVisits } from './logic';
import { C } from './theme';

export function Scene() {
  const data = useData();
  const sold = useSold();
  return (
    <View style={{ width: '100%', aspectRatio: SCENE_W / SCENE_H, borderRadius: 26, overflow: 'hidden', backgroundColor: C.waterTop }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} style={{ position: 'absolute' }}>
        <SceneBackdrop theme={data.theme} recipes={ownedRecipes(data)} sold={sold} />
      </Svg>
      {Platform.OS === 'web' ? (
        <Bakery />
      ) : (
        <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -54, top: '52%' }}>
          <Otter size={108} />
        </View>
      )}
    </View>
  );
}

export default function Home({ onSettings, goTab }: { onSettings: () => void; goTab: (t: string) => void }) {
  const data = useData();
  const [shop, setShop] = useState(false);
  const [handOut, setHandOut] = useState(false);
  const [envId, setEnvId] = useState('');
  const [amt, setAmt] = useState('');
  const [err, setErr] = useState('');
  const [fix, setFix] = useState(false);
  const [fixAmt, setFixAmt] = useState('');
  const [cash, setCash] = useState(false);
  const [line, setLine] = useState('');
  const today = todayStr();
  const free = pouch(data);
  const upcoming = upcomingVisits(data, today, 21).slice(0, 4);

  const give = (sign: 1 | -1 = 1) => {
    const n = sign * parseMoney(amt);
    const key = envId || (data.envelopes[0] ? `e:${data.envelopes[0].id}` : data.bills[0] ? `b:${data.bills[0].id}` : data.goals[0] ? `g:${data.goals[0].id}` : '');
    if (!key) return setErr('Make an envelope, bill or goal first.');
    const id = key.slice(2);
    const r = key[0] === 'e' ? allocateToEnvelope(id, n) : key[0] === 'b' ? reserveForWhale(id, n) : contributeToGoal(id, n);
    if (!r.ok) return setErr(r.error);
    setHandOut(false);
    setAmt('');
    setErr('');
    const lost = (r as { lost?: { name: string; theme: boolean }[] }).lost;
    if (lost && lost.length) notify('Shells taken back', lostMessage(lost));
    if ('completed' in r && r.completed) notify('Goal reached! 🎉', 'The otter earned 10 bonus shells. Visit the shell shop to learn a new recipe!');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <T v="title">{data.otterName}'s bakery</T>
          <T v="small">A cozy little bakery</T>
        </View>
        <Pressable onPress={() => setShop(true)} style={{ marginRight: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderRadius: 99, paddingVertical: 7, paddingHorizontal: 12 }}>
            <Seashell size={18} />
            <T v="h2">{pearlsAvailable(data)}</T>
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.lilac, alignItems: 'center', justifyContent: 'center' }}>
              <T v="small" style={{ fontWeight: '800', color: C.lilacDeep, lineHeight: 16 }}>+</T>
            </View>
          </View>
        </Pressable>
        <Pressable onPress={onSettings} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
          <T v="h2">⚙️</T>
        </Pressable>
      </View>

      <Scene />
      <Card tint="#FFF9E3" style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Fish size={46} />
          <T v="big" style={{ fontSize: 30 }}>{fmtMoney(free)}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn small tone="mint" label="+ Cash" onPress={() => { setErr(''); setLine(''); setCash(true); }} style={{ flex: 1 }} />
          <Btn small tone="soft" label="Edit" onPress={() => { setErr(''); setFixAmt(String(free)); setFix(true); }} style={{ flex: 1 }} />
          <Btn small label="Hand out" disabled={data.envelopes.length + data.bills.length + data.goals.length === 0} onPress={() => { setErr(''); setHandOut(true); }} style={{ flex: 1 }} />
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T v="h2" style={{ flex: 1 }}>🐻 Mr. Bear</T>
          <Btn small tone="ghost" label="Manage" onPress={() => goTab('whale')} />
        </View>
        {data.bills.length === 0 ? <T v="small">No recurring bills yet. Add some in the Mr. Bear tab.</T> : null}
        {[...data.bills].sort((a, b) => (a.nextDate < b.nextDate ? -1 : 1)).map((b) => {
          const d = daysBetween(today, b.nextDate);
          const set = billReserved(data, b.id);
          return (
            <View key={b.id} style={{ gap: 5 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <EmojiBadge emoji={b.emoji} color={C.sky} size={34} />
                <View style={{ flex: 1 }}>
                  <T v="body">{b.name}</T>
                  <T v="tiny">{d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`} · {fmtMoney(set)} set aside</T>
                </View>
                <T v="body" style={{ fontWeight: '700' }}>{fmtMoney(b.amount)}</T>
              </View>
              <Bar pct={set / b.amount} color={C.skyDeep} height={7} />
            </View>
          );
        })}
        {upcoming.length > 0 && free < upcoming.reduce((s, u) => s + Math.max(0, u.bill.amount - billReserved(data, u.bill.id)), 0) ? (
          <T v="small" style={{ color: C.danger }}>The pouch is a little light for the next visits. Keep some fish back!</T>
        ) : null}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T v="h2">🫙 Envelopes</T>
          <T v="h2" style={{ flex: 1, marginLeft: 10 }}>{fmtMoney(data.envelopes.reduce((s, e) => s + envelopeBalance(data, e), 0))}</T>
          <Btn small tone="ghost" label="Manage" onPress={() => goTab('envelopes')} />
        </View>
        {data.envelopes.length === 0 ? <T v="small">No envelopes yet. Add some in the Envelopes tab.</T> : null}
        {data.envelopes.map((e) => {
          const bal = envelopeBalance(data, e);
          return (
            <View key={e.id} style={{ gap: 5 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <EmojiBadge emoji={e.emoji} color={e.color} size={34} />
                <T v="body" style={{ flex: 1 }}>{e.name}</T>
                <T v="body" style={{ fontWeight: '700', color: bal < 0 ? C.danger : C.ink }}>{fmtMoney(bal)}</T>
              </View>
            </View>
          );
        })}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T v="h2" style={{ flex: 1 }}>🌟 Saving up</T>
          <Btn small tone="ghost" label="Manage" onPress={() => goTab('goals')} />
        </View>
        {data.goals.length === 0 ? <T v="small">No goals yet. Add one in the Save up tab to earn shells.</T> : null}
        {data.goals.map((g) => {
          const saved = goalSaved(data, g.id);
          const p = goalPlan(g, saved, today);
          return (
            <View key={g.id} style={{ gap: 5 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <EmojiBadge emoji={g.emoji} color={C.lilac} size={34} />
                <View style={{ flex: 1 }}>
                  <T v="body">{g.name}</T>
                  <T v="tiny">by {g.deadline}{p.status === 'behind' ? ' · a little behind' : p.status === 'overdue' ? ' · past its date' : ''}</T>
                </View>
                <T v="small" style={{ fontWeight: '700' }}>{fmtMoney(saved)} / {fmtMoney(g.target)}</T>
              </View>
              <Bar pct={p.pct} color={C.lilacDeep} height={7} />
            </View>
          );
        })}
      </Card>

      <ShopSheet visible={shop} onClose={() => setShop(false)} />
      <Sheet visible={cash} onClose={() => setCash(false)} title="Add cash to the pouch">
        <T v="small">Cash that never touched the bank. Use the keys to work out the total, then add it.</T>
        <Card tint="#FFF9E3">
          <T v="tiny" style={{ minHeight: 16 }}>{line ? (calc(line) === null ? 'keep typing…' : `= ${fmtMoney(calc(line) as number)}`) : ' '}</T>
          <T v="big" style={{ fontSize: 28 }}>{line || '0'}</T>
        </Card>
        {[['7', '8', '9', '÷'], ['4', '5', '6', '×'], ['1', '2', '3', '-'], ['.', '0', '⌫', '+']].map((row) => (
          <View key={row.join('')} style={{ flexDirection: 'row', gap: 8 }}>
            {row.map((k) => (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={k === '⌫' ? 'Delete' : k}
                onPress={() => setLine((l) => (k === '⌫' ? l.slice(0, -1) : (l + k).slice(0, 40)))}
                style={{ flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', backgroundColor: /\d|\./.test(k) ? '#FFFFFF' : '#E9F2FB', borderWidth: 1, borderColor: '#D9E6F2' }}
              >
                <T v="h2">{k}</T>
              </Pressable>
            ))}
          </View>
        ))}
        <ErrorText>{err}</ErrorText>
        <Btn
          label={calc(line) !== null && (calc(line) as number) > 0 ? `Add ${fmtMoney(calc(line) as number)}` : 'Add to pouch'}
          onPress={() => {
            const n = calc(line);
            if (n === null) return setErr('That sum does not add up yet.');
            const r = addCash(n);
            if (!r.ok) return setErr(r.error);
            setCash(false);
            setLine('');
          }}
        />
        <Btn tone="soft" label="Clear" onPress={() => setLine('')} />
      </Sheet>
      <Sheet visible={fix} onClose={() => setFix(false)} title="Fix the pouch">
        <T v="small">Type how many fish should be in the pouch right now. It changes only the pouch, not your envelopes or goals.</T>
        <Field label="Fish in pouch" value={fixAmt} onChangeText={setFixAmt} keyboardType="decimal-pad" />
        <ErrorText>{err}</ErrorText>
        <Btn label="Save" onPress={() => { const r = adjustPouch(parseMoney(fixAmt)); if (!r.ok) return setErr(r.error); setFix(false); }} />
      </Sheet>
      <Sheet visible={handOut} onClose={() => setHandOut(false)} title="Hand out fish">
        <T v="small">Pouch: {fmtMoney(free)}. Choose where the fish go, or take fish back to the pouch.</T>
        {(() => {
          const first = data.envelopes[0] ? `e:${data.envelopes[0].id}` : data.bills[0] ? `b:${data.bills[0].id}` : data.goals[0] ? `g:${data.goals[0].id}` : '';
          const cur = envId || first;
          const row = (key: string, emoji: string, name: string, note: string, color: string) => {
            const on = cur === key;
            return (
              <Pressable key={key} onPress={() => setEnvId(key)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 16, backgroundColor: on ? color : '#F2F6FB' }}>
                <T v="body" style={{ fontSize: 20 }}>{emoji}</T>
                <T v="body" style={{ flex: 1, fontWeight: on ? '800' : '400' }}>{name}</T>
                <T v="small">{note}</T>
              </Pressable>
            );
          };
          return (
            <View style={{ gap: 8 }}>
              {data.envelopes.length ? <T v="tiny">Envelopes</T> : null}
              {data.envelopes.map((e) => row(`e:${e.id}`, e.emoji, e.name, fmtMoney(envelopeBalance(data, e)), e.color))}
              {data.bills.length ? <T v="tiny">Mr. Bear</T> : null}
              {data.bills.map((b) => row(`b:${b.id}`, b.emoji, b.name, `${fmtMoney(billReserved(data, b.id))} of ${fmtMoney(b.amount)}`, C.sky))}
              {data.goals.length ? <T v="tiny">Saving up</T> : null}
              {data.goals.map((g) => row(`g:${g.id}`, g.emoji, g.name, `${fmtMoney(goalSaved(data, g.id))} of ${fmtMoney(g.target)}`, C.lilac))}
            </View>
          );
        })()}
        <Field label="Fish" value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder="25" />
        <ErrorText>{err}</ErrorText>
        <Btn label="Give fish" onPress={() => give(1)} />
        <Btn label="Take back to pouch" tone="soft" onPress={() => give(-1)} />
      </Sheet>
    </ScrollView>
  );
}
