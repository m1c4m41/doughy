import { ScrollView, Text, View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { FRIENDS, FriendIcon } from './friends';
import { DECOR, DecorIcon, Otter, Pearl, SCENE_H, SCENE_W, SLOT_POS, SceneBackdrop, Shell, Whale, decorById } from './art';

// Dev-only page (add ?art to the address) for eyeballing the artwork.
export default function Gallery() {
  const slots = ['coral', 'seaweed', 'starfish', 'chest', 'lantern', 'castle', 'jelly', 'fish'];
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, backgroundColor: '#EAF6F8' }}>
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <Otter size={240} />
        <Otter bag shells={false} size={240} />
        <Otter mood="sleepy" size={80} />
        <Whale size={300} />
        <Shell size={44} />
        <Pearl size={36} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {FRIENDS.map((f) => (
          <View key={f.id} style={{ alignItems: 'center', backgroundColor: '#CFE6F5', borderRadius: 16, padding: 8 }}>
            <FriendIcon id={f.id} width={f.w > 100 ? 150 : 90} />
            <Text style={{ fontSize: 11 }}>{f.name}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {DECOR.map((d) => (
          <View key={d.id} style={{ alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 8 }}>
            <DecorIcon id={d.id} size={80} />
            <Text style={{ fontSize: 11 }}>{d.name} · {d.cost}</Text>
          </View>
        ))}
      </View>
      <View style={{ width: '100%', maxWidth: 420, aspectRatio: SCENE_W / SCENE_H, borderRadius: 24, overflow: 'hidden' }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}>
          <SceneBackdrop />
          {slots.map((id, i) => {
            const d = decorById(id)!;
            const p = SLOT_POS[i];
            return (
              <G key={id} transform={`translate(${p.x - 50 * p.s} ${p.y - 100 * p.s}) scale(${p.s})`}>
                <d.Art />
              </G>
            );
          })}
        </Svg>
      </View>
    </ScrollView>
  );
}
