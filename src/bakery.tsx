// The bakery: recipes you can learn, cafe themes you can buy, and the kitchen scene they live in.
import React, { useEffect, useState } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

export const SCENE_W = 360;
export const SCENE_H = 500;

/** Where things stand in scene units (360 x 500). Feet y for the otter's kitchen and the customers' floor. */
export const KITCHEN = { top: 270, minY: 322, maxY: 356 };
export const SHOP_FLOOR = { minY: 470, maxY: 494 };

// ---------- recipes (each drawn in a 48 x 36 box) ----------

type Art = () => React.ReactElement;
export type RecipeKind = 'Bread' | 'Muffins' | 'Pastries' | 'Cake rolls' | 'Cakes';
export type RecipeDef = { id: string; name: string; cost: number; kind: RecipeKind; Art: Art };

const Loaf: Art = () => (
  <G>
    <Rect x={5} y={10} width={38} height={23} rx={11} fill="#E9A64F" />
    <Rect x={7} y={10} width={34} height={11} rx={5.5} fill="#F4C27A" />
    <Path d="M14 15 l5 7 M22 14 l5 8 M30 15 l5 7" stroke="#FFE4B5" strokeWidth={2.4} strokeLinecap="round" />
  </G>
);
const Baguette: Art = () => (
  <G transform="rotate(-16 24 20)">
    <Rect x={2} y={13} width={44} height={13} rx={6.5} fill="#E2A04C" />
    <Rect x={4} y={13} width={40} height={6} rx={3} fill="#F2C37E" />
    <Path d="M10 14 l5 11 M19 14 l5 11 M28 14 l5 11 M37 14 l4 11" stroke="#F9DCA3" strokeWidth={2.2} strokeLinecap="round" />
  </G>
);
const SealBun: Art = () => (
  <G>
    <Ellipse cx={21} cy={24} rx={18} ry={11} fill="#F0B65C" />
    <Path d="M5 24 Q-1 16 3 13 Q9 16 9 24 Q9 31 3 33 Q-1 30 5 24 Z" fill="#E9A64F" />
    <Ellipse cx={36} cy={20} rx={9} ry={8.5} fill="#F6C675" />
    <Ellipse cx={22} cy={19} rx={11} ry={4} fill="#FFE4B0" opacity={0.7} />
    <Path d="M20 32 Q26 38 30 32 Z" fill="#E9A64F" />
    <Circle cx={33} cy={18} r={1.5} fill="#3B2A22" />
    <Circle cx={40} cy={18} r={1.5} fill="#3B2A22" />
    <Ellipse cx={36.5} cy={22} rx={2.6} ry={1.8} fill="#8A4A22" />
    <Path d="M36.5 23 q0 3 -3 3 M36.5 23 q0 3 3 3" stroke="#8A4A22" strokeWidth={1} fill="none" strokeLinecap="round" />
    <Circle cx={14} cy={22} r={0.9} fill="#fff" />
    <Circle cx={20} cy={26} r={0.9} fill="#fff" />
    <Circle cx={26} cy={22} r={0.9} fill="#fff" />
  </G>
);
const Pretzel: Art = () => (
  <G>
    <Path d="M13 30 Q3 17 14 9 Q24 3 34 9 Q45 17 35 30 Q29 26 24 20 Q19 26 13 30 Z" stroke="#A8642A" strokeWidth={4.6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <Path d="M13 30 Q3 17 14 9 Q24 3 34 9 Q45 17 35 30" stroke="#C98440" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
    <Circle cx={12} cy={16} r={1} fill="#fff" />
    <Circle cx={24} cy={7} r={1} fill="#fff" />
    <Circle cx={37} cy={17} r={1} fill="#fff" />
    <Circle cx={24} cy={20} r={1} fill="#fff" />
  </G>
);
const Muffin = ({ top, dot, shine = '#fff' }: { top: string; dot: string; shine?: string }) => (
  <G>
    <Path d="M10 21 L14 34 L34 34 L38 21 Z" fill="#F2D6A8" />
    <Path d="M18 22 L19 34 M24 22 L24 34 M30 22 L29 34" stroke="#E2BE88" strokeWidth={1.4} />
    <Path d="M6 22 Q4 6 24 5 Q44 6 42 22 Q24 27 6 22 Z" fill={top} />
    <Ellipse cx={17} cy={11} rx={8} ry={3} fill={shine} opacity={0.35} />
    <Circle cx={16} cy={16} r={2.2} fill={dot} />
    <Circle cx={27} cy={12} r={2.2} fill={dot} />
    <Circle cx={33} cy={18} r={2.2} fill={dot} />
    <Circle cx={22} cy={19} r={2} fill={dot} />
  </G>
);
const BlueberryMuffin: Art = () => <Muffin top="#E6B36B" dot="#5B6FD6" />;
const ChocoMuffin: Art = () => <Muffin top="#7A4A31" dot="#3A2218" shine="#fff" />;
const Croissant: Art = () => (
  <G>
    <Ellipse cx={7} cy={27} rx={5} ry={7} fill="#D98F3C" transform="rotate(-62 7 27)" />
    <Ellipse cx={41} cy={27} rx={5} ry={7} fill="#D98F3C" transform="rotate(62 41 27)" />
    <Ellipse cx={14} cy={21} rx={7.5} ry={10.5} fill="#E5A24C" transform="rotate(-34 14 21)" />
    <Ellipse cx={34} cy={21} rx={7.5} ry={10.5} fill="#E5A24C" transform="rotate(34 34 21)" />
    <Ellipse cx={24} cy={18} rx={9} ry={12.5} fill="#F0B65C" />
    <Path d="M16 12 Q24 8 32 12 M15 18 Q24 14 33 18 M17 24 Q24 21 31 24" stroke="#D98F3C" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    <Ellipse cx={22} cy={11} rx={5} ry={2.2} fill="#FFE4B0" opacity={0.7} />
  </G>
);
const Cinnamon: Art = () => (
  <G>
    <Circle cx={24} cy={20} r={15} fill="#E3A054" />
    <Path d="M24 20 q4 -4 8 0 q4 7 -5 11 q-11 2 -15 -7 q-3 -12 12 -16" stroke="#9A5524" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <Path d="M12 14 Q18 10 24 12 Q30 8 38 14 Q34 18 30 15 Q24 20 18 16 Q14 18 12 14 Z" fill="#FFFFFF" opacity={0.9} />
    <Ellipse cx={17} cy={11} rx={6} ry={2.4} fill="#fff" opacity={0.4} />
  </G>
);
const Donut: Art = () => (
  <G>
    <Ellipse cx={24} cy={22} rx={19} ry={13} fill="#E3A758" />
    <Ellipse cx={24} cy={19} rx={17.5} ry={11.5} fill="#FF9DB8" />
    <Ellipse cx={24} cy={19} rx={6} ry={3.6} fill="#FFF3E0" />
    <Ellipse cx={15} cy={13} rx={6} ry={2.2} fill="#fff" opacity={0.45} />
    <Path d="M12 18 l3 -1 M32 14 l3 1 M33 24 l3 -1 M18 25 l3 1 M26 11 l3 0 M10 22 l2 1" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
    <Path d="M20 26 l2 1 M27 24 l2 -1" stroke="#7FD0C0" strokeWidth={1.8} strokeLinecap="round" />
  </G>
);
const Eclair: Art = () => (
  <G>
    <Rect x={4} y={14} width={40} height={17} rx={8.5} fill="#E5AE60" />
    <Path d="M5 19 Q24 11 43 19 Q43 25 39 25 Q24 19 9 25 Q5 25 5 19 Z" fill="#6B3B26" />
    <Rect x={6} y={24.5} width={36} height={4.5} rx={2.2} fill="#FFF6E2" />
    <Ellipse cx={15} cy={17.5} rx={6} ry={1.8} fill="#fff" opacity={0.3} />
  </G>
);
const Macarons: Art = () => {
  const mac = (cx: number, cy: number, c: string, cream = '#FFF6E8') => (
    <G key={`${cx}-${cy}`}>
      <Ellipse cx={cx} cy={cy + 5} rx={11.5} ry={4.6} fill={c} />
      <Rect x={cx - 10.5} y={cy + 1.5} width={21} height={4} rx={2} fill={cream} />
      <Ellipse cx={cx} cy={cy} rx={11.5} ry={5} fill={c} />
      <Ellipse cx={cx - 3} cy={cy - 1.5} rx={5} ry={1.6} fill="#fff" opacity={0.45} />
    </G>
  );
  return (
    <G>
      {mac(13, 22, '#FFB3C6')}
      {mac(35, 22, '#BDE8CF')}
      {mac(24, 9, '#D5C4F5')}
    </G>
  );
};
const Roll = ({ sponge, edge, cream, berries }: { sponge: string; edge: string; cream: string; berries?: boolean }) => (
  <G>
    <Rect x={3} y={12} width={38} height={21} rx={9.5} fill={sponge} />
    <Ellipse cx={39} cy={22.5} rx={7} ry={10.5} fill={edge} />
    <Path d="M39 22.5 q2 -3 4 0 q1 4 -3 5 q-6 0 -5 -6 q2 -5 7 -3" stroke={cream} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    <Path d="M6 17 Q12 11 20 14 Q28 11 35 15" stroke={cream} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.95} />
    <Ellipse cx={14} cy={15.5} rx={7} ry={2} fill="#fff" opacity={0.35} />
    {berries ? (
      <G>
        <Circle cx={12} cy={11} r={3.2} fill="#E8445A" />
        <Circle cx={22} cy={10} r={3.2} fill="#E8445A" />
        <Circle cx={31} cy={11.5} r={3.2} fill="#E8445A" />
        <Path d="M10.5 8.5 l3 0 M20.5 7.5 l3 0 M29.5 9 l3 0" stroke="#59B36E" strokeWidth={1.6} strokeLinecap="round" />
      </G>
    ) : null}
  </G>
);
const StrawberryRoll: Art = () => <Roll sponge="#FFD9DF" edge="#F7B7C2" cream="#FFFFFF" berries />;
const MatchaRoll: Art = () => <Roll sponge="#AACF8B" edge="#8FBD6E" cream="#FFFFFF" />;
const ChocoRoll: Art = () => <Roll sponge="#85502F" edge="#6B3E22" cream="#F8E7C8" />;
const Cupcake: Art = () => (
  <G>
    <Path d="M11 21 L15 34 L33 34 L37 21 Z" fill="#FFB3C6" />
    <Path d="M17 22 L18 34 M24 22 L24 34 M31 22 L30 34" stroke="#F58BA8" strokeWidth={1.6} />
    <Ellipse cx={24} cy={20} rx={14} ry={5} fill="#FFF1F5" />
    <Ellipse cx={24} cy={14} rx={10} ry={4.6} fill="#FFFFFF" />
    <Ellipse cx={24} cy={9} rx={6} ry={3.6} fill="#FFF1F5" />
    <Circle cx={24} cy={5} r={3} fill="#E8445A" />
    <Ellipse cx={20} cy={13} rx={4} ry={1.4} fill="#FFD3E0" opacity={0.7} />
  </G>
);
const BerryCake: Art = () => (
  <G>
    <Path d="M5 32 L5 17 L43 11 L43 32 Z" fill="#FFE6C7" />
    <Path d="M5 23 L43 18" stroke="#FFFFFF" strokeWidth={4} />
    <Path d="M5 28 L43 25" stroke="#FF9DB4" strokeWidth={3.4} />
    <Path d="M5 17 L43 11 Q41 16 37 14 Q31 19 25 15 Q17 20 11 16 Q8 18 5 17 Z" fill="#FFFFFF" />
    <Circle cx={34} cy={9} r={5.2} fill="#E8445A" />
    <Path d="M31 5 l6 0" stroke="#59B36E" strokeWidth={2} strokeLinecap="round" />
    <Circle cx={32.5} cy={8} r={0.8} fill="#FFD3D8" />
    <Circle cx={36} cy={10.5} r={0.8} fill="#FFD3D8" />
  </G>
);

