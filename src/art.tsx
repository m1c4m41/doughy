// Hand-drawn SVG art: the otter, the whale, shells and city decorations.
import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

// ---------- shells and pearls ----------

export function ShellArt() {
  // drawn in a 48 x 46 box
  return (
    <G>
      <Path d="M24 43 L4 19 Q2 6 24 3 Q46 6 44 19 Z" fill="#FFC6D6" stroke="#F58BA8" strokeWidth={1.6} strokeLinejoin="round" />
      <Path d="M24 43 L9 14 M24 43 L16 7 M24 43 L24 4 M24 43 L32 7 M24 43 L39 14" stroke="#F9A5BC" strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M17 43 H31 L29 46 H19 Z" fill="#F9A5BC" />
      <Ellipse cx={15} cy={13} rx={4} ry={2} fill="#fff" opacity={0.6} transform="rotate(-30 15 13)" />
    </G>
  );
}

export function Shell({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 46) / 48} viewBox="0 0 48 46">
      <ShellArt />
    </Svg>
  );
}

export function Pearl({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id="pearlg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#D9D2F2" />
        </LinearGradient>
      </Defs>
      <Circle cx={12} cy={12} r={9.5} fill="url(#pearlg)" stroke="#CFC6EE" strokeWidth={1.2} />
      <Ellipse cx={8.6} cy={8.4} rx={3} ry={2} fill="#fff" opacity={0.9} transform="rotate(-35 8.6 8.4)" />
    </Svg>
  );
}

// ---------- the otter (soft 3D look: smooth shading, no outlines) ----------

type Mood = 'happy' | 'sleepy';

export function OtterArt({ bag = false, shells = true, mood = 'happy' }: { bag?: boolean; shells?: boolean; mood?: Mood }) {
  // drawn in a 130 x 100 box: a smooth torpedo body, head up and to the right, like the game's seal
  return (
    <G>
      <Defs>
        <LinearGradient id="ot-body" x1="0.1" y1="0" x2="0.9" y2="1">
          <Stop offset="0" stopColor="#FFF1F8" />
          <Stop offset="0.5" stopColor="#FFD3E8" />
          <Stop offset="1" stopColor="#F7A8CC" />
        </LinearGradient>
        <LinearGradient id="ot-dark" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFC2DC" />
          <Stop offset="1" stopColor="#F28DB8" />
        </LinearGradient>
        <RadialGradient id="ot-shine" cx="0.5" cy="0.5" rx="0.5" ry="0.5">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.8} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="ot-shade" cx="0.5" cy="0.5" rx="0.5" ry="0.5">
          <Stop offset="0" stopColor="#E070A4" stopOpacity={0.45} />
          <Stop offset="1" stopColor="#E070A4" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <G transform="rotate(-10 64 56)">
        <Ellipse cx={62} cy={96} rx={44} ry={4.5} fill="#3B2A5A" opacity={0.1} />
        {/* tail flukes */}
        <Path d="M30 68 C18 70 8 80 4 94 C14 92 24 86 34 78 Z" fill="url(#ot-dark)" />
        <Path d="M34 72 C28 82 28 92 34 98 C42 92 44 82 40 72 Z" fill="url(#ot-dark)" opacity={0.9} />
        {/* one smooth body: slim at the tail, round head, gently upturned snout */}
        <Path d="M26 70 C28 48 58 34 86 34 C106 34 120 42 124 52 C126 60 120 66 110 68 C94 74 72 86 48 84 C34 82 25 78 26 70 Z" fill="url(#ot-body)" />
        {/* the cheek and back catch the light, the belly side falls into soft shade */}
        <Ellipse cx={76} cy={42} rx={36} ry={9} fill="url(#ot-shine)" />
        <Ellipse cx={104} cy={46} rx={13} ry={7} fill="url(#ot-shine)" opacity={0.8} />
        <Ellipse cx={58} cy={80} rx={34} ry={8} fill="url(#ot-shade)" />
        {/* small ear */}
        <Ellipse cx={92} cy={40} rx={4.4} ry={3.4} fill="#F5A8CA" />
        {/* tiny square eye, nose and whiskers */}
        {mood === 'happy' ? (
          <Rect x={103} y={46} width={7.5} height={8} rx={1.6} fill="#1E1A24" />
        ) : (
          <Path d="M102 51 Q107 55 112 51" stroke="#1E1A24" strokeWidth={2.2} fill="none" strokeLinecap="round" />
        )}
        <Ellipse cx={123.4} cy={52} rx={2.6} ry={2.2} fill="#E8528E" />
        <Path d="M116 62 Q121 63 124 60" stroke="#E8528E" strokeWidth={1.2} fill="none" strokeLinecap="round" />
        <Path d="M118 57 L129 55 M118 59 L130 60 M117 61 L128 65" stroke="#E8528E" strokeWidth={0.8} opacity={0.8} strokeLinecap="round" />
        {/* side flipper */}
        <Path d="M46 66 C38 70 36 84 44 90 C54 92 66 88 70 78 C66 66 56 62 46 66 Z" fill="url(#ot-dark)" />
        <Ellipse cx={52} cy={72} rx={7} ry={3} fill="url(#ot-shine)" opacity={0.7} />
        {shells && (
          <G transform="translate(66 62) scale(0.52)">
            <ShellArt />
          </G>
        )}
        {bag && (
          <G>
            <Path d="M52 48 Q70 40 92 46" stroke="#F5C9A6" strokeWidth={3} fill="none" strokeLinecap="round" />
            <Rect x={36} y={56} width={20} height={17} rx={6} fill="#FFD7BC" />
            <Rect x={36} y={56} width={20} height={6.5} rx={4} fill="#FFEBDC" />
            <Circle cx={46} cy={66} r={2.2} fill="#F5C26B" />
          </G>
        )}
      </G>
    </G>
  );
}

