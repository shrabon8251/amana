// AMANA — app store (React context).
//
// Owns: Demo/Live mode, theme, language, auth session, navigation, toasts,
// guided demo tour, onboarding modal, and denial modal — and, most
// importantly, which API implementation the screens talk to.
//   Demo mode  → DemoAmanaApi (in-memory, seeded synthetic family)
//   Live mode  → HttpAmanaApi (fetch, VITE_API_URL)
// Screens only ever use `useApp().api` — they never know which one it is.
//
// Theme: Light/Dark only, no Auto. First visit follows the browser once,
// then the choice is saved as `amana-theme-preference` and applied via
// `data-theme` on <html> (plus the `.dark` class for Tailwind).

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AmanaApi, getApiBaseUrl, HttpAmanaApi } from './api';
import { DemoAmanaApi } from './demo-service';
import { DEMO_OTP, DEMO_OWNER_ID } from './demo-data';
import { TOUR_STEPS } from './i18n';
import { AppMode, Lang, Theme, User } from './types';

export type Screen =
  | 'landing'
  | 'signin'
  | 'dashboard'
  | 'map'
  | 'records'
  | 'record'
  | 'vault'
  | 'family'
  | 'readiness'
  | 'actions'
  | 'ai'
  | 'activity'
  | 'settings';

export interface NavParams {
  recordId?: string;
  scenarioId?: string;
  aiQuestion?: string;
  /** Family screen tab: 'members' | 'permissions'. */
  tab?: 'members' | 'permissions';
}

interface Toast {
  id: number;
  message: string;
  kind: 'ok' | 'error';
}

export interface DenialInfo {
  recordId: string;
  recordTitle: string;
  message: string;
}

interface AppState {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  setLang: (lang: Lang) => void;
  user: User | null;
  token: string | null;
  signIn: (user: User, token: string) => void;
  signOut: () => void;
  /** Switch the Demo persona (owner / family member). Live mode ignores it. */
  switchPersona: (userId: string) => void;
  api: AmanaApi;
  resetDemo: () => void;
  screen: Screen;
  params: NavParams;
  navigate: (screen: Screen, params?: NavParams) => void;
  toast: (message: string, kind?: 'ok' | 'error') => void;
  toasts: Toast[];
  // Guided 5-minute demo tour (6 steps).
  tourActive: boolean;
  tourStep: number;
  startTour: () => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  endTour: () => void;
  /** Enter Demo as the owner and land directly on the given screen.
   *  Landing buttons that promise a destination (live map, Fix, a source
   *  record) use this instead of the sign-in screen. */
  enterDemoAsOwner: (screen: Screen, params?: NavParams) => void;
  // Demo welcome modal, shown once after a Demo OTP sign-in.
  showOnboarding: boolean;
  setShowOnboarding: (show: boolean) => void;
  // "Blocked by the server" denial modal.
  denial: DenialInfo | null;
  openDenial: (info: DenialInfo) => void;
  closeDenial: () => void;
}

