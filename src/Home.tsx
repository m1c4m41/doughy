// The underwater city: otter, decorations, pouch, envelopes, upcoming whale visits.
import { useRef, useState } from 'react';
import { PanResponder, Platform, Pressable, ScrollView, View } from 'react-native';
import Svg, { Ellipse, G } from 'react-native-svg';
import { DecorIcon, Otter, Pearl, SCENE_H, SCENE_W, SceneBackdrop, Shell, decorById, sandScale } from './art';
import { Ambient, Floaty, SwimmingOtter, Swimmers } from './Ambient';
import DecorSheet from './Decor';
import { lostMessage, notify } from './ui';
import { addCash, adjustPouch, allocateToEnvelope, contributeToGoal, movePlacedItem, placeDecorItem, removePlacedItem, reserveForWhale, useData } from './db';
import { Bar, Btn, Card, EmojiBadge, ErrorText, Field, Sheet, T, parseMoney } from './kit';
import { bagCount, billReserved, clampSpot, daysBetween, envelopeBalance, fmtMoney, goalPlan, goalSaved, calc, pearlsAvailable, pouch, todayStr, upcomingVisits } from './logic';
import { C } from './theme';
import { MAX_PLACED } from './types';
import { DECOR } from './art';

type Drag = { uid: string; x: number; y: number };

export function Scene({ editing = false, selected = null, onSelect }: { editing?: boolean; selected?: string | null; onSelect?: (uid: string | null) => void }) {
  const data = useData();
  const [drag, setDrag] = useState<Drag | null>(null);
  const live = useRef({ data, onSelect, width: 1, drag: null as Drag | null, from: null as Drag | null });
  live.current.data = data;
  live.current.onSelect = onSelect;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const L = live.current;
        const k = SCENE_W / L.width;
        const tx = e.nativeEvent.locationX * k;
        const ty = e.nativeEvent.locationY * k;
        let best: Drag | null = null;
        let bestD = 1e9;
        for (const p of L.data.placed) {
          const dist = Math.hypot(tx - p.x, (ty - (p.y - 34)) * 0.9);
          if (dist < 52 && dist < bestD) {
            best = { uid: p.uid, x: p.x, y: p.y };
            bestD = dist;
          }
        }
        L.from = best;
        L.drag = best;
        L.onSelect?.(best ? best.uid : null);
        setDrag(best);
      },
      onPanResponderMove: (_e, g) => {
        const L = live.current;
        if (!L.from) return;
        const k = SCENE_W / L.width;
        const c = clampSpot(L.from.x + g.dx * k, L.from.y + g.dy * k);
        L.drag = { uid: L.from.uid, ...c };
        setDrag(L.drag);
      },
      onPanResponderRelease: () => {
        const L = live.current;
        if (L.drag) movePlacedItem(L.drag.uid, L.drag.x, L.drag.y);
        L.from = null;
        L.drag = null;
        setDrag(null);
      },
    })
  ).current;

  const items = data.placed
    .map((p) => (drag && drag.uid === p.uid ? { ...p, x: drag.x, y: drag.y } : p))
    .sort((a, b) => a.y - b.y);

  return (
    <View
      onLayout={(e) => { live.current.width = e.nativeEvent.layout.width || 1; }}
      style={{ width: '100%', aspectRatio: SCENE_W / SCENE_H, borderRadius: 26, overflow: 'hidden', backgroundColor: C.waterTop }}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} style={{ position: 'absolute' }}>
        <SceneBackdrop />
      </Svg>
      <Ambient />
      <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} style={{ position: 'absolute', pointerEvents: 'none' }}>
        {items.map((p) => {
          const d = decorById(p.id);
          if (!d) return null;
          const sc = sandScale(p.y);
          return (
            <G key={p.uid}>
              {editing ? (
                <Ellipse cx={p.x} cy={p.y + 2} rx={36 * sc} ry={8 * sc} fill={selected === p.uid ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.25)'} />
              ) : null}
              <G transform={`translate(${p.x - 50 * sc} ${p.y - 100 * sc}) scale(${sc})`}>
                <d.Art />
              </G>
            </G>
          );
        })}
      </Svg>
      {/* the otter swims around the city, staying inside the frame */}
      {Platform.OS === 'web' ? (
        <SwimmingOtter size={160}>
          <Floaty>
            <Otter size={160} bag />
          </Floaty>
        </SwimmingOtter>
      ) : (
        <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -80, top: `${((298 - 74) / SCENE_H) * 100}%` }}>
          <Otter size={160} bag />
        </View>
      )}
      <Swimmers />
      {editing ? <View {...pan.panHandlers} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, touchAction: 'none' } as object} /> : null}
    </View>
  );
}