/** Learned with shells (the bonus currency). The first one is free. */
export const RECIPES: RecipeDef[] = [
  { id: 'r-loaf', name: 'Milk Loaf', cost: 0, kind: 'Bread', Art: Loaf },
  { id: 'r-baguette', name: 'Baguette', cost: 2, kind: 'Bread', Art: Baguette },
  { id: 'r-seal', name: 'Seal Bun', cost: 3, kind: 'Bread', Art: SealBun },
  { id: 'r-pretzel', name: 'Soft Pretzel', cost: 4, kind: 'Bread', Art: Pretzel },
  { id: 'r-blueberry', name: 'Blueberry Muffin', cost: 3, kind: 'Muffins', Art: BlueberryMuffin },
  { id: 'r-chocomuffin', name: 'Choco Muffin', cost: 4, kind: 'Muffins', Art: ChocoMuffin },
  { id: 'r-croissant', name: 'Croissant', cost: 4, kind: 'Pastries', Art: Croissant },
  { id: 'r-cinnamon', name: 'Cinnamon Swirl', cost: 5, kind: 'Pastries', Art: Cinnamon },
  { id: 'r-donut', name: 'Pink Donut', cost: 5, kind: 'Pastries', Art: Donut },
  { id: 'r-eclair', name: 'Cream Eclair', cost: 6, kind: 'Pastries', Art: Eclair },
  { id: 'r-macaron', name: 'Macarons', cost: 7, kind: 'Pastries', Art: Macarons },
  { id: 'r-roll-strawberry', name: 'Strawberry Cake Roll', cost: 8, kind: 'Cake rolls', Art: StrawberryRoll },
  { id: 'r-roll-matcha', name: 'Matcha Cake Roll', cost: 9, kind: 'Cake rolls', Art: MatchaRoll },
  { id: 'r-roll-choco', name: 'Choco Cake Roll', cost: 10, kind: 'Cake rolls', Art: ChocoRoll },
  { id: 'r-cupcake', name: 'Cherry Cupcake', cost: 6, kind: 'Cakes', Art: Cupcake },
  { id: 'r-cake', name: 'Strawberry Cake', cost: 14, kind: 'Cakes', Art: BerryCake },
];
export const RECIPE_KINDS: RecipeKind[] = ['Bread', 'Muffins', 'Pastries', 'Cake rolls', 'Cakes'];
export const FREE_RECIPES = RECIPES.filter((r) => r.cost === 0).map((r) => r.id);
export const recipeById = (id: string) => RECIPES.find((r) => r.id === id);

