// Living water: fish, jellies, a turtle, a far-off whale, kelp and drifting sparkles.
// Animated with CSS keyframes (web only), so it stays smooth and cheap.
import React, { createElement, ReactNode, useEffect } from 'react';
import { Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FishArt, JellyArt, TurtleArt, Whale } from './art';
import { useData } from './db';
import { FRIENDS } from './friends';
import { todayStr } from './logic';

const CSS = `
@keyframes dg-r { from { transform: translateX(-24%); } to { transform: translateX(124%); } }
@keyframes dg-l { from { transform: translateX(124%); } to { transform: translateX(-24%); } }
@keyframes dg-bob { from { transform: translateY(-7px) rotate(-2deg); } to { transform: translateY(7px) rotate(2deg); } }
@keyframes dg-float { from { transform: translateY(0); } to { transform: translateY(-26px); } }
@keyframes dg-rise { 0% { transform: translateY(0) scale(.6); opacity: 0; } 12% { opacity: .95; } 100% { transform: translateY(-460px) scale(1.1); opacity: 0; } }
@keyframes dg-sway { from { transform: rotate(-4deg); } to { transform: rotate(5deg); } }
@keyframes dg-twinkle { 0%, 100% { opacity: .15; } 50% { opacity: .9; } }
@keyframes dg-pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
@keyframes dg-drift { 0% { transform: translate(-10px, 6px) rotate(-1.5deg); } 33% { transform: translate(60px, -14px) rotate(1deg); } 66% { transform: translate(110px, 8px) rotate(-.5deg); } 100% { transform: translate(-10px, 6px) rotate(-1.5deg); } }
@keyframes dg-otter { 0%, 100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-9px) rotate(1.5deg); } }
`;

