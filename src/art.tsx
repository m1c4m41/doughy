// Hand-drawn SVG art for the bakery: the fish coin, the seashell, the otter baker, Mr. Bear the landlord and the animal customers, painted storybook style.
import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

// ---------- fish (the money) and seashells (the bonus) ----------

/** One fish is $1. Drawn in a 52 x 32 box, facing right. */
export function Fish({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 32) / 52} viewBox="0 0 52 32">
      <Defs>
        <LinearGradient id="fish-b" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFC27A" />
          <Stop offset="1" stopColor="#F28F4B" />
        </LinearGradient>
      </Defs>
      <Path d="M10 16 Q1 6 3 2 Q15 6 17 16 Q15 26 3 30 Q1 26 10 16 Z" fill="#F28F4B" />
      <Ellipse cx={29} cy={16} rx={20} ry={13} fill="url(#fish-b)" />
      <Path d="M22 4 Q30 -1 38 6 Q30 8 22 4 Z" fill="#F28F4B" />
      <Path d="M24 24 Q30 30 37 25 Q33 22 24 24 Z" fill="#F7A862" />
      <Path d="M20 8 Q19 16 21 24" stroke="#FFE2B8" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
      <Ellipse cx={27} cy={9} rx={10} ry={3.4} fill="#fff" opacity={0.4} />
      <Circle cx={40} cy={13} r={3} fill="#3B2A22" />
      <Circle cx={41} cy={12} r={1} fill="#fff" />
      <Path d="M47 19 Q44 21 41 20" stroke="#8A4A22" strokeWidth={1.3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

/** The bonus currency: a scallop shell. Drawn in a 48 x 46 box. */
export function Seashell({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 46) / 48} viewBox="0 0 48 46">
      <Path d="M24 43 L4 19 Q2 6 24 3 Q46 6 44 19 Z" fill="#FFC6D6" stroke="#F58BA8" strokeWidth={1.6} strokeLinejoin="round" />
      <Path d="M24 43 L9 14 M24 43 L16 7 M24 43 L24 4 M24 43 L32 7 M24 43 L39 14" stroke="#F9A5BC" strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M17 43 H31 L29 46 H19 Z" fill="#F9A5BC" />
      <Ellipse cx={15} cy={13} rx={4} ry={2} fill="#fff" opacity={0.6} transform="rotate(-30 15 13)" />
    </Svg>
  );
}

// ---------- shared painting helpers ----------

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
}
const OUT = '#6E4122'; // soft brown line, like a watercolour contour

// ---------- the otter baker ----------

export type Pose = 'idle' | 'knead' | 'bake' | 'fire';

