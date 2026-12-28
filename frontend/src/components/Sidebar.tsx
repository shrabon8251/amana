// AMANA — desktop sidebar (lg and up), hero-coloured, w-72.
// 10 nav items in the app's order, Activity unread badge, guided demo
// tour button, actor card with relation/role, Switch person.

import { useEffect, useState } from 'react';
import type { Screen } from '../lib/store';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Avatar, ModeSwitch } from './bits';
import type { FamilyMember } from '../lib/types';

const NAV: { screen: Screen; key: 'navDashboard' | 'navMap' | 'navRecords' | 'navVault' | 'navFamily' | 'navReadiness' | 'navActions' | 'navAi' | 'navActivity' | 'navSettings' }[] = [
  { screen: 'dashboard', key: 'navDashboard' },
  { screen: 'map', key: 'navMap' },
  { screen: 'records', key: 'navRecords' },
  { screen: 'vault', key: 'navVault' },
  { screen: 'family', key: 'navFamily' },
  { screen: 'readiness', key: 'navReadiness' },
  { screen: 'actions', key: 'navActions' },
  { screen: 'ai', key: 'navAi' },
  { screen: 'activity', key: 'navActivity' },
  { screen: 'settings', key: 'navSettings' },
];

export default function Sidebar() {
  const { lang, mode, user, screen, navigate, api, startTour, switchPersona } = useApp();
  const [unread, setUnread] = useState(0);
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [switchOpen, setSwitchOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    void api
      .listNotifications()
      .then((notes) => {
        if (alive) setUnread(notes.filter((n) => !n.read).length);
      })
      .catch(() => undefined);
    void api
      .listFamily()
      .then((list) => {
        if (!alive) return;
        setMembers(list);
        setMember(list.find((m) => m.userId === user.id) ?? null);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [api, user, screen]);

  const modeSubtitle =
    mode === 'demo'
      ? lang === 'bn'
        ? 'ডেমো মোড · সিনথেটিক পরিবার'
        : 'Demo Mode · synthetic family'
      : lang === 'bn'
        ? 'লাইভ মোড · আপনার পরিবার'
        : 'Live Mode · your family';

  return (
    <aside className="sticky top-[65px] hidden h-fit w-72 shrink-0 flex-col gap-4 rounded-[20px] bg-[#e8efff] p-4 dark:bg-[#0d1730] lg:flex">
      <div>
        <p className="font-display text-xl font-bold tracking-[0.2em]">AMANA</p>
        <p className="mt-0.5 text-xs text-[#52627a] dark:text-[#a8b3c7]">{modeSubtitle}</p>
        <div className="mt-2">
          <ModeSwitch />
        </div>
      </div>

      <nav className="flex flex-col gap-0.5" aria-label="Main">
        {NAV.map((item) => {
          const active = screen === item.screen || (item.screen === 'records' && screen === 'record');
          return (
            <button
              key={item.screen}
              type="button"
              onClick={() => navigate(item.screen)}
              className={`nav-link ${active ? 'nav-link-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <span className="flex-1 text-left">{t(lang, item.key)}</span>
              {item.screen === 'activity' && unread > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">
                  {unread}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <button type="button" onClick={startTour} className="btn-gold w-full">
        {t(lang, 'guidedTour')}
      </button>

      <div className="card !rounded-2xl p-3">
        <div className="flex items-center gap-2.5">
          <Avatar name={user?.name ?? '?'} size={40} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="truncate text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {member ? `${member.relationship} · ${member.role === 'OWNER' ? (lang === 'bn' ? 'মালিক' : 'Owner') : member.role === 'EMERGENCY' ? (lang === 'bn' ? 'জরুরি যোগাযোগ' : 'Emergency contact') : lang === 'bn' ? 'পরিবারের সদস্য' : 'Family member'}` : user?.role}
            </p>
          </div>
        </div>
        {mode === 'demo' && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setSwitchOpen((o) => !o)}
              className="btn-ghost w-full !py-1.5 text-xs"
            >
              {lang === 'bn' ? 'ব্যক্তি বদলান' : 'Switch person'}
            </button>
            {switchOpen && (
              <div className="mt-2 flex flex-col gap-0.5">
                {members
                  .filter((m) => m.status === 'ACTIVE')
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSwitchOpen(false);
                        if (m.userId !== user?.id) {
                          switchPersona(m.userId);
                          navigate('dashboard');
                        }
                      }}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[#f5f7fb] dark:hover:bg-[#16233f]"
                    >
                      <Avatar name={m.name} size={24} />
                      <span className="min-w-0 flex-1 truncate">
                        {m.name}
                        {m.userId === user?.id ? ' ✓' : ''}
                      </span>
                      <span className="text-xs text-[#52627a] dark:text-[#a8b3c7]">{m.relationship}</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
