// AMANA — app shell.
// Landing is public. Everything else requires a signed-in user.
// Navigation is state-based (no router dependency) — the store owns
// `screen` + `params`, and this file maps them to screens.
// The record detail is rendered inside the Records screen (same screen,
// selectedId) — there is no separate Record screen or route.

import { useApp } from './lib/store';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import DemoModeBadge from './components/DemoModeBadge';
import TourCard from './components/TourCard';
import OnboardingModal from './components/OnboardingModal';
import DenialModal from './components/DenialModal';
import Landing from './screens/Landing';
import SignIn from './screens/SignIn';
import Dashboard from './screens/Dashboard';
import EvidenceMap from './screens/EvidenceMap';
import Records from './screens/Records';
import Vault from './screens/Vault';
import Family from './screens/Family';
import Readiness from './screens/Readiness';
import ActionCenter from './screens/ActionCenter';
import AiAssistant from './screens/AiAssistant';
import Activity from './screens/Activity';
import Settings from './screens/Settings';

export default function App() {
  const { screen, user, toasts, tourActive, showOnboarding, denial } = useApp();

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
        <SignIn />
        <DemoModeBadge />
        <Toasts toasts={toasts} />
      </>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 pb-28 pt-6 sm:px-6 lg:pb-24">
        <Sidebar />
        <main className="min-w-0 flex-1">
          {screen === 'dashboard' && <Dashboard />}
          {screen === 'map' && <EvidenceMap />}
          {(screen === 'records' || screen === 'record') && <Records />}
          {screen === 'vault' && <Vault />}
          {screen === 'family' && <Family />}
          {screen === 'readiness' && <Readiness />}
          {screen === 'actions' && <ActionCenter />}
          {screen === 'ai' && <AiAssistant />}
          {screen === 'activity' && <Activity />}
          {screen === 'settings' && <Settings />}
          {screen === 'signin' && <Dashboard />}
        </main>
      </div>
      <MobileNav />
      <DemoModeBadge />
      {tourActive && <TourCard />}
      {showOnboarding && <OnboardingModal />}
      {denial && <DenialModal />}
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