const AppContext = createContext<AppState | null>(null);

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function initialTheme(): Theme {
  const saved = readStored<Theme | null>('amana-theme-preference', null);
  if (saved === 'light' || saved === 'dark') return saved;
  // First visit only: follow the browser. There is no Auto toggle —
  // the user can still switch Light/Dark manually afterwards.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function initialLang(): Lang {
  const saved = readStored<Lang | null>('amana.lang', null);
  if (saved === 'en' || saved === 'bn') return saved;
  return navigator.language.toLowerCase().startsWith('bn') ? 'bn' : 'en';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AppMode>(() =>
    readStored<AppMode>('amana.mode', 'demo'),
  );
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [lang, setLang] = useState<Lang>(initialLang);
  const [user, setUser] = useState<User | null>(() =>
    readStored<User | null>('amana.user', null),
  );
  const [token, setToken] = useState<string | null>(() =>
    readStored<string | null>('amana.token', null),
  );
  const [screen, setScreen] = useState<Screen>('landing');
  const [params, setParams] = useState<NavParams>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [denial, setDenial] = useState<DenialInfo | null>(null);

  // The Demo API instance lives for the whole session (its in-memory DB is
  // the demo state). The HTTP client is stateless and cheap to rebuild.
  const demoApiRef = useRef<DemoAmanaApi | null>(null);
  if (!demoApiRef.current) {
    demoApiRef.current = new DemoAmanaApi(user?.id ?? DEMO_OWNER_ID);
  }

  const api: AmanaApi = useMemo(() => {
    if (mode === 'demo') return demoApiRef.current as DemoAmanaApi;
    return new HttpAmanaApi(getApiBaseUrl(), () => token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, token]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('amana-theme-preference', JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('amana.lang', JSON.stringify(lang));
  }, [lang]);

  const toast = useCallback((message: string, kind: 'ok' | 'error' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, kind }]);
    window.setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4000,
    );
  }, []);

  const navigate = useCallback((next: Screen, nextParams: NavParams = {}) => {
    setScreen(next);
    setParams(nextParams);
    window.scrollTo({ top: 0 });
  }, []);

  const endTour = useCallback(() => {
    setTourActive(false);
    setTourStep(0);
  }, []);

  const setMode = useCallback((next: AppMode) => {
    setModeState(next);
    localStorage.setItem('amana.mode', JSON.stringify(next));
    // A mode switch ends the session — Demo personas and Live accounts
    // are never mixed — and clears the tour and any open record.
    setUser(null);
    setToken(null);
    localStorage.removeItem('amana.user');
    localStorage.removeItem('amana.token');
    endTour();
    setDenial(null);
    setScreen('signin');
    setParams({});
  }, [endTour]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleLang = useCallback(() => {
    setLang((l) => (l === 'en' ? 'bn' : 'en'));
  }, []);

  const signIn = useCallback((nextUser: User, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem('amana.user', JSON.stringify(nextUser));
    localStorage.setItem('amana.token', JSON.stringify(nextToken));
    // Signing in sets the language from the member's preference.
    if (nextUser.language === 'en' || nextUser.language === 'bn') {
      setLang(nextUser.language);
    }
    if (demoApiRef.current) demoApiRef.current.setActor(nextUser.id);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('amana.user');
    localStorage.removeItem('amana.token');
    endTour();
    setScreen('landing');
    setParams({});
  }, [endTour]);

  const switchPersona = useCallback(
    (userId: string) => {
      if (mode !== 'demo' || !demoApiRef.current) return;
      demoApiRef.current.setActor(userId);
      // The store's user object follows the persona so the header and
      // permission checks stay consistent.
      void demoApiRef.current.getProfile().then((profile) => {
        setUser(profile);
        localStorage.setItem('amana.user', JSON.stringify(profile));
        if (profile.language === 'en' || profile.language === 'bn') {
          setLang(profile.language);
        }
      });
    },
    [mode],
  );

  const resetDemo = useCallback(() => {
    demoApiRef.current?.reset();
    endTour();
    setScreen('dashboard');
    setParams({});
  }, [endTour]);

  /** Sign in as the Demo owner — the same OTP-verified path the guided
   *  tour uses. Landing buttons that promise a destination inside the
   *  demo share this helper so they land there, not on sign-in. */
  const signInAsDemoOwner = useCallback(async () => {
    const demoApi = demoApiRef.current;
    if (!demoApi) return;
    if (mode !== 'demo') {
      setModeState('demo');
      localStorage.setItem('amana.mode', JSON.stringify('demo'));
    }
    try {
      const { user: owner, token } = await demoApi.verifyOtp(DEMO_OWNER_ID, DEMO_OTP);
      signIn(owner, token);
    } catch {
      demoApi.setActor(DEMO_OWNER_ID);
      const owner = await demoApi.getProfile();
      signIn(owner, `demo-${owner.id}`);
    }
  }, [mode, signIn]);

  /** Enter Demo as the owner and land directly on the given screen. */
  const enterDemoAsOwner = useCallback(
    (next: Screen, nextParams: NavParams = {}) => {
      void signInAsDemoOwner().then(() => {
        endTour();
        navigate(next, nextParams);
      });
    },
    [signInAsDemoOwner, endTour, navigate],
  );

  /** Start the guided 5-minute demo tour. The tour always runs on Demo:
   *  from Live it switches to Demo and signs in as the owner; from the
   *  landing page it enters Demo as the owner. */
  const startTour = useCallback(() => {
    void signInAsDemoOwner().then(() => {
      setTourStep(0);
      setTourActive(true);
      navigate(TOUR_STEPS[0].screen);
    });
  }, [signInAsDemoOwner, navigate]);

  const nextTourStep = useCallback(() => {
    setTourStep((step) => {
      const next = step + 1;
      if (next >= TOUR_STEPS.length) {
        setTourActive(false);
        return 0;
      }
      navigate(TOUR_STEPS[next].screen);
      return next;
    });
  }, [navigate]);

  const prevTourStep = useCallback(() => {
    setTourStep((step) => {
      const prev = Math.max(0, step - 1);
      navigate(TOUR_STEPS[prev].screen);
      return prev;
    });
  }, [navigate]);

  const openDenial = useCallback((info: DenialInfo) => setDenial(info), []);
  const closeDenial = useCallback(() => setDenial(null), []);

  const value: AppState = {
    mode,
    setMode,
    theme,
    toggleTheme,
    lang,
    toggleLang,
    setLang,
    user,
    token,
    signIn,
    signOut,
    switchPersona,
    api,
    resetDemo,
    screen,
    params,
    navigate,
    toast,
    toasts,
    tourActive,
    tourStep,
    startTour,
    nextTourStep,
    prevTourStep,
    endTour,
    enterDemoAsOwner,
    showOnboarding,
    setShowOnboarding,
    denial,
    openDenial,
    closeDenial,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>.');
  return ctx;
}