export function Otter({ size = 110, bag = false, shells = true, mood = 'happy' }: { size?: number; bag?: boolean; shells?: boolean; mood?: Mood }) {
  return (
    <Svg width={size} height={(size * 100) / 130} viewBox="0 0 130 100">
      <OtterArt bag={bag} shells={shells} mood={mood} />
    </Svg>
  );
}

// ---------- the whale (a soft humpback) ----------

export function Whale({ size = 170 }: { size?: number }) {
  // drawn in a 200 x 124 box, facing left
  return (
    <Svg width={size} height={(size * 124) / 200} viewBox="0 0 200 124">
      <Defs>
        <LinearGradient id="wh-back" x1="0" y1="0" x2="0.4" y2="1">
          <Stop offset="0" stopColor="#5A6FA8" />
          <Stop offset="0.6" stopColor="#35457A" />
          <Stop offset="1" stopColor="#27345F" />
        </LinearGradient>
        <LinearGradient id="wh-belly" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#CFE0F3" />
        </LinearGradient>
        <LinearGradient id="wh-fin" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#BFD4EE" />
        </LinearGradient>
        <RadialGradient id="wh-shine" cx="0.5" cy="0.5" rx="0.5" ry="0.5">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.4} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {/* spout */}
      <Circle cx={60} cy={12} r={4.6} fill="#EAF6FF" opacity={0.9} />
      <Circle cx={72} cy={6} r={3} fill="#EAF6FF" opacity={0.8} />
      <Circle cx={50} cy={4} r={2.4} fill="#EAF6FF" opacity={0.7} />
      {/* body */}
      <Path d="M12 66 C8 44 32 30 68 30 C110 30 148 44 174 62 C182 56 190 46 198 34 C200 52 194 64 186 70 C192 76 198 88 196 100 C186 96 178 88 174 82 C148 100 100 106 66 100 C32 94 14 84 12 66 Z" fill="url(#wh-back)" />
      {/* white belly with throat grooves */}
      <Path d="M14 70 C30 90 70 100 112 96 C138 94 160 86 174 80 C150 102 100 108 66 102 C32 96 16 86 14 70 Z" fill="url(#wh-belly)" />
      <Path d="M26 78 C46 90 76 94 104 90 M32 84 C52 94 80 98 110 94 M40 90 C58 98 84 101 112 98" stroke="#B9CBE6" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.9} />
      {/* mouth line */}
      <Path d="M13 70 C34 82 56 82 76 76" stroke="#E9F1FB" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.9} />
      {/* head bumps */}
      <Circle cx={30} cy={48} r={1.6} fill="#7F93C6" />
      <Circle cx={38} cy={44} r={1.6} fill="#7F93C6" />
      <Circle cx={22} cy={54} r={1.5} fill="#7F93C6" />
      {/* flipper */}
      <Path d="M82 86 C92 102 108 118 132 122 C134 108 118 92 104 80 Z" fill="url(#wh-fin)" />
      <Path d="M82 86 C92 102 108 118 132 122" stroke="#27345F" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      <Circle cx={108} cy={104} r={2.2} fill="#27345F" opacity={0.6} />
      <Circle cx={118} cy={112} r={1.8} fill="#27345F" opacity={0.6} />
      {/* soft light and the tiny square eye */}
      <Ellipse cx={70} cy={42} rx={40} ry={11} fill="url(#wh-shine)" />
      <Rect x={30} y={56} width={7} height={7.5} rx={1.8} fill="#141A33" />
      <Rect x={32} y={57.2} width={2.2} height={2.2} rx={0.8} fill="#fff" opacity={0.8} />
    </Svg>
  );
}

