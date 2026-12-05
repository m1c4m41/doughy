import { ScrollView, Text, View } from 'react-native';
import Svg from 'react-native-svg';
import { Animal, Fish, Otter, SPECIES, Seashell, MrBear } from './art';
import { RECIPES, RecipeIcon, SCENE_H, SCENE_W, SceneBackdrop, THEMES } from './bakery';

// Dev-only page (add ?art to the address) for eyeballing the artwork.
export default function Gallery() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, backgroundColor: '#FBF3E6' }}>
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <Otter size={150} />
        <Otter size={150} pose="knead" />
        <Otter size={150} pose="knead" beat={1} />
        <Otter size={150} pose="bake" />
        <Otter size={150} pose="fire" />
        <Otter size={150} pose="fire" beat={1} />
        <MrBear size={200} />
        <Fish size={44} />
        <Seashell size={36} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {SPECIES.map((sp) => (
          <View key={sp.id} style={{ alignItems: 'center', backgroundColor: '#FFF3DC', borderRadius: 16, padding: 8 }}>
            <Animal sp={sp} size={90} />
            <Text style={{ fontSize: 11 }}>{sp.name}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {RECIPES.map((r) => (
          <View key={r.id} style={{ alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 8 }}>
            <RecipeIcon id={r.id} size={90} />
            <Text style={{ fontSize: 11 }}>{r.name} · {r.cost}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
        {THEMES.map((t) => (
          <View key={t.id} style={{ width: 300, aspectRatio: SCENE_W / SCENE_H, borderRadius: 24, overflow: 'hidden' }}>
            <Svg width="100%" height="100%" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}>
              <SceneBackdrop theme={t} recipes={RECIPES.map((r) => r.id)} />
            </Svg>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
