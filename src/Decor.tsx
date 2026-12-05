// The shell shop: learn new recipes for the glass case, and buy cafe themes for the bakery.
import { useState } from 'react';
import { View } from 'react-native';
import { Seashell } from './art';
import { RECIPES, RECIPE_KINDS, RecipeIcon, THEMES, ThemePreview } from './bakery';
import { buyDecorItem, setTheme, useData } from './db';
import { Btn, Card, ErrorText, Segmented, Sheet, T } from './kit';
import { ownedRecipes, ownedThemes, pearlsAvailable } from './logic';

export default function ShopSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const data = useData();
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'recipes' | 'themes'>('recipes');
  const shells = pearlsAvailable(data);
  const knownRecipes = ownedRecipes(data);
  const knownThemes = ownedThemes(data);

  const buy = (id: string, cost: number) => {
    const r = buyDecorItem(id, cost);
    if (!r.ok) return setErr(r.error);
    if (id.startsWith('t-')) setTheme(id);
    setErr('');
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Shell shop">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Seashell size={24} />
        <T v="h2">{shells} shells to spend</T>
      </View>
      <T v="small">Save fish into a goal to earn shells: 1 shell for every 5 fish, plus 10 bonus shells when you finish a goal, 3 each time Mr. Bear collects a bill you set aside in full, and 5 while you spend under 30% of a month's income.</T>
      <Segmented options={[{ value: 'recipes', label: 'Recipes' }, { value: 'themes', label: 'Cafe themes' }]} value={tab} onChange={setTab} />
      <ErrorText>{err}</ErrorText>
      {tab === 'recipes' ? (
        <View style={{ gap: 10 }}>
          <T v="small">New recipes appear in your glass case, and the animal friends who visit will ask for them.</T>
          {RECIPE_KINDS.map((kind) => (
            <View key={kind} style={{ gap: 8 }}>
              <T v="h2">{kind}</T>
              {RECIPES.filter((r) => r.kind === kind).map((r) => {
                const known = knownRecipes.includes(r.id);
                return (
                  <Card key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                    <View style={{ backgroundColor: '#FFF3DC', borderRadius: 16, width: 72, height: 56, alignItems: 'center', justifyContent: 'center' }}>
                      <RecipeIcon id={r.id} size={56} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="h2">{r.name}</T>
                      <T v="tiny">{known ? 'In your cookbook' : kind}</T>
                    </View>
                    {known ? <T v="small">✓</T> : <Btn small label={`${r.cost} shells`} disabled={shells < r.cost} onPress={() => buy(r.id, r.cost)} />}
                  </Card>
                );
              })}
            </View>
          ))}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <T v="small">A theme redecorates the whole cafe. Once you own one you can switch between them for free.</T>
          {THEMES.map((t) => {
            const known = knownThemes.includes(t.id);
            const using = data.theme === t.id;
            return (
              <Card key={t.id} style={{ gap: 10, padding: 12 }}>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <View style={{ borderRadius: 14, overflow: 'hidden' }}>
                    <ThemePreview id={t.id} width={96} />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <T v="h2">{t.name}</T>
                    <T v="small">{t.blurb}</T>
                  </View>
                </View>
                {using ? (
                  <Btn tone="soft" label="In use" disabled onPress={() => undefined} />
                ) : known ? (
                  <Btn tone="mint" label="Use this theme" onPress={() => setTheme(t.id)} />
                ) : (
                  <Btn label={`Buy for ${t.cost} shells`} disabled={shells < t.cost} onPress={() => buy(t.id, t.cost)} />
                )}
              </Card>
            );
          })}
        </View>
      )}
    </Sheet>
  );
}