// ---------- decorations (each drawn in a 100 x 100 box, standing on y = 100) ----------

type DecorArt = () => React.ReactElement;

// Soft 3D look: smooth gradients, a light spot on top, a gentle shadow on the sand, no outlines.
const Shadow = ({ w = 28 }: { w?: number }) => <Ellipse cx={50} cy={100} rx={w} ry={5} fill="#B98A5E" opacity={0.28} />;
const Gloss = ({ x, y, rx = 6, ry = 3, r = 0 }: { x: number; y: number; rx?: number; ry?: number; r?: number }) => (
  <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.55} transform={`rotate(${r} ${x} ${y})`} />
);
const grad = (id: string, a: string, b: string) => (
  <LinearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
    <Stop offset="0" stopColor={a} />
    <Stop offset="1" stopColor={b} />
  </LinearGradient>
);

const Coral: DecorArt = () => (
  <G>
    <Defs>{grad('d-coral', '#FFC2D4', '#F07BA2')}</Defs>
    <Shadow />
    <Path d="M50 100 L50 52 M50 82 Q30 76 28 54 M50 70 Q72 62 74 38 M50 58 Q40 40 44 24 M28 54 Q22 46 24 34" stroke="url(#d-coral)" strokeWidth={11} strokeLinecap="round" fill="none" />
    <Circle cx={44} cy={22} r={7} fill="#FFD9E4" />
    <Circle cx={74} cy={36} r={7} fill="#FFD9E4" />
    <Circle cx={24} cy={32} r={6.5} fill="#FFD9E4" />
    <Gloss x={42} y={19} rx={3} ry={2} />
    <Gloss x={72} y={33} rx={3} ry={2} />
    <Gloss x={46} y={62} rx={2} ry={9} r={8} />
  </G>
);

const Seaweed: DecorArt = () => (
  <G>
    <Defs>{grad('d-sw', '#B7F0CF', '#5CC091')}</Defs>
    <Shadow w={30} />
    <Path d="M30 100 Q18 80 32 60 Q46 40 30 20" stroke="url(#d-sw)" strokeWidth={11} fill="none" strokeLinecap="round" />
    <Path d="M50 100 Q64 78 48 55 Q36 35 52 10" stroke="#C6F5DA" strokeWidth={11} fill="none" strokeLinecap="round" />
    <Path d="M70 100 Q58 82 72 66 Q84 50 70 34" stroke="url(#d-sw)" strokeWidth={11} fill="none" strokeLinecap="round" />
    <Path d="M52 92 Q60 76 48 56" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.5} />
  </G>
);

