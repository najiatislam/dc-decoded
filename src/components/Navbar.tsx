'use client';

import {
  BookOpen,
  Compass,
  GitCompareArrows,
  LayoutDashboard,
  Lock,
  Network,
  ShieldCheck,
  ShieldOff,
  Unlock,
} from 'lucide-react';

export type NavTab = 'hub' | 'explorer' | 'matrix' | 'tracks';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  spoilerShield: boolean;
  onToggleSpoilerShield: () => void;
  onOpenGlossary: () => void;
  glossaryCount: number;
}

const NAV_TABS: { id: NavTab; label: string; icon: typeof Network }[] = [
  { id: 'hub', label: 'Guides Hub', icon: LayoutDashboard },
  { id: 'explorer', label: 'Full Explorer', icon: Network },
  { id: 'matrix', label: 'Comic vs. Screen Matrix', icon: GitCompareArrows },
  { id: 'tracks', label: 'Beginner Tracks', icon: Compass },
];

export default function Navbar({
  activeTab,
  onSelectTab,
  spoilerShield,
  onToggleSpoilerShield,
  onOpenGlossary,
  glossaryCount,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1E293B] bg-[#090D16]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-gradient-to-br from-sky-500/20 via-blue-600/20 to-indigo-600/20 shadow-inner">
              <span className="text-sm font-black tracking-tighter text-sky-300">
                DC
              </span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
                DC Decoded
              </h1>
              <p className="text-xs text-slate-400">
                Comics-to-Screen Continuity Graph
              </p>
            </div>
          </div>

          {/* Mobile quick action buttons */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onToggleSpoilerShield}
              aria-pressed={spoilerShield}
              title={
                spoilerShield
                  ? 'Spoiler Shield is ON — Endings are blurred'
                  : 'Spoiler Shield is OFF — Endings are visible'
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                spoilerShield
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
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
              onClick={onOpenGlossary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/40 hover:text-sky-300"
            >
              <BookOpen className="h-3.5 w-3.5 text-sky-400" />
              <span>Glossary</span>
            </button>
          </div>
        </div>

        {/* View Tabs */}
        <nav
          aria-label="Primary views"
          className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#1E293B] bg-[#111827] p-1"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:text-sm ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-300 shadow-sm ring-1 ring-sky-500/30'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={onToggleSpoilerShield}
            aria-pressed={spoilerShield}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              spoilerShield
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
            }`}
          >
            {spoilerShield ? (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Spoiler Shield: ON</span>
                <Lock className="h-3.5 w-3.5 opacity-80" />
              </>
            ) : (
              <>
                <ShieldOff className="h-4 w-4" />
                <span>Spoiler Shield: OFF</span>
                <Unlock className="h-3.5 w-3.5 opacity-80" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenGlossary}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1E293B] bg-[#111827] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/40 hover:bg-slate-800 hover:text-sky-300"
          >
            <BookOpen className="h-4 w-4 text-sky-400" />
            <span>Glossary</span>
            <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[11px] font-medium text-slate-400">
              {glossaryCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
