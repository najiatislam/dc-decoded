'use client';

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  ViewTransition,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Award, CheckCircle2, Info, X } from 'lucide-react';
import CommandSearch, {
  type CommandSearchAction,
} from '@/components/CommandSearch';
import Footer from '@/components/Footer';
import GlossaryDrawer from '@/components/GlossaryDrawer';
import Navbar, { type ThemeMode } from '@/components/Navbar';
import PageBackdrop, {
  type PageBackdropVariant,
} from '@/components/PageBackdrop';
import { LORE_NODES } from '@/data/dcLoreGraph';
import { GLOSSARY_TERMS } from '@/data/glossary';
import {
  getOverallProgressSummary,
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeProgress,
} from '@/lib/progressStore';
import {
  getWorldStyle,
  resolveWorld,
  WORLD_REGISTRY,
  type WorldId,
} from '@/lib/worlds';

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
  shieldIntroDismissed: boolean;
  dismissShieldIntro: () => void;
  setBackdropTrackSlug: (slug: string) => void;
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

const THEME_STORAGE_KEY = 'dc-decoded-theme-v1';
const SHIELD_STORAGE_KEY = 'dc-decoded-spoiler-shield';
const SHIELD_INTRO_STORAGE_KEY = 'dc-decoded-shield-intro-v1';
const themeListeners = new Set<() => void>();
const shieldListeners = new Set<() => void>();
const shieldIntroListeners = new Set<() => void>();
let themeChoiceInMemory: ThemeMode = 'system';
let shieldIntroDismissedInMemory = false;
let themeTransitionTimeout: number | undefined;

function getPageBackdropVariant(pathname: string): PageBackdropVariant | null {
  switch (pathname) {
    case '/':
      return 'gotham';
    case '/explore':
      return 'multiverse';
    case '/matrix':
      return 'split-screen';
    case '/tracks':
      return 'path';
    case '/glossary':
    case '/about':
      return 'cipher';
    default:
      return null;
  }
}

function getPageWorld(pathname: string): WorldId {
  switch (pathname) {
    case '/explore':
      return 'sunlit-metropolis';
    case '/matrix':
      return 'speed-force';
    case '/tracks':
      return 'willpower-green';
    case '/glossary':
    case '/about':
      return 'grin-chaos';
    default:
      return 'noir-gotham';
  }
}

function getThemeSnapshot(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'system' || stored === 'dark' || stored === 'light') {
      themeChoiceInMemory = stored;
    } else if (stored !== null) {
      themeChoiceInMemory = 'system';
    }
  } catch {
    return themeChoiceInMemory;
  }
  return themeChoiceInMemory;
}

function getServerThemeSnapshot(): ThemeMode {
  return 'system';
}

function applyTheme(choice: ThemeMode) {
  const resolved =
    choice === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : choice;
  const root = document.documentElement;
  const previousTheme = root.getAttribute('data-theme');
  root.setAttribute('data-theme', resolved);
  if (previousTheme && previousTheme !== resolved) {
    root.setAttribute('data-theme-transition', 'true');
    if (themeTransitionTimeout !== undefined) {
      window.clearTimeout(themeTransitionTimeout);
    }
    themeTransitionTimeout = window.setTimeout(() => {
      root.removeAttribute('data-theme-transition');
      themeTransitionTimeout = undefined;
    }, 200);
  }

  const colorSchemeMeta =
    document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (colorSchemeMeta) colorSchemeMeta.content = resolved;

  const themeColorMeta =
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.content = resolved === 'dark' ? '#070911' : '#F6F1E7';
  }
}

function subscribeTheme(callback: () => void): () => void {
  themeListeners.add(callback);
  if (typeof window === 'undefined') {
    return () => themeListeners.delete(callback);
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      if (event.key === null || event.newValue === null) {
        themeChoiceInMemory = 'system';
      } else if (
        event.newValue === 'system' ||
        event.newValue === 'dark' ||
        event.newValue === 'light'
      ) {
        themeChoiceInMemory = event.newValue;
      } else {
        themeChoiceInMemory = 'system';
      }
      applyTheme(themeChoiceInMemory);
      callback();
    }
  };
  const systemPreference = window.matchMedia('(prefers-color-scheme: dark)');
  const handleSystemChange = () => {
    if (getThemeSnapshot() === 'system') applyTheme('system');
    callback();
  };
  window.addEventListener('storage', handleStorage);
  systemPreference.addEventListener('change', handleSystemChange);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener('storage', handleStorage);
    systemPreference.removeEventListener('change', handleSystemChange);
  };
}

function writeTheme(next: ThemeMode) {
  if (typeof window === 'undefined') return;
  themeChoiceInMemory = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
  applyTheme(next);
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

function getShieldIntroSnapshot(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return (
      shieldIntroDismissedInMemory ||
      window.localStorage.getItem(SHIELD_INTRO_STORAGE_KEY) === 'true'
    );
  } catch {
    return shieldIntroDismissedInMemory;
  }
}

function getServerShieldIntroSnapshot(): boolean {
  return true;
}

function subscribeShieldIntro(callback: () => void): () => void {
  shieldIntroListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SHIELD_INTRO_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    shieldIntroListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function writeShieldIntroDismissed() {
  shieldIntroDismissedInMemory = true;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SHIELD_INTRO_STORAGE_KEY, 'true');
    } catch {
      // The in-memory flag still dismisses the introduction for this session.
    }
  }
  for (const listener of shieldIntroListeners) {
    listener();
  }
}

