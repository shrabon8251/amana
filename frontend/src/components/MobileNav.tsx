// AMANA — mobile bottom bar (below lg).
// First 4 nav items + a More sheet with the remaining 6, the guided
// demo tour and the Demo/Live switch.

import { useState } from 'react';
import type { Screen } from '../lib/store';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { ModeSwitch } from './bits';

const FIRST: { screen: Screen; key: 'navDashboard' | 'navMap' | 'navRecords' | 'navVault' }[] = [
  { screen: 'dashboard', key: 'navDashboard' },
  { screen: 'map', key: 'navMap' },
  { screen: 'records', key: 'navRecords' },
  { screen: 'vault', key: 'navVault' },
];

const REST: { screen: Screen; key: 'navFamily' | 'navReadiness' | 'navActions' | 'navAi' | 'navActivity' | 'navSettings' }[] = [
  { screen: 'family', key: 'navFamily' },
  { screen: 'readiness', key: 'navReadiness' },
  { screen: 'actions', key: 'navActions' },
  { screen: 'ai', key: 'navAi' },
  { screen: 'activity', key: 'navActivity' },
  { screen: 'settings', key: 'navSettings' },
];

export default function MobileNav() {
  const { lang, screen, navigate, startTour } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-[#d7deea] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-slate-700/60 dark:bg-[#121c31]/95 lg:hidden"
        aria-label="Main"
      >
        {FIRST.map((item) => {
          const active = screen === item.screen || (item.screen === 'records' && screen === 'record');
          return (
            <button
              key={item.screen}
              type="button"
              onClick={() => navigate(item.screen)}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
                active ? 'text-[#2457d6] dark:text-[#93c5fd]' : 'text-[#52627a] dark:text-[#a8b3c7]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              {t(lang, item.key)}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium text-[#52627a] dark:text-[#a8b3c7]"
        >
          {lang === 'bn' ? 'আরও' : 'More'}
        </button>
      </nav>

      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="More"
          onClick={() => setMoreOpen(false)}
        >
          <div className="card w-full p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">{lang === 'bn' ? 'আরও' : 'More'}</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="rounded-full px-2 py-1 text-lg leading-none text-[#52627a] dark:text-[#a8b3c7]"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="flex flex-col gap-0.5">
              {REST.map((item) => (
                <button
                  key={item.screen}
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    navigate(item.screen);
                  }}
                  className="nav-link"
                >
                  {t(lang, item.key)}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  startTour();
                }}
                className="btn-gold w-full"
              >
                {t(lang, 'guidedTour')}
              </button>
              <div className="flex justify-center">
                <ModeSwitch />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