const Starfish: DecorArt = () => (
  <G>
    <Defs>{grad('d-star', '#FFDAB8', '#FF9F76')}</Defs>
    <Shadow w={24} />
    <Path d="M50 48 Q54 62 58 66 Q70 66 76 66 Q68 76 62 80 Q64 90 66 98 Q56 92 50 88 Q44 92 34 98 Q36 90 38 80 Q32 76 24 66 Q30 66 42 66 Q46 62 50 48 Z" fill="url(#d-star)" strokeLinejoin="round" stroke="url(#d-star)" strokeWidth={6} />
    <Gloss x={46} y={62} rx={5} ry={2.4} r={-30} />
    <Rect x={44} y={72} width={4.6} height={5} rx={1.4} fill="#4A3446" />
    <Rect x={54} y={72} width={4.6} height={5} rx={1.4} fill="#4A3446" />
    <Path d="M48 82 Q51 85 54 82" stroke="#4A3446" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    <Circle cx={42} cy={80} r={2.6} fill="#FF8FA8" opacity={0.6} />
    <Circle cx={60} cy={80} r={2.6} fill="#FF8FA8" opacity={0.6} />
  </G>
);

const Fish: DecorArt = () => (
  <G>
    <Defs>
      {grad('d-f1', '#FFC9A0', '#FF8F66')}
      {grad('d-f2', '#CFF5E4', '#7FD8B4')}
    </Defs>
    <Path d="M16 34 Q6 24 10 20 Q22 26 24 34 Q22 42 10 48 Q6 44 16 34 Z" fill="#FF8F66" />
    <Ellipse cx={44} cy={34} rx={26} ry={17} fill="url(#d-f1)" />
    <Path d="M34 18 Q42 8 52 20 Q44 22 34 18 Z" fill="#FF8F66" />
    <Gloss x={40} y={24} rx={13} ry={4} r={-6} />
    <Rect x={58} y={27} width={6} height={6.5} rx={1.6} fill="#3B2A48" />
    <Path d="M66 40 Q62 43 58 41" stroke="#3B2A48" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    <Path d="M52 70 Q46 64 48 60 Q58 64 60 70 Q58 76 48 80 Q46 76 52 70 Z" fill="#5FC79C" />
    <Ellipse cx={72} cy={70} rx={20} ry={12} fill="url(#d-f2)" transform="translate(-2 0)" />
    <Gloss x={68} y={64} rx={9} ry={3} />
    <Rect x={80} y={65} width={4.6} height={5} rx={1.4} fill="#2F4A44" />
    <Circle cx={82} cy={20} r={3.4} fill="#fff" opacity={0.6} />
    <Circle cx={90} cy={12} r={2.2} fill="#fff" opacity={0.6} />
  </G>
);

const Chest: DecorArt = () => (
  <G>
    <Defs>
      {grad('d-ch1', '#F2CBA0', '#C98E5C')}
      {grad('d-ch2', '#FFE7BC', '#E7B87E')}
      {grad('d-gold', '#FFF1A8', '#E8B83C')}
    </Defs>
    <Shadow w={34} />
    <Rect x={16} y={58} width={68} height={38} rx={10} fill="url(#d-ch1)" />
    <Path d="M16 62 Q16 30 50 30 Q84 30 84 62 Z" fill="url(#d-ch2)" />
    <Rect x={44} y={30} width={12} height={66} fill="url(#d-gold)" />
    <Circle cx={50} cy={64} r={7.5} fill="url(#d-gold)" />
    <Circle cx={50} cy={64} r={2.4} fill="#C99A2E" />
    <Gloss x={32} y={42} rx={11} ry={3.4} r={-18} />
    <Circle cx={30} cy={32} r={5} fill="url(#d-gold)" />
    <Circle cx={66} cy={30} r={4.4} fill="url(#d-gold)" />
    <Path d="M82 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#FFF7C8" />
    <Path d="M12 38 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 z" fill="#FFF7C8" />
  </G>
);

