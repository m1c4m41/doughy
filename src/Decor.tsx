// The pearl shop. Buy as many of anything as you like; decorations wait in your bag until you place them.
import { useState } from 'react';
import { View } from 'react-native';
import { DECOR, DecorIcon, Pearl } from './art';
import { FRIENDS, FriendIcon } from './friends';
import { buyDecorItem, useData } from './db';
import { Btn, Card, ErrorText, Segmented, Sheet, T } from './kit';
import { ownedCount, pearlsAvailable } from './logic';
import { MAX_PLACED } from './types';

export default function DecorSheet({ visible, onClose, onEdit }: { visible: boolean; onClose: () => void; onEdit?: () => void }) {
  const data = useData();
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'decor' | 'friends'>('decor');
  const pearls = pearlsAvailable(data);

  const buy = (id: string, cost: number) => {
    const r = buyDecorItem(id, cost);
    setErr(r.ok ? '' : r.error);
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Pearl shop">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pearl size={22} />
        <T v="h2">{pearls} pearls to spend</T>
      </View>
      {onEdit ? <Btn tone="soft" label={`Edit city (${data.placed.length}/${MAX_PLACED} decorations)`} onPress={onEdit} /> : null}
      <T v="small">Save shells into a goal to earn pearls: 1 pearl for every 5 shells, plus 10 bonus pearls when you finish a goal, 3 each time the whale collects a bill you set aside in full, and 5 while you spend under 30% of a month's income.</T>
      <Segmented options={[{ value: 'decor', label: 'Decorations' }, { value: 'friends', label: 'Sea friends' }]} value={tab} onChange={setTab} />
      <ErrorText>{err}</ErrorText>
      {tab === 'friends' ? (
        <View style={{ gap: 10 }}>
          <T v="small">Buy as many as you like. They swim around your city and sometimes wander off screen.</T>
          {FRIENDS.map((f) => (
            <Card key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
              <View style={{ backgroundColor: '#CFE6F5', borderRadius: 16, width: 84, height: 64, alignItems: 'center', justifyContent: 'center' }}>
                <FriendIcon id={f.id} width={f.h > 60 ? 38 : 70} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="h2">{f.name}</T>
                <T v="tiny">{ownedCount(data, f.id) > 0 ? `You have ${ownedCount(data, f.id)}` : 'Joins the city'}</T>
              </View>
              <Btn small label={`${f.cost} pearls`} disabled={pearls < f.cost} onPress={() => buy(f.id, f.cost)} />
            </Card>
          ))}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <T v="small">Decorations stand on the sand. Your city holds {MAX_PLACED} at a time; extras wait in your bag. Move them with Edit city.</T>
          {DECOR.map((d) => {
            const n = ownedCount(data, d.id);
            const out = data.placed.filter((p) => p.id === d.id).length;
            return (
              <Card key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                <View style={{ backgroundColor: '#EAF6F8', borderRadius: 16 }}>
                  <DecorIcon id={d.id} size={64} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="h2">{d.name}</T>
                  <T v="tiny">{n > 0 ? `You have ${n} (${out} in the city)` : 'Stands on the sand'}</T>
                </View>
                <Btn small label={`${d.cost} pearls`} disabled={pearls < d.cost} onPress={() => buy(d.id, d.cost)} />
              </Card>
            );
          })}
        </View>
      )}
    </Sheet>
  );
}