let toastIdCounter = 0;

export default function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const [trackBackdropSlug, setTrackBackdropSlug] = useState<string>();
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

  const shieldIntroDismissed = useSyncExternalStore(
    subscribeShieldIntro,
    getShieldIntroSnapshot,
    getServerShieldIntroSnapshot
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
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const main = document.getElementById('main-content');
    if (!main || !('IntersectionObserver' in window)) return;

    const observed = new WeakSet<Element>();
    const revealDelays = new WeakMap<Element, number>();
    let targetIndex = 0;
    const revealSelector =
      'section, article, .lore-poster-card, .home-portal-tile, .learning-track-step';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (!reduceMotion.matches && entry.target instanceof HTMLElement) {
            entry.target.animate(
              [
                { opacity: 0, transform: 'translateY(12px)' },
                { opacity: 1, transform: 'translateY(0)' },
              ],
              {
                duration: 240,
                delay: revealDelays.get(entry.target) ?? 0,
                easing: 'ease-out',
                fill: 'both',
              }
            );
          }
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 }
    );

    const observeSections = (root: Node) => {
      const candidates: HTMLElement[] = [];
      if (root instanceof HTMLElement && root.matches(revealSelector)) {
        candidates.push(root);
      }
      if (
        root instanceof Element ||
        root instanceof Document ||
        root instanceof DocumentFragment
      ) {
        candidates.push(...root.querySelectorAll<HTMLElement>(revealSelector));
      }

      for (const element of candidates) {
        if (observed.has(element)) continue;
        observed.add(element);
        revealDelays.set(element, (targetIndex % 12) * 40);
        targetIndex += 1;
        observer.observe(element);
      }
    };

    observeSections(main);
    const mutationObserver = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach(observeSections);
      }
    });
    mutationObserver.observe(main, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, []);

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

  const setBackdropTrackSlug = useCallback((slug: string) => {
    startTransition(() => setTrackBackdropSlug(slug));
  }, []);

  const contextValue = useMemo<AppShellContextValue>(
    () => ({
      spoilerShield,
      setSpoilerShield: (next: boolean) => writeShield(next),
      toggleSpoilerShield: () => writeShield(!spoilerShield),
      shieldIntroDismissed,
      dismissShieldIntro: writeShieldIntroDismissed,
      setBackdropTrackSlug,
      theme,
      toggleTheme: () =>
        writeTheme(
          theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system'
        ),
      openGlossaryDrawer: (termId?: string) => {
        setHighlightedTermId(termId ?? null);
        setIsGlossaryOpen(true);
      },
      openCommandSearch: () => setIsCommandOpen(true),
      showToast,
    }),
    [spoilerShield, shieldIntroDismissed, theme, showToast, setBackdropTrackSlug]
  );
  const pageBackdropVariant = getPageBackdropVariant(pathname);
  const activeNode = pathname.startsWith('/node/')
    ? LORE_NODES.find((node) => node.id === pathname.slice('/node/'.length))
    : undefined;
  const activeWorld = activeNode
    ? resolveWorld(activeNode)
    : WORLD_REGISTRY[getPageWorld(pathname)];
  const isTrackRoute = pathname === '/tracks';
  const backdropTrackSlug = isTrackRoute ? trackBackdropSlug : undefined;
  const backdropKey = pageBackdropVariant
    ? `${pageBackdropVariant}:${backdropTrackSlug ?? ''}`
    : 'inactive';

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
      <div
        data-world={activeWorld.id}
        data-world-root=""
        data-node-world={activeNode ? activeWorld.id : undefined}
        className="world-canvas relative isolate flex min-h-screen flex-col text-[var(--text-primary)]"
        style={getWorldStyle(activeWorld)}
      >
        {pageBackdropVariant ? (
          <ViewTransition
            key={backdropKey}
            name="world-backdrop"
            share="auto"
            enter="auto"
            default="none"
          >
            <PageBackdrop
              variant={pageBackdropVariant}
              trackSlug={backdropTrackSlug}
              active
            />
          </ViewTransition>
        ) : (
          <PageBackdrop
            variant="gotham"
            active={false}
          />
        )}
        <Navbar
          spoilerShield={spoilerShield}
          onToggleSpoilerShield={contextValue.toggleSpoilerShield}
          showShieldIntro={!shieldIntroDismissed}
          onSetSpoilerShield={contextValue.setSpoilerShield}
          onDismissShieldIntro={contextValue.dismissShieldIntro}
          onOpenGlossaryDrawer={() => contextValue.openGlossaryDrawer()}
          onOpenCommandSearch={contextValue.openCommandSearch}
          theme={theme}
          onToggleTheme={contextValue.toggleTheme}
          glossaryCount={GLOSSARY_TERMS.length}
          progressSummary={progressSummary}
        />

        <main
          id="main-content"
          tabIndex={-1}
          aria-label="Main content"
          className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:py-8 nav:pb-8"
        >
          {children}
        </main>

        <div className="relative z-10">
          <Footer
            onOpenGlossaryDrawer={() => contextValue.openGlossaryDrawer()}
          />
        </div>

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
                    ? 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]'
                    : toast.tone === 'success'
                      ? 'border-emerald-500/45 bg-[var(--surface)] text-emerald-400'
                      : 'border-[var(--accent-blue)]/45 bg-[var(--surface)] text-[var(--text-primary)]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {toast.tone === 'gold' ? (
                    <Award className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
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