function Mitt() {
  return (
    <G>
      <Rect x={-11} y={30} width={22} height={9} rx={4} fill="#F8BE98" stroke="#C25A3B" strokeWidth={1.2} />
      <Circle cx={0} cy={44} r={12.5} fill="url(#o-mitt)" stroke="#C25A3B" strokeWidth={1.3} />
      <Path d="M-8 37 L8 51 M8 37 L-8 51 M-11 44 L11 44 M0 33 L0 56" stroke="#FFDCC6" strokeWidth={1.3} opacity={0.85} />
    </G>
  );
}
function BarePaw() {
  return (
    <G>
      <Circle cx={0} cy={41} r={10.5} fill="url(#o-fur)" stroke={OUT} strokeWidth={1.2} strokeOpacity={0.6} />
      <Path d="M-4 47 v-3 M0 48 v-3 M4 47 v-3" stroke="#5E3A1F" strokeWidth={1.2} strokeLinecap="round" />
    </G>
  );
}
function Arm({ x, y, angle, mitt }: { x: number; y: number; angle: number; mitt?: boolean }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${angle})`}>
      <Rect x={-9.5} y={-6} width={19} height={44} rx={9.5} fill="url(#o-fur)" stroke={OUT} strokeWidth={1.3} strokeOpacity={0.55} />
      <Path d="M-4 4 q-2 10 0 18 M3 6 q2 8 0 14" stroke="#6B3F20" strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.3} />
      {mitt ? <Mitt /> : <BarePaw />}
    </G>
  );
}

/** Drawn in a 200 x 230 box. beat flips between two frames of the pose's little animation. */
export function OtterArt({ pose = 'idle', beat = 0, hat = true }: { pose?: Pose; beat?: 0 | 1; hat?: boolean }) {
  let la = 14;
  let ra = -14;
  if (pose === 'knead') {
    la = -34 + (beat ? 7 : -3);
    ra = 34 - (beat ? 3 : -7);
  } else if (pose === 'bake') {
    la = -10;
    ra = 14;
  } else if (pose === 'fire') {
    la = 10;
    ra = -104 + (beat ? 10 : -4);
  }
  const lift = pose === 'bake' && beat ? -5 : 0;
  const mitts = pose === 'bake' || pose === 'fire';
  return (
    <G>
      <Defs>
        <LinearGradient id="o-fur" x1="0.15" y1="0" x2="0.85" y2="1">
          <Stop offset="0" stopColor="#CB915C" />
          <Stop offset="1" stopColor="#8F5830" />
        </LinearGradient>
        <LinearGradient id="o-cream" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FBE6BF" />
          <Stop offset="1" stopColor="#EBC48C" />
        </LinearGradient>
        <LinearGradient id="o-apron" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFEF8" />
          <Stop offset="1" stopColor="#F0E3CC" />
        </LinearGradient>
        <LinearGradient id="o-hat" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#F0E4CF" />
        </LinearGradient>
        <LinearGradient id="o-mitt" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F7A07C" />
          <Stop offset="1" stopColor="#DD6C49" />
        </LinearGradient>
        <LinearGradient id="o-bun" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F9D38D" />
          <Stop offset="1" stopColor="#DD9040" />
        </LinearGradient>
        <RadialGradient id="o-shine" cx="0.5" cy="0.5" rx="0.5" ry="0.5">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={100} cy={224} rx={58} ry={7} fill="#6B4A2E" opacity={0.2} />
      {/* tail */}
      <Path d="M132 198 Q184 202 188 168 Q190 148 172 144 Q178 172 150 182 Z" fill="url(#o-fur)" stroke={OUT} strokeWidth={1.4} strokeOpacity={0.55} />
      {/* feet */}
      <Ellipse cx={78} cy={218} rx={20} ry={9.5} fill="#8A5530" stroke={OUT} strokeWidth={1.2} strokeOpacity={0.6} />
      <Ellipse cx={122} cy={218} rx={20} ry={9.5} fill="#8A5530" stroke={OUT} strokeWidth={1.2} strokeOpacity={0.6} />
      <Path d="M66 221 v-4 M72 223 v-5 M78 224 v-5 M116 224 v-5 M122 223 v-5 M128 221 v-4" stroke="#5E3A1F" strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
      {/* body */}
      <Ellipse cx={100} cy={158} rx={53} ry={63} fill="url(#o-fur)" stroke={OUT} strokeWidth={1.5} strokeOpacity={0.55} />
      <Ellipse cx={100} cy={146} rx={34} ry={46} fill="url(#o-cream)" />
      <Path d="M62 150 q-3 14 2 26 M138 150 q3 14 -2 26 M70 190 q-2 8 2 14 M130 190 q2 8 -2 14" stroke="#6B3F20" strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.3} />
      {/* apron with a ribbon bow behind */}
      <Path d="M66 168 Q42 150 38 174 Q52 184 66 172 Z M66 172 Q48 194 58 202 Q68 192 68 176 Z" fill="#FFF7E8" stroke="#E2CFAF" strokeWidth={1.3} />
      <Path d="M70 128 Q100 120 130 128 L141 208 Q100 222 59 208 Z" fill="url(#o-apron)" stroke="#E0CDAA" strokeWidth={1.6} />
      <Path d="M62 205 q6 6 12 1 q6 6 12 1 q6 6 12 1 q6 6 12 1 q6 6 12 1 q6 4 10 -2" stroke="#E6D6BA" strokeWidth={1.4} fill="none" />
      <Path d="M74 128 Q71 111 87 105 M126 128 Q129 111 113 105" stroke="#E0CDAA" strokeWidth={4.5} fill="none" strokeLinecap="round" />
      <Rect x={82} y={168} width={36} height={25} rx={7} fill="#FFE6EC" stroke="#F2B7C4" strokeWidth={1.3} />
      <Path d="M100 188 q-9 -7 -6 -12 q4 -4 6 1 q2 -5 6 -1 q3 5 -6 12 Z" fill="#F58BA8" />
      {pose === 'knead' ? (
        <G>
          <Rect x={44} y={190} width={112} height={12} rx={6} fill="#C48B52" stroke="#9A6532" strokeWidth={1.2} />
          <Ellipse cx={100} cy={beat ? 186 : 183} rx={beat ? 34 : 30} ry={beat ? 9 : 13} fill="#FFF4DE" stroke="#E7D3AE" strokeWidth={1.2} />
          <Ellipse cx={92} cy={beat ? 183 : 178} rx={10} ry={3} fill="#fff" opacity={0.8} />
          <Circle cx={60} cy={178} r={2} fill="#fff" opacity={0.9} />
          <Circle cx={142} cy={172} r={2.4} fill="#fff" opacity={0.9} />
          <Circle cx={70} cy={168} r={1.6} fill="#fff" opacity={0.9} />
        </G>
      ) : null}
      {/* arms */}
      <Arm x={68} y={132} angle={la} mitt={mitts && pose === 'bake'} />
      {pose === 'fire' ? (
        <G transform={`translate(132 132) rotate(${ra})`}>
          <Rect x={-2} y={40} width={4} height={50} rx={2} fill="#6A6470" />
          <Rect x={-9.5} y={-6} width={19} height={44} rx={9.5} fill="url(#o-fur)" stroke={OUT} strokeWidth={1.3} strokeOpacity={0.55} />
          <Mitt />
          {beat ? <Circle cx={0} cy={94} r={7} fill="#FFB347" opacity={0.9} /> : null}
        </G>
      ) : (
        <Arm x={132} y={132} angle={ra} mitt={pose === 'bake'} />
      )}
      {pose === 'bake' ? (
        <G transform={`translate(0 ${lift})`}>
          <Rect x={118} y={178} width={68} height={5.5} rx={2.7} fill="#B4854A" stroke="#8C6234" strokeWidth={1} />
          <Path d="M36 176 Q36 170 44 170 L168 170 Q176 170 176 176 L176 180 L36 180 Z" fill="#C9C1B6" stroke="#8D867C" strokeWidth={1.2} />
          <Ellipse cx={64} cy={164} rx={16} ry={10} fill="url(#o-bun)" stroke="#B9722C" strokeWidth={1} />
          <Ellipse cx={104} cy={163} rx={16} ry={10.5} fill="url(#o-bun)" stroke="#B9722C" strokeWidth={1} />
          <Ellipse cx={142} cy={164} rx={16} ry={10} fill="url(#o-bun)" stroke="#B9722C" strokeWidth={1} />
          <Path d="M54 161 q10 -5 20 0 M94 160 q10 -5 20 0 M132 161 q10 -5 20 0" stroke="#FFE9B8" strokeWidth={2} fill="none" strokeLinecap="round" />
          <Arm x={68} y={132} angle={-12} mitt />
          <Arm x={132} y={132} angle={20} mitt />
        </G>
      ) : null}
      {/* head */}
      <Circle cx={57} cy={56} r={13} fill="url(#o-fur)" stroke={OUT} strokeWidth={1.3} strokeOpacity={0.55} />
      <Circle cx={143} cy={56} r={13} fill="url(#o-fur)" stroke={OUT} strokeWidth={1.3} strokeOpacity={0.55} />
      <Circle cx={57} cy={58} r={6} fill="#E7B197" />
      <Circle cx={143} cy={58} r={6} fill="#E7B197" />
      <Ellipse cx={100} cy={88} rx={48} ry={42} fill="url(#o-fur)" stroke={OUT} strokeWidth={1.5} strokeOpacity={0.55} />
      <Path d="M54 92 Q54 66 100 64 Q146 66 146 92 Q148 126 100 130 Q52 126 54 92 Z" fill="url(#o-cream)" />
      <Path d="M66 70 q4 6 2 12 M76 64 q3 6 1 11 M130 66 q-3 6 -1 12 M122 62 q-3 6 -1 10" stroke="#6B3F20" strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.3} />
      <Ellipse cx={68} cy={110} rx={9} ry={5.5} fill="#F59A86" opacity={0.5} />
      <Ellipse cx={132} cy={110} rx={9} ry={5.5} fill="#F59A86" opacity={0.5} />
      {/* eyes: big, dark and shiny */}
      <Ellipse cx={79} cy={90} rx={6} ry={7} fill="#241812" />
      <Ellipse cx={121} cy={90} rx={6} ry={7} fill="#241812" />
      <Circle cx={81} cy={87} r={2.3} fill="#fff" />
      <Circle cx={123} cy={87} r={2.3} fill="#fff" />
      <Circle cx={77.5} cy={93} r={1} fill="#fff" opacity={0.8} />
      <Circle cx={119.5} cy={93} r={1} fill="#fff" opacity={0.8} />
      <Path d="M70 80 Q79 75 87 79 M113 79 Q121 75 130 80" stroke="#7A4A28" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* nose and smile */}
      <Path d="M91 100 Q100 95 109 100 Q108 109 100 111 Q92 109 91 100 Z" fill="#4A2E22" />
      <Ellipse cx={98} cy={100} rx={3.2} ry={1.6} fill="#fff" opacity={0.6} />
      <Path d="M100 111 L100 115 M100 115 Q93 123 85 115 M100 115 Q107 123 115 115" stroke="#4A2E22" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Path d="M92 118 Q100 126 108 118 Q100 122 92 118 Z" fill="#E0786E" opacity={0.7} />
      <Path d="M76 108 l-17 -3 M76 112 l-18 3 M124 108 l17 -3 M124 112 l18 3" stroke="#8C6A52" strokeWidth={1.1} strokeLinecap="round" opacity={0.6} />
      <Ellipse cx={80} cy={60} rx={22} ry={7} fill="url(#o-shine)" />
      {hat ? (
        <G transform="rotate(-4 100 52)">
          <Path d="M62 54 Q44 46 50 28 Q54 10 76 14 Q82 -2 102 2 Q120 -2 126 14 Q148 10 152 28 Q158 46 140 54 Z" fill="url(#o-hat)" stroke="#E0CDAA" strokeWidth={1.6} />
          <Path d="M78 18 Q84 34 76 50 M102 6 Q106 26 100 48 M124 18 Q118 34 126 50" stroke="#E6D6BA" strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Rect x={60} y={46} width={82} height={15} rx={6.5} fill="#FFFDF6" stroke="#E0CDAA" strokeWidth={1.5} />
          <Path d="M66 54 H136" stroke="#E6D6BA" strokeWidth={1.4} strokeDasharray="3 3" />
          <Ellipse cx={90} cy={14} rx={11} ry={4} fill="#fff" opacity={0.7} />
        </G>
      ) : null}
    </G>
  );
}

export function Otter({ size = 120, pose = 'idle', beat = 0, hat = true }: { size?: number; pose?: Pose; beat?: 0 | 1; hat?: boolean; bag?: boolean; shells?: boolean }) {
  return (
    <Svg width={size} height={(size * 230) / 200} viewBox="0 0 200 230">
      <OtterArt pose={pose} beat={beat} hat={hat} />
    </Svg>
  );
}

// ---------- Mr. Bear, the landlord (drawn in a 200 x 260 box) ----------

export function MrBearArt() {
  const fur = '#9B6A42';
  return (
    <G>
      <Defs>
        <LinearGradient id="mb-fur" x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#B4814F" />
          <Stop offset="1" stopColor="#7C4F2B" />
        </LinearGradient>
        <LinearGradient id="mb-suit" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#566690" />
          <Stop offset="1" stopColor="#2F3A58" />
        </LinearGradient>
        <LinearGradient id="mb-tie" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E0513F" />
          <Stop offset="1" stopColor="#A82C25" />
        </LinearGradient>
        <LinearGradient id="mb-cream" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FBE6BF" />
          <Stop offset="1" stopColor="#EBC48C" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={100} cy={252} rx={70} ry={7} fill="#6B4A2E" opacity={0.2} />
      {/* shoes and trousers */}
      <Rect x={62} y={204} width={34} height={42} rx={12} fill="#2F3A58" stroke="#232B43" strokeWidth={1.4} />
      <Rect x={104} y={204} width={34} height={42} rx={12} fill="#2F3A58" stroke="#232B43" strokeWidth={1.4} />
      <Ellipse cx={76} cy={248} rx={23} ry={9} fill="#2A2430" />
      <Ellipse cx={124} cy={248} rx={23} ry={9} fill="#2A2430" />
      <Ellipse cx={70} cy={245} rx={9} ry={2.6} fill="#fff" opacity={0.25} />
      {/* jacket */}
      <Path d="M42 120 Q42 94 76 90 L124 90 Q158 94 158 120 L164 218 Q100 238 36 218 Z" fill="url(#mb-suit)" stroke="#232B43" strokeWidth={1.8} />
      <Path d="M84 92 L116 92 L100 176 Z" fill="#FFFDF6" stroke="#E0D4BE" strokeWidth={1.2} />
      <Path d="M84 92 L72 100 L88 112 Z M116 92 L128 100 L112 112 Z" fill="#FFFFFF" stroke="#E0D4BE" strokeWidth={1.2} />
      <Path d="M94 106 L106 106 L110 126 L100 182 L90 126 Z" fill="url(#mb-tie)" stroke="#8E241E" strokeWidth={1.2} />
      <Path d="M91 128 L109 124 M92 140 L108 136 M94 154 L106 150" stroke="#F4A08F" strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
      <Path d="M92 98 L108 98 L106 108 L94 108 Z" fill="#C13A30" stroke="#8E241E" strokeWidth={1} />
      <Path d="M76 92 L100 178 L82 156 L58 112 Z" fill="#3D4A6E" stroke="#232B43" strokeWidth={1.3} />
      <Path d="M124 92 L100 178 L118 156 L142 112 Z" fill="#3D4A6E" stroke="#232B43" strokeWidth={1.3} />
      <Path d="M100 178 L100 222" stroke="#232B43" strokeWidth={1.6} />
      <Circle cx={112} cy={196} r={3.4} fill="#E7B84A" stroke="#B88A24" strokeWidth={0.8} />
      <Circle cx={112} cy={212} r={3.4} fill="#E7B84A" stroke="#B88A24" strokeWidth={0.8} />
      <Path d="M130 128 L146 126 L145 136 L131 138 Z" fill="#FFFFFF" stroke="#E0D4BE" strokeWidth={1} />
      <Path d="M78 170 Q64 178 66 190" stroke="#E7B84A" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Circle cx={66} cy={193} r={5} fill="#F0CF72" stroke="#B88A24" strokeWidth={1} />
      {/* arms: a ledger under the left one */}
      <Path d="M46 112 Q28 150 36 192 L62 192 Q62 150 68 118 Z" fill="url(#mb-suit)" stroke="#232B43" strokeWidth={1.6} />
      <Path d="M154 112 Q172 150 164 192 L138 192 Q138 150 132 118 Z" fill="url(#mb-suit)" stroke="#232B43" strokeWidth={1.6} />
      <G transform="rotate(-8 30 180)">
        <Rect x={10} y={166} width={44} height={34} rx={4} fill="#7A4A28" stroke="#4E2E17" strokeWidth={1.4} />
        <Rect x={14} y={170} width={36} height={26} rx={2} fill="#F5E6C8" />
        <Path d="M18 178 H46 M18 184 H46 M18 190 H38" stroke="#B9A57F" strokeWidth={1.4} strokeLinecap="round" />
        <Rect x={10} y={166} width={5} height={34} rx={2} fill="#E7B84A" />
      </G>
      <Circle cx={48} cy={198} r={11} fill="url(#mb-fur)" stroke="#5E3A1F" strokeWidth={1.2} strokeOpacity={0.6} />
      <Circle cx={152} cy={198} r={11} fill="url(#mb-fur)" stroke="#5E3A1F" strokeWidth={1.2} strokeOpacity={0.6} />
      <Path d="M44 204 v-4 M48 205 v-4 M52 204 v-4 M148 204 v-4 M152 205 v-4 M156 204 v-4" stroke="#4E2E17" strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
      {/* head */}
      <Circle cx={56} cy={30} r={17} fill="url(#mb-fur)" stroke="#5E3A1F" strokeWidth={1.4} strokeOpacity={0.6} />
      <Circle cx={144} cy={30} r={17} fill="url(#mb-fur)" stroke="#5E3A1F" strokeWidth={1.4} strokeOpacity={0.6} />
      <Circle cx={56} cy={32} r={8} fill="#E7B197" />
      <Circle cx={144} cy={32} r={8} fill="#E7B197" />
      <Ellipse cx={100} cy={64} rx={52} ry={46} fill="url(#mb-fur)" stroke="#5E3A1F" strokeWidth={1.6} strokeOpacity={0.6} />
      <Path d="M66 42 q4 8 1 15 M80 36 q3 7 0 14 M134 42 q-4 8 -1 15 M120 36 q-3 7 0 14" stroke="#4E2E17" strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.28} />
      <Ellipse cx={100} cy={82} rx={30} ry={23} fill="url(#mb-cream)" />
      <Ellipse cx={66} cy={86} rx={9} ry={5.5} fill="#F59A86" opacity={0.45} />
      <Ellipse cx={134} cy={86} rx={9} ry={5.5} fill="#F59A86" opacity={0.45} />
      {/* eyes with round gold glasses */}
      <Ellipse cx={78} cy={60} rx={5.5} ry={6.6} fill="#241812" />
      <Ellipse cx={122} cy={60} rx={5.5} ry={6.6} fill="#241812" />
      <Circle cx={80} cy={57.5} r={2.1} fill="#fff" />
      <Circle cx={124} cy={57.5} r={2.1} fill="#fff" />
      <Circle cx={78} cy={60} r={15} fill="#fff" opacity={0.18} stroke="#D9A93A" strokeWidth={2.8} />
      <Circle cx={122} cy={60} r={15} fill="#fff" opacity={0.18} stroke="#D9A93A" strokeWidth={2.8} />
      <Path d="M93 58 Q100 53 107 58" stroke="#D9A93A" strokeWidth={2.6} fill="none" />
      <Path d="M62 42 Q76 34 92 42 M108 42 Q124 34 138 42" stroke="#4E2E17" strokeWidth={3.6} fill="none" strokeLinecap="round" opacity={0.75} />
      {/* nose, mustache, smile */}
      <Path d="M90 72 Q100 66 110 72 Q109 82 100 84 Q91 82 90 72 Z" fill="#3A2418" />
      <Ellipse cx={97} cy={72} rx={3.4} ry={1.7} fill="#fff" opacity={0.55} />
      <Path d="M100 84 Q84 80 76 90 Q86 98 100 90 Q114 98 124 90 Q116 80 100 84 Z" fill="#F4EDE0" stroke="#D9CBB3" strokeWidth={1.3} />
      <Path d="M92 98 Q100 105 108 98" stroke="#4A2E22" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Ellipse cx={80} cy={34} rx={24} ry={7} fill="#fff" opacity={0.2} />
    </G>
  );
}

export function MrBear({ size = 150 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 260) / 200} viewBox="0 0 200 260">
      <MrBearArt />
    </Svg>
  );
}

// ---------- animal customers (drawn in an 80 x 96 box) ----------

export type Species = { id: string; name: string; fur: string; belly: string; inner: string; ear: 'point' | 'round' | 'long' | 'floppy' | 'fox'; tail: 'cat' | 'fox' | 'dog' | 'puff'; stripes?: boolean; panda?: boolean; tip?: string; cap?: string };

export const SPECIES: Species[] = [
  { id: 'cat', name: 'Orange cat', fur: '#F2A65A', belly: '#FFE9CC', inner: '#F7B6B0', ear: 'point', tail: 'cat', stripes: true },
  { id: 'dog', name: 'Puppy', fur: '#E2BA8C', belly: '#FFF1DC', inner: '#B98A5C', ear: 'floppy', tail: 'dog' },
  { id: 'bear', name: 'Brown bear', fur: '#A9764C', belly: '#EBCDA6', inner: '#D8A07C', ear: 'round', tail: 'puff' },
  { id: 'bunny', name: 'Bunny', fur: '#FBF6EE', belly: '#FFF3F3', inner: '#FFB6C8', ear: 'long', tail: 'puff' },
  { id: 'fox', name: 'Fox', fur: '#EC8540', belly: '#FFF3E3', inner: '#3A2A22', ear: 'fox', tail: 'fox', tip: '#FFFFFF' },
  { id: 'panda', name: 'Panda', fur: '#FFFFFF', belly: '#FFFFFF', inner: '#2E2A30', ear: 'round', tail: 'puff', panda: true },
  { id: 'gcat', name: 'Grey cat', fur: '#A3ABBA', belly: '#F1F3F8', inner: '#F5B9C4', ear: 'point', tail: 'cat', stripes: true },
  { id: 'hamster', name: 'Hamster', fur: '#F6D8AB', belly: '#FFF4E2', inner: '#F0B9A8', ear: 'round', tail: 'puff', cap: '#D9954F' },
];

export function AnimalArt({ sp, beat = 0 }: { sp: Species; beat?: 0 | 1 }) {
  const dark = '#2A1F1A';
  const gid = `an-${sp.id}`;
  const base = sp.panda ? '#F4F1EC' : sp.fur;
  const ol = sp.panda ? '#5A5560' : shade(sp.fur, -0.42);
  const limb = sp.panda ? '#2E2A30' : null;
  const fill = `url(#${gid})`;
  const o = { stroke: ol, strokeWidth: 1.3, strokeOpacity: 0.65, strokeLinejoin: 'round' as const };
  const tuft = shade(sp.fur, -0.25);
  return (
    <G>
      <Defs>
        <LinearGradient id={gid} x1="0.15" y1="0" x2="0.85" y2="1">
          <Stop offset="0" stopColor={shade(base, 0.18)} />
          <Stop offset="1" stopColor={shade(base, sp.panda ? -0.12 : -0.2)} />
        </LinearGradient>
        <LinearGradient id={`${gid}-b`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={shade(sp.belly, 0.15)} />
          <Stop offset="1" stopColor={shade(sp.belly, -0.08)} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={40} cy={93} rx={24} ry={3.5} fill="#6B4A2E" opacity={0.18} />
      {/* tail */}
      {sp.tail === 'cat' ? <Path d="M56 80 Q76 78 72 56 Q70 50 66 54 Q68 70 54 72 Z" fill={fill} {...o} /> : null}
      {sp.tail === 'fox' ? (
        <G>
          <Path d="M56 80 Q86 84 80 50 Q72 54 66 62 Q62 72 54 72 Z" fill={fill} {...o} />
          <Path d="M80 50 Q72 54 68 60 Q75 64 80.5 58 Z" fill={sp.tip ?? '#fff'} />
        </G>
      ) : null}
      {sp.tail === 'dog' ? <Path d="M56 78 Q72 74 70 60 Q64 64 54 70 Z" fill={fill} {...o} /> : null}
      {sp.tail === 'puff' ? <Circle cx={60} cy={80} r={6.5} fill={sp.panda ? '#2E2A30' : `url(#${gid}-b)`} {...o} /> : null}
      {/* legs */}
      <Ellipse cx={30} cy={89} rx={9.5} ry={5.8} fill={limb ?? fill} {...o} />
      <Ellipse cx={50} cy={89} rx={9.5} ry={5.8} fill={limb ?? fill} {...o} />
      {/* body */}
      <Ellipse cx={40} cy={68} rx={23.5} ry={24.5} fill={fill} {...o} />
      <Ellipse cx={40} cy={73} rx={14.5} ry={16.5} fill={`url(#${gid}-b)`} />
      <Path d="M24 60 q-2 6 0 11 M56 60 q2 6 0 11 M30 84 q1 3 4 4 M50 84 q-1 3 -4 4" stroke={tuft} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.3} />
      <Ellipse cx={30} cy={56} rx={9} ry={4} fill="#fff" opacity={0.35} />
      {/* arms */}
      <Ellipse cx={19} cy={66 + beat * 2} rx={6.2} ry={12.5} fill={limb ?? fill} transform="rotate(14 19 66)" {...o} />
      <Ellipse cx={61} cy={66 - beat * 2} rx={6.2} ry={12.5} fill={limb ?? fill} transform="rotate(-14 61 66)" {...o} />
      {/* ears */}
      {sp.ear === 'point' ? (
        <G>
          <Path d="M13 26 L16 4 L34 17 Z" fill={fill} {...o} />
          <Path d="M67 26 L64 4 L46 17 Z" fill={fill} {...o} />
          <Path d="M18 20 L19 10 L28 17 Z" fill={sp.inner} />
          <Path d="M62 20 L61 10 L52 17 Z" fill={sp.inner} />
        </G>
      ) : null}
      {sp.ear === 'fox' ? (
        <G>
          <Path d="M11 28 L14 -2 L35 16 Z" fill={fill} {...o} />
          <Path d="M69 28 L66 -2 L45 16 Z" fill={fill} {...o} />
          <Path d="M16 20 L16 6 L28 16 Z" fill={sp.inner} />
          <Path d="M64 20 L64 6 L52 16 Z" fill={sp.inner} />
        </G>
      ) : null}
      {sp.ear === 'round' ? (
        <G>
          <Circle cx={17} cy={15} r={10.5} fill={sp.panda ? '#2E2A30' : fill} {...o} />
          <Circle cx={63} cy={15} r={10.5} fill={sp.panda ? '#2E2A30' : fill} {...o} />
          {sp.panda ? null : <Circle cx={17} cy={16} r={5.4} fill={sp.inner} />}
          {sp.panda ? null : <Circle cx={63} cy={16} r={5.4} fill={sp.inner} />}
        </G>
      ) : null}
      {sp.ear === 'long' ? (
        <G>
          <Ellipse cx={28} cy={-1} rx={8.5} ry={19.5} fill={fill} transform="rotate(-8 28 -1)" {...o} />
          <Ellipse cx={52} cy={-1} rx={8.5} ry={19.5} fill={fill} transform="rotate(8 52 -1)" {...o} />
          <Ellipse cx={28} cy={0} rx={4.2} ry={14} fill={sp.inner} transform="rotate(-8 28 0)" />
          <Ellipse cx={52} cy={0} rx={4.2} ry={14} fill={sp.inner} transform="rotate(8 52 0)" />
        </G>
      ) : null}
      {/* head */}
      <Ellipse cx={40} cy={38} rx={29.5} ry={25.5} fill={fill} {...o} />
      {sp.cap ? <Path d="M12 34 Q14 14 40 13 Q66 14 68 34 Q56 24 40 24 Q24 24 12 34 Z" fill={sp.cap} stroke={shade(sp.cap, -0.3)} strokeWidth={1} strokeOpacity={0.6} /> : null}
      {sp.ear === 'floppy' ? (
        <G>
          <Ellipse cx={13} cy={36} rx={8.5} ry={16.5} fill={sp.inner} transform="rotate(10 13 36)" {...o} />
          <Ellipse cx={67} cy={36} rx={8.5} ry={16.5} fill={sp.inner} transform="rotate(-10 67 36)" {...o} />
        </G>
      ) : null}
      {sp.stripes ? <Path d="M36 14 L36 21 M40 13 L40 21 M44 14 L44 21" stroke={sp.id === 'cat' ? '#D9822F' : '#7C8497'} strokeWidth={2.4} strokeLinecap="round" /> : null}
      {sp.panda ? (
        <G>
          <Ellipse cx={28} cy={37} rx={7.8} ry={9.4} fill="#2E2A30" transform="rotate(20 28 37)" />
          <Ellipse cx={52} cy={37} rx={7.8} ry={9.4} fill="#2E2A30" transform="rotate(-20 52 37)" />
        </G>
      ) : null}
      {sp.id === 'fox' ? <Path d="M11 42 Q26 56 40 52 Q54 56 69 42 Q60 58 40 60 Q20 58 11 42 Z" fill="#FFF3E3" /> : null}
      <Ellipse cx={40} cy={48} rx={12.5} ry={9} fill={sp.panda ? '#F3F0EE' : `url(#${gid}-b)`} />
      <Path d="M14 40 q-3 4 -1 8 M66 40 q3 4 1 8" stroke={tuft} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.35} />
      <Ellipse cx={30} cy={31} rx={10} ry={4} fill="#fff" opacity={0.35} />
      <Ellipse cx={29} cy={38} rx={3.7} ry={4.2} fill={dark} />
      <Ellipse cx={51} cy={38} rx={3.7} ry={4.2} fill={dark} />
      <Circle cx={30.3} cy={36.5} r={1.4} fill="#fff" />
      <Circle cx={52.3} cy={36.5} r={1.4} fill="#fff" />
      <Circle cx={28} cy={40} r={0.7} fill="#fff" opacity={0.8} />
      <Circle cx={50} cy={40} r={0.7} fill="#fff" opacity={0.8} />
      <Path d="M36 44 Q40 41 44 44 Q43 48 40 49 Q37 48 36 44 Z" fill={sp.panda ? '#2E2A30' : '#4A3228'} />
      <Path d="M40 49 Q40 54 35 54.5 M40 49 Q40 54 45 54.5" stroke="#4A3228" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Ellipse cx={21} cy={47} rx={4.4} ry={3.2} fill="#FF9DB4" opacity={0.5} />
      <Ellipse cx={59} cy={47} rx={4.4} ry={3.2} fill="#FF9DB4" opacity={0.5} />
    </G>
  );
}

export function Animal({ sp, size = 56, beat = 0 }: { sp: Species; size?: number; beat?: 0 | 1 }) {
  return (
    <Svg width={size} height={(size * 120) / 92} viewBox="-6 -20 92 120" style={{ overflow: 'visible' }}>
      <AnimalArt sp={sp} beat={beat} />
    </Svg>
  );
}