export function RecipeIcon({ id, size = 56 }: { id: string; size?: number }) {
  const r = recipeById(id);
  if (!r) return null;
  return (
    <Svg width={size} height={(size * 36) / 48} viewBox="0 0 48 36">
      <r.Art />
    </Svg>
  );
}

// ---------- cafe themes ----------

export type ThemeView = 'autumn' | 'pastel' | 'beach' | 'forest' | 'snow' | 'lavender' | 'night' | 'sakura';
export type ThemeDef = {
  id: string;
  name: string;
  blurb: string;
  cost: number;
  wall: string;
  wall2: string;
  tile: string;
  tileLine: string;
  wood: string;
  counter: string;
  counter2: string;
  floorA: string;
  floorB: string;
  kitchen: string;
  oven: string;
  curtain: string;
  view: ThemeView;
};

export const THEMES: ThemeDef[] = [
  { id: 't-classic', name: 'Cozy Brick', blurb: 'Warm wood, soft cream walls and a crackling oven.', cost: 0, wall: '#F8E6CB', wall2: '#F0D5A9', tile: '#FFF9EE', tileLine: '#E8D5B7', wood: '#B9763F', counter: '#DDA66E', counter2: '#C98B52', floorA: '#F6E3C4', floorB: '#DDBB8F', kitchen: '#E8CB9F', oven: '#B8643E', curtain: '#D95F4A', view: 'autumn' },
  { id: 't-pink', name: 'Strawberry Pink', blurb: 'A cutesy pink cafe with bunting and pastel skies.', cost: 8, wall: '#FFE0EA', wall2: '#FFC9DB', tile: '#FFF7FA', tileLine: '#F8CADA', wood: '#E28CA7', counter: '#FFC4D6', counter2: '#F59FBB', floorA: '#FFF3F7', floorB: '#FFCADB', kitchen: '#FFE4EC', oven: '#F6A0B8', curtain: '#FFFFFF', view: 'pastel' },
  { id: 't-beach', name: 'Seaside Cafe', blurb: 'Sandy floors, aqua counters and an ocean view.', cost: 10, wall: '#FFF3DA', wall2: '#F9E2B8', tile: '#EBF9FC', tileLine: '#BFE5EF', wood: '#C99C64', counter: '#86D3E5', counter2: '#55B9D4', floorA: '#FFF4DC', floorB: '#85D2E3', kitchen: '#F7E6C1', oven: '#E9C79B', curtain: '#FFFFFF', view: 'beach' },
  { id: 't-forest', name: 'Forest Fairy', blurb: 'Mossy walls, fairy lights and a woodland window.', cost: 12, wall: '#E0EDCB', wall2: '#C2D9A6', tile: '#F3F8E8', tileLine: '#BAD09C', wood: '#8A6A45', counter: '#AD8F61', counter2: '#836844', floorA: '#E6EFD3', floorB: '#AECB8E', kitchen: '#CCDFAE', oven: '#8FA77A', curtain: '#F7E7A8', view: 'forest' },
  { id: 't-snow', name: 'Snowy Cabin', blurb: 'A warm log-cabin bakery while snow falls outside.', cost: 12, wall: '#F2E6D4', wall2: '#E3CDAE', tile: '#FFF8EE', tileLine: '#E6D2B2', wood: '#7A5638', counter: '#BF9060', counter2: '#97683E', floorA: '#F6EBDA', floorB: '#C0766A', kitchen: '#E7D0AA', oven: '#A0583C', curtain: '#C94B4B', view: 'snow' },
  { id: 't-lavender', name: 'Lavender Garden', blurb: 'Soft purples, dried lavender and a flower-field view.', cost: 12, wall: '#F1EAFB', wall2: '#DFD2F3', tile: '#FCF9FF', tileLine: '#D6C8EE', wood: '#9179C0', counter: '#CDBBEE', counter2: '#A992DA', floorA: '#F8F4FF', floorB: '#DBCBF4', kitchen: '#E9E0F8', oven: '#B9A3DE', curtain: '#FFFFFF', view: 'lavender' },
  { id: 't-night', name: 'Moonlit Cafe', blurb: 'A late-night cafe with paper lanterns and a starry sky.', cost: 14, wall: '#58528A', wall2: '#413C6E', tile: '#6A6498', tileLine: '#544E80', wood: '#2F2A4D', counter: '#8479BC', counter2: '#62579A', floorA: '#706AA0', floorB: '#524C80', kitchen: '#5E5890', oven: '#8A6A98', curtain: '#F0C84F', view: 'night' },
  { id: 't-sakura', name: 'Sakura Garden', blurb: 'Cherry blossoms, a red lantern and a mountain view.', cost: 14, wall: '#FEF1E8', wall2: '#FBDDD3', tile: '#FFFFFF', tileLine: '#F1D3CB', wood: '#7B4B3A', counter: '#EDBE98', counter2: '#CD8F66', floorA: '#EFF5DC', floorB: '#C9DDA6', kitchen: '#F1E4C8', oven: '#D97A70', curtain: '#F6A5B6', view: 'sakura' },
];
export const themeById = (id: string) => THEMES.find((t) => t.id === id) ?? THEMES[0];

