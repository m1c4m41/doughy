// Sea friends the otter can buy with pearls. They swim around the city.
// Soft 3D look like the otter: smooth gradients, a light spot on top, tiny square eyes, no outlines.
import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { FishArt, JellyArt, SoftDefs, TurtleArt } from './art';

const Eye = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G>
    <Rect x={x} y={y} width={6 * s} height={6.4 * s} rx={1.5 * s} fill="#1E1A24" />
    <Rect x={x + 1.4 * s} y={y + 1.1 * s} width={1.9 * s} height={1.9 * s} rx={0.6 * s} fill="#fff" opacity={0.8} />
  </G>
);
const grad = (id: string, a: string, b: string) => (
  <LinearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
    <Stop offset="0" stopColor={a} />
    <Stop offset="1" stopColor={b} />
  </LinearGradient>
);
/** Light on top, soft shade underneath. */
const Soft = ({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) => (
  <G>
    <Ellipse cx={cx} cy={cy + ry * 0.55} rx={rx * 0.9} ry={ry * 0.5} fill="url(#sf-shade)" />
    <Ellipse cx={cx - rx * 0.1} cy={cy - ry * 0.55} rx={rx * 0.65} ry={ry * 0.32} fill="url(#sf-shine)" />
  </G>
);

type Art = () => React.ReactElement;
export type Friend = { id: string; name: string; cost: number; w: number; h: number; size: number; Art: Art; faces?: 1 | -1 }; // faces: which way the art is drawn (default right, -1 = left)

const Clown: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-clown', '#FFB067', '#F2692E')}</Defs>
    <Path d="M12 25 Q0 14 3 8 Q18 14 20 25 Q18 36 3 42 Q0 36 12 25 Z" fill="#F2692E" />
    <Ellipse cx={42} cy={25} rx={28} ry={18} fill="url(#fr-clown)" />
    <Path d="M30 8 Q42 -2 56 10 Q44 13 30 8 Z" fill="#F2692E" />
    <Path d="M36 9 Q31 25 36 41 Q41 41 41 38 Q37 25 41 11 Z" fill="#fff" />
    <Path d="M53 11 Q49 25 53 38 Q57 36 58 33 Q55 25 58 14 Z" fill="#fff" />
    <Path d="M16 17 Q13 25 16 33 Q19 31 19 28 Q17 25 19 20 Z" fill="#fff" />
    <Path d="M33 40 Q40 50 48 42 Q43 37 33 40 Z" fill="#F2692E" />
    <Soft cx={42} cy={25} rx={28} ry={18} />
    <Eye x={61} y={17} />
  </G>
);

const BlueTang: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-bt', '#6EC3FF', '#2D6FE0')}</Defs>
    <Path d="M10 25 Q0 12 6 6 Q20 14 22 25 Q20 36 6 44 Q0 38 10 25 Z" fill="#FFD84A" />
    <Ellipse cx={42} cy={25} rx={28} ry={19} fill="url(#fr-bt)" />
    <Path d="M20 14 Q40 2 64 16 Q44 12 20 14 Z" fill="#2457C8" />
    <Path d="M26 36 Q34 44 50 40 Q40 36 26 36 Z" fill="#2457C8" />
    <Path d="M28 30 Q42 14 56 22 Q48 28 42 24 Q36 30 28 30 Z" fill="#1B2D74" />
    <Soft cx={42} cy={25} rx={28} ry={19} />
    <Eye x={61} y={19} />
  </G>
);

const YellowTang: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-yt', '#FFF08A', '#F5C21E')}</Defs>
    <Path d="M10 25 Q2 14 6 8 Q18 14 20 25 Q18 36 6 42 Q2 36 10 25 Z" fill="#F5C21E" />
    <Ellipse cx={40} cy={25} rx={27} ry={20} fill="url(#fr-yt)" />
    <Path d="M18 12 Q38 -2 60 14 Q40 10 18 12 Z" fill="#F5C21E" />
    <Path d="M22 38 Q36 48 54 38 Q38 34 22 38 Z" fill="#F5C21E" />
    <Path d="M62 26 Q72 26 72 30 Q66 32 60 31 Z" fill="#FFE55C" />
    <Soft cx={40} cy={25} rx={27} ry={20} />
    <Eye x={55} y={18} />
  </G>
);

