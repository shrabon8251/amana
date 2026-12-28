// AMANA — app shell.
// Landing is public. Everything else requires a signed-in user.
// Navigation is state-based (no router dependency) — the store owns
// `screen` + `params`, and this file maps them to screens.

import { useApp } from './lib/store';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DemoModeBadge from './components/DemoModeBadge';
import Landing from './screens/Landing';
import SignIn from './screens/SignIn';
import Onboarding from './screens/Onboarding';
import Dashboard from './screens/Dashboard';
import EvidenceMap from './screens/EvidenceMap';
import Records from './screens/Records';
import RecordDetail from './screens/RecordDetail';
import RecordForm from './screens/RecordForm';
import Vault from './screens/Vault';
import Family from './screens/Family';
import Permissions from './screens/Permissions';
import Readiness from './screens/Readiness';
import ActionCenter from './screens/ActionCenter';
import AiAssistant from './screens/AiAssistant';
import Activity from './screens/Activity';
import Settings from './screens/Settings';

export default function App() {
  const { screen, user, toasts } = useApp();

  if (screen === 'landing') {
    return (
      <>
        <Landing />
        <DemoModeBadge />
        <Toasts toasts={toasts} />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Header minimal />
        {screen === 'onboarding' ? <Onboarding /> : <SignIn />}
        <DemoModeBadge />
        <Toasts toasts={toasts} />
      </>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto flex w-full max-w-6xl gap-6 px-4 pb-24 pt-6 sm:px-6">
        <Sidebar />
        <main className="min-w-0 flex-1">
          {screen === 'dashboard' && <Dashboard />}
          {screen === 'map' && <EvidenceMap />}
          {screen === 'records' && <Records />}
          {screen === 'record' && <RecordDetail />}
          {screen === 'record-new' && <RecordForm mode="create" />}
          {screen === 'record-edit' && <RecordForm mode="edit" />}
          {screen === 'vault' && <Vault />}
          {screen === 'family' && <Family />}
          {screen === 'permissions' && <Permissions />}
          {screen === 'readiness' && <Readiness />}
          {screen === 'actions' && <ActionCenter />}
          {screen === 'ai' && <AiAssistant />}
          {screen === 'activity' && <Activity />}
          {screen === 'settings' && <Settings />}
          {screen === 'signin' && <Dashboard />}
          {screen === 'onboarding' && <Dashboard />}
        </main>
      </div>
      <DemoModeBadge />
      <Toasts toasts={toasts} />
    </div>
  );
}

function Toasts({
  toasts,
}: {
  toasts: { id: number; message: string; kind: 'ok' | 'error' }[];
}) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${
            toast.kind === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-navy-900 text-white dark:bg-white dark:text-navy-950'
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
