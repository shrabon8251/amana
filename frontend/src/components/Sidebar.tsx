// AMANA — sidebar navigation for signed-in screens.

import { useApp, Screen } from '../lib/store';
import { t } from '../lib/i18n';

const NAV: { screen: Screen; icon: string; labelKey: Parameters<typeof t>[1] }[] = [
  { screen: 'dashboard', icon: '🏠', labelKey: 'navDashboard' },
  { screen: 'map', icon: '🗺️', labelKey: 'navMap' },
  { screen: 'records', icon: '📁', labelKey: 'navRecords' },
  { screen: 'vault', icon: '🗄️', labelKey: 'navVault' },
  { screen: 'family', icon: '👨‍👩‍👧', labelKey: 'navFamily' },
  { screen: 'permissions', icon: '🔐', labelKey: 'permissions' },
  { screen: 'readiness', icon: '📊', labelKey: 'navReadiness' },
  { screen: 'actions', icon: '✅', labelKey: 'navActions' },
  { screen: 'ai', icon: '💬', labelKey: 'navAi' },
  { screen: 'activity', icon: '🧾', labelKey: 'navActivity' },
  { screen: 'settings', icon: '⚙️', labelKey: 'navSettings' },
];

export default function Sidebar() {
  const { screen, navigate, lang, user } = useApp();
  const active = (s: Screen) =>
    screen === s ||
    (s === 'records' && (screen === 'record' || screen === 'record-new' || screen === 'record-edit'));

  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-24 space-y-1">
        {NAV.map((item) => (
          <button
            key={item.screen}
            onClick={() => navigate(item.screen)}
            className={`nav-link ${active(item.screen) ? 'nav-link-active' : ''}`}
          >
            <span aria-hidden>{item.icon}</span>
            {t(lang, item.labelKey)}
          </button>
        ))}
        <div className="card mt-6 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {lang === 'bn' ? 'সাইন ইন করেছেন' : 'Signed in as'}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
            {user?.name}
          </p>
          <p className="text-xs text-slate-500">{user?.role}</p>
          <button
            onClick={() => navigate('ai')}
            className="btn-primary mt-3 w-full !py-2"
          >
            💬 {t(lang, 'askAi')}
          </button>
        </div>
      </div>
    </aside>
  );
}