const Moorish: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-mo', '#FFFFFF', '#E8E2C9')}</Defs>
    <Path d="M30 8 Q40 -6 52 -18 Q46 0 52 10 Z" fill="#F7F3E4" transform="translate(0 14)" />
    <Path d="M10 30 Q2 20 6 14 Q18 20 20 30 Q18 40 6 46 Q2 40 10 30 Z" fill="#2A2733" />
    <Ellipse cx={38} cy={30} rx={25} ry={22} fill="url(#fr-mo)" />
    <Path d="M30 9 Q24 30 32 51 Q40 50 40 46 Q34 30 40 10 Z" fill="#26232F" />
    <Path d="M48 12 Q45 30 50 48 Q56 44 56 40 Q53 30 56 16 Z" fill="#26232F" />
    <Path d="M18 22 Q14 30 18 40 Q24 40 24 34 Q22 30 24 24 Z" fill="#FFD64D" />
    <Path d="M56 32 Q70 32 70 36 Q64 38 56 37 Z" fill="#FFD64D" />
    <Soft cx={38} cy={30} rx={25} ry={22} />
    <Eye x={50} y={22} />
  </G>
);

const Boxfish: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-bx', '#FFEE8C', '#F2B518')}</Defs>
    <Path d="M10 26 Q2 18 4 12 Q16 18 18 26 Q16 34 4 40 Q2 34 10 26 Z" fill="#F2B518" />
    <Rect x={14} y={6} width={52} height={40} rx={18} fill="url(#fr-bx)" />
    <Circle cx={28} cy={20} r={2.2} fill="#2A2733" />
    <Circle cx={38} cy={30} r={2.2} fill="#2A2733" />
    <Circle cx={48} cy={18} r={2.2} fill="#2A2733" />
    <Circle cx={30} cy={36} r={2.2} fill="#2A2733" />
    <Circle cx={56} cy={34} r={2.2} fill="#2A2733" />
    <Soft cx={40} cy={26} rx={26} ry={20} />
    <Eye x={57} y={17} s={0.9} />
    <Path d="M66 28 Q70 31 66 33" stroke="#C9871A" strokeWidth={1.6} fill="none" strokeLinecap="round" />
  </G>
);

const Angel: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-an', '#B9A0FF', '#6B52E0')}</Defs>
    <Path d="M30 8 Q42 -4 48 -8 Q50 6 54 10 Z" fill="#8A74F0" transform="translate(0 6)" />
    <Path d="M30 44 Q40 56 50 62 Q52 50 54 42 Z" fill="#8A74F0" transform="translate(0 -4)" />
    <Path d="M12 30 Q2 22 4 14 Q18 20 20 30 Q18 40 4 46 Q2 38 12 30 Z" fill="#FFD64D" />
    <Ellipse cx={40} cy={30} rx={24} ry={24} fill="url(#fr-an)" />
    <Path d="M30 8 Q26 30 32 52 Q38 52 38 48 Q34 30 38 9 Z" fill="#FFD64D" opacity={0.9} />
    <Path d="M44 8 Q41 30 46 51 Q52 50 52 46 Q49 30 52 10 Z" fill="#FFD64D" opacity={0.9} />
    <Soft cx={40} cy={30} rx={24} ry={24} />
    <Eye x={52} y={20} />
  </G>
);

