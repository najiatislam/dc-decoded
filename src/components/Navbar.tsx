'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BookOpen,
  BookText,
  Compass,
  GitCompareArrows,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Moon,
  Network,
  Search,
  ShieldCheck,
  ShieldOff,
  Sun,
  Unlock,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export type ThemeMode = 'dark' | 'light';

interface NavbarProps {
  spoilerShield: boolean;
  onToggleSpoilerShield: () => void;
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
  { href: '/', label: 'Guides Hub', mobileLabel: 'Guides', icon: LayoutDashboard },
  { href: '/explore', label: 'Full Explorer', mobileLabel: 'Explore', icon: Network },
  {
    href: '/matrix',
    label: 'Comic vs. Screen',
    mobileLabel: 'Matrix',
    icon: GitCompareArrows,
  },
  { href: '/tracks', label: 'Beginner Tracks', mobileLabel: 'Tracks', icon: Compass },
  { href: '/glossary', label: 'Glossary', mobileLabel: 'Glossary', icon: BookText },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar({
  spoilerShield,
  onToggleSpoilerShield,
  onOpenGlossaryDrawer,
  onOpenCommandSearch,
  theme,
  onToggleTheme,
  glossaryCount,
  progressSummary,
}: NavbarProps) {
  const pathname = usePathname() ?? '/';

  return (
    <>
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:border focus:border-[var(--accent-gold)] focus:bg-[var(--surface)] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[var(--text-primary)] focus:shadow-lg"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand Logo + Mobile Utility Actions */}
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="DC Decoded home — Guides Hub"
              className="rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)]"
            >
              <BrandLogo />
            </Link>

            {/* Mobile Utility Controls */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={onOpenCommandSearch}
                aria-label="Open quick search (Ctrl+K)"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]"
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  theme === 'dark'
                    ? 'Switch to Paper Comic light theme'
                    : 'Switch to Dark theme'
                }
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-gold)]"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-[var(--accent-gold)]" />
                ) : (
                  <Moon className="h-4 w-4 text-[var(--accent-blue)]" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleSpoilerShield}
                aria-pressed={spoilerShield}
                aria-label={
                  spoilerShield
                    ? 'Spoiler Shield ON — endings are hidden'
                    : 'Spoiler Shield OFF — endings are visible'
                }
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                  spoilerShield
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                }`}
              >
                {spoilerShield ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" />
                )}
                <span>{spoilerShield ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenGlossaryDrawer}
                aria-label="Open quick Glossary drawer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]"
              >
                <BookOpen className="h-4 w-4 text-[var(--accent-blue)]" />
              </button>
            </div>
          </div>

          {/* Desktop / Tablet Primary Route Links */}
          <nav
            aria-label="Primary views"
            className="hidden items-center gap-1 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 md:flex"
          >
            {NAV_ROUTES.map((route) => {
              const Icon = route.icon;
              const isActive = isRouteActive(pathname, route.href);
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all xl:px-3 xl:text-sm ${
                    isActive
                      ? 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)] ring-1 ring-[var(--accent-blue)]/40'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{route.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-[var(--accent-gold)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Utility Controls */}
          <div className="hidden items-center gap-2 lg:flex">
            {/* Overall Progress Pill */}
            <Link
              href="/tracks"
              title={`Learning Tracks Progress: ${progressSummary.completed} of ${progressSummary.total} completed`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-gold)]"
            >
              <Award className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span className="font-mono text-[11px]">
                {progressSummary.completed}/{progressSummary.total}
              </span>
            </Link>

            {/* Command Search Trigger */}
            <button
              type="button"
              onClick={onOpenCommandSearch}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--text-primary)]"
            >
              <Search className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              <kbd className="rounded border border-[var(--border)] bg-[var(--surface-raised)] px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to Paper Comic light theme'
                  : 'Switch to Dark theme'
              }
              title={
                theme === 'dark'
                  ? 'Switch to Paper Comic Light'
                  : 'Switch to Dark Mode'
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-gold)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              )}
            </button>

            {/* Spoiler Shield with Explanation Tooltip */}
            <div className="group relative">
              <button
                type="button"
                onClick={onToggleSpoilerShield}
                aria-pressed={spoilerShield}
                aria-describedby="spoiler-shield-tooltip"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  spoilerShield
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-400 hover:bg-amber-500/25'
                }`}
              >
                {spoilerShield ? (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Shield: ON</span>
                    <Lock className="h-3 w-3 opacity-80" />
                  </>
                ) : (
                  <>
                    <ShieldOff className="h-4 w-4" />
                    <span>Shield: OFF</span>
                    <Unlock className="h-3 w-3 opacity-80" />
                  </>
                )}
                <HelpCircle className="h-3 w-3 opacity-70" />
              </button>

              <div
                id="spoiler-shield-tooltip"
                role="tooltip"
                className="pointer-events-none absolute top-full right-0 z-40 mt-2 w-64 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-[11px] leading-relaxed text-[var(--text-muted)] opacity-0 shadow-xl transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
              >
                <p className="font-bold text-[var(--text-primary)]">
                  {spoilerShield
                    ? 'Spoiler Shield Active'
                    : 'Spoiler Shield Disabled'}
                </p>
                <p className="mt-1">
                  When ON, story endings across all pages, matrices, and
                  inspectors stay blurred and hidden from screen readers until
                  you click to reveal them.
                </p>
              </div>
            </div>

            {/* Quick Glossary Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenGlossaryDrawer}
              title="Open quick Glossary drawer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]"
            >
              <BookOpen className="h-4 w-4 text-[var(--accent-blue)]" />
              <span className="rounded-md bg-[var(--surface-raised)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                {glossaryCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (min-h-[44px] touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--bg)]/95 px-1.5 py-1.5 backdrop-blur-md md:hidden"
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
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)] ring-1 ring-[var(--accent-blue)]/35'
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
