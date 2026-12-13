'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  GitCompareArrows,
  LayoutDashboard,
  Lock,
  Monitor,
  Moon,
  Network,
  Search,
  ShieldCheck,
  ShieldOff,
  Sun,
  Unlock,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import SheetHandle from '@/components/SheetHandle';
import useFocusTrap from '@/hooks/useFocusTrap';

export type ThemeMode = 'system' | 'dark' | 'light';

interface NavbarProps {
  spoilerShield: boolean;
  onToggleSpoilerShield: () => void;
  showShieldIntro: boolean;
  onSetSpoilerShield: (next: boolean) => void;
  onDismissShieldIntro: () => void;
  onOpenGlossaryDrawer: () => void;
  onOpenCommandSearch: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  glossaryCount: number;
  progressSummary: {
    completed: number;
    total: number;
    percent: number;
  };
}

const NAV_ROUTES: {
  href: string;
  label: string;
  mobileLabel: string;
  icon: typeof Network;
}[] = [
  { href: '/', label: 'Home', mobileLabel: 'Home', icon: LayoutDashboard },
  { href: '/explore', label: 'Explorer', mobileLabel: 'Explore', icon: Network },
  {
    href: '/matrix',
    label: 'Comic vs. Screen',
    mobileLabel: 'Matrix',
    icon: GitCompareArrows,
  },
  { href: '/tracks', label: 'Tracks', mobileLabel: 'Tracks', icon: Compass },
  { href: '/glossary', label: 'Glossary', mobileLabel: 'Glossary', icon: BookOpen },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar({
  spoilerShield,
  onToggleSpoilerShield,
  showShieldIntro,
  onSetSpoilerShield,
  onDismissShieldIntro,
  onOpenGlossaryDrawer,
  onOpenCommandSearch,
  theme,
  onToggleTheme,
  glossaryCount,
  progressSummary,
}: NavbarProps) {
  const pathname = usePathname() ?? '/';
  const spoilerControlRef = useRef<HTMLDivElement | null>(null);
  const spoilerIntroRef = useFocusTrap<HTMLDivElement>(showShieldIntro, false);
  const nextTheme =
    theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';
  const ThemeIcon =
    theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun;

  useEffect(() => {
    if (!showShieldIntro) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !spoilerControlRef.current?.contains(event.target)
      ) {
        onDismissShieldIntro();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onDismissShieldIntro();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', onDismissShieldIntro);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', onDismissShieldIntro);
    };
  }, [showShieldIntro, onDismissShieldIntro]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:border focus:border-[var(--accent-gold)] focus:bg-[var(--surface)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--text-primary)] focus:shadow-lg"
      >
        Skip to content
      </a>

      <header
        aria-label="Site header"
        className="world-header sticky top-0 z-50 h-[var(--header-height)] border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md"
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-1 px-1 sm:gap-4 sm:px-6 max-[420px]:gap-0 max-[420px]:px-0.5">
          <Link
            href="/"
            aria-label="DC Decoded home"
            className="min-w-0 shrink-0 rounded-xl text-left focus:outline-none"
          >
            <BrandLogo navbar showTagline />
          </Link>

          <nav
            aria-label="Primary views"
            className="hidden min-w-0 flex-1 items-center justify-center gap-1 nav:flex"
          >
            {NAV_ROUTES.map((route) => {
              const Icon = route.icon;
              const isActive = isRouteActive(pathname, route.href);
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'text-[var(--accent-gold)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{route.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-[var(--accent-gold)] shadow-[0_0_10px_rgb(251_191_36/70%)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 nav:gap-2 max-[420px]:gap-1">
            <Link
              href="/tracks"
              aria-label={`Track steps completed: ${progressSummary.completed} of ${progressSummary.total}`}
              title={`Track steps completed: ${progressSummary.completed} of ${progressSummary.total}`}
              className="relative inline-flex h-8 w-8 items-center justify-center overflow-visible rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] nav:h-10 nav:w-10"
            >
              <Award className="h-4 w-4" />
              <span
                aria-hidden="true"
                className={`absolute -top-2 -right-2 inline-flex h-[18px] min-w-[34px] items-center justify-center rounded-full border px-1 font-numeric text-xs leading-none ${
                  progressSummary.completed > 0
                    ? 'border-[var(--accent-gold-fill)] bg-[var(--accent-gold-fill)] text-[var(--text-on-accent)]'
                    : 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-muted)]'
                }`}
              >
                {progressSummary.completed}/{progressSummary.total}
              </span>
            </Link>

            <button
              type="button"
              onClick={onOpenCommandSearch}
              aria-label="Search (Cmd+K / Ctrl+K)"
              title="Search (Cmd+K / Ctrl+K)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] nav:h-10 nav:w-10"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenGlossaryDrawer}
              aria-label="Glossary"
              title={`Glossary (${glossaryCount} terms)`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] max-[420px]:hidden nav:h-10 nav:w-10"
            >
              <BookOpen className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Theme: ${theme}. Click to switch to ${nextTheme}.`}
              title={`Theme: ${theme}. Click to switch to ${nextTheme}.`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--accent-gold)] transition-colors hover:border-[var(--border-hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] nav:h-10 nav:w-10"
            >
              <ThemeIcon aria-hidden="true" className="h-5 w-5" />
            </button>

            <div ref={spoilerControlRef} className="relative">
              <button
                type="button"
                onClick={onToggleSpoilerShield}
                aria-pressed={spoilerShield}
                aria-label={`Spoilers: ${spoilerShield ? 'Hidden' : 'Shown'}`}
                aria-expanded={showShieldIntro}
                aria-controls="spoiler-shield-intro"
                title="Hides story endings until you click them."
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] sm:gap-1.5 sm:px-2.5 nav:min-h-9 nav:px-3 max-[420px]:px-1"
              >
                {spoilerShield ? (
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                ) : (
                  <ShieldOff className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                )}
                <span>Spoilers: {spoilerShield ? 'Hidden' : 'Shown'}</span>
                {spoilerShield ? (
                  <Lock className="hidden h-3 w-3 shrink-0 sm:block" />
                ) : (
                  <Unlock className="hidden h-3 w-3 shrink-0 sm:block" />
                )}
              </button>

              {showShieldIntro && (
                <div
                  ref={spoilerIntroRef}
                  id="spoiler-shield-intro"
                  role="dialog"
                  aria-label="Spoiler Shield introduction"
                  className="spoiler-shield-popover absolute top-full right-0 z-20 mt-2 w-72 max-w-[calc(100vw-1rem)] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text-primary)] shadow-xl"
                >
                  <SheetHandle
                    onDismiss={onDismissShieldIntro}
                    label="Close Spoiler Shield sheet"
                  />
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    Hides story endings until you click them.
                  </p>
                  <div className="mt-3 flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSetSpoilerShield(true);
                        onDismissShieldIntro();
                      }}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
                    >
                      Keep Hidden
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSetSpoilerShield(false);
                        onDismissShieldIntro();
                      }}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
                    >
                      Show Endings
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--bg)]/95 px-1.5 py-1.5 backdrop-blur-md nav:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ROUTES.map((route) => {
            const Icon = route.icon;
            const isActive = isRouteActive(pathname, route.href);
            return (
              <Link
                key={route.href}
                href={route.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{route.mobileLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
