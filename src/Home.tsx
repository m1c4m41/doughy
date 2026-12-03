// The underwater city: otter, decorations, pouch, envelopes, upcoming whale visits.
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { Otter, Pearl, SCENE_H, SCENE_W, SLOT_POS, SceneBackdrop, Shell, decorById } from './art';
import { Ambient, Floaty } from './Ambient';
import DecorSheet from './Decor';
import { adjustPouch, allocateToEnvelope, contributeToGoal, reserveForWhale, useData } from './db';
import { Bar, Btn, Card, EmojiBadge, ErrorText, Field, Sheet, T, parseMoney } from './kit';
import { billReserved, daysBetween, envelopeBalance, fmtMoney, goalPlan, goalSaved, pearlsAvailable, pearlsEarned, pouch, todayStr, upcomingVisits } from './logic';
import { C } from './theme';

/** The reef grows as the otter earns pearls: a bare rock at first, lush later. */
const REEF_AT = [0, 3, 8, 15, 24, 36];
const reefCount = (earned: number) => REEF_AT.filter((n) => earned >= n && n > 0).length;

export function Scene({ onSlot }: { onSlot?: (i: number) => void }) {
  const data = useData();
  return (
    <View style={{ width: '100%', aspectRatio: SCENE_W / SCENE_H, borderRadius: 26, overflow: 'hidden', backgroundColor: C.waterTop }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} style={{ position: 'absolute' }}>
        <SceneBackdrop reef={reefCount(pearlsEarned(data))} />
      </Svg>
      <Ambient />
      <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} style={{ position: 'absolute', pointerEvents: 'none' }}>
        {data.slots.map((id, i) => {
          const d = decorById(id);
          if (!d) return null;
          const p = SLOT_POS[i];
          return (
            <G key={i} transform={`translate(${p.x - 50 * p.s} ${p.y - 100 * p.s}) scale(${p.s})`}>
              <d.Art />
            </G>
          );
        })}
      </Svg>
      {/* tappable decoration spots */}
      {onSlot
        ? SLOT_POS.map((p, i) => (
            <Pressable
              key={i}
              onPress={() => onSlot(i)}
              style={{
                position: 'absolute',
                left: `${((p.x - 28) / SCENE_W) * 100}%`,
                top: `${((p.y - 70 * p.s - 14) / SCENE_H) * 100}%`,
                width: `${(56 / SCENE_W) * 100}%`,
                height: `${((70 * p.s + 20) / SCENE_H) * 100}%`,
                alignItems: 'center',
                justifyContent: 'flex-end',
              }}
            >
              {!data.slots[i] ? (
                <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' }}>
                  <T v="small" style={{ fontWeight: '800', color: C.lilacDeep, lineHeight: 16 }}>+</T>
                </View>
              ) : null}
            </Pressable>
          ))
        : null}
      {/* the otter sits on top of the rock */}
      <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -80, top: `${((298 - 74) / SCENE_H) * 100}%` }}>
        <Floaty>
          <Otter size={160} bag />
        </Floaty>
      </View>
    </View>
  );
}