const Lantern: DecorArt = () => (
  <G>
    <Defs>
      <RadialGradient id="d-glow" cx="0.5" cy="0.5" rx="0.5" ry="0.5">
        <Stop offset="0" stopColor="#FFF3B0" stopOpacity={0.9} />
        <Stop offset="1" stopColor="#FFF3B0" stopOpacity={0} />
      </RadialGradient>
      {grad('d-lamp', '#FFF6C4', '#FFC95E')}
      {grad('d-pole', '#E2D6FA', '#A99BDD')}
    </Defs>
    <Shadow w={20} />
    <Circle cx={50} cy={38} r={38} fill="url(#d-glow)" />
    <Rect x={46} y={52} width={8} height={46} rx={4} fill="url(#d-pole)" />
    <Ellipse cx={50} cy={98} rx={16} ry={5} fill="url(#d-pole)" />
    <Rect x={36} y={18} width={28} height={36} rx={13} fill="url(#d-lamp)" />
    <Rect x={40} y={12} width={20} height={9} rx={4.5} fill="url(#d-pole)" />
    <Gloss x={44} y={28} rx={4} ry={8} r={10} />
    <Circle cx={50} cy={38} r={5} fill="#fff" opacity={0.8} />
  </G>
);

const Jelly: DecorArt = () => (
  <G>
    <Defs>{grad('d-jl', '#F2E8FF', '#C7B2F5')}</Defs>
    <Path d="M50 70 Q46 82 52 94 M38 68 Q32 80 36 90 M62 68 Q68 80 64 90" stroke="#D5C4F8" strokeWidth={4} fill="none" strokeLinecap="round" />
    <Path d="M18 62 Q18 14 50 14 Q82 14 82 62 Q72 70 62 62 Q50 74 38 62 Q28 70 18 62 Z" fill="url(#d-jl)" opacity={0.95} />
    <Gloss x={36} y={30} rx={11} ry={5} r={-28} />
    <Rect x={38} y={44} width={5} height={6} rx={1.6} fill="#4A3A68" />
    <Rect x={57} y={44} width={5} height={6} rx={1.6} fill="#4A3A68" />
    <Path d="M45 53 Q50 57 55 53" stroke="#4A3A68" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    <Circle cx={31} cy={52} r={4.4} fill="#FFA9C6" opacity={0.6} />
    <Circle cx={69} cy={52} r={4.4} fill="#FFA9C6" opacity={0.6} />
  </G>
);

const ShellHouse: DecorArt = () => (
  <G>
    <Defs>{grad('d-sh', '#FFE0EA', '#F59CBB')}</Defs>
    <Shadow w={38} />
    <Path d="M50 98 L10 56 Q6 22 50 14 Q94 22 90 56 Z" fill="url(#d-sh)" />
    <Path d="M50 98 L20 50 M50 98 L34 26 M50 98 L50 16 M50 98 L66 26 M50 98 L80 50" stroke="#F7A9C4" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
    <Gloss x={32} y={32} rx={9} ry={4} r={-38} />
    <Path d="M40 98 Q40 74 50 74 Q60 74 60 98 Z" fill="#B97A8E" />
    <Path d="M43 98 Q43 78 50 78 Q57 78 57 98 Z" fill="#8E5870" />
    <Circle cx={55} cy={90} r={1.6} fill="#FFE6A8" />
    <Path d="M84 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#FFF7C8" />
  </G>
);

const Castle: DecorArt = () => (
  <G>
    <Defs>
      {grad('d-ca', '#E9E2FF', '#B7A8EA')}
      {grad('d-roof', '#FFD3E6', '#F08FB6')}
    </Defs>
    <Shadow w={40} />
    <Rect x={8} y={54} width={22} height={44} rx={3} fill="url(#d-ca)" />
    <Rect x={70} y={54} width={22} height={44} rx={3} fill="url(#d-ca)" />
    <Rect x={30} y={34} width={40} height={64} rx={3} fill="url(#d-ca)" />
    <Path d="M4 56 L19 28 L34 56 Z" fill="url(#d-roof)" />
    <Path d="M66 56 L81 28 L96 56 Z" fill="url(#d-roof)" />
    <Path d="M26 36 L50 -2 L74 36 Z" fill="url(#d-roof)" />
    <Path d="M50 -2 L50 -14 L62 -9 L50 -5" fill="#FFF0A0" />
    <Path d="M42 98 Q42 76 50 76 Q58 76 58 98 Z" fill="#8F7FCB" />
    <Circle cx={50} cy={50} r={5} fill="#FFF3B8" />
    <Rect x={16} y={66} width={6} height={9} rx={3} fill="#FFF3B8" />
    <Rect x={78} y={66} width={6} height={9} rx={3} fill="#FFF3B8" />
    <Gloss x={38} y={46} rx={3} ry={12} r={0} />
    <Gloss x={20} y={36} rx={5} ry={2} r={-40} />
  </G>
);

