// The living bakery: the otter walks between the counter and the oven, animal friends drop in to buy pastries,
// Mr. Bear the landlord stops by on rent day, and the oven flickers. Web only (CSS and requestAnimationFrame).
import React, { createElement, ReactNode, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Animal, Fish, Otter, Pose, SPECIES, MrBear } from './art';
import { CASE_SIZE, KITCHEN, RecipeIcon, SCENE_H, SCENE_W, SHOP_FLOOR, caseSlot, stock } from './bakery';
import { useData } from './db';
import { customerCount, ownedRecipes, savedTotal, todayStr } from './logic';

const CSS = `
@keyframes bk-steam { 0% { transform: translateY(0) scale(.7); opacity: 0; } 20% { opacity: .55; } 100% { transform: translateY(-44px) scale(1.5); opacity: 0; } }
@keyframes bk-flicker { 0%, 100% { opacity: .6; transform: scale(1); } 35% { opacity: .95; transform: scale(1.07); } 70% { opacity: .7; transform: scale(.96); } }
@keyframes bk-mote { 0% { transform: translate(0, 0); opacity: 0; } 20% { opacity: .85; } 100% { transform: translate(16px, -70px); opacity: 0; } }
@keyframes bk-bob { from { transform: translateY(0) rotate(-1deg); } to { transform: translateY(-6px) rotate(1deg); } }
@keyframes bk-flame1 { 0%,100% { transform: scale(1,1) skewX(0deg); } 20% { transform: scale(.94,1.1) skewX(7deg); } 45% { transform: scale(1.05,.9) skewX(-6deg); } 70% { transform: scale(.97,1.14) skewX(5deg); } }
@keyframes bk-flame2 { 0%,100% { transform: scale(1,1) skewX(0deg); } 30% { transform: scale(1.08,.86) skewX(-9deg); } 60% { transform: scale(.9,1.2) skewX(8deg); } }
@keyframes bk-flyx { from { transform: translateX(0); } to { transform: translateX(var(--dx)); } }
@keyframes bk-flyy { 0% { transform: translateY(0) scale(.7); opacity: 0; } 12% { opacity: 1; } 50% { transform: translateY(calc(var(--dy) * .5 - 30px)) scale(1); } 90% { opacity: 1; } 100% { transform: translateY(var(--dy)) scale(.75); opacity: 0; } }
@keyframes bk-pop { 0% { transform: translateX(-50%) scale(.4); opacity: 0; } 100% { transform: translateX(-50%) scale(1); opacity: 1; } }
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
const box = (style: Box, children?: ReactNode, key?: string) => createElement('div', { key, style: { position: 'absolute', pointerEvents: 'none', ...style } }, children);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const FONT = '"Gaegu", "Comic Sans MS", cursive';

/** A 360 x 500 stage scaled to fit the scene, so everything inside uses scene units. */
function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current as HTMLElement | null;
    const par = el?.parentElement;
    if (!el || !par) return;
    const fit = () => {
      el.style.transform = `scale(${(par.offsetWidth || SCENE_W) / SCENE_W})`;
    };
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(par);
    window.addEventListener('resize', fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);
  return createElement('div', { ref, style: { position: 'absolute', left: 0, top: 0, width: SCENE_W, height: SCENE_H, transformOrigin: '0 0', pointerEvents: 'none' } }, children);
}

function Bubble({ children, dy = -8, wide = false, onTap }: { children?: ReactNode; dy?: number; wide?: boolean; onTap?: () => void }) {
  return createElement(
    'div',
    {
      onClick: onTap,
      onPointerDown: onTap ? (e: { stopPropagation: () => void }) => e.stopPropagation() : undefined,
      style: {
        pointerEvents: onTap ? 'auto' : 'none',
        cursor: onTap ? 'pointer' : 'default',
        position: 'absolute',
        left: '50%',
        top: dy,
        transform: 'translateX(-50%)',
        transformOrigin: '50% 100%',
        animation: 'bk-pop .22s ease-out',
        background: '#fff',
        borderRadius: 14,
        padding: wide ? '2px 10px' : '3px 6px',
        fontFamily: FONT,
        fontSize: 15,
        fontWeight: 700,
        color: '#5A3E2B',
        whiteSpace: 'nowrap',
        boxShadow: '0 2px 8px rgba(90,62,43,.2)',
        lineHeight: '18px',
      },
    },
    children,
    createElement('div', { style: { position: 'absolute', left: '50%', bottom: -4, width: 8, height: 8, background: '#fff', transform: 'translateX(-50%) rotate(45deg)' } })
  );
}


// ---------- little things that fly through the shop (pastries off the shelf, fish to the otter, fresh bakes) ----------

type Fly = { k: number; kind: 'item' | 'fish'; id: string; x0: number; y0: number; x1: number; y1: number };
const flySubs = new Set<(f: Fly) => void>();
let flyKey = 0;
const fly = (kind: Fly['kind'], id: string, x0: number, y0: number, x1: number, y1: number) => flySubs.forEach((f) => f({ k: ++flyKey, kind, id, x0, y0, x1, y1 }));
/** The otter's current spot, so customers know where to send their fish. */
const otterAt = { x: 200, y: 340 };
const OVEN_MOUTH = { x: 297, y: 246 };

/** One baking round: puts one pastry back in the case, or the whole lot if the case has been cleared out. */
function bakeRound(shown: string[]) {
  const missing = shown.filter((id) => stock.isSold(id));
  if (!missing.length) return;
  const batch = missing.length === shown.length ? missing : [missing[Math.floor(Math.random() * missing.length)]];
  batch.forEach((id, n) => {
    const slot = caseSlot(shown.indexOf(id));
    setTimeout(() => {
      fly('item', id, OVEN_MOUTH.x, OVEN_MOUTH.y, slot.x, slot.y);
      setTimeout(() => stock.put(id), 800);
    }, n * 160);
  });
}

// ---------- the otter ----------

type Step = { x: number; y: number; pose: Pose; emoji: string; label: string; secs: [number, number] };
const PLAN: Step[] = [
  { x: 92, y: 330, pose: 'knead', emoji: '🍞', label: 'kneading', secs: [7, 10] },
  { x: 176, y: 352, pose: 'idle', emoji: '🥐', label: 'boxing treats', secs: [3, 4.5] },
  { x: 236, y: 344, pose: 'bake', emoji: '🥖', label: 'baking', secs: [5, 7] },
  { x: 236, y: 344, pose: 'fire', emoji: '🔥', label: 'firing the oven', secs: [5, 7] },
  { x: 200, y: 348, pose: 'idle', emoji: '🎶', label: '', secs: [2, 3] },
];

function BakerOtter({ idle, shownRef }: { idle?: boolean; shownRef: React.MutableRefObject<string[]> }) {
  const outer = useRef<HTMLElement | null>(null);
  const inner = useRef<HTMLElement | null>(null);
  const [pose, setPose] = useState<Pose>('knead');
  const [beat, setBeat] = useState<0 | 1>(0);
  const [say, setSay] = useState<{ emoji: string; label: string } | null>({ emoji: PLAN[0].emoji, label: PLAN[0].label });

  useEffect(() => {
    const id = setInterval(() => setBeat((b) => (b ? 0 : 1)), 430);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const a = outer.current as HTMLElement | null;
    const b = inner.current as HTMLElement | null;
    if (!a || !b) return;
    const s = { i: 0, x: PLAN[0].x, y: PLAN[0].y, mode: 'at' as 'at' | 'walk', timer: rand(...PLAN[0].secs), path: [] as { x: number; y: number }[], face: 1, t: 0, want: 1, rot: 0 };
    let last = performance.now();
    let raf = 0;
    const place = (bob: number, rot: number) => {
      const sc = 0.9 + ((s.y - KITCHEN.minY) / (KITCHEN.maxY - KITCHEN.minY)) * 0.18;
      const w = 108 * sc;
      const h = (w * 230) / 200;
      a.style.width = `${w}px`;
      a.style.height = `${h}px`;
      a.style.transform = `translate(${(s.x - w / 2).toFixed(2)}px, ${(s.y - h * 0.95 + bob).toFixed(2)}px)`;
      a.style.zIndex = String(Math.round(s.y));
      otterAt.x = s.x;
      otterAt.y = s.y;
      b.style.transform = `rotate(${rot.toFixed(2)}deg) scaleX(${s.face.toFixed(3)})`;
      b.style.transformOrigin = '50% 90%';
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      s.t += dt;
      let bob = 0;
      let rot = 0;
      if (s.mode === 'at') {
        s.want = 1;
        s.timer -= dt;
        if (s.timer <= 0) {
          const from = PLAN[s.i];
          if (from.pose === 'bake') bakeRound(shownRef.current);
          s.i = (s.i + 1) % PLAN.length;
          const nx = PLAN[s.i];
          // the prep island sits mid-floor: step round its right end to get behind or in front of it
          s.path = from.pose === 'knead' || nx.pose === 'knead' ? [{ x: 196, y: 330 }] : [];
          s.mode = 'walk';
          setPose('idle');
          setSay(nx.pose === 'idle' && !nx.label ? { emoji: nx.emoji, label: '' } : null);
        }
        bob = Math.sin(s.t * 2.2) * -1.5;
      } else {
        const tg = PLAN[s.i];
        const wp = s.path[0];
        const goal = wp ?? tg;
        const dx = goal.x - s.x;
        const dy = goal.y - s.y;
        const d = Math.hypot(dx, dy);
        const arrive = d < 3;
        if (!arrive) {
          const sp = Math.min(d, 58 * dt);
          s.x += (dx / d) * sp;
          s.y += (dy / d) * sp;
          if (Math.abs(dx) > 4) s.want = dx > 0 ? 1 : -1;
          bob = -Math.abs(Math.sin(s.t * 9)) * 4;
          rot = Math.sin(s.t * 9) * 3.2;
        } else if (wp) {
          s.path.shift();
        } else {
          s.mode = 'at';
          s.timer = rand(...tg.secs);
          setPose(tg.pose);
          setSay({ emoji: tg.emoji, label: tg.label });
        }
      }
      s.face += (s.want - s.face) * Math.min(1, dt * 9);
      s.rot += (rot - s.rot) * Math.min(1, dt * 12);
      place(bob, s.rot);
      raf = requestAnimationFrame(frame);
    };
    place(0, 0);
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return createElement(
    'div',
    { ref: outer, style: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none', willChange: 'transform' } },
    say ? createElement(Bubble, { key: `${say.emoji}${say.label}`, dy: -34, wide: true }, say.label ? `${say.emoji} ${say.label}` : say.emoji) : null,
    createElement('div', { ref: inner, style: { width: '100%', height: '100%' } }, createElement(Otter, { size: 108, pose: idle ? 'idle' : pose, beat }))
  );
}

// ---------- the customers ----------

const SPOTS = [34, 92, 150, 208, 266, 324];
const sizeOf = (i: number) => 74 + ((i * 11) % 5) * 4;

function Customer({ i, recipes }: { i: number; recipes: React.MutableRefObject<string[]> }) {
  const outer = useRef<HTMLElement | null>(null);
  const inner = useRef<HTMLElement | null>(null);
  const [wish, setWish] = useState<{ id: string; done: boolean; out?: boolean } | null>(null);
  const tap = useRef(false);
  const [beat, setBeat] = useState<0 | 1>(0);
  const sp = SPECIES[i % SPECIES.length];

  useEffect(() => {
    const id = setInterval(() => setBeat((b) => (b ? 0 : 1)), 600 + i * 40);
    return () => clearInterval(id);
  }, [i]);

  useEffect(() => {
    const a = outer.current as HTMLElement | null;
    const b = inner.current as HTMLElement | null;
    if (!a || !b) return;
    const spot = SPOTS[(i * 5) % SPOTS.length] + (i >= SPOTS.length ? 22 : 0);
    const lane = SHOP_FLOOR.minY + ((i * 7) % 4) * 8;
    const SIZE = sizeOf(i);
    const H = (SIZE * 120) / 92;
    const s = { x: -70, y: lane, mode: 'away' as 'away' | 'in' | 'buy' | 'out', timer: rand(0.5, 3) + i * 1.8, side: 1, t: rand(0, 9), phase: 0, serve: 0, sv: 0, id: '' };
    let last = performance.now();
    let raf = 0;
    const place = (hop: number, rot: number) => {
      const sc = 0.92 + ((s.y - SHOP_FLOOR.minY) / (SHOP_FLOOR.maxY - SHOP_FLOOR.minY)) * 0.14;
      a.style.transform = `translate(${(s.x - (SIZE * sc) / 2).toFixed(2)}px, ${(s.y - H * sc * 0.94 + hop).toFixed(2)}px) scale(${sc.toFixed(3)})`;
      a.style.transformOrigin = '50% 94%';
      a.style.zIndex = String(Math.round(s.y) + i);
      b.style.transform = `rotate(${rot.toFixed(2)}deg)`;
      b.style.transformOrigin = '50% 90%';
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      s.t += dt;
      let hop = 0;
      let rot = 0;
      if (s.mode === 'away') {
        s.timer -= dt;
        if (s.timer <= 0) {
          s.side = Math.random() < 0.5 ? -1 : 1;
          s.x = s.side < 0 ? -70 : SCENE_W + 70;
          s.mode = 'in';
        }
      } else if (s.mode === 'in') {
        const dx = spot - s.x;
        const sp2 = 46 * dt;
        if (Math.abs(dx) <= sp2) {
          s.x = spot;
          s.mode = 'buy';
          s.phase = 0;
          s.serve = 0;
          tap.current = false;
          const avail = recipes.current.slice(0, CASE_SIZE).filter((id) => !stock.isSold(id));
          if (avail.length) {
            s.id = avail[Math.floor(Math.random() * avail.length)];
            s.timer = 999;
            setWish({ id: s.id, done: false });
          } else {
            s.serve = 3;
            s.timer = 2.4;
            setWish({ id: '', done: false, out: true });
          }
        } else {
          s.x += Math.sign(dx) * sp2;
          hop = -Math.abs(Math.sin(s.t * 10)) * 4;
          rot = Math.sin(s.t * 10) * 5;
        }
      } else if (s.mode === 'buy') {
        s.phase += dt;
        if (s.serve === 0 && (tap.current || s.phase > 4)) {
          // take it off the shelf (or something else if someone just got the last one)
          const shown = recipes.current.slice(0, CASE_SIZE);
          if (stock.isSold(s.id)) {
            const avail = shown.filter((id) => !stock.isSold(id));
            s.id = avail[Math.floor(Math.random() * avail.length)] ?? '';
          }
          if (s.id) {
            stock.take(s.id);
            const slot = caseSlot(shown.indexOf(s.id));
            fly('item', s.id, slot.x, slot.y, s.x, s.y - H * 0.42);
            s.serve = 1;
            s.sv = 0;
          } else {
            s.serve = 3;
            s.timer = 2.2;
            setWish({ id: '', done: false, out: true });
          }
        } else if (s.serve === 1) {
          s.sv += dt;
          if (s.sv > 0.9) {
            fly('fish', '', s.x, s.y - H * 0.5, otterAt.x, otterAt.y - 62);
            setWish((w) => (w ? { ...w, done: true } : w));
            s.serve = 2;
            s.timer = 2.2;
          }
        } else if (s.serve >= 2) {
          s.timer -= dt;
        }
        hop = Math.max(0, Math.sin(s.t * 3)) * -1.5;
        if (s.serve >= 2 && s.timer <= 0) {
          setWish(null);
          s.side = s.x < SCENE_W / 2 ? -1 : 1;
          s.mode = 'out';
        }
      } else {
        s.x += s.side * 50 * dt;
        hop = -Math.abs(Math.sin(s.t * 10)) * 4;
        rot = Math.sin(s.t * 10) * 5;
        if (s.x < -70 || s.x > SCENE_W + 70) {
          s.mode = 'away';
          s.timer = rand(3, 9);
        }
      }
      place(hop, rot);
      raf = requestAnimationFrame(frame);
    };
    place(0, 0);
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [i, recipes]);

  return createElement(
    'div',
    { ref: outer, style: { position: 'absolute', left: 0, top: 0, width: sizeOf(i), pointerEvents: 'none', willChange: 'transform' } },
    wish
      ? createElement(
          Bubble,
          { key: wish.out ? 'out' : wish.done ? 'done' : 'want', dy: -34, onTap: !wish.done && !wish.out ? () => { tap.current = true; } : undefined },
          wish.out
            ? createElement('span', { style: { fontSize: 20, lineHeight: '30px' } }, '😢')
            : wish.done
            ? createElement('span', { style: { color: '#E8445A', fontSize: 20, lineHeight: '30px' } }, '♥')
            : createElement(RecipeIcon, { id: wish.id, size: 38 })
        )
      : null,
    createElement('div', { ref: inner, style: { width: sizeOf(i) } }, createElement(Animal, { sp, size: sizeOf(i), beat }))
  );
}

// ---------- the room itself ----------

export function Bakery() {
  useStyles();
  const data = useData();
  const recipes = useRef<string[]>([]);
  recipes.current = ownedRecipes(data);
  const shown = useRef<string[]>([]);
  shown.current = recipes.current.slice(0, CASE_SIZE);
  const [flies, setFlies] = useState<Fly[]>([]);
  useEffect(() => {
    const f = (x: Fly) => {
      setFlies((l) => [...l, x]);
      setTimeout(() => setFlies((l) => l.filter((y) => y.k !== x.k)), 1100);
    };
    flySubs.add(f);
    return () => {
      flySubs.delete(f);
    };
  }, []);
  if (Platform.OS !== 'web') return null;
  const t = todayStr();
  const rentDay = data.bills.some((b) => b.nextDate <= t) || data.ledger.some((l) => l.kind === 'bill' && l.date === t);
  const n = customerCount(savedTotal(data));
  return createElement(
    Stage,
    null,
    // warm oven glow, steam and floating flour
    box({ left: 262, top: 206, width: 70, height: 66, borderRadius: 40, background: 'radial-gradient(circle, rgba(255,170,60,.7), rgba(255,170,60,0) 70%)', animation: 'bk-flicker 1.7s ease-in-out infinite' }),
    [0, 1, 2].map((k) => box({ left: 291 + k * 6, top: 132, width: 12, height: 12, borderRadius: 12, background: 'rgba(255,255,255,.8)', animation: `bk-steam 3.6s ease-out ${k * 1.2}s infinite` }, undefined, `st${k}`)),
    [0, 1, 2, 3, 4].map((k) => box({ left: 30 + k * 62, top: 190 + (k % 2) * 30, width: 4, height: 4, borderRadius: 4, background: 'rgba(255,255,255,.9)', boxShadow: '0 0 6px rgba(255,255,255,.8)', animation: `bk-mote ${7 + k}s linear ${k * 1.3}s infinite` }, undefined, `mo${k}`)),
    // living flames in the oven mouth (same shape as the painted ones, now swaying)
    box({ left: 262, top: 214, width: 70, height: 52, zIndex: 60 },
      createElement('svg', { width: 70, height: 52, viewBox: '262 214 70 52', style: { display: 'block', overflow: 'visible' } },
        createElement('g', { style: { transformBox: 'fill-box', transformOrigin: '50% 100%', animation: 'bk-flame1 .9s ease-in-out infinite' } },
          createElement('path', { d: 'M281 272 Q277 252 288 243 Q288 256 296 250 Q299 242 306 235 Q315 252 312 272 Z', fill: '#FF8A3D' })),
        createElement('g', { style: { transformBox: 'fill-box', transformOrigin: '50% 100%', animation: 'bk-flame2 .6s ease-in-out infinite' } },
          createElement('path', { d: 'M289 272 Q288 260 296 256 Q300 262 304 258 Q308 266 306 272 Z', fill: '#FFD35A' })))),
    // the prep table the otter kneads on (in front of the otter's legs)
    box({ left: 26, top: 304, width: 134, height: 40, zIndex: 338, background: 'linear-gradient(#F3E2C2 0 6px, #C9803F 6px)', borderRadius: '8px 8px 4px 4px', boxShadow: '0 4px 6px rgba(80,40,10,.3)', overflow: 'hidden' },
      createElement(React.Fragment, null,
        box({ left: 0, top: 0, width: 134, height: 9, background: 'repeating-conic-gradient(#E0513F 0 25%, #FFF6E6 0 50%) 0 0 / 14px 14px', opacity: 0.95 }, undefined, 'cl'),
        box({ left: 8, top: 14, width: 54, height: 22, borderRadius: 5, background: '#B26C30', boxShadow: 'inset 0 0 0 2px #8E5424' }, undefined, 'd1'),
        box({ left: 72, top: 14, width: 54, height: 22, borderRadius: 5, background: '#B26C30', boxShadow: 'inset 0 0 0 2px #8E5424' }, undefined, 'd2'))),
    createElement(BakerOtter, { key: 'otter', shownRef: shown }),
    flies.map((f) =>
      box(
        { left: f.x0 - 18, top: f.y0 - 14, zIndex: 950, ['--dx' as string]: `${f.x1 - f.x0}px`, ['--dy' as string]: `${f.y1 - f.y0}px`, animation: 'bk-flyx .9s linear forwards' } as Box,
        box({ left: 0, top: 0, ['--dy' as string]: `${f.y1 - f.y0}px`, animation: 'bk-flyy .9s ease-in-out forwards' } as Box, f.kind === 'fish' ? createElement(Fish, { size: 34 }) : createElement(RecipeIcon, { id: f.id, size: 36 })),
        `fly${f.k}`
      )
    ),
    Array.from({ length: n }, (_, i) => createElement(Customer, { key: `c${i}`, i, recipes })),
    rentDay
      ? box(
          { left: 206, top: 326, width: 130, zIndex: 900, animation: 'bk-bob 2.8s ease-in-out infinite alternate' },
          createElement(React.Fragment, null, createElement(Bubble, { dy: -30, wide: true }, 'Rent day! 🏠'), createElement(MrBear, { size: 130 }))
        )
      : null
  );
}