let injected = false;
function useStyles() {
  useEffect(() => {
    if (injected || Platform.OS !== 'web') return;
    injected = true;
    const el = document.createElement('style');
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

type Box = Record<string, string | number>;
function box(style: Box, children?: ReactNode) {
  return createElement('div', { style: { position: 'absolute', pointerEvents: 'none', ...style } }, children);
}

/** Crosses the whole scene again and again, bobbing as it goes. */
function Swimmer({ top, dir, dur, delay, size, children }: { top: string; dir: 'r' | 'l'; dur: number; delay: number; size: number; children: ReactNode }) {
  const inner = createElement(
    'div',
    { style: { width: size, animation: `dg-bob ${3 + (size % 3)}s ease-in-out ${delay % 2}s infinite alternate`, transform: dir === 'l' ? undefined : undefined } },
    createElement('div', { style: { transform: dir === 'l' ? 'scaleX(-1)' : undefined } }, children)
  );
  return box({ top, left: 0, width: '100%', animation: `dg-${dir} ${dur}s linear ${-delay}s infinite` }, inner);
}

function Sparkle({ left, bottom, dur, delay, size, bubble }: { left: string; bottom: string; dur: number; delay: number; size: number; bubble?: boolean }) {
  return box({
    left,
    bottom,
    width: size,
    height: size,
    borderRadius: size,
    background: bubble ? 'radial-gradient(circle at 30% 30%, rgba(255,255,255,.95), rgba(255,255,255,.25))' : 'rgba(255,255,255,.9)',
    boxShadow: bubble ? 'none' : '0 0 8px 2px rgba(255,255,255,.7)',
    animation: `dg-rise ${dur}s ease-in ${-delay}s infinite`,
  });
}

function Kelp({ side, h, c1, c2, delay }: { side: 'left' | 'right'; h: string; c1: string; c2: string; delay: number }) {
  return box(
    { [side]: side === 'left' ? -6 : -6, bottom: '8%', height: h, width: 54, transformOrigin: '50% 100%', animation: `dg-sway ${4 + delay}s ease-in-out ${-delay}s infinite alternate` },
    <Svg width="100%" height="100%" viewBox="0 0 54 200" preserveAspectRatio="none">
      <Path d="M27 200 Q4 160 26 120 Q48 80 24 40 Q14 20 26 0" stroke={c1} strokeWidth={13} fill="none" strokeLinecap="round" />
      <Path d="M30 200 Q50 164 32 130 Q14 96 34 60" stroke={c2} strokeWidth={9} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

const FISH: { body: string; fin: string; belly: string }[] = [
  { body: '#FFB27A', fin: '#FF8F66', belly: '#FFE3C8' },
  { body: '#FF9FBD', fin: '#F5799F', belly: '#FFD9E5' },
  { body: '#7FB7F2', fin: '#5C93DE', belly: '#D3E8FC' },
  { body: '#FFE27A', fin: '#F5C84F', belly: '#FFF4C6' },
  { body: '#B9A6F5', fin: '#977FE6', belly: '#E4DAFC' },
];

export function Ambient() {
  useStyles();
  const data = useData();
  if (Platform.OS !== 'web') return null;
  const t = todayStr();
  const whaleDay = data.bills.some((b) => b.nextDate <= t) || data.ledger.some((l) => l.kind === 'bill' && l.date === t);
  const fish = (i: number, w: number) => (
    <Svg width={w} height={(w * 40) / 64} viewBox="0 0 64 40">
      <FishArt {...FISH[i % FISH.length]} />
    </Svg>
  );
  return (
    <>
      {/* on whale day the whale floats about in the background */}
      {whaleDay
        ? box({ left: '8%', top: '5%', width: 230, opacity: 0.4, animation: 'dg-drift 26s ease-in-out infinite' }, <Whale size={230} />)
        : null}
      {box({ left: 0, top: 0, width: '100%', height: '100%', animation: 'dg-pulse 7s ease-in-out infinite', background: 'radial-gradient(ellipse at 40% -10%, rgba(255,255,255,.28), rgba(255,255,255,0) 60%)' })}
      <Kelp side="left" h="46%" c1="#79D6A6" c2="#5CBF92" delay={0} />
      <Kelp side="right" h="52%" c1="#6FD0B4" c2="#9BE6C4" delay={1.4} />
      {/* fish schools at different depths */}
      <Swimmer top="14%" dir="r" dur={26} delay={3} size={44}>{fish(0, 44)}</Swimmer>
      <Swimmer top="17%" dir="r" dur={26} delay={5} size={34}>{fish(0, 34)}</Swimmer>
      <Swimmer top="30%" dir="l" dur={34} delay={11} size={52}>{fish(1, 52)}</Swimmer>
      <Swimmer top="42%" dir="r" dur={30} delay={8} size={40}>{fish(2, 40)}</Swimmer>
      <Swimmer top="46%" dir="r" dur={30} delay={10} size={30}>{fish(2, 30)}</Swimmer>
      <Swimmer top="55%" dir="l" dur={40} delay={2} size={36}>{fish(3, 36)}</Swimmer>
      <Swimmer top="62%" dir="r" dur={36} delay={16} size={46}>{fish(4, 46)}</Swimmer>
      <Swimmer top="24%" dir="l" dur={60} delay={30} size={84}>
        <Svg width={84} height={52} viewBox="0 0 90 56">
          <TurtleArt />
        </Svg>
      </Swimmer>
      {/* friends the otter bought */}
      {FRIENDS.filter((f) => data.ownedDecor.includes(f.id)).map((f, i) => {
        let h = 0;
        for (const ch of f.id) h = (h * 31 + ch.charCodeAt(0)) % 997;
        const top = 12 + (h % 55);
        return (
          <Swimmer key={f.id} top={`${top}%`} dir={i % 2 === 0 ? 'r' : 'l'} dur={22 + (h % 24)} delay={(h % 20) + i * 3} size={f.size}>
            <Svg width={f.size} height={(f.size * f.h) / f.w} viewBox={`0 0 ${f.w} ${f.h}`}>
              <f.Art />
            </Svg>
          </Swimmer>
        );
      })}
      {/* jellies drifting up and down */}
      {box({ left: '14%', top: '36%', animation: 'dg-float 5s ease-in-out infinite alternate' },
        <Svg width={46} height={64} viewBox="0 0 50 70"><JellyArt /></Svg>)}
      {box({ left: '78%', top: '50%', animation: 'dg-float 6.5s ease-in-out -2s infinite alternate' },
        <Svg width={34} height={48} viewBox="0 0 50 70"><JellyArt /></Svg>)}
      {/* bubbles and sparkles */}
      <Sparkle left="10%" bottom="6%" dur={9} delay={0} size={9} bubble />
      <Sparkle left="26%" bottom="4%" dur={12} delay={4} size={6} bubble />
      <Sparkle left="44%" bottom="10%" dur={10} delay={7} size={11} bubble />
      <Sparkle left="63%" bottom="5%" dur={13} delay={2} size={7} bubble />
      <Sparkle left="82%" bottom="8%" dur={11} delay={9} size={10} bubble />
      <Sparkle left="35%" bottom="30%" dur={8} delay={1} size={3} />
      <Sparkle left="58%" bottom="42%" dur={9} delay={5} size={4} />
      <Sparkle left="72%" bottom="24%" dur={10} delay={3} size={3} />
      <Sparkle left="20%" bottom="50%" dur={12} delay={6} size={4} />
      <Sparkle left="90%" bottom="38%" dur={9} delay={8} size={3} />
    </>
  );
}

/** Wraps the otter so it floats and tilts gently. */
export function Floaty({ children }: { children: ReactNode }) {
  useStyles();
  if (Platform.OS !== 'web') return <>{children}</>;
  return createElement('div', { style: { animation: 'dg-otter 3.4s ease-in-out infinite', pointerEvents: 'none' } }, children);
}
