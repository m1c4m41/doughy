// Hand-drawn SVG art: the otter, the whale, shells and city decorations.
import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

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

// ---------- the otter ----------

type Mood = 'happy' | 'sleepy';

export function OtterArt({ bag = false, shells = true, mood = 'happy' }: { bag?: boolean; shells?: boolean; mood?: Mood }) {
  // drawn in a 120 x 132 box
  return (
    <G>
      {/* tail */}
      <Path d="M84 104 Q114 104 110 128 Q96 124 82 112 Z" fill="#A67856" />
      {/* body */}
      <Ellipse cx={60} cy={94} rx={29} ry={31} fill="#B98A6B" />
      <Ellipse cx={60} cy={100} rx={18} ry={23} fill="#F6E3CF" />
      {/* feet */}
      <Ellipse cx={46} cy={122} rx={11} ry={6} fill="#A67856" />
      <Ellipse cx={74} cy={122} rx={11} ry={6} fill="#A67856" />
      {/* head */}
      <Circle cx={60} cy={48} r={31} fill="#B98A6B" />
      <Circle cx={33} cy={25} r={8.5} fill="#A67856" />
      <Circle cx={33} cy={25} r={4.2} fill="#F2B8B0" />
      <Circle cx={87} cy={25} r={8.5} fill="#A67856" />
      <Circle cx={87} cy={25} r={4.2} fill="#F2B8B0" />
      {/* muzzle */}
      <Ellipse cx={60} cy={59} rx={21} ry={15} fill="#F6E3CF" />
      {/* eyes */}
      {mood === 'happy' ? (
        <>
          <Ellipse cx={47} cy={45} rx={4.6} ry={5.6} fill="#3E2F3A" />
          <Circle cx={48.7} cy={43} r={1.7} fill="#fff" />
          <Ellipse cx={73} cy={45} rx={4.6} ry={5.6} fill="#3E2F3A" />
          <Circle cx={74.7} cy={43} r={1.7} fill="#fff" />
        </>
      ) : (
        <>
          <Path d="M42 46 Q47 50 52 46" stroke="#3E2F3A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <Path d="M68 46 Q73 50 78 46" stroke="#3E2F3A" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </>
      )}
      <Circle cx={37} cy={58} r={5.2} fill="#FFB3C6" opacity={0.75} />
      <Circle cx={83} cy={58} r={5.2} fill="#FFB3C6" opacity={0.75} />
      <Ellipse cx={60} cy={54.5} rx={5.2} ry={3.6} fill="#5A3E45" />
      <Path d="M53 62 Q60 69 67 62" stroke="#5A3E45" strokeWidth={1.9} fill="none" strokeLinecap="round" />
      <Circle cx={49} cy={62} r={0.9} fill="#B98A6B" />
      <Circle cx={71} cy={62} r={0.9} fill="#B98A6B" />
      {/* arms */}
      <Ellipse cx={37} cy={92} rx={8.5} ry={14} fill="#A67856" transform="rotate(-18 37 92)" />
      <Ellipse cx={83} cy={92} rx={8.5} ry={14} fill="#A67856" transform="rotate(18 83 92)" />
      {shells && (
        <G transform="translate(42 80) scale(0.75)">
          <ShellArt />
        </G>
      )}
      {bag && (
        <G>
          <Path d="M88 92 Q88 80 98 80 Q108 80 108 92" stroke="#E7A98A" strokeWidth={3} fill="none" />
          <Rect x={84} y={90} width={30} height={22} rx={6} fill="#FFD3B5" stroke="#E7A98A" strokeWidth={1.6} />
          <Circle cx={99} cy={101} r={3} fill="#F5C26B" />
        </G>
      )}
    </G>
  );
}

export function Otter({ size = 110, bag = false, shells = true, mood = 'happy' }: { size?: number; bag?: boolean; shells?: boolean; mood?: Mood }) {
  return (
    <Svg width={size} height={(size * 132) / 120} viewBox="0 0 120 132">
      <OtterArt bag={bag} shells={shells} mood={mood} />
    </Svg>
  );
}