const Seahorse: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-sh', '#FFC2D6', '#F0709E')}</Defs>
    <Path d="M30 22 Q42 14 40 28 Q38 44 28 54 Q20 64 28 70 Q18 70 16 60 Q16 50 24 42 Q28 34 24 28 Z" fill="url(#fr-sh)" />
    <Path d="M20 8 Q30 -2 38 8 Q42 18 34 22 Q24 24 22 18 Z" fill="url(#fr-sh)" />
    <Path d="M36 12 Q50 10 54 14 Q50 18 38 18 Z" fill="#F7A3C0" />
    <Path d="M14 32 Q6 38 10 46 Q14 52 20 48 Q12 44 16 38 Z" fill="#F7A3C0" />
    <Path d="M38 40 Q46 44 42 54 Q40 56 38 54 Q42 48 36 44 Z" fill="#FFE3EC" opacity={0.9} />
    <Ellipse cx={28} cy={26} rx={8} ry={14} fill="url(#sf-shine)" />
    <Eye x={26} y={8} s={0.85} />
    <Path d="M20 4 L18 -2 M26 2 L26 -4" stroke="#F0709E" strokeWidth={2} strokeLinecap="round" />
  </G>
);

const Octopus: Art = () => (
  <G>
    <SoftDefs />
    <Defs>{grad('fr-oc', '#E2C2FF', '#A66BE0')}</Defs>
    <Path d="M14 40 Q4 52 10 62 Q14 56 18 60 Q16 70 26 68 Q30 60 34 66 Q42 70 44 62 Q50 66 58 62 Q58 52 50 42 Z" fill="#B67FEA" />
    <Path d="M18 46 Q12 58 18 60 M32 48 Q28 62 34 64 M46 48 Q48 60 56 60" stroke="#E7CDFF" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
    <Path d="M10 36 Q8 6 34 6 Q60 6 58 36 Q56 50 34 50 Q12 50 10 36 Z" fill="url(#fr-oc)" />
    <Soft cx={34} cy={30} rx={24} ry={24} />
    <Eye x={21} y={28} />
    <Eye x={39} y={28} />
    <Circle cx={18} cy={40} r={3.4} fill="#FF9DBF" opacity={0.7} />
    <Circle cx={52} cy={40} r={3.4} fill="#FF9DBF" opacity={0.7} />
  </G>
);

const Manta: Art = () => (
  <G>
    <SoftDefs />
    <Defs>
      {grad('fr-ma', '#6F86C2', '#2F3D73')}
      {grad('fr-mb', '#FFFFFF', '#CBD8EE')}
    </Defs>
    <Path d="M70 36 Q96 40 118 36 Q96 44 72 42 Z" fill="#2F3D73" />
    <Path d="M6 36 Q18 8 50 6 Q62 18 70 30 Q64 34 70 40 Q56 62 44 64 Q14 54 6 36 Z" fill="url(#fr-ma)" />
    <Path d="M6 36 Q14 52 44 64 Q30 52 24 40 Z" fill="url(#fr-mb)" />
    <Path d="M2 36 Q-2 30 2 26 Q8 28 10 34 Z" fill="#F5F8FF" />
    <Path d="M2 36 Q-2 42 2 46 Q8 44 10 38 Z" fill="#F5F8FF" />
    <Ellipse cx={38} cy={22} rx={20} ry={7} fill="url(#sf-shine)" />
    <Eye x={22} y={30} s={0.9} />
  </G>
);

const Dolphin: Art = () => (
  <G>
    <SoftDefs />
    <Defs>
      {grad('fr-do', '#B5CBEB', '#6B86BC')}
      {grad('fr-db', '#FFFFFF', '#DDE7F7')}
    </Defs>
    <Path d="M92 28 Q106 14 116 16 Q112 28 104 36 Q112 44 114 54 Q102 52 92 40 Z" fill="#7C94C6" />
    <Path d="M46 10 Q54 -4 62 -2 Q58 8 60 14 Z" fill="#7C94C6" />
    <Path d="M6 34 Q4 28 14 28 Q22 14 46 10 Q80 8 96 26 Q96 42 70 50 Q40 56 22 46 Q8 42 6 34 Z" fill="url(#fr-do)" />
    <Path d="M10 38 Q30 52 70 50 Q92 44 96 32 Q84 48 60 52 Q28 54 10 38 Z" fill="url(#fr-db)" />
    <Path d="M52 44 Q58 58 70 62 Q68 52 66 46 Z" fill="#7C94C6" />
    <Path d="M6 34 Q12 36 22 36" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.8} />
    <Ellipse cx={52} cy={20} rx={28} ry={6} fill="url(#sf-shine)" />
    <Eye x={26} y={26} s={0.9} />
  </G>
);

