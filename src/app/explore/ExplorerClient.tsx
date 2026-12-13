'use client';

import { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowUpDown,
  Clock,
  Filter,
  LayoutGrid,
  Link2,
  Network,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppShell } from '@/components/AppShell';
import LoreCard, { getNodeFidelityBadge } from '@/components/LoreCard';
import NodeInspector, { MEDIUM_BADGE_STYLES } from '@/components/NodeInspector';
import ReleaseTimeline from '@/components/ReleaseTimeline';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import { recordLastVisitedNode } from '@/lib/progressStore';
import type {
  ConnectionEdge,
  ContinuityUniverse,
  LoreNode,
  MediumType,
} from '@/types/lore';

const VisualNodeMap = dynamic(() => import('@/components/VisualNodeMap'), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-slate-400">
      Loading Interactive Node Map...
    </div>
  ),
});

const MEDIUM_FILTERS: Array<'All' | MediumType> = [
  'All',
  'Comic Arc',
  'Live-Action Film',
  'Animated Film',
  'Live-Action Series',
  'Animated Series',
];

const UNIVERSE_OPTIONS: Array<'All' | ContinuityUniverse> = [
  'All',
  'DC Comics Continuity',
  'DCU (2024–Present)',
  'DCEU (2013–2023)',
  'DCAU / Timmverse',
  'DCAMU',
  'Elseworlds / Standalone',
  'Nolanverse',
  'Arrowverse',
];

type ExplorerViewMode = 'grid' | 'map' | 'timeline';
type ScopeFilter = 'all' | 'comics' | 'screen';
type SortOption = 'year-desc' | 'year-asc' | 'fidelity-desc' | 'alpha-asc';

const SCOPE_FILTERS: Array<{ id: ScopeFilter; label: string }> = [
  { id: 'all', label: 'All Connected' },
  { id: 'comics', label: 'Comics Only' },
  { id: 'screen', label: 'Screen Only' },
];

const SORT_OPTIONS: Array<{ id: SortOption; label: string }> = [
  { id: 'year-desc', label: 'Release Year (Newest)' },
  { id: 'year-asc', label: 'Release Year (Oldest)' },
  { id: 'fidelity-desc', label: 'Fidelity Score (Highest)' },
  { id: 'alpha-asc', label: 'Alphabetical (A–Z)' },
];

interface ConnectedNodeRelation {
  edge: ConnectionEdge;
  direction: 'incoming' | 'outgoing';
}

function fuzzyMatchScore(query: string, text: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const target = text.toLowerCase();
  const idx = target.indexOf(q);
  if (idx !== -1) {
    return idx === 0 ? 100 : 75;
  }

  let qi = 0;
  let consecutive = 0;
  let bestRun = 0;

  for (let i = 0; i < target.length && qi < q.length; i += 1) {
    if (target[i] === q[qi]) {
      qi += 1;
      consecutive += 1;
      if (consecutive > bestRun) bestRun = consecutive;
    } else {
      consecutive = 0;
    }
  }

  if (qi < q.length) return 0;
  return 20 + bestRun * 4;
}