// ---------- the whale ----------

export function Whale({ size = 170 }: { size?: number }) {
  // drawn in a 200 x 124 box
  return (
    <Svg width={size} height={(size * 124) / 200} viewBox="0 0 200 124">
      {/* spout */}
      <Circle cx={96} cy={14} r={5} fill="#E7F6FF" stroke="#BFE3F7" strokeWidth={1.4} />
      <Circle cx={110} cy={8} r={3.4} fill="#E7F6FF" stroke="#BFE3F7" strokeWidth={1.2} />
      <Circle cx={84} cy={5} r={2.8} fill="#E7F6FF" stroke="#BFE3F7" strokeWidth={1.2} />
      {/* body */}
      <Path
        d="M16 76 C14 38 54 26 92 28 C128 30 150 50 158 62 C164 48 176 40 190 40 C188 58 176 70 166 76 C178 82 188 94 192 108 C172 106 158 98 150 90 C128 112 92 114 62 106 C30 98 17 92 16 76 Z"
        fill="#B9D6F2"
        stroke="#9CC3EA"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* belly */}
      <Path d="M24 82 C46 100 96 104 138 92 C118 110 78 112 52 104 C34 98 25 92 24 82 Z" fill="#EAF5FC" />
      <Path d="M44 96 H70 M60 102 H92 M88 100 H114" stroke="#CFE6F7" strokeWidth={2} strokeLinecap="round" />
      {/* fin */}
      <Path d="M92 90 Q104 108 118 100 Q112 92 102 86 Z" fill="#9CC3EA" />
      {/* face */}
      <Circle cx={50} cy={64} r={5.4} fill="#3E4A66" />
      <Circle cx={51.8} cy={62} r={1.8} fill="#fff" />
      <Circle cx={36} cy={78} r={7} fill="#FFB3C6" opacity={0.7} />
      <Path d="M40 86 Q52 96 66 86" stroke="#3E4A66" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

// ---------- decorations (each drawn in a 100 x 100 box, standing on y = 100) ----------

type DecorArt = () => React.ReactElement;

const Coral: DecorArt = () => (
  <G>
    <Path d="M50 100 L50 52 M50 82 Q30 76 28 54 M50 70 Q72 62 74 38 M50 58 Q40 40 44 24 M28 54 Q22 46 24 34" stroke="#FF9FB8" strokeWidth={9} strokeLinecap="round" fill="none" />
    <Circle cx={44} cy={22} r={6} fill="#FFC9D6" />
    <Circle cx={74} cy={36} r={6} fill="#FFC9D6" />
    <Circle cx={24} cy={32} r={5.5} fill="#FFC9D6" />
    <Circle cx={50} cy={50} r={5} fill="#FFC9D6" />
    <Ellipse cx={50} cy={100} rx={26} ry={5} fill="#F3D5B1" />
  </G>
);

const Seaweed: DecorArt = () => (
  <G>
    <Path d="M30 100 Q18 80 32 60 Q46 40 30 20" stroke="#8FD9B0" strokeWidth={9} fill="none" strokeLinecap="round" />
    <Path d="M50 100 Q64 78 48 55 Q36 35 52 10" stroke="#A9E6C4" strokeWidth={9} fill="none" strokeLinecap="round" />
    <Path d="M70 100 Q58 82 72 66 Q84 50 70 34" stroke="#7CCFA3" strokeWidth={9} fill="none" strokeLinecap="round" />
    <Ellipse cx={50} cy={100} rx={30} ry={5} fill="#F3D5B1" />
  </G>
);

const Starfish: DecorArt = () => (
  <G>
    <Polygon
      points="50,50 56,68 74,68 60,80 65,98 50,88 35,98 40,80 26,68 44,68"
      fill="#FFCBA8"
      stroke="#FFB080"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <Circle cx={50} cy={74} r={1.8} fill="#FFB080" />
    <Circle cx={44} cy={80} r={1.5} fill="#FFB080" />
    <Circle cx={56} cy={80} r={1.5} fill="#FFB080" />
    <Circle cx={45} cy={72} r={2} fill="#4A3A48" />
    <Circle cx={55} cy={72} r={2} fill="#4A3A48" />
    <Path d="M46 78 Q50 82 54 78" stroke="#4A3A48" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    <Ellipse cx={50} cy={100} rx={26} ry={4} fill="#F3D5B1" />
  </G>
);

const Chest: DecorArt = () => (
  <G>
    <Rect x={18} y={60} width={64} height={36} rx={8} fill="#E8B98A" stroke="#D49A66" strokeWidth={2} />
    <Path d="M18 62 Q18 34 50 34 Q82 34 82 62 Z" fill="#F2CFA5" stroke="#D49A66" strokeWidth={2} />
    <Rect x={45} y={34} width={10} height={62} fill="#F7DB7A" />
    <Circle cx={50} cy={66} r={6.5} fill="#F7DB7A" stroke="#E2B94E" strokeWidth={2} />
    <Circle cx={50} cy={66} r={2} fill="#E2B94E" />
    <Circle cx={36} cy={33} r={4.5} fill="#F7DB7A" />
    <Circle cx={63} cy={31} r={4} fill="#F7DB7A" />
    <Path d="M80 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#FFF3B8" />
    <Path d="M14 40 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 z" fill="#FFF3B8" />
  </G>
);

const Lantern: DecorArt = () => (
  <G>
    <Circle cx={50} cy={46} r={38} fill="#FFF3B8" opacity={0.35} />
    <Circle cx={50} cy={46} r={26} fill="#FFF3B8" opacity={0.4} />
    <Line x1={50} y1={100} x2={50} y2={64} stroke="#CFC3F0" strokeWidth={5} strokeLinecap="round" />
    <Rect x={34} y={26} width={32} height={40} rx={12} fill="#FFF1B0" stroke="#F4D470" strokeWidth={2.4} />
    <Rect x={40} y={20} width={20} height={8} rx={3} fill="#E9C86A" />
    <Ellipse cx={50} cy={48} rx={6} ry={9} fill="#FFD76E" />
    <Ellipse cx={50} cy={100} rx={22} ry={4} fill="#F3D5B1" />
  </G>
);

const Jelly: DecorArt = () => (
  <G>
    <Path d="M24 54 Q24 14 50 14 Q76 14 76 54 Q70 58 64 54 Q57 59 50 54 Q43 59 36 54 Q30 58 24 54 Z" fill="#E4D6FA" stroke="#CDB8F0" strokeWidth={2} />
    <Path d="M36 58 Q31 74 38 86 M50 58 Q55 76 49 94 M64 58 Q69 72 62 84" stroke="#D3C0F3" strokeWidth={4} strokeLinecap="round" fill="none" />
    <Circle cx={41} cy={34} r={3} fill="#4A3A58" />
    <Circle cx={59} cy={34} r={3} fill="#4A3A58" />
    <Circle cx={34} cy={42} r={4} fill="#FFB3C6" opacity={0.7} />
    <Circle cx={66} cy={42} r={4} fill="#FFB3C6" opacity={0.7} />
    <Path d="M45 40 Q50 45 55 40" stroke="#4A3A58" strokeWidth={2} fill="none" strokeLinecap="round" />
    <Ellipse cx={38} cy={24} rx={6} ry={3} fill="#fff" opacity={0.6} transform="rotate(-25 38 24)" />
  </G>
);

const ShellHouse: DecorArt = () => (
  <G>
    <Path d="M50 98 L10 56 Q6 24 50 14 Q94 24 90 56 Z" fill="#FFD0DC" stroke="#F58BA8" strokeWidth={2.4} strokeLinejoin="round" />
    <Path d="M50 98 L16 50 M50 98 L28 24 M50 98 L50 14 M50 98 L72 24 M50 98 L84 50" stroke="#FBB3C7" strokeWidth={2} strokeLinecap="round" />
    <Path d="M41 98 V82 Q41 70 50 70 Q59 70 59 82 V98 Z" fill="#B98A6B" stroke="#A67856" strokeWidth={1.6} />
    <Circle cx={55} cy={84} r={1.4} fill="#F7DB7A" />
    <Circle cx={30} cy={56} r={5} fill="#FFF3F6" stroke="#F58BA8" strokeWidth={1.4} />
    <Circle cx={70} cy={56} r={5} fill="#FFF3F6" stroke="#F58BA8" strokeWidth={1.4} />
    <Ellipse cx={50} cy={100} rx={36} ry={5} fill="#F3D5B1" />
  </G>
);

const Castle: DecorArt = () => (
  <G>
    <Rect x={12} y={56} width={20} height={42} fill="#D8CEF6" stroke="#B6A8E8" strokeWidth={2} />
    <Rect x={68} y={56} width={20} height={42} fill="#D8CEF6" stroke="#B6A8E8" strokeWidth={2} />
    <Rect x={34} y={36} width={32} height={62} fill="#E3DBFA" stroke="#B6A8E8" strokeWidth={2} />
    <Polygon points="8,56 22,34 36,56" fill="#FFB3C6" stroke="#F58BA8" strokeWidth={2} strokeLinejoin="round" />
    <Polygon points="64,56 78,34 92,56" fill="#FFB3C6" stroke="#F58BA8" strokeWidth={2} strokeLinejoin="round" />
    <Polygon points="32,36 50,10 68,36" fill="#FFB3C6" stroke="#F58BA8" strokeWidth={2} strokeLinejoin="round" />
    <Line x1={50} y1={10} x2={50} y2={2} stroke="#B6A8E8" strokeWidth={2} />
    <Path d="M50 2 L62 6 L50 10 Z" fill="#FFEFA8" />
    <Path d="M43 98 V80 Q43 70 50 70 Q57 70 57 80 V98 Z" fill="#A596DD" />
    <Circle cx={22} cy={68} r={4} fill="#fff" stroke="#B6A8E8" strokeWidth={1.6} />
    <Circle cx={78} cy={68} r={4} fill="#fff" stroke="#B6A8E8" strokeWidth={1.6} />
    <Circle cx={50} cy={52} r={5} fill="#fff" stroke="#B6A8E8" strokeWidth={1.6} />
    <Ellipse cx={50} cy={100} rx={44} ry={4} fill="#F3D5B1" />
  </G>
);

const Fish: DecorArt = () => (
  <G>
    <G>
      <Polygon points="58,40 78,26 78,54" fill="#FFC4A3" stroke="#FFA67A" strokeWidth={2} strokeLinejoin="round" />
      <Ellipse cx={40} cy={40} rx={22} ry={15} fill="#FFD3B5" stroke="#FFA67A" strokeWidth={2} />
      <Path d="M36 28 Q42 18 50 28" fill="#FFC4A3" stroke="#FFA67A" strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={28} cy={37} r={3.4} fill="#4A3A48" />
      <Circle cx={29} cy={36} r={1.1} fill="#fff" />
      <Circle cx={30} cy={46} r={4} fill="#FFB3C6" opacity={0.7} />
      <Path d="M25 44 Q29 48 33 44" stroke="#4A3A48" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </G>
    <G transform="translate(26 40) scale(0.62)">
      <Polygon points="58,40 78,26 78,54" fill="#C9ECDA" stroke="#8ED2B0" strokeWidth={2.4} strokeLinejoin="round" />
      <Ellipse cx={40} cy={40} rx={22} ry={15} fill="#D6F3E4" stroke="#8ED2B0" strokeWidth={2.4} />
      <Circle cx={28} cy={37} r={3.4} fill="#4A3A48" />
      <Circle cx={29} cy={36} r={1.1} fill="#fff" />
    </G>
    <Circle cx={14} cy={30} r={3} fill="#EAF8FD" stroke="#BFE3F7" strokeWidth={1.2} />
    <Circle cx={9} cy={20} r={2} fill="#EAF8FD" stroke="#BFE3F7" strokeWidth={1.2} />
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