export type DecorDef = { id: string; name: string; cost: number; Art: DecorArt };

/** Cheap things first. Which ones float is decided in types.ts (FLOATING_DECOR). */
export const DECOR: DecorDef[] = [
  { id: 'coral', name: 'Pink Coral', cost: 2, Art: Coral },
  { id: 'seaweed', name: 'Seaweed Patch', cost: 2, Art: Seaweed },
  { id: 'starfish', name: 'Happy Starfish', cost: 3, Art: Starfish },
  { id: 'fish', name: 'Fish Friends', cost: 4, Art: Fish },
  { id: 'chest', name: 'Treasure Chest', cost: 5, Art: Chest },
  { id: 'lantern', name: 'Glow Lantern', cost: 6, Art: Lantern },
  { id: 'jelly', name: 'Jelly Buddy', cost: 8, Art: Jelly },
  { id: 'shellhouse', name: 'Shell House', cost: 12, Art: ShellHouse },
  { id: 'castle', name: 'Pastel Castle', cost: 20, Art: Castle },
];

export const decorById = (id: string | null) => DECOR.find((d) => d.id === id);

export function DecorIcon({ id, size = 64 }: { id: string; size?: number }) {
  const d = decorById(id);
  if (!d) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 106">
      <d.Art />
    </Svg>
  );
}

// ---------- the underwater scene ----------

export const SCENE_W = 360;
export const SCENE_H = 500;

/** Where each of the 8 decoration spots sits in the scene (x center, y on the sand, scale). */
export const SLOT_POS: { x: number; y: number; s: number }[] = [
  { x: 40, y: 452, s: 0.78 },
  { x: 100, y: 466, s: 0.74 },
  { x: 160, y: 474, s: 0.84 },
  { x: 220, y: 474, s: 0.84 },
  { x: 280, y: 466, s: 0.74 },
  { x: 328, y: 452, s: 0.78 },
  { x: 76, y: 250, s: 0.9 },
  { x: 292, y: 205, s: 0.9 },
];

/** A bushy clump of coral, drawn in a 70 x 80 box with its base at the bottom middle. */
function Cluster({ x, y, s = 1, a, b, c }: { x: number; y: number; s?: number; a: string; b: string; c: string }) {
  return (
    <G transform={`translate(${x - 35 * s} ${y - 80 * s}) scale(${s})`}>
      <Path d="M35 80 Q30 56 14 40 M35 80 Q36 50 34 22 M35 80 Q42 58 58 36" stroke={a} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Path d="M24 56 Q16 52 10 56 M46 54 Q54 48 62 52 M34 40 Q28 32 24 24" stroke={a} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Circle cx={14} cy={38} r={6} fill={b} />
      <Circle cx={34} cy={20} r={7} fill={b} />
      <Circle cx={58} cy={34} r={6} fill={b} />
      <Circle cx={12} cy={36} r={2} fill="#fff" opacity={0.7} />
      <Circle cx={32} cy={17} r={2.4} fill="#fff" opacity={0.7} />
      <Circle cx={56} cy={32} r={2} fill="#fff" opacity={0.7} />
      <Path d="M44 80 Q38 64 48 58 Q58 64 54 80 Z" fill={c} opacity={0.9} />
      <Ellipse cx={35} cy={80} rx={26} ry={5} fill="#000" opacity={0.08} />
    </G>
  );
}

