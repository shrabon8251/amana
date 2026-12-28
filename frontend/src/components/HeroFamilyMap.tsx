// AMANA — hero family map as a BACKGROUND layer (matches the artifact
// hero). The living Evidence Map sits behind the hero content as a
// full-bleed background layer (absolute inset-0, aria-hidden,
// pointer-events-none): 8 nodes + 17 edges, silhouette member icons
// with name labels, record nodes, golden pulses travelling along
// granted edges, red dashed lines on locked edges.
//
// Replicated from the artifact's FamilyHeroBackground:
//  - node positions (wide desktop) and all 17 edges (3 family,
//    10 access, 4 locked) verbatim
//  - map-layer opacity 0.48 light / 0.55 dark
//  - readability shade: opacity 0.85, 90deg left-to-right fading to
//    transparent at 55% on desktop, 180deg top-to-bottom to 60%
//    below lg (see .hero-shade in index.css)
//  - edge strokes: family 1.2 / 0.35, access 1.6 / 0.6 with bow
//    min(36, max(10, dist*0.09)) away from centre, locked 1.2 /
//    0.55 dashed '3 6'; pulses gold, 2600+(i%5)*420 ms
//  - node drift: owner 4px, others 7px, speed 0.55+(i%4)*0.09,
//    phase i*1.37
// One deliberate deviation: the artifact's mobile (narrow) layout
// puts Arif at y=96%, below the first viewport — here the narrow
// y-range is compressed to 10–44% so every node and label stays
// visible in the first viewport on phones.
// Decorative only: no pause/play, no tap-to-highlight (same as the
// artifact's shipped hero). One rAF loop writes transforms/positions
// straight to DOM refs (no React state per frame); it stops
// off-screen (IntersectionObserver 0.02) and is static under
// prefers-reduced-motion.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../lib/store';

type NodeKind = 'person' | 'record';
type EdgeKind = 'family' | 'access' | 'locked';

type HeroNode = {
  id: string;
  kind: NodeKind;
  wide: [number, number]; // [x%, y%] desktop
  narrow: [number, number]; // [x%, y%] below 768px
  labelEn: string;
  labelBn: string;
  subEn?: string;
  subBn?: string;
  recordIcon?: 'shield' | 'wallet' | 'filecheck' | 'filetext';
};

// Wide coordinates are the artifact's verbatim. Narrow y-values are
// compressed (artifact: Arif y=96%, Nasrin/Savar y=63%, DPS/NID
// y=38%) so all nodes stay inside the first viewport on phones.
const NODES: HeroNode[] = [
  { id: 'arif', kind: 'person', wide: [52, 11], narrow: [50, 44], labelEn: 'Arif', labelBn: 'আরিফ', subEn: 'Owner', subBn: 'মালিক' },
  { id: 'sharmin', kind: 'person', wide: [8, 15], narrow: [13, 12], labelEn: 'Sharmin', labelBn: 'শারমিন' },
  { id: 'tanvir', kind: 'person', wide: [93, 16], narrow: [87, 12], labelEn: 'Tanvir', labelBn: 'তানভীর' },
  { id: 'nasrin', kind: 'person', wide: [8, 90], narrow: [13, 36], labelEn: 'Nasrin', labelBn: 'নাসরিন', subEn: 'Emergency', subBn: 'জরুরি' },
  { id: 'jiban', kind: 'record', wide: [29, 9], narrow: [50, 10], labelEn: 'Jiban Bima policy', labelBn: 'জীবন বিমা পলিসি', recordIcon: 'shield' },
  { id: 'savar', kind: 'record', wide: [92, 90], narrow: [87, 36], labelEn: 'Savar plot deed', labelBn: 'সাভার প্লটের দলিল', recordIcon: 'filetext' },
  { id: 'dps', kind: 'record', wide: [52, 93], narrow: [12, 24], labelEn: 'DPS', labelBn: 'ডিপিএস', recordIcon: 'wallet' },
  { id: 'nid', kind: 'record', wide: [97, 52], narrow: [88, 24], labelEn: 'NID', labelBn: 'এনআইডি', recordIcon: 'filecheck' },
];

const EDGES: { a: string; b: string; kind: EdgeKind }[] = [
  // family — owner linked to every member
  { a: 'arif', b: 'sharmin', kind: 'family' },
  { a: 'arif', b: 'tanvir', kind: 'family' },
  { a: 'arif', b: 'nasrin', kind: 'family' },
  // access — granted, carries a travelling golden pulse
  { a: 'arif', b: 'savar', kind: 'access' },
  { a: 'arif', b: 'jiban', kind: 'access' },
  { a: 'arif', b: 'dps', kind: 'access' },
  { a: 'arif', b: 'nid', kind: 'access' },
  { a: 'sharmin', b: 'savar', kind: 'access' },
  { a: 'sharmin', b: 'jiban', kind: 'access' },
  { a: 'sharmin', b: 'dps', kind: 'access' },
  { a: 'sharmin', b: 'nid', kind: 'access' },
  { a: 'tanvir', b: 'jiban', kind: 'access' },
  { a: 'nasrin', b: 'savar', kind: 'access' },
  // locked — dashed red, no pulse (nothing flows where access is denied)
  { a: 'tanvir', b: 'savar', kind: 'locked' },
  { a: 'tanvir', b: 'dps', kind: 'locked' },
  { a: 'nasrin', b: 'jiban', kind: 'locked' },
  { a: 'nasrin', b: 'dps', kind: 'locked' },
];

