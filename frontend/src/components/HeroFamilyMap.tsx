// AMANA — hero family map (replaces the abstract Three.js constellation).
// A living Evidence Map as the hero background: member nodes (person
// silhouette + name) connected to record nodes, golden pulses travelling
// along granted lines, dashed red lines for locked records. Pure SVG +
// CSS — no per-frame JS, no React state. Static under reduced motion.
//
// Layout (placement fix, 2026-12-29): the map lives in two dedicated
// h-28 bands — one above the hero content, one below it — instead of
// overlaying the whole hero. Nodes never sit under the eyebrow pill,
// the preview card, the disclaimer, the tour button, or the fixed
// Demo Mode badge. All nodes in a band share y=50%, so edges are
// horizontal; labels sit above the icon in the top band and below it
// in the bottom band, always inside the band. The bottom chain starts
// at x=44% because on desktop the fixed Demo Mode badge covers the
// bottom-left corner (up to ~37% of the width at lg). Node subs
// ("Owner", "Emergency") are hidden below sm so labels never collide
// on phones. Lines keep their ~0.5 opacity — no extra dimming.

import type { CSSProperties } from 'react';

type Band = 'top' | 'bottom';

type NodeDef = {
  id: string;
  x: number; // % of band width
  label: string;
  sub?: string;
  align?: 'left' | 'center' | 'right';
  floatDelay: number;
  floatDuration: number;
};

const TOP_MEMBERS: NodeDef[] = [
  { id: 'arif', x: 7, label: 'Arif', sub: 'Owner', align: 'left', floatDelay: 0, floatDuration: 6 },
  { id: 'sharmin', x: 89, label: 'Sharmin', align: 'right', floatDelay: 0.8, floatDuration: 7 },
];

const TOP_RECORDS: NodeDef[] = [
  { id: 'savar', x: 25, label: 'Savar plot', align: 'center', floatDelay: 0.4, floatDuration: 6.8 },
  { id: 'dps', x: 63, label: 'DPS', align: 'center', floatDelay: 1.2, floatDuration: 6.2 },
];

const BOTTOM_MEMBERS: NodeDef[] = [
  { id: 'tanvir', x: 44, label: 'Tanvir', align: 'left', floatDelay: 1.6, floatDuration: 6.5 },
  { id: 'nasrin', x: 88, label: 'Nasrin', sub: 'Emergency', align: 'right', floatDelay: 2.2, floatDuration: 7.5 },
];

const BOTTOM_RECORDS: NodeDef[] = [
  { id: 'jiban', x: 58, label: 'Jiban Bima', align: 'center', floatDelay: 2, floatDuration: 7.2 },
  { id: 'nid', x: 74, label: 'NID', align: 'center', floatDelay: 2.8, floatDuration: 6.4 },
];

type EdgeDef = {
  from: number; // x % of band width (y is always 50%)
  to: number;
  locked?: boolean;
  delay: number; // pulse start offset (s); ignored when locked
};

// Granted edges carry a travelling golden pulse; locked edges are
// dashed red with no pulse (nothing flows where access is denied).
const TOP_EDGES: EdgeDef[] = [
  { from: 7, to: 25, delay: 0 },
  { from: 7, to: 63, delay: 1.7 },
  { from: 89, to: 63, delay: 3.1 },
];

const BOTTOM_EDGES: EdgeDef[] = [
  { from: 44, to: 58, locked: true, delay: 0 },
  { from: 88, to: 58, locked: true, delay: 0 },
];

function labelPosition(n: NodeDef, labelAbove: boolean): string {
  const vertical = labelAbove ? 'bottom-full mb-1' : 'top-full mt-1';
  const horizontal =
    n.align === 'left' ? 'left-0' : n.align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2';
  return `absolute whitespace-nowrap rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-[#172033] shadow-sm dark:bg-[#0b1120]/85 dark:text-[#f1f5f9] sm:text-[11px] ${vertical} ${horizontal}`;
}

function MemberNode({ n, labelAbove }: { n: NodeDef; labelAbove: boolean }) {
  return (
    <div
      className="hero-float absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${n.x}%`, top: '50%', animationDuration: `${n.floatDuration}s`, animationDelay: `${n.floatDelay}s` }}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2457d6] text-white shadow-md ring-2 ring-white/70 dark:bg-[#60a5fa] dark:text-[#0b1120] dark:ring-white/20 sm:h-11 sm:w-11">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden>
          <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z" />
        </svg>
      </div>
      <span className={labelPosition(n, labelAbove)}>
        {n.label}
        {n.sub ? <span className="hidden sm:inline"> · {n.sub}</span> : ''}
      </span>
    </div>
  );
}

function RecordNode({ n, labelAbove }: { n: NodeDef; labelAbove: boolean }) {
  return (
    <div
      className="hero-float absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${n.x}%`, top: '50%', animationDuration: `${n.floatDuration}s`, animationDelay: `${n.floatDelay}s` }}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#b45309] shadow-md ring-1 ring-[#f59e0b]/60 dark:bg-[#121c31] dark:text-[#fbbf24] sm:h-10 sm:w-10">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M9 13h6M9 17h6" />
        </svg>
      </div>
      <span className={labelPosition(n, labelAbove)}>{n.label}</span>
    </div>
  );
}

export default function HeroFamilyMap({ band }: { band: Band }) {
  const members = band === 'top' ? TOP_MEMBERS : BOTTOM_MEMBERS;
  const records = band === 'top' ? TOP_RECORDS : BOTTOM_RECORDS;
  const edges = band === 'top' ? TOP_EDGES : BOTTOM_EDGES;
  const labelAbove = band === 'top';
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Connection lines — faint, stretched to the band. */}
      <svg className="absolute inset-0 h-full w-full opacity-50 dark:opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
        {edges.map((e, i) => (
          <line
            key={i}
            x1={e.from}
            y1={50}
            x2={e.to}
            y2={50}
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
      {edges.filter((e) => !e.locked).map((e, i) => (
        <span
          key={i}
          className="hero-pulse absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f59e0b] opacity-0 shadow-[0_0_10px_3px_rgba(245,158,11,0.55)]"
          style={
            {
              '--x1': `${e.from}%`,
              '--y1': '50%',
              '--x2': `${e.to}%`,
              '--y2': '50%',
              animationDelay: `${e.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {members.map((m) => (
        <MemberNode key={m.id} n={m} labelAbove={labelAbove} />
      ))}
      {records.map((r) => (
        <RecordNode key={r.id} n={r} labelAbove={labelAbove} />
      ))}
    </div>
  );
}
