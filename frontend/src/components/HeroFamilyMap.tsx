// AMANA — hero family map (replaces the abstract Three.js constellation).
// A living Evidence Map as the hero background: member nodes (person
// silhouette + name) connected to record nodes, golden pulses travelling
// along granted lines, dashed red lines for locked records. Pure SVG +
// CSS — no per-frame JS, no React state. Static under reduced motion.
// Nodes live in the top/bottom bands so the headline, cards and buttons
// stay readable; lines are faint and the layer is pointer-events-none.

import type { CSSProperties } from 'react';

type NodeDef = {
  id: string;
  x: number; // % of hero width
  y: number; // % of hero height
  label: string;
  sub?: string;
  labelAbove?: boolean;
  align?: 'left' | 'center' | 'right';
  floatDelay: number;
  floatDuration: number;
};

const MEMBERS: NodeDef[] = [
  { id: 'arif', x: 6, y: 11, label: 'Arif', sub: 'Owner', align: 'left', floatDelay: 0, floatDuration: 6 },
  { id: 'sharmin', x: 89, y: 12, label: 'Sharmin', align: 'right', floatDelay: 0.8, floatDuration: 7 },
  { id: 'tanvir', x: 7, y: 88, label: 'Tanvir', labelAbove: true, align: 'left', floatDelay: 1.6, floatDuration: 6.5 },
  { id: 'nasrin', x: 91, y: 88, label: 'Nasrin', sub: 'Emergency', labelAbove: true, align: 'right', floatDelay: 2.2, floatDuration: 7.5 },
];

const RECORDS: NodeDef[] = [
  { id: 'savar', x: 25, y: 8, label: 'Savar plot', align: 'center', floatDelay: 0.4, floatDuration: 6.8 },
  { id: 'dps', x: 63, y: 9, label: 'DPS', align: 'center', floatDelay: 1.2, floatDuration: 6.2 },
  { id: 'jiban', x: 27, y: 85, label: 'Jiban Bima', labelAbove: true, align: 'center', floatDelay: 2, floatDuration: 7.2 },
  { id: 'nid', x: 68, y: 87, label: 'NID', labelAbove: true, align: 'center', floatDelay: 2.8, floatDuration: 6.4 },
];

type EdgeDef = {
  from: [number, number];
  to: [number, number];
  locked?: boolean;
  delay: number; // pulse start offset (s); ignored when locked
};

// Granted edges carry a travelling golden pulse; locked edges are
// dashed red with no pulse (nothing flows where access is denied).
const EDGES: EdgeDef[] = [
  { from: [6, 11], to: [25, 8], delay: 0 },
  { from: [6, 11], to: [63, 9], delay: 1.7 },
  { from: [89, 12], to: [63, 9], delay: 3.1 },
  { from: [7, 88], to: [27, 85], locked: true, delay: 0 },
  { from: [91, 88], to: [27, 85], locked: true, delay: 0 },
];

function labelPosition(n: NodeDef): string {
  const vertical = n.labelAbove ? 'bottom-full mb-1' : 'top-full mt-1';
  const horizontal =
    n.align === 'left' ? 'left-0' : n.align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2';
  return `absolute whitespace-nowrap rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-[#172033] shadow-sm dark:bg-[#0b1120]/85 dark:text-[#f1f5f9] sm:text-[11px] ${vertical} ${horizontal}`;
}

function MemberNode(n: NodeDef) {
  return (
    <div
      className="hero-float absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${n.x}%`, top: `${n.y}%`, animationDuration: `${n.floatDuration}s`, animationDelay: `${n.floatDelay}s` }}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2457d6] text-white shadow-md ring-2 ring-white/70 dark:bg-[#60a5fa] dark:text-[#0b1120] dark:ring-white/20 sm:h-11 sm:w-11">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden>
          <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z" />
        </svg>
      </div>
      <span className={labelPosition(n)}>
        {n.label}
        {n.sub ? ` · ${n.sub}` : ''}
      </span>
    </div>
  );
}

function RecordNode(n: NodeDef) {
  return (
    <div
      className="hero-float absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${n.x}%`, top: `${n.y}%`, animationDuration: `${n.floatDuration}s`, animationDelay: `${n.floatDelay}s` }}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#b45309] shadow-md ring-1 ring-[#f59e0b]/60 dark:bg-[#121c31] dark:text-[#fbbf24] sm:h-10 sm:w-10">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M9 13h6M9 17h6" />
        </svg>
      </div>
      <span className={labelPosition(n)}>{n.label}</span>
    </div>
  );
}

export default function HeroFamilyMap() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Connection lines — faint, stretched to the hero box. */}
      <svg className="absolute inset-0 h-full w-full opacity-50 dark:opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
        {EDGES.map((e, i) => (
          <line
            key={i}
            x1={e.from[0]}
            y1={e.from[1]}
            x2={e.to[0]}
            y2={e.to[1]}
            vectorEffect="non-scaling-stroke"
            strokeWidth={1.5}
            strokeDasharray={e.locked ? '5 4' : undefined}
            className={
              e.locked
                ? 'stroke-[#dc2626] dark:stroke-[#f87171]'
                : 'stroke-[#2457d6] dark:stroke-[#60a5fa]'
            }
          />
        ))}
      </svg>
      {/* Travelling golden pulses on granted lines only. */}
      {EDGES.filter((e) => !e.locked).map((e, i) => (
        <span
          key={i}
          className="hero-pulse absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f59e0b] opacity-0 shadow-[0_0_10px_3px_rgba(245,158,11,0.55)]"
          style={
            {
              '--x1': `${e.from[0]}%`,
              '--y1': `${e.from[1]}%`,
              '--x2': `${e.to[0]}%`,
              '--y2': `${e.to[1]}%`,
              animationDelay: `${e.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {MEMBERS.map((m) => (
        <MemberNode key={m.id} {...m} />
      ))}
      {RECORDS.map((r) => (
        <RecordNode key={r.id} {...r} />
      ))}
    </div>
  );
}
