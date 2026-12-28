// AMANA — landing page previews. These are HARDCODED illustrations,
// exactly as in the live app — they are staged copy, not live reads.
// The in-app screens (Dashboard, Records, Family, …) always read live
// data; do not "fix" these previews to match the demo database.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import ReadinessRing from './ReadinessRing';

// ---------------------------------------------------------------------------
// Evidence Map preview — 12 tappable nodes, Gaps only toggle.
// ---------------------------------------------------------------------------

const MAP_NODES: { id: string; label: string; kind: 'category' | 'record' | 'evidence' | 'person'; gap?: boolean; locked?: boolean; detail: string }[] = [
  { id: 'n1', label: 'Land & Property', kind: 'category', detail: 'Category — khatian, mutation, deed.' },
  { id: 'n2', label: 'Savar plot — 8.5 decimal', kind: 'record', detail: 'Record — deed attached, mutation evidence missing.' },
  { id: 'n3', label: 'Deed PDF', kind: 'evidence', detail: 'Evidence — registered deed scan (8841/2019).' },
  { id: 'n4', label: 'Mutation — missing', kind: 'evidence', gap: true, detail: 'Gap — mutation evidence has not been attached. This lowers the readiness score.' },
  { id: 'n5', label: 'Sharmin', kind: 'person', detail: 'Sharmin Rahman — VIEW + DOWNLOAD on the Savar plot.' },
  { id: 'n6', label: 'Insurance', kind: 'category', detail: 'Category — Jiban Bima, health cover.' },
  { id: 'n7', label: 'Jiban Bima policy', kind: 'record', detail: 'Record — policy ••••5562, sum assured ৳10,00,000.' },
  { id: 'n8', label: 'Policy document', kind: 'evidence', detail: 'Evidence — policy bond, expiry tracked.' },
  { id: 'n9', label: 'Tanvir — locked', kind: 'person', locked: true, detail: 'Locked — Tanvir has no grant on this record. The server blocks the open.' },
  { id: 'n10', label: 'Financial', kind: 'category', detail: 'Category — bank, DPS, reference only.' },
  { id: 'n11', label: 'DPS — reference only', kind: 'record', detail: 'Record — DPS ••••77, ৳10,000/month. Reference only, never passwords.' },
  { id: 'n12', label: 'Nasrin (emergency)', kind: 'person', detail: 'Nasrin Akter — emergency contact. Gets notified, not documents.' },
];

export function MapPreview({ onEnterDemo }: { onEnterDemo: () => void }) {
  const { lang } = useApp();
  const [gapsOnly, setGapsOnly] = useState(false);
  const [selected, setSelected] = useState(MAP_NODES[3]);
  const shown = gapsOnly ? MAP_NODES.filter((n) => n.gap) : MAP_NODES;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">
          {lang === 'bn' ? 'এভিডেন্স ম্যাপ: পুরো পরিবার এক ছবিতে' : 'Evidence Map: the whole family in one picture'}
        </h3>
        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-sm font-medium">
          <input type="checkbox" checked={gapsOnly} onChange={(e) => setGapsOnly(e.target.checked)} />
          {lang === 'bn' ? 'শুধু ফাঁক' : 'Gaps only'}
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {shown.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setSelected(n)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              selected.id === n.id
                ? 'border-[#2457d6] bg-[#dfe9ff] text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]'
                : n.gap
                  ? 'animate-pulse border-[#f59e0b] bg-[#fef3c7] text-[#92400e]'
                  : n.locked
                    ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-500/50 dark:bg-red-900/20 dark:text-red-300'
                    : n.kind === 'category'
                      ? 'border-[#f59e0b]/60 bg-[#fef3c7]/60 text-[#92400e]'
                      : n.kind === 'person'
                        ? 'border-[#93c5fd] bg-[#dbeafe] text-[#1e3a8a] dark:bg-[#1b3268] dark:text-[#dbeafe]'
                        : 'border-[#d7deea] bg-white text-[#172033] dark:border-slate-600 dark:bg-[#121c31] dark:text-[#f1f5f9]'
            }`}
          >
            {n.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
        <span className="mr-3">● {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</span>
        <span className="mr-3">● {lang === 'bn' ? 'রেকর্ড-প্রমাণ' : 'Record-evidence'}</span>
        <span className="mr-3 text-amber-600">● {lang === 'bn' ? 'ফাঁক' : 'Gap'}</span>
        <span className="text-red-600">● {lang === 'bn' ? 'লক করা' : 'Locked'}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f5f7fb] px-4 py-3 dark:bg-[#16233f]">
        <p className="text-sm">
          <span className="font-semibold">{selected.label}</span>
          <span className="text-[#52627a] dark:text-[#a8b3c7]"> — {selected.detail}</span>
        </p>
        <button type="button" onClick={onEnterDemo} className="btn-primary !px-3 !py-1.5 text-xs">
          {lang === 'bn' ? 'লাইভ ম্যাপ খুলুন' : 'Open the live map'}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Readiness preview — hardcoded 72/100 (illustration, not a live score).
// ---------------------------------------------------------------------------

export function ReadinessPreview({ onEnterDemo }: { onEnterDemo: () => void }) {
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
              <button type="button" onClick={onEnterDemo} className="shrink-0 font-semibold text-[#2457d6] hover:underline dark:text-[#93c5fd]">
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

const AI_QA: { qEn: string; qBn: string; aEn: string; aBn: string; source?: string }[] = [
  {
    qEn: 'Where is the land document?',
    qBn: 'জমির দলিল কোথায় আছে?',
    aEn: 'The Savar plot deed is attached in the vault; mutation evidence is still missing.',
    aBn: 'সাভার প্লটের দলিল ভল্টে সংযুক্ত আছে; মিউটেশনের প্রমাণ এখনো বাকি।',
    source: 'Savar plot — 8.5 decimal',
  },
  {
    qEn: 'Who can see the Jiban Bima policy?',
    qBn: 'জীবন বীমার পলিসি কে কে দেখতে পারে?',
    aEn: 'Sharmin and Tanvir hold VIEW; Nasrin has no grant on it.',
    aBn: 'শারমিন ও তানভীরের VIEW আছে; নাসরিনের এই রেকর্ডে অনুমতি নেই।',
    source: 'Jiban Bima life policy',
  },
  {
    qEn: 'What is the bank password?',
    qBn: 'ব্যাংকের পাসওয়ার্ড কত?',
    aEn: 'AMANA never stores passwords or PINs — no permitted record contains one.',
    aBn: 'AMANA কখনো পাসওয়ার্ড বা পিন সংরক্ষণ করে না — অনুমোদিত কোনো রেকর্ডেই এটা নেই।',
  },
];

export function AiPreview({ onEnterDemo }: { onEnterDemo: () => void }) {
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
        {qa.source ? (
          <button
            type="button"
            onClick={onEnterDemo}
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
        <button type="button" onClick={onEnterDemo} className="btn-primary !px-4 !py-2" aria-label="Ask">
          →
        </button>
      </div>
    </div>
  );
}