function View_({ v }: { v: ThemeView }) {
  if (v === 'autumn')
    return (
      <G>
        <Rect x={28} y={34} width={88} height={88} fill="#BFE4F2" />
        <Path d="M28 100 Q56 72 84 92 Q100 80 116 94 L116 122 L28 122 Z" fill="#E4B85E" />
        <Rect x={46} y={86} width={4} height={14} fill="#8A5A34" />
        <Circle cx={48} cy={80} r={12} fill="#E88A3E" />
        <Rect x={92} y={84} width={4} height={16} fill="#8A5A34" />
        <Circle cx={94} cy={76} r={14} fill="#D9622F" />
        <Circle cx={66} cy={56} r={2} fill="#E88A3E" />
        <Circle cx={104} cy={52} r={2} fill="#D9622F" />
        <Ellipse cx={60} cy={48} rx={12} ry={4} fill="#fff" opacity={0.7} />
      </G>
    );
  if (v === 'pastel')
    return (
      <G>
        <Rect x={28} y={34} width={88} height={88} fill="#FFE9F2" />
        <Path d="M42 100 A30 30 0 0 1 102 100" stroke="#FF9DB8" strokeWidth={4} fill="none" />
        <Path d="M46 100 A26 26 0 0 1 98 100" stroke="#FFD97A" strokeWidth={4} fill="none" />
        <Path d="M50 100 A22 22 0 0 1 94 100" stroke="#BDE8CF" strokeWidth={4} fill="none" />
        <Path d="M54 100 A18 18 0 0 1 90 100" stroke="#BFD9FF" strokeWidth={4} fill="none" />
        <Path d="M28 108 Q56 94 84 106 Q100 100 116 108 L116 122 L28 122 Z" fill="#FFD3E1" />
        <Ellipse cx={50} cy={52} rx={14} ry={5} fill="#fff" />
        <Ellipse cx={96} cy={64} rx={11} ry={4} fill="#fff" />
      </G>
    );
  if (v === 'beach')
    return (
      <G>
        <Rect x={28} y={34} width={88} height={88} fill="#BDEBFF" />
        <Circle cx={98} cy={54} r={11} fill="#FFE27A" />
        <Rect x={28} y={84} width={88} height={30} fill="#55BFDC" />
        <Path d="M32 94 q6 -4 12 0 t12 0 M70 102 q6 -4 12 0 t12 0" stroke="#fff" strokeWidth={1.6} fill="none" opacity={0.8} />
        <Path d="M28 112 Q60 106 116 112 L116 122 L28 122 Z" fill="#FFE8B8" />
        <Path d="M46 114 Q48 96 52 86" stroke="#9A6A3A" strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d="M52 86 Q40 80 34 88 M52 86 Q60 78 68 84 M52 86 Q50 76 58 72" stroke="#4FB07A" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      </G>
    );
  if (v === 'snow')
    return (
      <G>
        <Rect x={28} y={34} width={88} height={88} fill="#D3E3F4" />
        <Path d="M28 100 Q56 86 84 98 Q100 92 116 100 L116 122 L28 122 Z" fill="#FFFFFF" />
        <Path d="M44 104 L54 76 L64 104 Z M52 104 L62 70 L72 104 Z M88 104 L96 80 L104 104 Z" fill="#3F7A5B" />
        <Path d="M50 84 L54 76 L58 84 Z M58 78 L62 70 L66 78 Z M92 88 L96 80 L100 88 Z" fill="#FFFFFF" />
        <Rect x={70} y={96} width={14} height={10} fill="#C9774A" />
        <Rect x={73} y={99} width={4} height={4} fill="#FFE08A" />
        {[[40, 50], [60, 64], [84, 46], [102, 70], [50, 90], [96, 58]].map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={1.8} fill="#FFFFFF" />
        ))}
      </G>
    );
  if (v === 'lavender')
    return (
      <G>
        <Rect x={28} y={34} width={88} height={88} fill="#EBDFFB" />
        <Circle cx={94} cy={66} r={11} fill="#FFE9B0" />
        <Path d="M28 84 Q60 74 116 86 L116 122 L28 122 Z" fill="#C8B4EA" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Path key={i} d={`M${36 + i * 18} 122 L${68 + (i - 2) * 6} 88`} stroke={i % 2 ? '#9A7FD0' : '#B39AE2'} strokeWidth={5 - 0.2 * i} strokeLinecap="round" />
        ))}
        <Ellipse cx={50} cy={50} rx={12} ry={4} fill="#fff" opacity={0.7} />
      </G>
    );
  if (v === 'night')
    return (
      <G>
        <Rect x={28} y={34} width={88} height={88} fill="#23265A" />
        <Circle cx={92} cy={58} r={12} fill="#FFF3C4" />
        <Circle cx={96} cy={55} r={10} fill="#23265A" opacity={0.0} />
        <Circle cx={88} cy={60} r={2} fill="#EBDDA0" />
        <Circle cx={95} cy={54} r={1.4} fill="#EBDDA0" />
        {[[40, 48], [56, 66], [72, 44], [104, 84], [46, 82], [66, 58]].map(([x, y], i) => (
          <Path key={i} d={`M${x} ${y - 3} L${x + 1} ${y - 1} L${x + 3} ${y} L${x + 1} ${y + 1} L${x} ${y + 3} L${x - 1} ${y + 1} L${x - 3} ${y} L${x - 1} ${y - 1} Z`} fill="#FFF7CC" />
        ))}
        <Path d="M28 102 Q54 86 84 100 Q100 94 116 104 L116 122 L28 122 Z" fill="#171A44" />
        <Rect x={44} y={96} width={16} height={14} fill="#2B2A5A" />
        <Rect x={48} y={100} width={4} height={4} fill="#FFD36B" />
        <Rect x={54} y={100} width={4} height={4} fill="#FFD36B" />
      </G>
    );
  if (v === 'sakura')
    return (
      <G>
        <Rect x={28} y={34} width={88} height={88} fill="#FFF0F4" />
        <Path d="M28 108 L58 70 L72 82 L86 70 L116 108 Z" fill="#C2CDE6" />
        <Path d="M50 80 L58 70 L66 78 L72 82 L64 82 Z" fill="#FFFFFF" />
        <Path d="M28 112 Q60 100 116 112 L116 122 L28 122 Z" fill="#CFE3B4" />
        <Path d="M116 40 Q96 50 84 46 Q70 52 52 44" stroke="#7B4B3A" strokeWidth={4} fill="none" strokeLinecap="round" />
        {[[110, 42], [98, 52], [86, 44], [72, 54], [60, 44], [50, 50], [92, 36], [66, 38]].map(([x, y], i) => (
          <G key={i}>
            <Circle cx={x} cy={y} r={6} fill="#FFB6C8" />
            <Circle cx={x - 1.5} cy={y - 1.5} r={2.4} fill="#FFE1EA" />
          </G>
        ))}
      </G>
    );
  return (
    <G>
      <Rect x={28} y={34} width={88} height={88} fill="#DCF3DE" />
      <Polygon_ />
      <Rect x={38} y={60} width={8} height={62} fill="#6B4A30" />
      <Circle cx={42} cy={58} r={17} fill="#4E9A62" />
      <Rect x={90} y={52} width={8} height={70} fill="#6B4A30" />
      <Circle cx={94} cy={50} r={20} fill="#3F8A55" />
      <Circle cx={68} cy={96} r={14} fill="#69B27A" />
      <Circle cx={60} cy={70} r={1.8} fill="#FFF3A0" />
      <Circle cx={76} cy={62} r={1.8} fill="#FFF3A0" />
      <Circle cx={70} cy={84} r={1.8} fill="#FFF3A0" />
      <Circle cx={106} cy={90} r={1.8} fill="#FFF3A0" />
    </G>
  );
}
const Polygon_ = () => <Path d="M50 34 L66 34 L84 122 L60 122 Z" fill="#FFFFFF" opacity={0.25} />;

