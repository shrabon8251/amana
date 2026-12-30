// AMANA — landing page previews. These are HARDCODED illustrations,
// exactly as in the live app — they are staged copy, not live reads.
// The in-app screens (Dashboard, Records, Family, …) always read live
// data; do not "fix" these previews to match the demo database.
// The Evidence Map preview is the Demo 1 hub-and-spoke card (matches
// the artifact landing): records left, "Rahman family" hub centre,
// people right, over the demo seed (demo-data.ts). It is still staged
// preview content — the live map screen reads the signed-in user's
// own data.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { statusLabel } from '../lib/i18n';
import ReadinessRing from './ReadinessRing';
import { DEMO_MEMBERS, DEMO_RECORDS } from '../lib/demo-data';

// ---------------------------------------------------------------------------
// Evidence Map preview — the Demo 1 hub-and-spoke card (matches the
// artifact landing). Dark navy product card: sidebar + centre hub graph
// + right detail panel. Records on the left, "Rahman family" hub in the
// centre, people on the right, curved animated dashed edges. Node tap
// (or Enter/Space) updates the detail panel; "Gaps only" isolates the
// Jiban Bima → family → 1 gap chain; "Open the live map" enters Demo
// as the owner on the live map. The owner sees every record, so no
// node is locked here. Nodes stay put (no drift — this preview is a
// still card, not the hero background).
// ---------------------------------------------------------------------------

type HubNodeId = 'savar' | 'dps' | 'jiban' | 'family' | 'arif' | 'tanvir' | 'gap';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (s: string) => s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

// Node geometry - the artifact's verbatim coordinates in the 520x300
// viewBox (x, y, w, h). Records left, hub centre, people right.
const HUB_NODES: {
  id: HubNodeId;
  x: number;
  y: number;
  w: number;
  h: number;
  titleEn: string;
  titleBn: string;
  subEn: string;
  subBn: string;
  gap?: boolean;
}[] = [
  { id: 'savar', x: 8, y: 38, w: 104, h: 48, titleEn: 'Savar plot', titleBn: 'সাভার প্লট', subEn: 'Khatian · Mutation', subBn: 'খতিয়ান · মিউটেশন' },
  { id: 'dps', x: 8, y: 126, w: 104, h: 48, titleEn: 'Bank DPS', titleBn: 'ব্যাংক ডিপিএস', subEn: 'Nominee added', subBn: 'নমিনি যোগ করা হয়েছে' },
  { id: 'jiban', x: 8, y: 214, w: 104, h: 48, titleEn: 'Jiban Bima', titleBn: 'জীবন বিমা', subEn: 'Policy missing', subBn: 'পলিসি নেই', gap: true },
  { id: 'family', x: 266, y: 112, w: 108, h: 56, titleEn: 'Rahman family', titleBn: 'রহমান পরিবার', subEn: '11 records · 5 people', subBn: '১১টি রেকর্ড · ৫ জন' },
  { id: 'arif', x: 450, y: 50, w: 64, h: 48, titleEn: 'Arif', titleBn: 'আরিফ', subEn: 'Owner', subBn: 'মালিক' },
  { id: 'tanvir', x: 450, y: 164, w: 64, h: 48, titleEn: 'Tanvir', titleBn: 'তানভীর', subEn: 'VIEW only', subBn: 'শুধু VIEW' },
  { id: 'gap', x: 442, y: 216, w: 76, h: 48, titleEn: '1 gap', titleBn: '১টি ফাঁক', subEn: 'Action needed', subBn: 'পদক্ষেপ দরকার', gap: true },
];

// Record → hub → people. The two gap edges carry the missing-evidence
// chain (Jiban Bima → family → 1 gap); only those two are dashed and
// animated — the other four are solid and static, as in the artifact.
const HUB_EDGES: { a: HubNodeId; b: HubNodeId; gap?: boolean }[] = [
  { a: 'savar', b: 'family' },
  { a: 'dps', b: 'family' },
  { a: 'jiban', b: 'family', gap: true },
  { a: 'family', b: 'arif' },
  { a: 'family', b: 'tanvir' },
  { a: 'family', b: 'gap', gap: true },
];

