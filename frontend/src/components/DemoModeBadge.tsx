// AMANA — highlighted DEMO MODE badge, fixed in the bottom-left corner
// of every screen while in Demo mode. Tapping it opens the mode switcher.
// In Live mode it shows a quiet LIVE pill instead.

import { useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';

export default function DemoModeBadge() {
  const { mode, setMode, lang, resetDemo } = useApp();
  const [open, setOpen] = useState(false);

  if (mode === 'live') {
    return (
      <div className="fixed bottom-4 left-4 z-40">
        <span className="chip bg-brand-600 text-white shadow-lg">
          ● {t(lang, 'liveMode')} — {lang === 'bn' ? 'আসল ডেটা' : 'real data'}
        </span>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-40">
      {open && (
        <div className="card mb-2 w-72 p-4">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {t(lang, 'demoMode')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'আপনি কৃত্রিম রহমান পরিবার দেখছেন। কোনো আসল তথ্য এখানে নেই।'
              : 'You are viewing the synthetic Rahman family. No real data is here.'}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                setMode('live');
                setOpen(false);
              }}
              className="btn-primary flex-1 !py-2"
            >
              {lang === 'bn' ? 'লাইভে যান' : 'Switch to Live'}
            </button>
            <button
              onClick={() => {
                resetDemo();
                setOpen(false);
              }}
              className="btn-ghost flex-1 !py-2"
            >
              {t(lang, 'resetDemo')}
            </button>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-gold-400 px-4 py-2 text-sm font-bold text-navy-950 shadow-lg ring-2 ring-gold-500/50 transition hover:bg-gold-500"
        aria-label="Demo mode — tap to switch"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-navy-950" />
        {t(lang, 'demoMode')}
        <span className="hidden text-xs font-medium sm:inline">
          · {t(lang, 'demoBadgeHint')}
        </span>
      </button>
    </div>
  );
}