/** The whole kitchen. Recipes you own sit in the glass case; owned list order decides who shows first. */

// ---------- the glass case stock (shared between the backdrop and the animated shop) ----------

const soldSet = new Set<string>();
const soldSubs = new Set<() => void>();
const pingSold = () => soldSubs.forEach((f) => f());
export const stock = {
  isSold: (id: string) => soldSet.has(id),
  take: (id: string) => {
    soldSet.add(id);
    pingSold();
  },
  put: (id: string) => {
    soldSet.delete(id);
    pingSold();
  },
};
/** Recipe ids currently missing from the case. */
export function useSold(): string[] {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    soldSubs.add(f);
    return () => {
      soldSubs.delete(f);
    };
  }, []);
  return Array.from(soldSet);
}
/** Where recipe number i sits in the case, in scene units. */
export const caseSlot = (i: number) => ({ x: 46 + (i % 5) * 67, y: (i < 5 ? 402 : 429) - 14 });
export const CASE_SIZE = 10;

export function SceneBackdrop({ theme, recipes = [], sold = [] }: { theme: ThemeDef | string; recipes?: string[]; sold?: string[] }) {
  const t = typeof theme === 'string' ? themeById(theme) : theme;
  const k = (n: string) => `${n}-${t.id}`;
  const shown = recipes.slice(0, 10);
  return (
    <G>
      <Defs>
        <LinearGradient id={k('wall')} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={t.wall} />
          <Stop offset="1" stopColor={t.wall2} />
        </LinearGradient>
        <LinearGradient id={k('top')} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id={k('glow')} cx="0.5" cy="0.5" rx="0.5" ry="0.5">
          <Stop offset="0" stopColor="#FFE9A8" stopOpacity={0.85} />
          <Stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={k('vig')} cx="0.5" cy="0.45" rx="0.75" ry="0.75">
          <Stop offset="0.55" stopColor="#3A1F10" stopOpacity={0} />
          <Stop offset="1" stopColor="#3A1F10" stopOpacity={0.22} />
        </RadialGradient>
        <RadialGradient id={k('fire')} cx="0.5" cy="0.5" rx="0.5" ry="0.5">
          <Stop offset="0" stopColor="#FFB347" stopOpacity={0.6} />
          <Stop offset="1" stopColor="#FFB347" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {/* walls and backsplash */}
      <Rect x={0} y={0} width={SCENE_W} height={KITCHEN.top} fill={`url(#${k('wall')})`} />
      <Rect x={0} y={150} width={SCENE_W} height={68} fill={t.tile} />
      {Array.from({ length: 16 }, (_, i) => (
        <Line key={`v${i}`} x1={i * 24} y1={150} x2={i * 24} y2={218} stroke={t.tileLine} strokeWidth={1.2} />
      ))}
      {[168, 186, 204].map((y) => (
        <Line key={y} x1={0} y1={y} x2={SCENE_W} y2={y} stroke={t.tileLine} strokeWidth={1.2} />
      ))}
      <Rect x={0} y={148} width={SCENE_W} height={4} fill={t.wood} opacity={0.55} />

      {/* theme trimmings along the top */}
      {t.view === 'pastel'
        ? (
          <G>
            <Path d="M0 6 Q90 22 180 8 Q270 -4 360 8" stroke="#E28CA7" strokeWidth={1.6} fill="none" />
            {Array.from({ length: 12 }, (_, i) => {
              const x = 14 + i * 30;
              const y = 8 + Math.sin(i * 0.9) * 5 + (i % 2 === 0 ? 6 : 2);
              return <Path key={i} d={`M${x - 8} ${y - 2} L${x + 8} ${y - 2} L${x} ${y + 15} Z`} fill={i % 2 ? '#FFFFFF' : '#FF9DB8'} />;
            })}
          </G>
        )
        : null}
      {t.view === 'forest'
        ? (
          <G>
            <Path d="M0 10 Q90 28 180 12 Q270 -2 360 14" stroke="#6B8E4E" strokeWidth={2} fill="none" />
            {Array.from({ length: 13 }, (_, i) => {
              const x = i * 28 + 6;
              const y = 12 + Math.sin(i * 0.85) * 6 + (i > 6 ? 0 : 4);
              return (
                <G key={i}>
                  <Circle cx={x} cy={y + 6} r={9} fill="#FFF3A0" opacity={0.35} />
                  <Circle cx={x} cy={y + 6} r={3.6} fill="#FFE46B" />
                </G>
              );
            })}
            <Path d="M0 0 Q14 30 6 70 M12 0 Q22 24 18 50" stroke="#5E9A55" strokeWidth={3} fill="none" strokeLinecap="round" />
          </G>
        )
        : null}

      {t.view === 'snow' ? (
        <G>
          <Path d="M0 8 Q90 26 180 10 Q270 -4 360 12" stroke="#3F7A5B" strokeWidth={5} fill="none" strokeLinecap="round" />
          {Array.from({ length: 13 }, (_, i) => {
            const x = i * 28 + 8;
            const y = 12 + Math.sin(i * 0.85) * 6 + (i > 6 ? 0 : 5);
            return <Circle key={i} cx={x} cy={y + 4} r={3.2} fill={i % 2 ? '#E0513F' : '#FFE46B'} />;
          })}
        </G>
      ) : null}
      {t.view === 'lavender' ? (
        <G>
          {[158, 236, 330].map((x) => (
            <G key={x}>
              <Line x1={x} y1={0} x2={x} y2={16} stroke="#8B6B47" strokeWidth={1.6} />
              {[0, 1, 2, 3].map((k) => (
                <Ellipse key={k} cx={x + (k % 2 ? 3 : -3)} cy={22 + k * 7} rx={4.6} ry={6} fill={k % 2 ? '#B79BE6' : '#9D7FD6'} />
              ))}
            </G>
          ))}
        </G>
      ) : null}
      {t.view === 'night' ? (
        <G>
          <Path d="M0 8 Q90 24 180 8 Q270 -6 360 10" stroke="#2F2A4D" strokeWidth={1.8} fill="none" />
          {Array.from({ length: 12 }, (_, i) => {
            const x = i * 31 + 10;
            const y = 8 + Math.sin(i * 0.8) * 5 + (i > 6 ? 0 : 5);
            return (
              <G key={i}>
                <Circle cx={x} cy={y + 4} r={8} fill="#FFD36B" opacity={0.3} />
                <Circle cx={x} cy={y + 4} r={3} fill="#FFE7A0" />
              </G>
            );
          })}
          {[[78, 34], [284, 28], [338, 38]].map(([x, y]) => (
            <G key={x}>
              <Line x1={x} y1={0} x2={x} y2={y - 14} stroke="#2F2A4D" strokeWidth={1.4} />
              <Circle cx={x} cy={y} r={20} fill="#FFB347" opacity={0.28} />
              <Ellipse cx={x} cy={y} rx={11} ry={13} fill="#FF9F43" />
              <Ellipse cx={x - 3} cy={y - 4} rx={4} ry={5} fill="#FFD9A0" opacity={0.7} />
              <Rect x={x - 5} y={y - 15} width={10} height={4} rx={1.5} fill="#8A4B2A" />
              <Rect x={x - 5} y={y + 11} width={10} height={4} rx={1.5} fill="#8A4B2A" />
            </G>
          ))}
        </G>
      ) : null}
      {t.view === 'sakura' ? (
        <G>
          <Path d="M360 0 Q330 6 300 24 Q282 34 250 30" stroke="#7B4B3A" strokeWidth={5} fill="none" strokeLinecap="round" />
          {[[352, 6], [334, 14], [318, 22], [304, 30], [284, 36], [262, 34], [340, 28], [322, 38]].map(([x, y], i) => (
            <G key={i}>
              <Circle cx={x} cy={y} r={8} fill="#FFB6C8" />
              <Circle cx={x - 2} cy={y - 2} r={3} fill="#FFE1EA" />
            </G>
          ))}
          <Line x1={150} y1={0} x2={150} y2={20} stroke="#7B4B3A" strokeWidth={1.4} />
          <Ellipse cx={150} cy={34} rx={13} ry={15} fill="#D8505F" />
          <Rect x={143} y={18} width={14} height={4} rx={2} fill="#7B4B3A" />
          <Rect x={143} y={46} width={14} height={4} rx={2} fill="#7B4B3A" />
          <Path d="M144 28 Q150 36 156 28 M144 36 Q150 44 156 36" stroke="#F4A5AE" strokeWidth={1.2} fill="none" />
          {[[40, 140], [70, 150], [110, 142], [240, 146], [320, 138], [180, 144]].map(([x, y], i) => (
            <Ellipse key={i} cx={x} cy={y} rx={4} ry={2.4} fill="#FFB6C8" opacity={0.7} transform={`rotate(${i * 35} ${x} ${y})`} />
          ))}
        </G>
      ) : null}

      {/* window with a view and curtains */}
      <Rect x={20} y={26} width={104} height={104} rx={9} fill={t.wood} />
      <View_ v={t.view} />
      <Rect x={70} y={34} width={4} height={88} fill={t.wood} />
      <Rect x={28} y={76} width={88} height={4} fill={t.wood} />
      <Path d="M28 34 L116 34 L28 122 Z" fill="#fff" opacity={0.12} />
      <Rect x={14} y={124} width={116} height={9} rx={4.5} fill={t.wood} />
      {t.view === 'snow' ? <Path d="M16 124 Q30 112 48 122 Q66 114 84 122 Q104 112 128 124 Z" fill="#FFFFFF" /> : null}
      <Path d="M18 24 L44 24 Q40 70 46 124 L18 124 Z" fill={t.curtain} opacity={0.92} />
      <Path d="M126 24 L100 24 Q104 70 98 124 L126 124 Z" fill={t.curtain} opacity={0.92} />
      <Rect x={14} y={21} width={116} height={5} rx={2.5} fill={t.wood} />

      {/* chalkboard menu */}
      <Rect x={142} y={44} width={100} height={62} rx={7} fill={t.wood} />
      <Rect x={148} y={50} width={88} height={50} rx={4} fill="#3F3B3E" />
      <SvgText x={192} y={72} fontSize={17} fontWeight="700" fill="#FFF6E0" textAnchor="middle" fontFamily="Gaegu, Comic Sans MS, cursive">
        Fresh today!
      </SvgText>
      <Path d="M160 80 Q168 76 176 80 T192 80 T208 80 T224 80" stroke="#FFD3E0" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Path d="M192 94 q-7 -5 -4.5 -9 q3 -3 4.5 1 q1.5 -4 4.5 -1 q2.5 4 -4.5 9 Z" fill="#FF9DB8" />

      {/* pendant lamp */}
      <Line x1={192} y1={0} x2={192} y2={18} stroke="#5A3E2B" strokeWidth={2} />
      <Ellipse cx={192} cy={42} rx={46} ry={26} fill={`url(#${k('glow')})`} />
      <Path d="M174 32 Q174 18 192 18 Q210 18 210 32 Z" fill="#F4C26A" />
      <Ellipse cx={192} cy={33} rx={18} ry={3.4} fill="#FFF3C4" />

      {/* shelf and jars */}
      <Rect x={252} y={96} width={100} height={7} rx={3.5} fill={t.wood} />
      {[
        ['#F6C6D6', 258],
        ['#FFE29A', 282],
        ['#CFE8C3', 306],
      ].map(([c, x]) => (
        <G key={String(x)}>
          <Rect x={Number(x)} y={68} width={20} height={28} rx={6} fill="#FFFFFF" opacity={0.65} />
          <Rect x={Number(x) + 2} y={78} width={16} height={16} rx={5} fill={String(c)} />
          <Rect x={Number(x) + 3} y={63} width={14} height={7} rx={3} fill={t.wood} />
        </G>
      ))}
      {t.view === 'beach' ? (
        <G>
          <Circle cx={336} cy={80} r={14} fill="#FFFFFF" />
          <Circle cx={336} cy={80} r={14} fill="none" stroke="#E8445A" strokeWidth={6} strokeDasharray="11 11" />
          <Circle cx={336} cy={80} r={6} fill={t.wall2} />
        </G>
      ) : (
        <G>
          <Path d="M334 96 L346 96 L344 82 L336 82 Z" fill="#E7A27C" />
          <Path d="M340 82 Q330 70 334 62 Q340 68 340 82 M340 82 Q350 72 346 62 Q340 68 340 82" fill="#5FA86B" />
        </G>
      )}

      {/* back counter with cabinets */}
      <Rect x={0} y={214} width={244} height={13} rx={3} fill={t.counter} />
      <Rect x={0} y={214} width={244} height={5} fill="#fff" opacity={0.35} />
      <Rect x={0} y={227} width={244} height={44} fill={t.counter2} />
      {[6, 86, 166].map((x) => (
        <G key={x}>
          <Rect x={x} y={232} width={72} height={34} rx={5} fill={t.counter} opacity={0.65} />
          <Circle cx={x + 36} cy={240} r={2.4} fill="#FFF3D6" />
        </G>
      ))}
      <Path d="M28 214 Q28 198 44 198 Q60 198 60 214 Z" fill="#FFFFFF" />
      <Rect x={26} y={210} width={36} height={4} fill="#9DC4E0" />
      <Rect x={120} y={192} width={28} height={22} rx={6} fill="#F6E8D0" />
      <Path d="M128 200 l12 0 M128 205 l12 0" stroke="#C9A878" strokeWidth={1.6} strokeLinecap="round" />
      <Ellipse cx={200} cy={206} rx={18} ry={4} fill="#fff" opacity={0.7} />
      <Path d="M184 206 Q184 184 200 184 Q216 184 216 206 Z" fill="#E9F6FB" opacity={0.7} />
      <Circle cx={200} cy={196} r={6} fill="#FF9DB8" />
      {/* a basket of fresh bread */}
      <Rect x={92} y={178} width={7} height={36} rx={3.5} fill="#E2A04C" stroke="#B9722C" strokeWidth={0.8} transform="rotate(12 95 196)" />
      <Rect x={100} y={176} width={7} height={36} rx={3.5} fill="#EBB05C" stroke="#B9722C" strokeWidth={0.8} transform="rotate(-4 103 196)" />
      <Ellipse cx={80} cy={196} rx={11} ry={8} fill="#E5A24C" stroke="#B9722C" strokeWidth={0.8} />
      <Path d="M72 194 q8 -5 16 0" stroke="#FFE4B0" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Path d="M68 214 L72 198 L112 198 L116 214 Z" fill="#C58F55" stroke="#8E5F2F" strokeWidth={1.2} />
      <Path d="M70 205 L114 205 M76 198 L74 214 M88 198 L88 214 M100 198 L102 214" stroke="#9E6B38" strokeWidth={1.1} opacity={0.7} />

      {/* oven */}
      <Rect x={288} y={146} width={18} height={30} rx={2} fill="#9A5A3A" />
      <Rect x={284} y={142} width={26} height={7} rx={3} fill="#7C4630" />
      <Path d="M242 272 L242 228 Q242 172 297 172 Q352 172 352 228 L352 272 Z" fill={t.oven} />
      <Path d="M242 272 L242 228 Q242 172 297 172 Q352 172 352 228" fill="none" stroke="#fff" strokeWidth={4} opacity={0.18} />
      {[188, 204, 220, 236, 252].map((y, r) => (
        <G key={y}>
          <Line x1={246} y1={y} x2={348} y2={y} stroke="#000" strokeOpacity={0.14} strokeWidth={1.4} />
          {[0, 1, 2, 3, 4].map((c) => (
            <Line key={c} x1={258 + c * 20 + (r % 2) * 10} y1={y} x2={258 + c * 20 + (r % 2) * 10} y2={y + 16} stroke="#000" strokeOpacity={0.14} strokeWidth={1.4} />
          ))}
        </G>
      ))}
      <Ellipse cx={297} cy={252} rx={52} ry={34} fill={`url(#${k('fire')})`} />
      <Path d="M268 272 L268 242 Q268 214 297 214 Q326 214 326 242 L326 272 Z" fill="#2E1810" />
      <Rect x={262} y={266} width={70} height={6} rx={3} fill="#5C3A28" />

      {/* kitchen floor */}
      <Rect x={0} y={KITCHEN.top} width={SCENE_W} height={96} fill={t.kitchen} />
      <Rect x={0} y={KITCHEN.top - 2} width={SCENE_W} height={6} fill={t.wood} />
      {[290, 308, 326, 344, 360].map((y) => (
        <Line key={y} x1={0} y1={y} x2={SCENE_W} y2={y} stroke="#000" strokeOpacity={0.06} strokeWidth={1.6} />
      ))}
      <Rect x={0} y={KITCHEN.top} width={SCENE_W} height={30} fill={`url(#${k('top')})`} opacity={0.5} />

      {/* the customers' counter with the glass case */}
      <Rect x={0} y={360} width={SCENE_W} height={14} fill={t.counter} />
      <Rect x={0} y={360} width={SCENE_W} height={5} fill="#fff" opacity={0.4} />
      {Array.from({ length: 9 }, (_, i) => (
        <Rect key={i} x={236 + i * 14} y={i % 2 ? 360 : 367} width={14} height={7} fill={t.view === 'night' ? '#B45A8E' : '#E0513F'} opacity={0.85} />
      ))}
      <Rect x={12} y={374} width={336} height={58} rx={9} fill="#FFF7E8" />
      <Rect x={16} y={377} width={328} height={25} rx={4} fill="#FFFFFF" opacity={0.55} />
      <Rect x={16} y={404} width={328} height={25} rx={4} fill="#FFFFFF" opacity={0.4} />
      <Rect x={16} y={402} width={328} height={3} fill="#E8D5B7" />
      <Rect x={16} y={429} width={328} height={3} fill="#E8D5B7" />
      {shown.map((id, i) => {
        const r = recipeById(id);
        if (!r || sold.includes(id)) return null;
        const row = Math.floor(i / 5);
        const col = i % 5;
        const cx = 46 + col * 67;
        const base = row === 0 ? 402 : 429;
        return (
          <G key={id}>
            <Ellipse cx={cx} cy={base - 0.5} rx={18} ry={2.8} fill="#6B4A2E" opacity={0.22} />
            <G transform={`translate(${cx - 18} ${base - 27}) scale(0.75)`}>
              <r.Art />
            </G>
          </G>
        );
      })}
      <Path d="M18 376 L60 376 L30 432 L18 432 Z" fill="#fff" opacity={0.28} />
      <Path d="M84 376 L100 376 L70 432 L54 432 Z" fill="#fff" opacity={0.18} />
      <Rect x={12} y={374} width={336} height={58} rx={9} fill="none" stroke={t.wood} strokeWidth={3} />
      <Rect x={0} y={432} width={SCENE_W} height={30} fill={t.counter2} />
      {[10, 126, 242].map((x) => (
        <Rect key={x} x={x} y={438} width={108} height={18} rx={5} fill={t.counter} opacity={0.6} />
      ))}

      {/* the shop floor */}
      <Rect x={0} y={462} width={SCENE_W} height={38} fill={t.floorA} />
      {Array.from({ length: 3 }, (_, r) =>
        Array.from({ length: 14 }, (_, c) => ((r + c) % 2 === 0 ? <Rect key={`${r}-${c}`} x={c * 28 - (r % 2) * 14} y={462 + r * 13} width={28} height={13} fill={t.floorB} opacity={0.55} /> : null))
      )}
      <Rect x={0} y={460} width={SCENE_W} height={4} fill={t.wood} opacity={0.6} />
      {/* warm painted light */}
      <Path d="M112 34 L156 34 L246 300 L130 300 Z" fill={t.view === 'night' ? '#BFC8FF' : '#FFF1C8'} opacity={t.view === 'night' ? 0.1 : 0.2} />
      <Path d="M70 34 L96 34 L170 300 L112 300 Z" fill={t.view === 'night' ? '#BFC8FF' : '#FFF1C8'} opacity={t.view === 'night' ? 0.08 : 0.14} />
      <Rect x={0} y={0} width={SCENE_W} height={SCENE_H} fill={`url(#${k('vig')})`} />
    </G>
  );
}

/** A small picture of a theme for the shop. */
export function ThemePreview({ id, width = 120 }: { id: string; width?: number }) {
  return (
    <Svg width={width} height={(width * 462) / 360} viewBox="0 0 360 462">
      <SceneBackdrop theme={id} recipes={[]} />
    </Svg>
  );
}