const GAP_CHAIN: HubNodeId[] = ['jiban', 'family', 'gap'];

function hubNode(id: HubNodeId) {
  return HUB_NODES.find((v) => v.id === id)!;
}

function hubCentre(id: HubNodeId): { x: number; y: number } {
  const n = hubNode(id);
  return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
}

// Cubic edge between two node boxes, as in the artifact.
function hubEdgePath(a: HubNodeId, b: HubNodeId): string {
  const A = hubCentre(a);
  const B = hubCentre(b);
  const x1 = A.x + hubNode(a).w / 2;
  const x2 = B.x - hubNode(b).w / 2;
  return `M ${x1} ${A.y} C ${x1 + 60} ${A.y}, ${x2 - 60} ${B.y}, ${x2} ${B.y}`;
}

const SIDEBAR_ITEMS: { en: string; bn: string; target: HubNodeId; active?: boolean }[] = [
  { en: 'Evidence Map', bn: 'এভিডেন্স ম্যাপ', target: 'family', active: true },
  { en: 'Records', bn: 'রেকর্ড', target: 'savar' },
  { en: 'Document Vault', bn: 'ডকুমেন্ট ভল্ট', target: 'jiban' },
  { en: 'Family & Access', bn: 'পরিবার ও অ্যাক্সেস', target: 'arif' },
];

const SIDEBAR_CATS: { en: string; bn: string; target: HubNodeId }[] = [
  { en: 'Land & Khatian', bn: 'জমি ও খতিয়ান', target: 'savar' },
  { en: 'Bank & DPS', bn: 'ব্যাংক ও ডিপিএস', target: 'dps' },
  { en: 'Insurance', bn: 'বিমা', target: 'jiban' },
  { en: 'NID & IDs', bn: 'এনআইডি ও আইডি', target: 'family' },
  { en: 'Loans', bn: 'ঋণ', target: 'gap' },
];

// Fixed 72% readiness ring in the detail panel (artifact: blue arc,
// "72%" + "READINESS" inside the ring — not the shared ReadinessRing,
// whose arc colour is score-based and which shows "72 / 100").
function PanelRing({ bn }: { bn: boolean }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - 0.72);
  return (
    <svg width={96} height={96} viewBox="0 0 120 120" role="img" aria-label={bn ? 'প্রস্তুতি ৭২%' : 'Readiness 72%'}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#22335c" strokeWidth="11" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="#60a5fa"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="58" textAnchor="middle" fontSize="24" fontWeight={700} fill="#f1f5f9">
        {bn ? '৭২%' : '72%'}
      </text>
      <text x="60" y="76" textAnchor="middle" fontSize="10" fontWeight={600} fill="#a8b3c7">
        {bn ? 'প্রস্তুতি' : 'READINESS'}
      </text>
    </svg>
  );
}

