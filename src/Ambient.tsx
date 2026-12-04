// Living water: fish, jellies, a turtle, a far-off whale, kelp and drifting sparkles.
// Animated with CSS keyframes (web only), so it stays smooth and cheap.
import React, { createElement, ReactNode, useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SCENE_H, Whale } from './art';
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

export function Ambient() {
  useStyles();
  const data = useData();
  if (Platform.OS !== 'web') return null;
  const t = todayStr();
  const whaleDay = data.bills.some((b) => b.nextDate <= t) || data.ledger.some((l) => l.kind === 'bill' && l.date === t);
  return (
    <>
      {/* on whale day the whale floats about in the background */}
      {whaleDay
        ? box({ left: '8%', top: '5%', width: 230, opacity: 0.4, animation: 'dg-drift 26s ease-in-out infinite' }, <Whale size={230} />)
        : null}
      {box({ left: 0, top: 0, width: '100%', height: '100%', animation: 'dg-pulse 7s ease-in-out infinite', background: 'radial-gradient(ellipse at 40% -10%, rgba(255,255,255,.28), rgba(255,255,255,0) 60%)' })}
      <Kelp side="left" h="46%" c1="#79D6A6" c2="#5CBF92" delay={0} />
      <Kelp side="right" h="52%" c1="#6FD0B4" c2="#9BE6C4" delay={1.4} />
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

// ---------- swimming: friends and the otter wander on their own ----------

type MoveCfg = {
  w: number; // element size in px
  h: number;
  slow: [number, number]; // cruising speed range, px/s
  dash: [number, number]; // sudden burst speed range
  top: number; // how high it may go (fraction of the scene height)
  bottom: number; // how low (fraction of the scene height, for the bottom edge)
  faces: 1 | -1; // which way the art is drawn: 1 = right, -1 = left
  bob: number; // gentle up-and-down wobble in px
  pitch: number; // how much it tilts when swimming up or down (0 = never)
  vertical?: boolean; // jellies mostly rise and sink
  shuffleDepth?: boolean; // now and then swaps between swimming behind and in front of the otter
  start?: (W: number, H: number) => [number, number];
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Moves its child around the scene: slow, then a sudden dash, up and down, always facing where it swims. */
function Mover({ cfg, children }: { cfg: MoveCfg; children: ReactNode }) {
  useStyles();
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current as HTMLElement | null;
    if (!el || !el.parentElement) return;
    const par = el.parentElement;
    const size = () => ({ W: par.offsetWidth || 360, H: par.offsetHeight || SCENE_H });
    const { W, H } = size();
    const [sx, sy] = cfg.start ? cfg.start(W, H) : [rand(0, W - cfg.w), rand(cfg.top * H, cfg.bottom * H - cfg.h)];
    const s = { x: sx, y: sy, vx: 0, vy: 0, tx: sx, ty: sy, speed: rand(...cfg.slow), want: rand(...cfg.slow), dash: false, timer: rand(1, 4), face: Math.random() < 0.5 ? 1 : -1, rot: 0, depthTimer: rand(2, 12), t: Math.random() * 20, phase: Math.random() * 6.28 };
    const pick = (W: number, H: number) => {
      const lo = cfg.top * H;
      const hi = Math.max(lo, cfg.bottom * H - cfg.h);
      for (let n = 0; n < 8; n++) {
        s.ty = rand(lo, hi);
        s.tx = cfg.vertical ? Math.min(W - cfg.w, Math.max(0, s.x + rand(-60, 60))) : rand(0, W - cfg.w);
        if (Math.hypot(s.tx - s.x, s.ty - s.y) > 90) break; // a real trip, not a little dither
      }
    };
    pick(W, H);
    if (cfg.shuffleDepth) el.style.zIndex = Math.random() < 0.5 ? '3' : '7'; // the otter is at 5
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { W, H } = size();
      s.t += dt;
      if (cfg.shuffleDepth) {
        s.depthTimer -= dt;
        if (s.depthTimer <= 0) {
          s.depthTimer = rand(4, 16);
          el.style.zIndex = Math.random() < 0.5 ? '3' : '7';
        }
      }
      s.timer -= dt;
      if (s.timer <= 0) {
        s.dash = !s.dash;
        s.timer = s.dash ? rand(0.5, 1.1) : rand(2, 5);
        s.want = s.dash ? rand(...cfg.dash) : rand(...cfg.slow);
      }
      // speeding up is sudden, slowing down is gradual
      s.speed += (s.want - s.speed) * Math.min(1, dt * (s.want > s.speed ? 4 : 1.2));
      let dx = s.tx - s.x;
      let dy = s.ty - s.y;
      const d = Math.hypot(dx, dy);
      if (d < 30) pick(W, H);
      else {
        dx /= d;
        dy /= d;
      }
      const k = Math.min(1, dt * 1.1); // steer gently so turns are wide and smooth
      s.vx += (dx * s.speed - s.vx) * k;
      s.vy += (dy * s.speed * (cfg.vertical ? 1.2 : 0.8) - s.vy) * k;
      s.x = Math.min(W - cfg.w, Math.max(0, s.x + s.vx * dt));
      s.y = Math.min(Math.max(cfg.top * H, cfg.bottom * H - cfg.h), Math.max(cfg.top * H, s.y + s.vy * dt));
      if (Math.abs(s.vx) > 6) s.face += ((s.vx > 0 ? 1 : -1) - s.face) * Math.min(1, dt * 5);
      const wob = Math.sin(s.t * 1.3 + s.phase) * 1.2; // a slow, barely-there sway
      const tilt = cfg.pitch ? Math.max(-1, Math.min(1, Math.atan2(s.vy, Math.max(24, Math.abs(s.vx))) / 0.5)) * cfg.pitch : 0;
      s.rot += (tilt * s.face - s.rot) * Math.min(1, dt * 2); // follows the turn smoothly, easing to level mid-turn
      const bob = Math.sin(s.t * 0.9 + s.phase) * cfg.bob;
      el.style.transform = `translate(${s.x.toFixed(2)}px, ${(s.y + bob).toFixed(2)}px) rotate(${(s.rot + (cfg.pitch ? wob : 0)).toFixed(2)}deg) scaleX(${(s.face * cfg.faces).toFixed(3)})`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createElement('div', { ref, style: { position: 'absolute', left: 0, top: 0, width: cfg.w, height: cfg.h, pointerEvents: 'none', willChange: 'transform', zIndex: 5 } }, children);
}

/** The sea friends the otter bought. They swim in front of the otter. */
export function Swimmers() {
  const data = useData();
  if (Platform.OS !== 'web') return null;
  return (
    <>
      {data.ownedDecor.flatMap((id, k) => {
        const f = FRIENDS.find((x) => x.id === id);
        return f ? [{ f, k }] : [];
      }).map(({ f, k }) => {
        const h = (f.size * f.h) / f.w;
        const jelly = f.id === 'f-jelly';
        const big = f.size > 100;
        const cfg: MoveCfg = {
          w: f.size,
          h,
          slow: jelly ? [6, 12] : big ? [12, 22] : [14, 26],
          dash: jelly ? [28, 40] : big ? [55, 85] : [70, 115],
          top: 0.06,
          bottom: 0.74,
          faces: f.faces ?? 1,
          bob: jelly ? 5 : 2,
          pitch: jelly ? 0 : f.id === 'f-seahorse' ? 6 : 16,
          vertical: jelly || f.id === 'f-seahorse',
          shuffleDepth: true,
        };
        return (
          <Mover key={`${f.id}-${k}`} cfg={cfg}>
            <Svg width={f.size} height={h} viewBox={`0 0 ${f.w} ${f.h}`}>
              <f.Art />
            </Svg>
          </Mover>
        );
      })}
    </>
  );
}

/** The otter swims around the scene too, but never leaves the frame. */
export function SwimmingOtter({ size, children }: { size: number; children: ReactNode }) {
  const h = Math.round((size * 182) / 356);
  const cfg: MoveCfg = {
    w: size,
    h,
    slow: [8, 16],
    dash: [34, 52],
    top: 0.04,
    bottom: 0.8,
    faces: 1,
    bob: 0,
    pitch: 5,
    start: (W, H) => [(W - size) / 2, ((298 - 74) / SCENE_H) * H],
  };
  if (Platform.OS !== 'web') return <>{children}</>;
  return <Mover cfg={cfg}>{children}</Mover>;
}
