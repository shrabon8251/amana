// AMANA — top header, shown on every screen.
// Contains: logo, Demo/Live switch, Light/Dark theme toggle, EN/বাংলা
// language toggle, notifications bell, and the user menu (persona switch
// in Demo mode, sign out). No Auto theme option — Light/Dark only.

import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { AppNotification } from '../lib/types';
import { DEMO_USERS } from '../lib/demo-data';

export default function Header({ minimal = false }: { minimal?: boolean }) {
  const {
    mode,
    setMode,
    theme,
    toggleTheme,
    lang,
    toggleLang,
    user,
    navigate,
    signOut,
    switchPersona,
    api,
    toast,
  } = useApp();
  const [notifs, setNotifs] = useState<AppNotification[]>([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (minimal || !user) return;
    api
      .listNotifications()
      .then(setNotifs)
      .catch(() => undefined);
  }, [api, minimal, user]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
        setUserOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-navy-950/90">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <button
          onClick={() => navigate(user ? 'dashboard' : 'landing')}
          className="flex items-center gap-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
            A
          </span>
          <span className="text-left leading-tight">
            <span className="block text-base font-bold tracking-wide text-slate-900 dark:text-white">
              AMANA
            </span>
            <span className="hidden text-[11px] text-slate-500 sm:block dark:text-slate-400">
              {t(lang, 'tagline')}
            </span>
          </span>
        </button>

        <div className="flex-1" />

        {/* Demo / Live switch */}
        <div
          className="flex items-center rounded-full border border-slate-300 p-0.5 dark:border-slate-600"
          role="group"
          aria-label="Mode"
        >
          <button
            onClick={() => setMode('demo')}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              mode === 'demo'
                ? 'bg-gold-400 text-navy-950'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Demo
          </button>
          <button
            onClick={() => setMode('live')}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              mode === 'live'
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Live
          </button>
        </div>

        {/* Light / Dark toggle — no Auto option */}
        <button
          onClick={toggleTheme}
          className="btn-ghost !px-3 !py-1.5"
          aria-label="Toggle light / dark theme"
          title={theme === 'light' ? 'Switch to dark' : 'Switch to light'}
        >
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </button>

        {/* Language toggle */}
        <button
          onClick={toggleLang}
          className="btn-ghost !px-3 !py-1.5"
          aria-label="Switch language"
        >
          {lang === 'en' ? 'বাংলা' : 'English'}
        </button>

        {!minimal && user && (
          <div className="relative" ref={bellRef}>
            <button
              onClick={() => {
                setBellOpen((v) => !v);
                setUserOpen(false);
              }}
              className="relative rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-navy-900"
              aria-label="Notifications"
            >
              🔔
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </button>
            {bellOpen && (
              <div className="card absolute right-0 mt-2 w-80 p-2">
                {notifs.length === 0 && (
                  <p className="px-3 py-4 text-sm text-slate-500">No notifications.</p>
                )}
                {notifs.slice(0, 6).map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      void api.markNotificationRead(n.id);
                      setNotifs((prev) =>
                        prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                      );
                      if (n.linkScreen) navigate(n.linkScreen as never);
                      setBellOpen(false);
                    }}
                    className="block w-full rounded-xl px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                      {lang === 'bn' ? n.titleBn : n.titleEn}
                      {!n.read && <span className="ml-2 text-brand-600">●</span>}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'bn' ? n.bodyBn : n.bodyEn}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {!minimal && user && (
          <div className="relative" ref={bellRef}>
            <button
              onClick={() => {
                setUserOpen((v) => !v);
                setBellOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium dark:border-slate-600 dark:bg-navy-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                {user.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
              </span>
              <span className="hidden text-slate-800 sm:block dark:text-slate-100">
                {user.name.split(' ')[0]}
              </span>
            </button>
            {userOpen && (
              <div className="card absolute right-0 mt-2 w-64 p-2">
                <p className="px-3 py-2 text-sm">
                  <span className="block font-semibold text-slate-900 dark:text-white">
                    {user.name}
                  </span>
                  <span className="block text-xs text-slate-500">{user.email}</span>
                  <span className="block text-xs text-slate-500">
                    {user.role} · {mode === 'demo' ? 'Demo persona' : 'Live account'}
                  </span>
                </p>
                {mode === 'demo' && (
                  <div className="border-t border-slate-200 px-3 py-2 dark:border-slate-700">
                    <p className="mb-1.5 text-xs font-semibold text-slate-500">
                      Switch person (demo)
                    </p>
                    {DEMO_USERS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          switchPersona(p.id);
                          setUserOpen(false);
                          toast(`Signed in as ${p.name} (demo)`);
                        }}
                        className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-navy-800 ${
                          p.id === user.id ? 'font-semibold text-brand-700 dark:text-brand-300' : ''
                        }`}
                      >
                        {p.name} — {p.role === 'OWNER' ? 'Owner' : 'Family member'}
                      </button>
                    ))}
                  </div>
                )}
                <div className="border-t border-slate-200 pt-1 dark:border-slate-700">
                  <button
                    onClick={() => navigate('settings')}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    {t(lang, 'settings')}
                  </button>
                  <button
                    onClick={signOut}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    {t(lang, 'signOut')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