export function SceneBackdrop({ reef = 6 }: { reef?: number }) {
  return (
    <G>
      <Defs>
        <LinearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#9887EE" />
          <Stop offset="0.3" stopColor="#6FA3EB" />
          <Stop offset="0.62" stopColor="#5DC2E6" />
          <Stop offset="1" stopColor="#8FE0D8" />
        </LinearGradient>
        <LinearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="rock" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E6E1F8" />
          <Stop offset="0.6" stopColor="#BDB4E4" />
          <Stop offset="1" stopColor="#9488CC" />
        </LinearGradient>
        <LinearGradient id="sandg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF0D9" />
          <Stop offset="1" stopColor="#F3D3AE" />
        </LinearGradient>
        <LinearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7C8FE8" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#6CC3E4" stopOpacity={0.1} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={SCENE_W} height={SCENE_H} fill="url(#water)" />
      <Polygon points="30,0 96,0 170,380 50,380" fill="url(#ray)" />
      <Polygon points="140,0 190,0 280,380 190,380" fill="url(#ray)" opacity={0.7} />
      <Polygon points="236,0 292,0 372,380 300,380" fill="url(#ray)" opacity={0.55} />
      {/* faraway hills and a hazy castle */}
      <Path d="M0 360 Q50 300 110 340 Q170 290 240 336 Q300 296 360 330 L360 470 L0 470 Z" fill="url(#hill)" />
      <G opacity={0.28} transform="translate(238 250)">
        <Rect x={0} y={30} width={14} height={60} fill="#C9C0F2" />
        <Rect x={18} y={10} width={22} height={80} fill="#C9C0F2" />
        <Rect x={44} y={34} width={14} height={56} fill="#C9C0F2" />
        <Polygon points="-4,30 7,10 18,30" fill="#F2B8D8" />
        <Polygon points="16,10 29,-14 42,10" fill="#F2B8D8" />
        <Polygon points="40,34 51,14 62,34" fill="#F2B8D8" />
      </G>
      {/* the big rock the otter sits on */}
      <G>
        <Path d="M96 452 Q92 380 124 330 Q140 296 168 290 Q196 284 214 304 Q246 332 262 384 Q272 424 268 452 Z" fill="url(#rock)" />
        <Path d="M168 290 Q196 284 214 304 Q226 318 234 338 Q200 322 168 332 Q146 336 128 350 Q140 298 168 290 Z" fill="#fff" opacity={0.35} />
        <Path d="M150 452 Q146 410 172 396 Q198 392 210 410 Q220 430 216 452 Z" fill="#6E63B4" opacity={0.55} />
        <Path d="M160 452 Q158 424 176 414 Q196 410 204 424 Q210 438 206 452 Z" fill="#CFF5F0" opacity={0.7} />
        <Ellipse cx={182} cy={300} rx={20} ry={5} fill="#fff" opacity={0.45} />
        <Path d="M118 360 Q130 350 140 358 M236 372 Q246 364 254 372" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.5} fill="none" />
      </G>
      {/* reef around the rock */}
      {[
        { x: 92, y: 430, s: 0.9, a: "#FF9FBD", b: "#FFD0DF", c: "#FFB7D0" },
        { x: 128, y: 450, s: 0.7, a: "#7EDDB8", b: "#BDF2D9", c: "#9AE8C6" },
        { x: 262, y: 438, s: 0.95, a: "#FFC88E", b: "#FFE3C0", c: "#FFD7A8" },
        { x: 300, y: 452, s: 0.7, a: "#B7A6F5", b: "#DAD0FB", c: "#C9BCF8" },
        { x: 36, y: 470, s: 0.75, a: "#7CCBF0", b: "#C2E8FB", c: "#A4DCF6" },
        { x: 332, y: 470, s: 0.8, a: "#FF9FBD", b: "#FFD0DF", c: "#FFB7D0" },
      ].slice(0, reef).map((c, i) => <Cluster key={i} {...c} />)}
      {/* sand */}
      <Path d="M0 462 Q60 446 130 460 Q200 474 270 458 Q320 448 360 460 L360 500 L0 500 Z" fill="url(#sandg)" />
      <Path d="M0 486 Q70 474 150 486 Q230 498 300 484 Q336 478 360 484 L360 500 L0 500 Z" fill="#F0CCA4" opacity={0.7} />
      <Circle cx={24} cy={488} r={3} fill="#fff" opacity={0.7} />
      <Circle cx={196} cy={492} r={2.5} fill="#fff" opacity={0.7} />
      <Circle cx={338} cy={486} r={3} fill="#fff" opacity={0.7} />
    </G>
  );
}

