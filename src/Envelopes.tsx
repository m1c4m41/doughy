import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Shell } from './art';
import { addEnvelope, allocateToEnvelope, removeEnvelope, setEnvelopeLink, updateEnvelope, useData } from './db';
import { Bar, Btn, Card, Chip, ColorPicker, EmojiBadge, EmojiPicker, ErrorText, Field, Sheet, T, parseMoney } from './kit';
import { envelopeAllocated, envelopeBalance, envelopeSpent, fmtMoney, monthOf, pouch, todayStr } from './logic';
import { C, ENVELOPE_COLORS } from './theme';
import { BANK_CATEGORIES } from './types';
import { confirmDestructive } from './ui';

export default function Envelopes() {
  const data = useData();
  const [edit, setEdit] = useState<string | 'new' | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🫙');
  const [color, setColor] = useState(ENVELOPE_COLORS[0]);
  const [err, setErr] = useState('');
  const [fill, setFill] = useState<string | null>(null);
  const [amt, setAmt] = useState('');
  const month = monthOf(todayStr());

  const open = (id: string | 'new') => {
    const e = data.envelopes.find((x) => x.id === id);
    setName(e?.name ?? '');
    setEmoji(e?.emoji ?? '🫙');
    setColor(e?.color ?? ENVELOPE_COLORS[data.envelopes.length % ENVELOPE_COLORS.length]);
    setErr('');
    setEdit(id);
  };
  const save = () => {
    const r = edit === 'new' ? addEnvelope({ name, emoji, color }) : updateEnvelope(edit as string, { name, emoji, color });
    if (!r.ok) return setErr(r.error);
    setEdit(null);
  };
  const doFill = (sign: 1 | -1) => {
    const n = parseMoney(amt);
    if (!fill) return;
    const r = allocateToEnvelope(fill, sign * n);
    if (!r.ok) return setErr(r.error);
    setAmt('');
    setErr('');
    setFill(null);
  };
  const fe = data.envelopes.find((e) => e.id === fill);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }}>
      <T v="title">Envelopes</T>
      <Card tint="#FFF9E3" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Shell size={30} />
        <T v="body" style={{ flex: 1 }}>Total</T>
        <T v="h2">{fmtMoney(data.envelopes.reduce((s, e) => s + envelopeBalance(data, e), 0))}</T>
      </Card>
      {data.envelopes.map((e) => {
        const alloc = envelopeAllocated(data, e.id);
        const spent = envelopeSpent(data, e);
        const bal = envelopeBalance(data, e);
        return (
          <Card key={e.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <EmojiBadge emoji={e.emoji} color={e.color} />
              <View style={{ flex: 1 }}>
                <T v="h2">{e.name}</T>
                <T v="tiny">{fmtMoney(envelopeSpent(data, e, month))} spent this month</T>
              </View>
              <T v="h2" style={{ color: bal < 0 ? C.danger : C.ink }}>{fmtMoney(bal)}</T>
            </View>
            <Bar pct={alloc > 0 ? Math.max(0, bal) / alloc : 0} color={e.color} />
            <T v="tiny">{fmtMoney(alloc)} given · {fmtMoney(spent)} spent in total</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn small label="Add / take back" tone="mint" onPress={() => { setErr(''); setAmt(''); setFill(e.id); }} />
              <Btn small label="Edit" tone="soft" onPress={() => open(e.id)} />
            </View>
          </Card>
        );
      })}
      <Btn label="+ New envelope" onPress={() => open('new')} />
      <T v="tiny" style={{ textAlign: 'center' }}>Bank spending comes out of the envelope with the same name as its category. You can link more categories when you edit an envelope.</T>

      <Sheet visible={edit !== null} onClose={() => setEdit(null)} title={edit === 'new' ? 'New envelope' : 'Edit envelope'}>
        <Field label="Name" value={name} onChangeText={setName} placeholder="Coffee" maxLength={24} />
        <EmojiPicker value={emoji} onChange={setEmoji} />
        <ColorPicker value={color} onChange={setColor} />
        {edit !== 'new' && edit !== null ? (
          <View style={{ gap: 5 }}>
            <T v="small" style={{ fontWeight: '700' }}>Also takes bank spending from</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {BANK_CATEGORIES.filter((c) => c !== name).map((c) => {
                const mine = data.categoryLinks[c] === edit;
                const other = data.categoryLinks[c] && !mine ? data.envelopes.find((e) => e.id === data.categoryLinks[c])?.name : undefined;
                return <Chip key={c} label={other ? `${c} (now ${other})` : c} selected={mine} onPress={() => setEnvelopeLink(edit as string, c, !mine)} />;
              })}
            </View>
            <T v="tiny">Tap a category so its bank spending comes out of this envelope too.</T>
          </View>
        ) : null}
        <ErrorText>{err}</ErrorText>
        <Btn label="Save" onPress={save} />
        {edit !== 'new' ? (
          <Btn
            tone="danger"
            label="Delete envelope"
            onPress={() =>
              confirmDestructive('Delete this envelope?', 'Its remaining shells go back to the pouch. Past transactions stay in your notebook.', 'Delete', () => {
                removeEnvelope(edit as string);
                setEdit(null);
              })
            }
          />
        ) : null}
      </Sheet>

      <Sheet visible={fill !== null} onClose={() => setFill(null)} title={fe ? `${fe.emoji} ${fe.name}` : ''}>
        <T v="small">Pouch: {fmtMoney(pouch(data))} · In envelope: {fe ? fmtMoney(envelopeBalance(data, fe)) : ''}</T>
        <Field label="Shells" value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder="20" />
        <ErrorText>{err}</ErrorText>
        <Btn label="Add from pouch" onPress={() => doFill(1)} />
        <Btn label="Take back to pouch" tone="soft" onPress={() => doFill(-1)} />
      </Sheet>
    </ScrollView>
  );
}
