'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { Award, CheckCircle2, Info, X } from 'lucide-react';
import CommandSearch, {
  type CommandSearchAction,
} from '@/components/CommandSearch';
import Footer from '@/components/Footer';
import GlossaryDrawer from '@/components/GlossaryDrawer';
import Navbar, { type ThemeMode } from '@/components/Navbar';
import { GLOSSARY_TERMS } from '@/data/glossary';
import {
  getOverallProgressSummary,
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeProgress,
} from '@/lib/progressStore';

export type ToastTone = 'info' | 'success' | 'gold';

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AppShellContextValue {
  spoilerShield: boolean;
  setSpoilerShield: (next: boolean) => void;
  toggleSpoilerShield: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  openGlossaryDrawer: (termId?: string) => void;
  openCommandSearch: () => void;
  showToast: (message: string, tone?: ToastTone) => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useAppShell(): AppShellContextValue {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error('useAppShell must be used inside AppShell');
  }
  return ctx;
}

const THEME_STORAGE_KEY = 'dc-decoded-theme';
const SHIELD_STORAGE_KEY = 'dc-decoded-spoiler-shield';
const themeListeners = new Set<() => void>();
const shieldListeners = new Set<() => void>();

function getThemeSnapshot(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getServerThemeSnapshot(): ThemeMode {
  return 'dark';
}

function subscribeTheme(callback: () => void): () => void {
  themeListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    themeListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function writeTheme(next: ThemeMode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
  document.documentElement.setAttribute('data-theme', next);
  for (const listener of themeListeners) {
    listener();
  }
}

function getShieldSnapshot(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(SHIELD_STORAGE_KEY);
    return stored === 'false' ? false : true;
  } catch {
    return true;
  }
}

function getServerShieldSnapshot(): boolean {
  return true;
}

function subscribeShield(callback: () => void): () => void {
  shieldListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SHIELD_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    shieldListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function writeShield(next: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHIELD_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage errors
  }
  for (const listener of shieldListeners) {
    listener();
  }
}

let toastIdCounter = 0;

export default function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [highlightedTermId, setHighlightedTermId] = useState<string | null>(
    null
  );
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const spoilerShield = useSyncExternalStore(
    subscribeShield,
    getShieldSnapshot,
    getServerShieldSnapshot
  );

  const progressStore = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const progressSummary = useMemo(
    () => getOverallProgressSummary(progressStore),
    [progressStore]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message: string, tone: ToastTone = 'info') => {
    toastIdCounter += 1;
    const id = toastIdCounter;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const contextValue = useMemo<AppShellContextValue>(
    () => ({
      spoilerShield,
      setSpoilerShield: (next: boolean) => writeShield(next),
      toggleSpoilerShield: () => writeShield(!spoilerShield),
      theme,
      toggleTheme: () => writeTheme(theme === 'dark' ? 'light' : 'dark'),
      openGlossaryDrawer: (termId?: string) => {
        setHighlightedTermId(termId ?? null);
        setIsGlossaryOpen(true);
      },
      openCommandSearch: () => setIsCommandOpen(true),
      showToast,
    }),
    [spoilerShield, theme, showToast]
  );

  const handleCommandAction = (action: CommandSearchAction) => {
    if (action.type === 'node') {
      router.push(`/node/${action.nodeId}`);
      return;
    }
    if (action.type === 'glossary') {
      contextValue.openGlossaryDrawer(action.termId);
      return;
    }
    if (action.type === 'track') {
      router.push('/tracks');
    }
  };

  return (
    <AppShellContext.Provider value={contextValue}>
      <div className="bg-halftone flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text-primary)]">
        <Navbar
          spoilerShield={spoilerShield}
          onToggleSpoilerShield={contextValue.toggleSpoilerShield}
          onOpenGlossaryDrawer={() => contextValue.openGlossaryDrawer()}
          onOpenCommandSearch={contextValue.openCommandSearch}
          theme={theme}
          onToggleTheme={contextValue.toggleTheme}
          glossaryCount={GLOSSARY_TERMS.length}
          progressSummary={progressSummary}
        />

        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8"
        >
          {children}
        </main>

        <Footer
          onOpenGlossaryDrawer={() => contextValue.openGlossaryDrawer()}
        />

        <CommandSearch
          isOpen={isCommandOpen}
          onClose={() => setIsCommandOpen(false)}
          onSelectAction={handleCommandAction}
        />

        <GlossaryDrawer
          isOpen={isGlossaryOpen}
          onClose={() => setIsGlossaryOpen(false)}
          highlightedTermId={highlightedTermId}
          onSelectTerm={setHighlightedTermId}
        />

        {/* Accessible Toast Feedback Stack */}
        {toasts.length > 0 && (
          <div
            aria-live="polite"
            className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-full max-w-xs flex-col gap-2 sm:right-6 md:bottom-6"
          >
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-2xl transition-all motion-reduce:transition-none ${
                  toast.tone === 'gold'
                    ? 'border-[var(--accent-gold)]/50 bg-[var(--surface)] text-[var(--accent-gold)]'
                    : toast.tone === 'success'
                      ? 'border-emerald-500/45 bg-[var(--surface)] text-emerald-400'
                      : 'border-[var(--accent-blue)]/45 bg-[var(--surface)] text-[var(--text-primary)]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {toast.tone === 'gold' ? (
                    <Award className="h-4 w-4 shrink-0" />
                  ) : toast.tone === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <Info className="h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                  )}
                  <span>{toast.message}</span>
                </span>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShellContext.Provider>
  );
}