// ---------- swimming friends (used by the animated layer) ----------

export function FishArt({ body = '#FFB27A', fin = '#FF8F66', belly = '#FFE3C8' }: { body?: string; fin?: string; belly?: string }) {
  // drawn in a 64 x 40 box, facing right
  return (
    <G>
      <Path d="M8 20 Q-2 8 2 4 Q16 10 18 20 Q16 30 2 36 Q-2 32 8 20 Z" fill={fin} />
      <Ellipse cx={34} cy={20} rx={26} ry={16} fill={body} />
      <Path d="M12 24 Q34 38 58 24 Q50 34 34 36 Q20 36 12 24 Z" fill={belly} opacity={0.85} />
      <Path d="M26 6 Q34 -2 44 8 Q36 10 26 6 Z" fill={fin} />
      <Path d="M30 24 Q36 32 44 26 Q40 22 30 24 Z" fill={fin} opacity={0.9} />
      <Ellipse cx={30} cy={11} rx={12} ry={4} fill="#fff" opacity={0.4} />
      <Circle cx={48} cy={17} r={4.4} fill="#3B3157" />
      <Circle cx={49.6} cy={15.4} r={1.6} fill="#fff" />
      <Path d="M56 24 Q52 27 48 25" stroke="#3B3157" strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </G>
  );
}

export function JellyArt() {
  // drawn in a 50 x 70 box
  return (
    <G>
      <Path d="M25 56 Q22 64 26 70 M17 54 Q13 62 16 68 M33 54 Q37 62 34 68" stroke="#D9C8FA" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <Path d="M3 38 Q3 6 25 6 Q47 6 47 38 Q40 44 33 38 Q25 46 17 38 Q10 44 3 38 Z" fill="#E4D6FC" opacity={0.92} />
      <Ellipse cx={17} cy={16} rx={7} ry={3.4} fill="#fff" opacity={0.65} transform="rotate(-25 17 16)" />
      <Circle cx={19} cy={28} r={2} fill="#4A3A68" />
      <Circle cx={31} cy={28} r={2} fill="#4A3A68" />
      <Path d="M22 33 Q25 36 28 33" stroke="#4A3A68" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Circle cx={13} cy={31} r={3} fill="#FFB8D0" opacity={0.7} />
      <Circle cx={37} cy={31} r={3} fill="#FFB8D0" opacity={0.7} />
    </G>
  );
}

export function TurtleArt() {
  // drawn in a 90 x 56 box, facing right
  return (
    <G>
      <Ellipse cx={26} cy={44} rx={12} ry={6} fill="#9ADFB8" transform="rotate(20 26 44)" />
      <Ellipse cx={60} cy={44} rx={12} ry={6} fill="#9ADFB8" transform="rotate(-20 60 44)" />
      <Ellipse cx={14} cy={16} rx={14} ry={6} fill="#9ADFB8" transform="rotate(-28 14 16)" />
      <Path d="M8 34 Q8 6 42 6 Q76 6 76 34 Q76 42 42 42 Q8 42 8 34 Z" fill="#7CCFA3" />
      <Path d="M24 14 L42 8 L60 14 L58 30 L42 36 L26 30 Z" fill="#B8EBD0" opacity={0.7} />
      <Path d="M42 8 V36 M24 14 L58 30 M60 14 L26 30" stroke="#7CCFA3" strokeWidth={1.6} fill="none" />
      <Path d="M74 22 Q88 20 88 30 Q86 38 74 34 Z" fill="#9ADFB8" />
      <Circle cx={82} cy={26} r={2.2} fill="#3B3157" />
      <Ellipse cx={34} cy={10} rx={14} ry={3} fill="#fff" opacity={0.4} />
    </G>
  );
}
