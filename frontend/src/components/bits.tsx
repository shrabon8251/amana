// AMANA — small shared UI bits used by many screens/components.

import type { ReactNode } from 'react';
import type { Lang, PermissionAction, RecordCategory, RecordStatus } from '../lib/types';
import { categoryLabel, statusLabel } from '../lib/i18n';
import { useApp } from '../lib/store';

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
}

export function fmtDate(iso: string | undefined, lang: Lang): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function fmtDateTime(iso: string, lang: Lang): string {
  return new Date(iso).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const AVATAR_COLORS = [
  'bg-[#2457d6]',
  'bg-[#0e7490]',
  'bg-[#b45309]',
  'bg-[#15803d]',
  'bg-[#7c3aed]',
  'bg-[#be185d]',
];

export function avatarColor(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${avatarColor(name)}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  COMPLETE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  NEEDS_EVIDENCE: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  REVIEW_NEEDED: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  OUTDATED: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  MISSING: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  LOCKED: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};

export function StatusChip({ status }: { status: RecordStatus | 'LOCKED' }) {
  const { lang } = useApp();
  return (
    <span className={`chip ${STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-700'}`}>
      {statusLabel(lang, status)}
    </span>
  );
}

export function CategoryChip({ category }: { category: RecordCategory }) {
  const { lang } = useApp();
  return (
    <span className="chip bg-[#dfe9ff] text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]">
      {categoryLabel(lang, category)}
    </span>
  );
}

export function ActionChips({ actions }: { actions: PermissionAction[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {actions.map((a) => (
        <span
          key={a}
          className="chip bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200"
        >
          {a}
        </span>
      ))}
    </span>
  );
}

/** Demo/Live segmented switch (header, sidebar, landing, mobile sheet). */
export function ModeSwitch({ compact = false }: { compact?: boolean }) {
  const { mode, setMode, lang } = useApp();
  return (
    <div
      className="inline-flex rounded-full border border-[#d7deea] bg-white p-0.5 dark:border-slate-600 dark:bg-[#121c31]"
      role="tablist"
      aria-label="Mode"
    >
      {(['demo', 'live'] as const).map((m) => (
        <button
          key={m}
          type="button"
          role="tab"
          aria-selected={mode === m}
          onClick={() => mode !== m && setMode(m)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            mode === m
              ? m === 'demo'
                ? 'bg-[#fef3c7] text-[#92400e]'
                : 'bg-[#dfe9ff] text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]'
              : 'text-[#52627a] dark:text-[#a8b3c7]'
          } ${compact ? 'px-2.5' : ''}`}
        >
          {m === 'demo' ? (lang === 'bn' ? 'ডেমো' : 'Demo') : lang === 'bn' ? 'লাইভ' : 'Live'}
        </button>
      ))}
    </div>
  );
}

/** Sun / Moon icons for the Light/Dark toggle (Light/Dark only — no Auto). */
export function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
    </svg>
  );
}

/** Light/Dark toggle + EN/বাংলা toggle, side by side on every screen. */
export function TopControls() {
  const { theme, toggleTheme, lang, toggleLang } = useApp();
  return (
    <span className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleTheme}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#d7deea] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#172033] transition hover:bg-[#f5f7fb] dark:border-slate-600 dark:bg-[#121c31] dark:text-[#f1f5f9] dark:hover:bg-[#16233f]"
        aria-label="Toggle light / dark theme"
      >
        {theme === 'light' ? <SunIcon /> : <MoonIcon />}
        {theme === 'light' ? (lang === 'bn' ? 'লাইট' : 'Light') : lang === 'bn' ? 'ডার্ক' : 'Dark'}
      </button>
      <button
        type="button"
        onClick={toggleLang}
        className="rounded-full border border-[#d7deea] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#172033] transition hover:bg-[#f5f7fb] dark:border-slate-600 dark:bg-[#121c31] dark:text-[#f1f5f9] dark:hover:bg-[#16233f]"
        aria-label="Switch language"
      >
        {lang === 'en' ? 'বাংলা' : 'EN'}
      </button>
    </span>
  );
}

export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`card max-h-[90vh] w-full overflow-y-auto p-5 sm:p-6 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2 py-1 text-lg leading-none text-[#52627a] hover:bg-slate-100 dark:text-[#a8b3c7] dark:hover:bg-slate-700/50"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Spinner() {
  return <p className="py-10 text-center text-sm text-[#52627a] dark:text-[#a8b3c7]">Loading…</p>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="card p-6 text-center text-sm text-[#52627a] dark:text-[#a8b3c7]">{children}</div>
  );
}