type Pt = { x: number; y: number };

function nodePoint(n: HeroNode, narrow: boolean, w: number, h: number): Pt {
  const [xp, yp] = narrow ? n.narrow : n.wide;
  return { x: (xp / 100) * w, y: (yp / 100) * h };
}

function edgeGeometry(a: Pt, b: Pt, kind: EdgeKind, w: number, h: number): { d: string; c: Pt } {
  if (kind !== 'access') {
    return { d: `M ${a.x} ${a.y} L ${b.x} ${b.y}`, c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  }
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const bow = Math.min(36, Math.max(10, dist * 0.09));
  // Perpendicular, bowed away from the hero centre.
  let px = -dy / dist;
  let py = dx / dist;
  if ((mx - w / 2) * px + (my - h / 2) * py < 0) {
    px = -px;
    py = -py;
  }
  const c = { x: mx + px * bow, y: my + py * bow };
  return { d: `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`, c };
}

function quadPoint(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
  };
}

const RECORD_ICON_PATHS: Record<NonNullable<HeroNode['recordIcon']>, string[]> = {
  shield: [
    'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    'm9 12 2 2 4-4',
  ],
  wallet: [
    'M21 12V7H5a2 2 0 0 1 0-4h14v4',
    'M3 5v14a2 2 0 0 0 2 2h16v-5',
    'M18 12a2 2 0 0 0 0 4h4v-4Z',
  ],
  filecheck: [
    'M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4',
    'M14 2v4a2 2 0 0 0 2 2h4',
    'm3 15 2 2 4-4',
  ],
  filetext: [
    'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z',
    'M14 2v4a2 2 0 0 0 2 2h4',
    'M10 9H8',
    'M16 13H8',
    'M16 17H8',
  ],
};

