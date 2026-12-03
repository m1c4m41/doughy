// Decoration shop + "where does it go" sheet.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { DECOR, DecorIcon, decorById, Pearl } from './art';
import { FRIENDS, FriendIcon } from './friends';
import { buyDecorItem, placeDecorItem, useData } from './db';
import { Btn, Card, ErrorText, Segmented, Sheet, T } from './kit';
import { pearlsAvailable } from './logic';
import { C } from './theme';
import { HIGH_SLOTS, FLOATING_DECOR, slotAccepts } from './types';

const spotName = (i: number) => (HIGH_SLOTS.includes(i) ? `open water ${i - 5}` : `sand spot ${i + 1}`);

/** slot === null: general shop. slot = number: pick what goes in that spot. */
export default function DecorSheet({ visible, slot, onClose }: { visible: boolean; slot: number | null; onClose: () => void }) {
  const data = useData();
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'decor' | 'friends'>('decor');
  const pearls = pearlsAvailable(data);
  const here = slot !== null ? data.slots[slot] : null;

  const buy = (id: string, cost: number) => {
    const r = buyDecorItem(id, cost);
    setErr(r.ok ? '' : r.error);
    if (r.ok && slot !== null) {
      // bought from a specific spot: put it there
      placeDecorItem(slot, slotAccepts(slot, id) ? id : null);
    }
  };

  const list = slot === null ? DECOR : DECOR.filter((d) => slotAccepts(slot, d.id));

  return (
    <Sheet visible={visible} onClose={onClose} title={slot === null ? 'Decoration shop' : `Decorate ${spotName(slot)}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pearl size={22} />
        <T v="h2">{pearls} pearls to spend</T>
      </View>
      <T v="small">Save shells into a goal to earn pearls: 1 pearl for every 5 shells, plus 10 bonus pearls when you finish a goal, and 5 while you spend under 30% of a month's income.</T>
      {slot === null ? (
        <Segmented options={[{ value: 'decor', label: 'Decorations' }, { value: 'friends', label: 'Sea friends' }]} value={tab} onChange={setTab} />
      ) : null}
      <ErrorText>{err}</ErrorText>
      {slot === null && tab === 'friends' ? (
        <View style={{ gap: 10 }}>
          <T v="small">Friends swim around your city for good. They don't need a spot.</T>
          {FRIENDS.map((f) => {
            const owned = data.ownedDecor.includes(f.id);
            return (
              <Card key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                <View style={{ backgroundColor: '#CFE6F5', borderRadius: 16, width: 84, height: 64, alignItems: 'center', justifyContent: 'center' }}>
                  <FriendIcon id={f.id} width={f.id === 'f-seahorse' || f.id === 'f-octopus' ? 40 : 70} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="h2">{f.name}</T>
                  <T v="tiny">{owned ? 'Swimming in your city' : 'Joins the city'}</T>
                </View>
                {owned ? (
                  <T v="small" style={{ color: C.mintDeep, fontWeight: '800' }}>Owned</T>
                ) : (
                  <Btn small label={`${f.cost} pearls`} disabled={pearls < f.cost} onPress={() => buy(f.id, f.cost)} />
                )}
              </Card>
            );
          })}
        </View>
      ) : null}
      {slot !== null && here ? (
        <Btn label={`Remove ${decorById(here)?.name ?? 'it'} from this spot`} tone="soft" onPress={() => placeDecorItem(slot, null)} />
      ) : null}
      <View style={{ gap: 10, display: slot === null && tab === 'friends' ? 'none' : 'flex' }}>
        {list.map((d) => {
          const owned = data.ownedDecor.includes(d.id);
          const placedAt = data.slots.indexOf(d.id);
          const kind = FLOATING_DECOR.includes(d.id) ? 'floats in open water' : 'stands on the sand';
          return (
            <Card key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
              <View style={{ backgroundColor: '#EAF6F8', borderRadius: 16 }}>
                <DecorIcon id={d.id} size={64} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="h2">{d.name}</T>
                <T v="tiny">{owned ? (placedAt >= 0 ? `In your city (${spotName(placedAt)})` : 'In your bag') : kind}</T>
              </View>
              {owned ? (
                slot !== null ? (
                  <Btn small label={here === d.id ? 'Placed' : 'Place here'} tone="mint" disabled={here === d.id} onPress={() => placeDecorItem(slot, d.id)} />
                ) : (
                  <T v="small" style={{ color: C.mintDeep, fontWeight: '800' }}>Owned</T>
                )
              ) : (
                <Btn small label={`${d.cost} pearls`} disabled={pearls < d.cost} onPress={() => buy(d.id, d.cost)} />
              )}
            </Card>
          );
        })}
      </View>
    </Sheet>
  );
}