const Narwhal: Art = () => (
  <G>
    <SoftDefs />
    <Defs>
      {grad('fr-na', '#E7EEFA', '#A9B9DC')}
      {grad('fr-tusk', '#FFFFFF', '#F2E2B8')}
    </Defs>
    <Path d="M38 33 L2 22 L38 29 Z" fill="url(#fr-tusk)" />
    <G transform="translate(26 0)">
    <Path d="M88 30 Q100 16 110 18 Q106 30 98 38 Q106 46 108 56 Q96 54 88 42 Z" fill="#9AAAD0" />
    <Path d="M14 34 Q14 14 44 12 Q74 12 90 30 Q88 46 62 52 Q34 56 18 46 Q14 42 14 34 Z" fill="url(#fr-na)" />
    <Circle cx={40} cy={26} r={2} fill="#8D9DC6" />
    <Circle cx={54} cy={22} r={2.4} fill="#8D9DC6" />
    <Circle cx={66} cy={30} r={2} fill="#8D9DC6" />
    <Circle cx={48} cy={34} r={2} fill="#8D9DC6" />
    <Path d="M46 44 Q52 58 64 60 Q62 50 60 44 Z" fill="#9AAAD0" />
    <Ellipse cx={50} cy={20} rx={26} ry={5} fill="url(#sf-shine)" />
    <Eye x={26} y={24} s={0.9} />
    <Circle cx={22} cy={34} r={3} fill="#FFA9C6" opacity={0.6} />
    </G>
  </G>
);

const Turtle = () => <TurtleArt />;
const Goldfish = () => <FishArt />;
const Jelly = () => <JellyArt />;

export const FRIENDS: Friend[] = [
  { id: 'f-fish', name: 'Goldfish', cost: 2, w: 64, h: 40, size: 46, Art: Goldfish },
  { id: 'f-clown', name: 'Clownfish', cost: 3, w: 70, h: 50, size: 52, Art: Clown },
  { id: 'f-bluetang', name: 'Blue Tang', cost: 4, w: 72, h: 50, size: 56, Art: BlueTang },
  { id: 'f-yellowtang', name: 'Yellow Tang', cost: 4, w: 74, h: 50, size: 54, Art: YellowTang },
  { id: 'f-moorish', name: 'Moorish Idol', cost: 5, w: 72, h: 54, size: 56, Art: Moorish },
  { id: 'f-boxfish', name: 'Boxfish', cost: 6, w: 72, h: 50, size: 52, Art: Boxfish },
  { id: 'f-angel', name: 'Angelfish', cost: 7, w: 72, h: 60, size: 58, Art: Angel },
  { id: 'f-seahorse', name: 'Seahorse', cost: 8, w: 60, h: 72, size: 36, Art: Seahorse },
  { id: 'f-jelly', name: 'Jellyfish', cost: 6, w: 50, h: 70, size: 40, Art: Jelly },
  { id: 'f-octopus', name: 'Octopus', cost: 10, w: 68, h: 72, size: 56, Art: Octopus },
  { id: 'f-turtle', name: 'Sea Turtle', cost: 12, w: 90, h: 56, size: 84, Art: Turtle },
  { id: 'f-manta', name: 'Manta Ray', cost: 14, w: 120, h: 66, size: 110, Art: Manta, faces: -1 },
  { id: 'f-dolphin', name: 'Dolphin', cost: 18, w: 118, h: 64, size: 110, Art: Dolphin, faces: -1 },
  { id: 'f-narwhal', name: 'Narwhal', cost: 22, w: 140, h: 62, size: 130, Art: Narwhal, faces: -1 },
];

export const friendById = (id: string) => FRIENDS.find((f) => f.id === id);

export function FriendIcon({ id, width = 64 }: { id: string; width?: number }) {
  const f = friendById(id);
  if (!f) return null;
  return (
    <Svg width={width} height={(width * f.h) / f.w} viewBox={`0 0 ${f.w} ${f.h}`}>
      <f.Art />
    </Svg>
  );
}