export default function Home({ onSettings, goTab }: { onSettings: () => void; goTab: (t: string) => void }) {
  const data = useData();
  const [editing, setEditing] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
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
    const lost = (r as { lost?: { name: string; friend: boolean }[] }).lost;
    if (lost && lost.length) notify('Pearls taken back', lostMessage(lost));
    if ('completed' in r && r.completed) notify('Goal reached! 🎉', 'The otter earned 10 bonus pearls. Visit the shop to decorate!');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <T v="title">{data.otterName}'s city</T>
          <T v="small">{editing ? 'Drag decorations along the sand' : 'Your underwater city'}</T>
        </View>
        <Pressable onPress={() => setShop(true)} style={{ marginRight: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderRadius: 99, paddingVertical: 7, paddingHorizontal: 12 }}>
            <Pearl size={18} />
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

      <Scene editing={editing} selected={sel} onSelect={setSel} />
      {editing ? (
        <Card tint="#EAF6F8">
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <T v="h2" style={{ flex: 1 }}>Edit city · {data.placed.length}/{MAX_PLACED}</T>
            <Btn small label="Done" onPress={() => { setEditing(false); setSel(null); }} />
          </View>
          <T v="small">Drag a decoration anywhere along the sand. Tap one to pick it up, then you can put it back in your bag to swap it for something else.</T>
          {sel && data.placed.some((p) => p.uid === sel) ? (
            <Btn tone="soft" label={`Put ${decorById(data.placed.find((p) => p.uid === sel)!.id)?.name ?? 'it'} back in the bag`} onPress={() => { removePlacedItem(sel); setSel(null); }} />
          ) : null}
          {DECOR.filter((d) => bagCount(data, d.id) > 0).map((d) => (
            <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <DecorIcon id={d.id} size={44} />
              <T v="body" style={{ flex: 1 }}>{d.name} · {bagCount(data, d.id)} in bag</T>
              <Btn small tone="mint" label="Place" disabled={data.placed.length >= MAX_PLACED} onPress={() => placeDecorItem(d.id, 180, 468)} />
            </View>
          ))}
          {data.placed.length >= MAX_PLACED ? <T v="tiny">The city is full. Put one back in the bag to place another.</T> : null}
          {DECOR.every((d) => bagCount(data, d.id) === 0) ? <T v="tiny">Your bag is empty. Tap the + by your pearls to buy more.</T> : null}
        </Card>
      ) : null}

      <Card tint="#FFF9E3" style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Shell size={40} />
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

      <DecorSheet visible={shop} onClose={() => setShop(false)} onEdit={() => { setShop(false); setEditing(true); }} />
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
        <T v="small">Type how many shells should be in the pouch right now. It changes only the pouch, not your envelopes or goals.</T>
        <Field label="Shells in pouch" value={fixAmt} onChangeText={setFixAmt} keyboardType="decimal-pad" />
        <ErrorText>{err}</ErrorText>
        <Btn label="Save" onPress={() => { const r = adjustPouch(parseMoney(fixAmt)); if (!r.ok) return setErr(r.error); setFix(false); }} />
      </Sheet>
      <Sheet visible={handOut} onClose={() => setHandOut(false)} title="Hand out shells">
        <T v="small">Pouch: {fmtMoney(free)}. Choose where the shells go, or take shells back to the pouch.</T>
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
        <Btn label="Give shells" onPress={() => give(1)} />
        <Btn label="Take back to pouch" tone="soft" onPress={() => give(-1)} />
      </Sheet>
    </ScrollView>
  );
}