export default function Home({ onSettings, goTab }: { onSettings: () => void; goTab: (t: string) => void }) {
  const data = useData();
  const [slot, setSlot] = useState<number | null>(null);
  const [shop, setShop] = useState(false);
  const [handOut, setHandOut] = useState(false);
  const [envId, setEnvId] = useState('');
  const [amt, setAmt] = useState('');
  const [err, setErr] = useState('');
  const [fix, setFix] = useState(false);
  const [fixAmt, setFixAmt] = useState('');
  const today = todayStr();
  const free = pouch(data);
  const upcoming = upcomingVisits(data, today, 21).slice(0, 4);

  const give = () => {
    const n = parseMoney(amt);
    const key = envId || (data.envelopes[0] ? `e:${data.envelopes[0].id}` : data.bills[0] ? `b:${data.bills[0].id}` : data.goals[0] ? `g:${data.goals[0].id}` : '');
    if (!key) return setErr('Make an envelope, bill or goal first.');
    const id = key.slice(2);
    const r = key[0] === 'e' ? allocateToEnvelope(id, n) : key[0] === 'b' ? reserveForWhale(id, n) : contributeToGoal(id, n);
    if (!r.ok) return setErr(r.error);
    setHandOut(false);
    setAmt('');
    setErr('');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <T v="title">{data.otterName}'s city</T>
          <T v="small">Tap a spot to decorate</T>
        </View>
        <Pressable onPress={() => setShop(true)} style={{ marginRight: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderRadius: 99, paddingVertical: 7, paddingHorizontal: 12 }}>
            <Pearl size={18} />
            <T v="h2">{pearlsAvailable(data)}</T>
          </View>
        </Pressable>
        <Pressable onPress={onSettings} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
          <T v="h2">⚙️</T>
        </Pressable>
      </View>

      <Scene onSlot={setSlot} />

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }} tint="#FFF9E3">
        <Shell size={40} />
        <View style={{ flex: 1 }}>
          <T v="big" style={{ fontSize: 28 }}>{fmtMoney(free)}</T>
          <T v="small">shells in {data.otterName}'s pouch · 1 shell = $1</T>
        </View>
        <Btn small tone="soft" label="Edit" onPress={() => { setErr(''); setFixAmt(String(free)); setFix(true); }} />
        <Btn small label="Hand out" disabled={data.envelopes.length + data.bills.length + data.goals.length === 0 || free <= 0} onPress={() => { setErr(''); setHandOut(true); }} />
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T v="h2" style={{ flex: 1 }}>🐋 The whale</T>
          <Btn small tone="ghost" label="Manage" onPress={() => goTab('whale')} />
        </View>
        {data.bills.length === 0 ? <T v="small">No recurring bills yet. Add some in the Whale tab.</T> : null}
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
          <T v="small" style={{ color: C.danger }}>The pouch is a little light for the next visits. Keep some shells back!</T>
        ) : null}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T v="h2" style={{ flex: 1 }}>🫙 Envelopes</T>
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
        {data.goals.length === 0 ? <T v="small">No goals yet. Add one in the Save up tab to earn pearls.</T> : null}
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

      <DecorSheet visible={shop || slot !== null} slot={slot} onClose={() => { setShop(false); setSlot(null); }} />
      <Sheet visible={fix} onClose={() => setFix(false)} title="Fix the pouch">
        <T v="small">Type how many shells should be in the pouch right now. It changes only the pouch, not your envelopes or goals.</T>
        <Field label="Shells in pouch" value={fixAmt} onChangeText={setFixAmt} keyboardType="decimal-pad" />
        <ErrorText>{err}</ErrorText>
        <Btn label="Save" onPress={() => { const r = adjustPouch(parseMoney(fixAmt)); if (!r.ok) return setErr(r.error); setFix(false); }} />
      </Sheet>
      <Sheet visible={handOut} onClose={() => setHandOut(false)} title="Hand out shells">
        <T v="small">Pouch: {fmtMoney(free)}. Choose where the shells go.</T>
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
              {data.bills.length ? <T v="tiny">The whale</T> : null}
              {data.bills.map((b) => row(`b:${b.id}`, b.emoji, b.name, `${fmtMoney(billReserved(data, b.id))} of ${fmtMoney(b.amount)}`, C.sky))}
              {data.goals.length ? <T v="tiny">Saving up</T> : null}
              {data.goals.map((g) => row(`g:${g.id}`, g.emoji, g.name, `${fmtMoney(goalSaved(data, g.id))} of ${fmtMoney(g.target)}`, C.lilac))}
            </View>
          );
        })()}
        <Field label="Shells" value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder="25" />
        <ErrorText>{err}</ErrorText>
        <Btn label="Give shells" onPress={give} />
      </Sheet>
    </ScrollView>
  );
}
