// AMANA — header, every screen.
// Minimal (signed-out): wordmark + Light/Dark + EN/বাংলা toggles.
// In-app: screen name + "Demo Mode/Live Mode · {actor name}", toggles,
// notifications bell, actor menu (Switch person / Settings / Sign out).
// Mobile: AMANA + toggles + actor avatar button.

import { useEffect, useRef, useState } from 'react';
import type { Screen } from '../lib/store';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Avatar, ModeSwitch, TopControls } from './bits';
import type { FamilyMember } from '../lib/types';

const SCREEN_TITLES: Record<Screen, 'navDashboard' | 'navMap' | 'navRecords' | 'navVault' | 'navFamily' | 'navReadiness' | 'navActions' | 'navAi' | 'navActivity' | 'navSettings' | 'signIn'> = {
  landing: 'navDashboard',
  signin: 'signIn',
  dashboard: 'navDashboard',
  map: 'navMap',
  records: 'navRecords',
  record: 'navRecords',
  vault: 'navVault',
  family: 'navFamily',
  readiness: 'navReadiness',
  actions: 'navActions',
  ai: 'navAi',
  activity: 'navActivity',
  settings: 'navSettings',
};

export default function Header({ minimal = false }: { minimal?: boolean }) {
  const { lang, mode, user, screen, navigate, api, switchPersona, signOut } = useApp();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    void api
      .listNotifications()
      .then((notes) => {
        if (alive) setUnread(notes.filter((n) => !n.read).length);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [api, user, screen]);

  useEffect(() => {
    if (!menuOpen || mode !== 'demo' || !user) return;
    void api
      .listFamily()
      .then(setMembers)
      .catch(() => undefined);
  }, [menuOpen, mode, user, api]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const firstName = user?.name.split(' ')[0] ?? '';

  if (minimal) {
    return (
      <header className="sticky top-0 z-40 border-b border-[#d7deea] bg-[#e8efff]/90 backdrop-blur dark:border-slate-700/60 dark:bg-[#0d1730]/90">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button type="button" onClick={() => navigate('landing')} className="font-display text-lg font-bold tracking-[0.2em]">
            AMANA
          </button>
          <TopControls />
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#d7deea] bg-[#e8efff]/90 backdrop-blur dark:border-slate-700/60 dark:bg-[#0d1730]/90">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={() => navigate('dashboard')} className="font-display text-lg font-bold tracking-[0.2em]">
            AMANA
          </button>
          <span className="hidden truncate text-sm text-[#52627a] dark:text-[#a8b3c7] md:inline">
            {t(lang, SCREEN_TITLES[screen])} · {mode === 'demo' ? t(lang, 'demoMode') : t(lang, 'liveMode')} · {user?.name}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline">
            <ModeSwitch compact />
          </span>
          <TopControls />
          <button
            type="button"
            onClick={() => navigate('activity')}
            className="relative rounded-full border border-[#d7deea] bg-white p-2 text-[#172033] transition hover:bg-[#f5f7fb] dark:border-slate-600 dark:bg-[#121c31] dark:text-[#f1f5f9]"
            aria-label="Notifications"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.7 21a2 2 0 0 1-3.4 0" />
            </svg>
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 rounded-full border border-[#d7deea] bg-white py-1 pl-1 pr-2 text-sm font-medium transition hover:bg-[#f5f7fb] dark:border-slate-600 dark:bg-[#121c31] dark:hover:bg-[#16233f]"
              aria-label="Account menu"
            >
              <Avatar name={user?.name ?? '?'} size={28} />
              <span className="hidden sm:inline">{firstName}</span>
            </button>
            {menuOpen && (
              <div className="card absolute right-0 top-full z-50 mt-2 w-64 p-2">
                <p className="px-2 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
                  {user?.name}
                </p>
                {mode === 'demo' && members.length > 0 && (
                  <>
                    <p className="px-2 pb-1 text-xs text-[#52627a] dark:text-[#a8b3c7]">
                      {lang === 'bn' ? 'ব্যক্তি বদলান' : 'Switch person'}
                    </p>
                    {members
                      .filter((m) => m.status === 'ACTIVE')
                      .map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            if (m.userId !== user?.id) {
                              switchPersona(m.userId);
                              navigate('dashboard');
                            }
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[#f5f7fb] dark:hover:bg-[#16233f]"
                        >
                          <Avatar name={m.name} size={24} />
                          <span className="min-w-0 flex-1 truncate">
                            {m.name}
                            {m.userId === user?.id ? ' ✓' : ''}
                          </span>
                          <span className="text-xs text-[#52627a] dark:text-[#a8b3c7]">{m.relationship}</span>
                        </button>
                      ))}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('settings');
                  }}
                  className="mt-1 w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[#f5f7fb] dark:hover:bg-[#16233f]"
                >
                  {t(lang, 'navSettings')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    signOut();
                  }}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  {t(lang, 'signOut')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