function RecordIcon({ icon }: { icon: keyof typeof RECORD_ICON_PATHS }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-[22px] w-[22px]" aria-hidden>
      {RECORD_ICON_PATHS[icon].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function PersonIcon({ owner }: { owner: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={owner ? 'h-9 w-9' : 'h-7 w-7'} aria-hidden>
      <circle cx="12" cy="7.6" r="3.7" />
      <path d="M5 20v-1.2c0-3.1 3.1-5 7-5s7 1.9 7 5V20H5z" />
    </svg>
  );
}

export default function HeroFamilyMap() {
  const { lang } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pulseRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const reducedRef = useRef(false);
  const [size, setSize] = useState({ w: 1200, h: 800 });
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
  );
  const [visible, setVisible] = useState(true);

  // Measure the hero box; narrow layout below 768px (same breakpoint
  // as the artifact — note the shade switches at lg/1024px instead).
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setSize({ w: Math.round(r.width), h: Math.round(r.height) });
        setNarrow(r.width < 768);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pause when off-screen; detect reduced motion once.
  useEffect(() => {
    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Edge paths + pulse routes in px, from the measured hero size.
  const geom = useMemo(() => {
    const { w, h } = size;
    const pts = new Map<string, Pt>();
    NODES.forEach((n) => pts.set(n.id, nodePoint(n, narrow, w, h)));
    const edges = EDGES.map((e) => {
      const a = pts.get(e.a)!;
      const b = pts.get(e.b)!;
      return { ...edgeGeometry(a, b, e.kind, w, h), kind: e.kind };
    });
    const access = EDGES.map((e, edgeIndex) => ({ e, edgeIndex }))
      .filter(({ e }) => e.kind === 'access')
      .map(({ e, edgeIndex }, pos) => {
        const a = pts.get(e.a)!;
        const b = pts.get(e.b)!;
        const g = edgeGeometry(a, b, 'access', w, h);
        return { a, c: g.c, b, edgeIndex, pos };
      });
    return { w, h, edges, access };
  }, [size, narrow]);

  // One rAF loop: node drift + travelling pulses, written straight to
  // DOM refs. No React state per frame.
  useEffect(() => {
    if (reducedRef.current || !visible) return;
    let raf = 0;
    const tick = (now: number) => {
      const t = now / 1000;
      NODES.forEach((n, i) => {
        const el = nodeRefs.current[i];
        if (!el) return;
        const amp = n.id === 'arif' ? 4 : 7;
        const speed = 0.55 + (i % 4) * 0.09;
        const phase = i * 1.37;
        const dx = Math.sin(t * speed + phase) * amp;
        const dy = Math.cos(t * speed * 0.9 + phase) * amp;
        el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
      });
      geom.access.forEach((e) => {
        const el = pulseRefs.current[e.pos];
        if (!el) return;
        const duration = 2600 + (e.edgeIndex % 5) * 420;
        const k = ((now / duration) + e.edgeIndex * 0.13) % 1;
        const p = quadPoint(e.a, e.c, e.b, k);
        el.style.left = `${((p.x / geom.w) * 100).toFixed(2)}%`;
        el.style.top = `${((p.y / geom.h) * 100).toFixed(2)}%`;
        el.style.opacity = `${(0.25 + Math.sin(k * Math.PI) * 0.75).toFixed(3)}`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, geom]);

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Map layer — artifact opacity 0.48 light / 0.55 dark. */}
      <div className="absolute inset-0 opacity-[0.48] dark:opacity-[0.55]">
        <svg className="absolute inset-0 h-full w-full" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
          {geom.edges.map((e, i) => (
            <path
              key={i}
              d={e.d}
              fill="none"
              strokeWidth={e.kind === 'access' ? 1.6 : 1.2}
              strokeDasharray={e.kind === 'locked' ? '3 6' : undefined}
              opacity={e.kind === 'access' ? 0.6 : e.kind === 'locked' ? 0.55 : 0.35}
              className={
                e.kind === 'access'
                  ? 'stroke-[#2457d6] dark:stroke-[#60a5fa]'
                  : e.kind === 'locked'
                    ? 'stroke-[#dc2626] dark:stroke-[#f87171]'
                    : 'stroke-[#52627a] dark:stroke-[#a8b3c7]'
              }
            />
          ))}
        </svg>
        {/* Travelling golden pulses on granted edges only. */}
        {geom.access.map((e) => {
          const mid = quadPoint(e.a, e.c, e.b, 0.5);
          return (
            <span
              key={e.edgeIndex}
              ref={(el) => {
                pulseRefs.current[e.pos] = el;
              }}
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f59e0b] shadow-[0_0_10px_3px_rgba(245,158,11,0.55)]"
              style={{
                left: `${((mid.x / geom.w) * 100).toFixed(2)}%`,
                top: `${((mid.y / geom.h) * 100).toFixed(2)}%`,
                opacity: 1,
              }}
            />
          );
        })}
        {/* Nodes — labels sit below the icon (above it when y >= 85%),
            aligned inward at the edges so nothing clips. */}
        {NODES.map((n, i) => {
          const [xp, yp] = narrow ? n.narrow : n.wide;
          const isOwner = n.id === 'arif';
          const labelAbove = yp >= 85;
          const align = xp <= 12 ? 'left' : xp >= 88 ? 'right' : 'center';
          const label = lang === 'bn' ? n.labelBn : n.labelEn;
          const sub = lang === 'bn' ? n.subBn : n.subEn;
          const circle =
            n.kind === 'person'
              ? isOwner
                ? 'flex h-16 w-16 items-center justify-center rounded-full bg-[#fef3c7] text-[#92400e] shadow-[0_0_0_7px_rgba(245,158,11,0.22)] ring-1 ring-[#f59e0b]/60 dark:bg-[#451a03] dark:text-[#fbbf24] dark:shadow-[0_0_0_7px_rgba(245,158,11,0.16)] dark:ring-[#f59e0b]/40'
                : 'flex h-12 w-12 items-center justify-center rounded-full bg-[#dbeafe] text-[#1e3a8a] ring-1 ring-[#93c5fd] dark:bg-[#1b3268] dark:text-[#dbeafe] dark:ring-[#60a5fa]/50'
              : 'flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#b45309] shadow-md ring-1 ring-[#f59e0b]/60 dark:bg-[#121c31] dark:text-[#fbbf24]';
          return (
            <div
              key={n.id}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              className="absolute"
              style={{ left: `${xp}%`, top: `${yp}%` }}
            >
              <div className={`relative -translate-x-1/2 -translate-y-1/2 ${circle}`}>
                {n.kind === 'person' ? (
                  <PersonIcon owner={isOwner} />
                ) : (
                  <RecordIcon icon={n.recordIcon!} />
                )}
                <span
                  className={`absolute whitespace-nowrap rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-[#172033] shadow-sm dark:bg-[#0b1120]/85 dark:text-[#f1f5f9] sm:text-[11px] ${
                    labelAbove ? 'bottom-full mb-1' : 'top-full mt-1'
                  } ${align === 'left' ? 'left-0' : align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
                >
                  {label}
                  {sub ? ` · ${sub}` : ''}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      {/* Readability shade — above the map, below the content. */}
      <div className="hero-shade absolute inset-0" />
    </div>
  );
}