export function MapPreview({ onOpenLiveMap }: { onOpenLiveMap: () => void }) {
  const { lang } = useApp();
  const bn = lang === 'bn';
  const [gapsOnly, setGapsOnly] = useState(false);
  const [selected, setSelected] = useState<HubNodeId>('family');
  const [focused, setFocused] = useState<HubNodeId | null>(null);

  const dimmed = (id: HubNodeId) => gapsOnly && !GAP_CHAIN.includes(id);
  const toggleGaps = (on: boolean) => {
    setGapsOnly(on);
    if (on) setSelected('jiban');
  };

  // Display copy comes from the demo seed where it exists, so the
  // preview stays in sync with the demo family.
  const savar = DEMO_RECORDS.find((r) => r.id === 'rec-savar-plot');
  const dps = DEMO_RECORDS.find((r) => r.id === 'rec-dps');
  const jiban = DEMO_RECORDS.find((r) => r.id === 'rec-jiban');
  const arif = DEMO_MEMBERS.find((m) => m.id === 'm-arif');
  const tanvir = DEMO_MEMBERS.find((m) => m.id === 'm-tanvir');

  const panel: Record<HubNodeId, { title: string; lines: string[] }> = {
    family: {
      title: bn ? 'রহমান পরিবার' : 'Rahman family',
      lines: [
        bn
          ? '১১টি রেকর্ড, ৫ জন সদস্য। এক টুকরো প্রমাণ বাকি — জীবন বীমার পলিসির কপি।'
          : '11 records, 5 members. One piece of evidence is missing — the Jiban Bima policy copy.',
      ],
    },
    savar: {
      title: bn ? `সাভার প্লট — ${toBn('8.5')} ডেসিমেল` : (savar?.title ?? 'Savar plot'),
      lines: [
        savar?.reference ?? '',
        bn ? 'দলিল সংযুক্ত আছে; মিউটেশনের প্রমাণ বাকি।' : 'Deed attached; mutation evidence is still missing.',
        savar ? statusLabel(lang, savar.status) : '',
      ],
    },
    dps: {
      title: bn ? 'ডিপিএস — ব্র্যাক ব্যাংক' : (dps?.title ?? 'DPS'),
      lines: [
        dps?.reference ?? '',
        bn ? 'নমিনি যোগ করা হয়েছে — শারমিন রহমান।' : 'Nominee added — Sharmin Rahman.',
        dps ? statusLabel(lang, dps.status) : '',
      ],
    },
    jiban: {
      title: bn ? 'জীবন বিমা পলিসি' : (jiban?.title ?? 'Jiban Bima'),
      lines: [
        jiban?.reference ?? '',
        bn ? 'পলিসির কপি নেই — এটাই ফাঁক। নমিনি: শারমিন রহমান।' : 'Policy copy missing — this is the gap. Nominee: Sharmin Rahman.',
        jiban ? statusLabel(lang, jiban.status) : '',
      ],
    },
    arif: {
      title: bn ? 'আরিফ রহমান' : (arif?.name ?? 'Arif Rahman'),
      lines: [bn ? 'মালিক — পরিবারের সব রেকর্ড দেখতে পারেন।' : 'Owner — sees every record in the family.'],
    },
    tanvir: {
      title: bn ? 'তানভীর রহমান' : (tanvir?.name ?? 'Tanvir Rahman'),
      lines: [bn ? 'শুধু VIEW — লক করা রেকর্ড সার্ভার আটকে দেয়।' : 'VIEW only — the server blocks locked records.'],
    },
    gap: {
      title: bn ? '১টি ফাঁক' : '1 gap',
      lines: [
        bn
          ? 'পদক্ষেপ দরকার — জীবন বীমার পলিসির কপি আপলোড করুন।'
          : 'Action needed — upload the Jiban Bima policy copy.',
      ],
    },
  };
  const active = panel[selected];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">
          {bn ? 'এভিডেন্স ম্যাপ: পুরো পরিবার এক ছবিতে' : 'Evidence Map: the whole family in one picture'}
        </h3>
        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-sm font-medium">
          <input
            type="checkbox"
            checked={gapsOnly}
            onChange={(e) => toggleGaps(e.target.checked)}
          />
          {bn ? 'শুধু ফাঁক' : 'Gaps only'}
        </label>
      </div>
      <p className="mb-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">
        {bn ? 'সম্পদ → প্রমাণ → মানুষ। ফোল্ডার ঘেঁটে খুঁজতে হয় না।' : 'Asset to evidence to people. No digging through folders.'}
      </p>

      {/* Dark navy product card — always dark, in both themes (the
          wrapping `dark` class makes the dark: utilities apply here
          regardless of the page theme). */}
      <div className="dark overflow-hidden rounded-[22px] border border-[#22335c] bg-[linear-gradient(180deg,#12265c,#0d1730_55%,#0a1327)] text-[#f1f5f9]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
          <span className="flex items-center gap-2 text-xs font-medium text-[#a8b3c7]">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
            </span>
            AMANA / {bn ? 'এভিডেন্স ম্যাপ' : 'Evidence Map'}
          </span>
          <span className="chip bg-[#fbbf24] font-semibold text-[#241a00]">
            {bn ? 'ডেমো মোড' : 'DEMO MODE'}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row">
          {/* Sidebar — chip row on phones, side column on desktop */}
          <div className="shrink-0 border-b border-white/10 p-3 lg:w-[190px] lg:border-b-0 lg:border-r">
            <div className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {SIDEBAR_ITEMS.map((item) => (
                <button
                  key={item.en}
                  type="button"
                  onClick={() => setSelected(item.target)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium ${
                    item.active ? 'bg-white/10 text-white' : 'text-[#a8b3c7] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {bn ? item.bn : item.en}
                </button>
              ))}
            </div>
            <p className="mt-3 hidden px-3 text-[11px] font-semibold uppercase tracking-wider text-[#7d8aa5] lg:block">
              {bn ? 'ক্যাটাগরি' : 'Categories'}
            </p>
            <div className="mt-1 hidden gap-1 lg:flex lg:flex-col">
              {SIDEBAR_CATS.map((c) => (
                <button
                  key={c.en}
                  type="button"
                  onClick={() => setSelected(c.target)}
                  className="whitespace-nowrap rounded-lg px-3 py-1.5 text-left text-sm text-[#a8b3c7] hover:bg-white/5 hover:text-white"
                >
                  {bn ? c.bn : c.en}
                </button>
              ))}
            </div>
          </div>

          {/* Centre hub graph */}
          <div className="min-w-0 flex-1 p-2 sm:p-3">
            <svg
              viewBox="0 0 520 300"
              className="h-auto w-full"
              role="group"
              aria-label={bn ? 'রহমান পরিবারের এভিডেন্স ম্যাপ' : 'Rahman family Evidence Map'}
            >
              {/* Edges */}
              {HUB_EDGES.map((e) => {
                const dim = dimmed(e.a) || dimmed(e.b);
                return (
                  <path
                    key={`${e.a}-${e.b}`}
                    d={hubEdgePath(e.a, e.b)}
                    fill="none"
                    strokeWidth={1.5}
                    stroke="#8fa3c8"
                    opacity={dim ? 0.14 : 0.55}
                    className={e.gap ? 'hub-edge-animated' : undefined}
                  />
                );
              })}
              {/* Pulsing gold ring around the Jiban Bima node (the gap) */}
              <circle
                cx={60}
                cy={238}
                r={34}
                fill="none"
                stroke="#fbbf24"
                strokeWidth={2}
                pointerEvents="none"
                className="hub-gap-ring"
              />
              {/* Nodes */}
              {HUB_NODES.map((n) => {
                const c = hubCentre(n.id);
                const isSel = selected === n.id;
                const isFoc = focused === n.id;
                return (
                  <g
                    key={n.id}
                    tabIndex={dimmed(n.id) ? -1 : 0}
                    role="button"
                    aria-label={bn ? n.titleBn : n.titleEn}
                    aria-pressed={isSel}
                    opacity={dimmed(n.id) ? 0.14 : 1}
                    style={{ cursor: dimmed(n.id) ? 'default' : 'pointer', pointerEvents: dimmed(n.id) ? 'none' : 'auto' }}
                    onClick={() => setSelected(n.id)}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        setSelected(n.id);
                      }
                    }}
                    onFocus={() => setFocused(n.id)}
                    onBlur={() => setFocused((f) => (f === n.id ? null : f))}
                  >
                    <rect
                      x={n.x}
                      y={n.y}
                      width={n.w}
                      height={n.h}
                      rx={10}
                      fill="#101d38"
                      stroke={isSel || isFoc ? '#60a5fa' : '#33477a'}
                      strokeWidth={isSel || isFoc ? 2.2 : 1}
                    />
                    <text
                      x={c.x}
                      y={c.y - 4}
                      textAnchor="middle"
                      fontSize={12.5}
                      fontWeight={600}
                      fill="#f1f5f9"
                    >
                      {bn ? n.titleBn : n.titleEn}
                    </text>
                    <text
                      x={c.x}
                      y={c.y + 14}
                      textAnchor="middle"
                      fontSize={10.5}
                      fill={n.gap ? '#fbbf24' : '#a8b3c7'}
                    >
                      {bn ? n.subBn : n.subEn}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right detail panel — stacks below the graph on phones */}
          <div aria-live="polite" className="shrink-0 border-t border-white/10 p-4 lg:w-[240px] lg:border-l lg:border-t-0">
            <h4 className="font-semibold">{active.title}</h4>
            {active.lines.filter(Boolean).map((line) => (
              <p key={line} className="mt-1.5 text-sm leading-relaxed text-[#a8b3c7]">
                {line}
              </p>
            ))}
            {/* Fixed 72% readiness ring + static rows (artifact: shown for every node) */}
            <div className="mt-4">
              <PanelRing bn={bn} />
            </div>
            <p className="mt-4 flex gap-2 text-sm leading-relaxed">
              <span aria-hidden className="text-amber-400">⚠</span>
              <span>
                {bn
                  ? 'বাকি: জীবন বীমার পলিসির কপি আপলোড করলে প্রস্তুতি ৮৪% হবে।'
                  : 'Missing: upload the Jiban Bima policy copy to reach 84% readiness.'}
              </span>
            </p>
            <p className="mt-2 flex gap-2 text-sm leading-relaxed">
              <span aria-hidden className="text-emerald-400">✓</span>
              <span>
                {bn
                  ? 'খতিয়ান + মিউটেশন যুক্ত। তানভীর দেখতে পারে, ডাউনলোড নয়।'
                  : 'Khatian + mutation linked. Tanvir can view, not download.'}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
          {bn ? 'ম্যাপে যেকোনো নোডে চাপ দিন — ডানদিকে বিস্তারিত দেখাবে।' : 'Tap any node — details appear on the side.'}
        </p>
        <button type="button" onClick={onOpenLiveMap} className="btn-primary !px-3 !py-1.5 text-xs">
          {bn ? 'লাইভ ম্যাপ খুলুন' : 'Open the live map'}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Readiness preview — hardcoded 72/100 (illustration, not a live score).
// ---------------------------------------------------------------------------

export function ReadinessPreview({ onFix }: { onFix: () => void }) {
  const { lang } = useApp();
  const parts = [
    { labelEn: 'Records complete', labelBn: 'রেকর্ড সম্পূর্ণ', got: 30, total: 40 },
    { labelEn: 'Evidence attached', labelBn: 'প্রমাণ সংযুক্ত', got: 19, total: 30 },
    { labelEn: 'People & permission', labelBn: 'মানুষ ও অনুমতি', got: 12, total: 15 },
    { labelEn: 'Freshness', labelBn: 'হালনাগাদ', got: 11, total: 15 },
  ];
  const reasons = [
    'Mutation evidence missing on the Savar plot',
    'Jiban Bima policy expiry needs review',
    'Emergency contact permission not set yet',
  ];
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="shrink-0 text-center">
        <ReadinessRing score={72} size={140} />
        <p className="mt-1 text-sm font-semibold">{lang === 'bn' ? 'পারিবারিক প্রস্তুতি' : 'Family Readiness'}</p>
        <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">{lang === 'bn' ? 'উদাহরণমূলক প্রিভিউ' : 'Illustrative preview'}</p>
      </div>
      <div className="min-w-0 flex-1">
        {parts.map((p) => (
          <div key={p.labelEn} className="mb-2">
            <div className="flex justify-between text-xs">
              <span>{lang === 'bn' ? p.labelBn : p.labelEn}</span>
              <span className="font-semibold">
                {p.got}/{p.total}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div className="h-full rounded-full bg-[#2457d6] dark:bg-[#60a5fa]" style={{ width: `${(p.got / p.total) * 100}%` }} />
            </div>
          </div>
        ))}
        <div className="mt-3 space-y-1.5">
          {reasons.map((r) => (
            <p key={r} className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#52627a] dark:text-[#a8b3c7]">• {r}</span>
              <button type="button" onClick={onFix} className="shrink-0 font-semibold text-[#2457d6] hover:underline dark:text-[#93c5fd]">
                Fix
              </button>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Permission preview — hardcoded table (illustration, not live grants).
// ---------------------------------------------------------------------------

export function PermissionPreview() {
  const { lang } = useApp();
  const rows: { record: string; sharmin: string; tanvir: string; nasrin: string }[] = [
    { record: 'Savar plot — deed', sharmin: 'DOWNLOAD', tanvir: 'Locked', nasrin: 'VIEW' },
    { record: 'Jiban Bima policy', sharmin: 'VIEW', tanvir: 'VIEW', nasrin: 'Locked' },
    { record: 'DPS reference', sharmin: 'EDIT', tanvir: 'Locked', nasrin: 'Locked' },
  ];
  const cell = (v: string) =>
    v === 'Locked' ? (
      <span className="font-semibold text-red-600 dark:text-red-400">🔒 {lang === 'bn' ? 'লক করা' : 'Locked'}</span>
    ) : (
      <span className="font-semibold text-emerald-700 dark:text-emerald-300">{v}</span>
    );
  return (
    <div>
      <h3 className="text-lg font-semibold">{lang === 'bn' ? 'কে কী দেখতে পারে' : 'Who may see what'}</h3>
      <div className="mt-3 overflow-x-auto">
        {/* No min-width: the table must fit a 390px card (content ~318px);
            its columns wrap, so it never forces the page wider. A fixed
            440px min-width here expanded the grid track to ~498px. */}
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
              <th className="pb-2 pr-2 font-semibold">{lang === 'bn' ? 'রেকর্ড' : 'Record'}</th>
              <th className="pb-2 pr-2 font-semibold">Sharmin</th>
              <th className="pb-2 pr-2 font-semibold">Tanvir</th>
              <th className="pb-2 font-semibold">Nasrin</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.record} className="border-t border-[#d7deea] dark:border-slate-700/60">
                <td className="py-2 pr-2">{r.record}</td>
                <td className="py-2 pr-2">{cell(r.sharmin)}</td>
                <td className="py-2 pr-2">{cell(r.tanvir)}</td>
                <td className="py-2">{cell(r.nasrin)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-900/20 dark:text-red-300">
        {lang === 'bn'
          ? 'তানভীর লক করা রেকর্ড খুলতে চাইলে সার্ভার আটকে দেয় এবং অডিট ট্রেইলে লেখে — মেয়াদ শেষ বা বাতিলের পরও একই নিয়ম।'
          : 'When Tanvir tries a locked record, the server blocks it and writes it to the audit trail — same after expiry or revoke.'}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Action Center preview — scenario tabs, default Hospital, first item checked.
// ---------------------------------------------------------------------------

const ACTION_TABS = [
  {
    id: 'hospital',
    labelEn: 'Hospital',
    labelBn: 'হাসপাতাল',
    items: ['Take the health insurance card — Sharmin', 'Call the doctor contact — Nasrin', 'Check the emergency money reference — Tanvir'],
  },
  {
    id: 'unavailable',
    labelEn: 'Unavailable',
    labelBn: 'অনুপস্থিত',
    items: ['Call the bank RM — Sharmin', 'Check the DPS instalment date — Tanvir', 'Bring out the house papers file — Sharmin'],
  },
  {
    id: 'death',
    labelEn: 'Death',
    labelBn: 'মৃত্যু',
    items: ['Gather Jiban Bima claim papers — Sharmin', 'Verify khatian/mutation — Lawyer', 'Reconcile loan balances — Tanvir'],
  },
];

export function ActionPreview() {
  const { lang } = useApp();
  const [tab, setTab] = useState('hospital');
  const [checked, setChecked] = useState<Record<string, boolean>>({ 'hospital-0': true });
  const active = ACTION_TABS.find((t) => t.id === tab) ?? ACTION_TABS[0];
  return (
    <div>
      <h3 className="text-lg font-semibold">{lang === 'bn' ? 'অ্যাকশন সেন্টার' : 'Action Center'}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {ACTION_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              tab === t.id ? 'bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]' : 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200'
            }`}
          >
            {lang === 'bn' ? t.labelBn : t.labelEn}
          </button>
        ))}
      </div>
      <ul className="mt-3 space-y-2">
        {active.items.map((item, i) => {
          const key = `${active.id}-${i}`;
          const done = !!checked[key];
          return (
            <li key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={done}
                onChange={() => setChecked((c) => ({ ...c, [key]: !c[key] }))}
                aria-label={item}
              />
              <span className={done ? 'text-[#52627a] line-through dark:text-[#a8b3c7]' : ''}>{item}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
        {lang === 'bn'
          ? 'প্রিভিউ — আসল চেকলিস্টে দায়িত্বপ্রাপ্ত, শেষ তারিখ ও নোট থাকে।'
          : 'Preview — the real checklist carries assignee, due date and notes.'}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AI Assistant preview — 3 questions cycling, with a source chip.
// ---------------------------------------------------------------------------

const AI_QA: { qEn: string; qBn: string; aEn: string; aBn: string; source?: string; sourceId?: string }[] = [
  {
    qEn: 'Where is the land document?',
    qBn: 'জমির দলিল কোথায় আছে?',
    aEn: 'The Savar plot deed is attached in the vault; mutation evidence is still missing.',
    aBn: 'সাভার প্লটের দলিল ভল্টে সংযুক্ত আছে; মিউটেশনের প্রমাণ এখনো বাকি।',
    source: 'Savar plot — 8.5 decimal',
    sourceId: 'rec-savar-plot',
  },
  {
    qEn: 'Who can see the Jiban Bima policy?',
    qBn: 'জীবন বীমার পলিসি কে কে দেখতে পারে?',
    aEn: 'Sharmin and Tanvir hold VIEW; Nasrin has no grant on it.',
    aBn: 'শারমিন ও তানভীরের VIEW আছে; নাসরিনের এই রেকর্ডে অনুমতি নেই।',
    source: 'Jiban Bima life policy',
    sourceId: 'rec-jiban',
  },
  {
    qEn: 'What is the bank password?',
    qBn: 'ব্যাংকের পাসওয়ার্ড কত?',
    aEn: 'AMANA never stores passwords or PINs — no permitted record contains one.',
    aBn: 'AMANA কখনো পাসওয়ার্ড বা পিন সংরক্ষণ করে না — অনুমোদিত কোনো রেকর্ডেই এটা নেই।',
  },
];

export function AiPreview({
  onOpenSource,
  onAsk,
}: {
  /** Source chip: open that record in the demo. */
  onOpenSource: (recordId: string) => void;
  /** Ask arrow: open the AI Assistant in the demo. */
  onAsk: () => void;
}) {
  const { lang } = useApp();
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIdx((i) => (i + 1) % AI_QA.length), 5000);
    return () => window.clearInterval(id);
  }, []);
  const qa = AI_QA[idx];
  return (
    <div>
      <h3 className="text-lg font-semibold">{lang === 'bn' ? 'এআই সহকারী' : 'AI Assistant'}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {AI_QA.map((q, i) => (
          <button
            key={q.qEn}
            type="button"
            onClick={() => setIdx(i)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
              i === idx
                ? 'border-[#2457d6] bg-[#dfe9ff] text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]'
                : 'border-[#d7deea] text-[#52627a] dark:border-slate-600 dark:text-[#a8b3c7]'
            }`}
          >
            {lang === 'bn' ? q.qBn : q.qEn}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-[#f5f7fb] p-3 dark:bg-[#16233f]">
        <p className="text-sm font-medium">{lang === 'bn' ? qa.qBn : qa.qEn}</p>
        <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">{lang === 'bn' ? qa.aBn : qa.aEn}</p>
        {qa.source && qa.sourceId ? (
          <button
            type="button"
            onClick={() => onOpenSource(qa.sourceId as string)}
            className="chip mt-2 bg-[#dfe9ff] text-[#2457d6] hover:underline dark:bg-[#1b3268] dark:text-[#93c5fd]"
          >
            {lang === 'bn' ? 'উৎস: ' : 'Source: '}
            {qa.source}
          </button>
        ) : (
          <span className="chip mt-2 bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            {lang === 'bn' ? 'কোনো উৎস নেই — সৎ উত্তর' : 'No source — honest not-found'}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="input flex flex-1 items-center gap-2 !py-2 text-[#a8b3c7]">
          <span aria-hidden>🎤</span>
          <span className="flex-1">{lang === 'bn' ? 'বাংলায় বা ইংরেজিতে জিজ্ঞেস করুন…' : 'Ask in Bangla or English…'}</span>
        </div>
        <button type="button" onClick={onAsk} className="btn-primary !px-4 !py-2" aria-label="Ask">
          →
        </button>
      </div>
    </div>
  );
}

