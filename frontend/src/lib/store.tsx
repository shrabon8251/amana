// AMANA — app store (React context).
//
// Owns: Demo/Live mode, theme, language, auth session, navigation, toasts,
// and — most importantly — which API implementation the screens talk to.
//   Demo mode  → DemoAmanaApi (in-memory, seeded synthetic family)
//   Live mode  → HttpAmanaApi (fetch, VITE_API_URL)
// Screens only ever use `useApp().api` — they never know which one it is.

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
import { DEMO_OWNER_ID } from './demo-data';
import { AppMode, Lang, Theme, User } from './types';

export type Screen =
  | 'landing'
  | 'signin'
  | 'onboarding'
  | 'dashboard'
  | 'map'
  | 'records'
  | 'record'
  | 'record-new'
  | 'record-edit'
  | 'vault'
  | 'family'
  | 'permissions'
  | 'readiness'
  | 'actions'
  | 'ai'
  | 'activity'
  | 'settings';

export interface NavParams {
  recordId?: string;
  scenarioId?: string;
  aiQuestion?: string;
}

interface Toast {
  id: number;
  message: string;
  kind: 'ok' | 'error';
}

interface AppState {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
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
  const saved = readStored<Theme | null>('amana.theme', null);
  if (saved === 'light' || saved === 'dark') return saved;
  // First visit: follow the browser, but there is no Auto toggle —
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
    localStorage.setItem('amana.theme', JSON.stringify(theme));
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

  const setMode = useCallback((next: AppMode) => {
    setModeState(next);
    localStorage.setItem('amana.mode', JSON.stringify(next));
    // A mode switch ends the session — Demo personas and Live accounts
    // are never mixed.
    setUser(null);
    setToken(null);
    localStorage.removeItem('amana.user');
    localStorage.removeItem('amana.token');
    setScreen('landing');
    setParams({});
  }, []);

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
    if (demoApiRef.current) demoApiRef.current.setActor(nextUser.id);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('amana.user');
    localStorage.removeItem('amana.token');
    setScreen('landing');
    setParams({});
  }, []);

  const switchPersona = useCallback(
    (userId: string) => {
      if (mode !== 'demo' || !demoApiRef.current) return;
      demoApiRef.current.setActor(userId);
      // The store's user object follows the persona so the header and
      // permission checks stay consistent.
      void demoApiRef.current.getProfile().then((profile) => {
        setUser(profile);
        localStorage.setItem('amana.user', JSON.stringify(profile));
      });
    },
    [mode],
  );

  const resetDemo = useCallback(() => {
    demoApiRef.current?.reset();
    setScreen('dashboard');
    setParams({});
  }, []);

  const value: AppState = {
    mode,
    setMode,
    theme,
    toggleTheme,
    lang,
    toggleLang,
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
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>.');
  return ctx;
}