export default function ExplorerClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { spoilerShield, openGlossaryDrawer } = useAppShell();

  const initialQuery = searchParams.get('q') ?? '';
  const rawMedium = searchParams.get('medium');
  const initialMedium: 'All' | MediumType = MEDIUM_FILTERS.includes(
    rawMedium as 'All' | MediumType
  )
    ? (rawMedium as 'All' | MediumType)
    : 'All';
  const rawUniverse = searchParams.get('universe');
  const initialUniverse: 'All' | ContinuityUniverse = UNIVERSE_OPTIONS.includes(
    rawUniverse as 'All' | ContinuityUniverse
  )
    ? (rawUniverse as 'All' | ContinuityUniverse)
    : 'All';
  const rawNode = searchParams.get('node');
  const initialNodeId =
    rawNode && LORE_NODES.some((n) => n.id === rawNode) ? rawNode : null;
  const rawView = searchParams.get('view');
  const initialView: ExplorerViewMode =
    rawView === 'map' || rawView === 'timeline' ? rawView : 'grid';

  const [explorerView, setExplorerView] =
    useState<ExplorerViewMode>(initialView);
  const [density, setDensity] = useState<'posters' | 'compact'>(() => {
    if (typeof window === 'undefined') return 'posters';
    try {
      return window.localStorage.getItem('dc-decoded-density-v1') === 'compact'
        ? 'compact'
        : 'posters';
    } catch {
      return 'posters';
    }
  });
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [sortOption, setSortOption] = useState<SortOption>('year-desc');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedMedium, setSelectedMedium] = useState<'All' | MediumType>(
    initialMedium
  );
  const [selectedUniverse, setSelectedUniverse] = useState<
    'All' | ContinuityUniverse
  >(initialUniverse);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    initialNodeId
  );


  const syncUrlParams = useCallback(
    (next: {
      q?: string;
      medium?: 'All' | MediumType;
      universe?: 'All' | ContinuityUniverse;
      node?: string | null;
      view?: ExplorerViewMode;
    }) => {
      const params = new URLSearchParams();
      const qVal = (next.q ?? searchQuery).trim();
      const medVal = next.medium ?? selectedMedium;
      const uniVal = next.universe ?? selectedUniverse;
      const nodeVal = next.node !== undefined ? next.node : selectedNodeId;
      const viewVal = next.view ?? explorerView;

      if (qVal) params.set('q', qVal);
      if (medVal !== 'All') params.set('medium', medVal);
      if (uniVal !== 'All') params.set('universe', uniVal);
      if (nodeVal) params.set('node', nodeVal);
      if (viewVal !== 'grid') params.set('view', viewVal);

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [
      explorerView,
      pathname,
      router,
      searchQuery,
      selectedMedium,
      selectedUniverse,
      selectedNodeId,
    ]
  );

  const nodeMap = useMemo(
    () => new Map(LORE_NODES.map((node) => [node.id, node])),
    []
  );

  const selectedNode = useMemo(
    () => (selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null),
    [nodeMap, selectedNodeId]
  );

  const connectionCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const edge of CONNECTION_EDGES) {
      counts.set(edge.sourceId, (counts.get(edge.sourceId) ?? 0) + 1);
      counts.set(edge.targetId, (counts.get(edge.targetId) ?? 0) + 1);
    }
    return counts;
  }, []);

  const maxFidelityByNode = useMemo(() => {
    const scores = new Map<string, number>();
    for (const node of LORE_NODES) {
      const badge = getNodeFidelityBadge(node, CONNECTION_EDGES, nodeMap);
      scores.set(node.id, badge?.score ?? 0);
    }
    return scores;
  }, [nodeMap]);

  const connectedToSelectedMap = useMemo(() => {
    const map = new Map<string, ConnectedNodeRelation[]>();
    if (!selectedNodeId) return map;

    for (const edge of CONNECTION_EDGES) {
      if (edge.sourceId === selectedNodeId) {
        const list = map.get(edge.targetId) ?? [];
        list.push({ edge, direction: 'outgoing' });
        map.set(edge.targetId, list);
      } else if (edge.targetId === selectedNodeId) {
        const list = map.get(edge.sourceId) ?? [];
        list.push({ edge, direction: 'incoming' });
        map.set(edge.sourceId, list);
      }
    }

    return map;
  }, [selectedNodeId]);

  // Base nodes matching search, scope, and universe (used for live medium counts)
  const baseMatchingNodes = useMemo(() => {
    const query = searchQuery.trim();

    return LORE_NODES.filter((node) => {
      if (scopeFilter === 'comics' && node.medium !== 'Comic Arc') {
        return false;
      }
      if (scopeFilter === 'screen' && node.medium === 'Comic Arc') {
        return false;
      }
      if (selectedUniverse !== 'All' && node.universe !== selectedUniverse) {
        return false;
      }
      if (!query) return true;

      const blob = `${node.title} ${node.year} ${node.universe} ${node.creators.join(' ')} ${node.keyCharacters.join(' ')} ${node.beginnerSummary}`;
      return fuzzyMatchScore(query, blob) > 0;
    });
  }, [searchQuery, scopeFilter, selectedUniverse]);

  const mediumLiveCounts = useMemo(() => {
    const counts: Record<string, number> = { All: baseMatchingNodes.length };
    for (const node of baseMatchingNodes) {
      counts[node.medium] = (counts[node.medium] ?? 0) + 1;
    }
    return counts;
  }, [baseMatchingNodes]);

  const filteredNodes = useMemo(() => {
    const query = searchQuery.trim();
    const list =
      selectedMedium === 'All'
        ? baseMatchingNodes
        : baseMatchingNodes.filter((node) => node.medium === selectedMedium);

    return [...list].sort((a, b) => {
      if (query) {
        const scoreA = fuzzyMatchScore(query, a.title);
        const scoreB = fuzzyMatchScore(query, b.title);
        if (scoreA !== scoreB) return scoreB - scoreA;
      }

      switch (sortOption) {
        case 'year-asc':
          return a.year - b.year || a.title.localeCompare(b.title);
        case 'year-desc':
          return b.year - a.year || a.title.localeCompare(b.title);
        case 'fidelity-desc': {
          const fA = maxFidelityByNode.get(a.id) ?? 0;
          const fB = maxFidelityByNode.get(b.id) ?? 0;
          return fB - fA || b.year - a.year;
        }
        case 'alpha-asc':
          return a.title.localeCompare(b.title);
      }
    });
  }, [baseMatchingNodes, maxFidelityByNode, searchQuery, selectedMedium, sortOption]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    scopeFilter !== 'all' ||
    selectedMedium !== 'All' ||
    selectedUniverse !== 'All' ||
    sortOption !== 'year-desc';

  const handleResetFilters = () => {
    setSearchQuery('');
    setScopeFilter('all');
    setSelectedMedium('All');
    setSelectedUniverse('All');
    setSortOption('year-desc');
    syncUrlParams({ q: '', medium: 'All', universe: 'All' });
  };

  const handleSelectNode = (nodeId: string) => {
    const nextId = selectedNodeId === nodeId ? null : nodeId;
    if (nextId) {
      recordLastVisitedNode(nextId);
    }
    setSelectedNodeId(nextId);
    syncUrlParams({ node: nextId });
  };

  const handleJumpToNode = (nodeId: string) => {
    recordLastVisitedNode(nodeId);
    setSelectedNodeId(nodeId);
    syncUrlParams({ node: nodeId });
  };

  const handleSwitchView = (view: ExplorerViewMode) => {
    setExplorerView(view);
    syncUrlParams({ view });
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="world-title-glow flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wide text-[var(--text-primary)] sm:text-4xl">
            Full Continuity Explorer
          </h1>
          <p className="text-xs text-[var(--text-muted)] sm:text-sm">
            Filter all {LORE_NODES.length} comics, films, and series across Card
            Grid, Interactive Node Map, or Release Timeline.
          </p>
        </div>
      </div>

      {/* Search, 3-Way View Switcher, Sort & Filter Controls */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Fuzzy Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                syncUrlParams({ q: val });
              }}
              placeholder="Fuzzy search titles, creators, characters, or years (e.g. Flashpoint, Gunn, 2025)..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pr-9 pl-10 text-sm text-slate-100 placeholder-slate-500 focus:border-[var(--accent-gold)] focus:ring-1 focus:ring-[var(--accent-gold)]/40 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  syncUrlParams({ q: '' });
                }}
                aria-label="Clear search query"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 3-Way View Switcher + Universe + Sort + Clear All */}
          <div className="flex flex-wrap items-center gap-2.5">
            {explorerView === 'grid' && (
              <div
                role="group"
                aria-label="Explorer card density"
                className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
              >
                {(['posters', 'compact'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={density === option}
                    onClick={() => {
                      setDensity(option);
                      try {
                        window.localStorage.setItem('dc-decoded-density-v1', option);
                      } catch {
                        // Density preference may be unavailable in private storage.
                      }
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      density === option
                        ? 'bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {option === 'posters' ? 'Posters' : 'Compact'}
                  </button>
                ))}
              </div>
            )}
            {/* 3-way View Switcher */}
            <div
              role="group"
              aria-label="Explorer layout mode"
              className="inline-flex flex-wrap items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
            >
              <button
                type="button"
                onClick={() => handleSwitchView('grid')}
                aria-pressed={explorerView === 'grid'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  explorerView === 'grid'
                    ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Card Grid</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchView('map')}
                aria-pressed={explorerView === 'map'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  explorerView === 'map'
                    ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Network className="h-3.5 w-3.5" />
                <span>Visual Node Map</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchView('timeline')}
                aria-pressed={explorerView === 'timeline'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  explorerView === 'timeline'
                    ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Release Timeline</span>
              </button>
            </div>

            {/* Universe Dropdown */}
            <label className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-slate-400">
              <Filter className="h-3.5 w-3.5 text-sky-400" />
              <span className="sr-only">Filter by Continuity Universe</span>
              <select
                value={selectedUniverse}
                onChange={(e) => {
                  const val = e.target.value as 'All' | ContinuityUniverse;
                  setSelectedUniverse(val);
                  syncUrlParams({ universe: val });
                }}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none sm:text-sm"
              >
                {UNIVERSE_OPTIONS.map((universe) => (
                  <option
                    key={universe}
                    value={universe}
                    className="bg-[var(--surface)] text-slate-100"
                  >
                    {universe === 'All' ? 'All Universes' : universe}
                  </option>
                ))}
              </select>
            </label>

            {/* Sort Selector */}
            <label className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-slate-400">
              <ArrowUpDown className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span className="sr-only">Sort stories</span>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none sm:text-sm"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--surface)] text-slate-100"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Visible Clear All Button */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear all</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Scope & MediumType Filter Chips with Live Counts */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--border)] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Quick scope filter"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5"
            >
              {SCOPE_FILTERS.map((scope) => {
                const isScopeActive = scopeFilter === scope.id;
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => setScopeFilter(scope.id)}
                    aria-pressed={isScopeActive}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all ${
                      isScopeActive
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {scope.label}
                  </button>
                );
              })}
            </div>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[var(--border)] sm:inline-block"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {MEDIUM_FILTERS.map((medium) => {
                const isActive = selectedMedium === medium;
                const mediumDot =
                  medium === 'All' ? null : MEDIUM_BADGE_STYLES[medium].dot;
                const liveCount = mediumLiveCounts[medium] ?? 0;

                return (
                  <button
                    key={medium}
                    type="button"
                    onClick={() => {
                      setSelectedMedium(medium);
                      syncUrlParams({ medium });
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                      isActive
                        ? 'border-sky-400/60 bg-sky-500/15 text-sky-200 shadow-sm'
                        : 'border-[var(--border)] bg-[var(--surface-subtle)] text-slate-400 hover:border-[var(--border-hover)] hover:text-slate-200'
                    }`}
                  >
                    {mediumDot && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${mediumDot}`}
                      />
                    )}
                    <span>
                      {medium === 'All' ? 'All' : medium}{' '}
                      <span className="font-numeric opacity-80">
                        ({liveCount})
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>
              Showing{' '}
              <strong className="text-slate-200">{filteredNodes.length}</strong>{' '}
              of {LORE_NODES.length} stories
            </span>
            {selectedNode && (
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                <Link2 className="h-3 w-3" />
                {connectedToSelectedMap.size} connected
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Inspector Split Layout */}
      <div
        className={`grid gap-6 ${
          selectedNode ? 'lg:grid-cols-12' : 'grid-cols-1'
        }`}
      >
        <section
          aria-label="Lore nodes view"
          className={selectedNode ? 'lg:col-span-7 xl:col-span-7' : ''}
        >
          {!selectedNode && explorerView === 'grid' && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-400" />
                Select any poster card to illuminate its direct continuity links
                and open the Lore Inspector.
              </span>
              <span className="text-slate-400">
                {CONNECTION_EDGES.length} mapped relationships
              </span>
            </div>
          )}

          {filteredNodes.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
              <p className="text-base font-semibold text-slate-200">
                No DC stories match your current filters
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try clearing your fuzzy search query or switching back to All
                Mediums and All Universes.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear all filters</span>
              </button>
            </div>
          ) : explorerView === 'map' ? (
            <VisualNodeMap
              nodes={filteredNodes}
              edges={CONNECTION_EDGES}
              selectedNodeId={selectedNodeId}
              onSelectNode={handleSelectNode}
            />
          ) : explorerView === 'timeline' ? (
            <ReleaseTimeline
              nodes={filteredNodes}
              edges={CONNECTION_EDGES}
              selectedNodeId={selectedNodeId}
              onSelectNode={handleSelectNode}
            />
          ) : (
            <div
              className={`grid gap-4 ${
                selectedNode
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {filteredNodes.map((node: LoreNode) => {
                const isSelected = node.id === selectedNodeId;
                const relations = connectedToSelectedMap.get(node.id);
                const isConnected = Boolean(relations && relations.length > 0);
                const isDimmed =
                  selectedNode !== null && !isSelected && !isConnected;

                return (
                  <LoreCard
                    key={node.id}
                    node={node}
                    compact={density === 'compact'}
                    isSelected={isSelected}
                    isDimmed={isDimmed}
                    connectionCount={connectionCountMap.get(node.id) ?? 0}
                    fidelityBadge={getNodeFidelityBadge(
                      node,
                      CONNECTION_EDGES,
                      nodeMap
                    )}
                    connectedRelations={relations}
                    highlightQuery={searchQuery}
                    onSelect={handleSelectNode}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Desktop Sticky NodeInspector */}
        {selectedNode && (
          <div className="hidden lg:col-span-5 lg:block xl:col-span-5">
            <div className="sticky top-22 max-h-[calc(100vh-6.5rem)] overflow-y-auto pr-1">
              <NodeInspector
                node={selectedNode}
                allNodes={LORE_NODES}
                edges={CONNECTION_EDGES}
                spoilerShield={spoilerShield}
                onSelectNode={handleJumpToNode}
                onOpenGlossaryTerm={(termId) => openGlossaryDrawer(termId)}
                onClose={() => {
                  setSelectedNodeId(null);
                  syncUrlParams({ node: null });
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile / Tablet Slide-Over Inspector */}
      {selectedNode && (
        <div className="fixed inset-x-0 top-[var(--header-height)] bottom-[var(--mobile-nav-height)] z-40 flex items-end justify-center bg-black/75 p-3 backdrop-blur-xs nav:bottom-0 sm:items-center lg:hidden">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl">
            <NodeInspector
              node={selectedNode}
              allNodes={LORE_NODES}
              edges={CONNECTION_EDGES}
              spoilerShield={spoilerShield}
              onSelectNode={handleJumpToNode}
              onOpenGlossaryTerm={(termId) => openGlossaryDrawer(termId)}
              onClose={() => {
                setSelectedNodeId(null);
                syncUrlParams({ node: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
