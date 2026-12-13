'use client';

import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Clock,
  LayoutGrid,
  Network,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAppShell } from '@/components/AppShell';
import SheetHandle from '@/components/SheetHandle';
import LoreCard, { getNodeFidelityBadge } from '@/components/LoreCard';
import HeroStage from '@/components/HeroStage';
import PosterImage from '@/components/PosterImage';
import WorldMotif from '@/components/WorldMotif';
import NodeInspector from '@/components/NodeInspector';
import useFocusTrap from '@/hooks/useFocusTrap';
import ReleaseTimeline from '@/components/ReleaseTimeline';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import { recordLastVisitedNode } from '@/lib/progressStore';
import { resolveWorld, getWorldStyle, WORLD_REGISTRY } from '@/lib/worlds';
import { getPoster } from '@/lib/posters';
import {
  EXPLORER_GROUP_DESCRIPTIONS,
  type ExplorerGroupMode,
} from '@/lib/explorerGroups';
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
  const [groupMode, setGroupMode] = useState<ExplorerGroupMode>(() => {
    if (typeof window === 'undefined') return 'universe';
    try {
      const stored = window.localStorage.getItem('dc-decoded-group-v1');
      return stored === 'none' || stored === 'medium' ? stored : 'universe';
    } catch {
      return 'universe';
    }
  });
  const [backdropMode, setBackdropMode] = useState<'full' | 'subtle' | 'off'>(() => {
    if (typeof window === 'undefined') return 'full';
    try {
      const stored = window.localStorage.getItem('dc-decoded-backdrop-v1');
      return stored === 'subtle' || stored === 'off' ? stored : 'full';
    } catch {
      return 'full';
    }
  });
  const reactiveGridRef = useRef<HTMLDivElement>(null);
  const reactiveTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [sortOption, setSortOption] = useState<SortOption>('year-desc');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedMedium, setSelectedMedium] = useState<'All' | MediumType>(
    initialMedium
  );
  const [selectedUniverse, setSelectedUniverse] = useState<
    'All' | ContinuityUniverse
  >(initialUniverse);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersPanelRef = useFocusTrap<HTMLDivElement>(filtersOpen);
  const [hintVisible, setHintVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem('dc-decoded-hint-v1') !== 'dismissed';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!filtersOpen) return;
    const closeFilters = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      event.preventDefault();
      setFiltersOpen(false);
    };
    window.addEventListener('keydown', closeFilters);
    window.addEventListener('popstate', closeFilters);
    return () => {
      window.removeEventListener('keydown', closeFilters);
      window.removeEventListener('popstate', closeFilters);
    };
  }, [filtersOpen]);

  useEffect(() => {
    if (!filtersOpen) return;
    const mobileSheet = window.matchMedia('(max-width: 767px)');
    const previousOverflow = document.body.style.overflow;
    const syncScrollLock = () => {
      document.body.style.overflow = mobileSheet.matches
        ? 'hidden'
        : previousOverflow;
    };
    syncScrollLock();
    mobileSheet.addEventListener('change', syncScrollLock);
    return () => {
      mobileSheet.removeEventListener('change', syncScrollLock);
      document.body.style.overflow = previousOverflow;
    };
  }, [filtersOpen]);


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

  const closeInspector = useCallback(() => {
    setSelectedNodeId(null);
    const url = new URL(window.location.href);
    if (!url.searchParams.has('node')) return;
    url.searchParams.delete('node');
    const query = url.searchParams.toString();
    router.replace(
      `${url.pathname}${query ? `?${query}` : ''}${url.hash}`,
      { scroll: false }
    );
  }, [router]);

  useEffect(() => {
    startTransition(() => setSelectedNodeId(null));
    const url = new URL(window.location.href);
    if (!url.searchParams.has('node')) return;
    url.searchParams.delete('node');
    const query = url.searchParams.toString();
    router.replace(
      `${url.pathname}${query ? `?${query}` : ''}${url.hash}`,
      { scroll: false }
    );
  }, [pathname, router]);

  useEffect(() => {
    if (!selectedNodeId || pathname !== '/explore') return;

    const previousOverflow = document.body.style.overflow;
    const mobileDrawer = window.matchMedia('(max-width: 1023px)');
    const syncBodyScroll = () => {
      document.body.style.overflow = mobileDrawer.matches
        ? 'hidden'
        : previousOverflow;
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeInspector();
    };
    const handlePopState = () => closeInspector();

    syncBodyScroll();
    mobileDrawer.addEventListener('change', syncBodyScroll);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    return () => {
      mobileDrawer.removeEventListener('change', syncBodyScroll);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedNodeId, pathname, closeInspector]);

  const nodeMap = useMemo(
    () => new Map(LORE_NODES.map((node) => [node.id, node])),
    []
  );

  const selectedNode = useMemo(
    () =>
      pathname === '/explore' && selectedNodeId
        ? nodeMap.get(selectedNodeId) ?? null
        : null,
    [nodeMap, pathname, selectedNodeId]
  );
  const mobileInspectorRef = useFocusTrap<HTMLDivElement>(Boolean(selectedNode));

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

  const groupedNodes = useMemo(() => {
    if (groupMode === 'none' || filteredNodes.length < 6) {
      return [{ key: 'all', label: 'All Stories', nodes: filteredNodes }];
    }
    const groups = new Map<string, LoreNode[]>();
    for (const node of filteredNodes) {
      const key = groupMode === 'universe' ? node.universe : node.medium;
      const list = groups.get(key) ?? [];
      list.push(node);
      groups.set(key, list);
    }
    return [...groups.entries()].map(([key, nodes]) => ({
      key,
      label: key,
      nodes,
    }));
  }, [filteredNodes, groupMode]);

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

  const applyReactiveWorld = (node: LoreNode) => {
    if (backdropMode !== 'full') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wrapper = reactiveGridRef.current;
    if (!wrapper) return;
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    if (reactiveTimerRef.current) window.clearTimeout(reactiveTimerRef.current);
    reactiveTimerRef.current = window.setTimeout(() => {
      const world = resolveWorld(node);
      const style = getWorldStyle(world);
      for (const [property, value] of Object.entries(style)) {
        if (typeof value === 'string') wrapper.style.setProperty(property, value);
      }
      wrapper.setAttribute('data-reactive-world', world.id);
      wrapper.style.setProperty('--reactive-duration', reduced ? '0ms' : '400ms');
    }, reduced ? 0 : 120);
  };

  const resetReactiveWorld = () => {
    if (backdropMode !== 'full') return;
    if (reactiveTimerRef.current) window.clearTimeout(reactiveTimerRef.current);
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      const wrapper = reactiveGridRef.current;
      if (!wrapper) return;
      wrapper.removeAttribute('data-reactive-world');
      const style = getWorldStyle(WORLD_REGISTRY['rift-multiverse']);
      for (const [property, value] of Object.entries(style)) {
        if (typeof value === 'string') wrapper.style.removeProperty(property);
      }
    }, 600);
  };

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (scopeFilter !== 'all' ? 1 : 0) +
    (selectedMedium !== 'All' ? 1 : 0) +
    (selectedUniverse !== 'All' ? 1 : 0);
  const ActiveViewIcon =
    explorerView === 'map'
      ? Network
      : explorerView === 'timeline'
        ? Clock
        : LayoutGrid;

  return (
    <div
      ref={reactiveGridRef}
      className={`explorer-reactive explorer-backdrop--${backdropMode} space-y-6`}
    >
      <HeroStage
        title="Full Continuity Explorer"
        subtitle="Search and filter every comic, film and series, in grid, map or timeline view."
        stats={`${filteredNodes.length} stories · ${CONNECTION_EDGES.length} relationships`}
        hint={hintVisible && (
          <>
            <span>Tip: Hover, focus, or tap a story to illuminate its world.</span>
            <button
              type="button"
              onClick={() => {
                setHintVisible(false);
                try {
                  window.localStorage.setItem('dc-decoded-hint-v1', 'dismissed');
                } catch {}
              }}
              aria-label="Dismiss explorer hint"
              className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      />

      <section className="explorer-control-bar relative z-40" aria-label="Explorer toolbar">
        <div className="explorer-toolbar-inner flex h-14 items-center gap-2 px-3 sm:h-16">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              aria-label="Search stories"
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                syncUrlParams({ q: val });
              }}
              placeholder="Search heroes, movies, comics…"
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] pr-9 pl-9 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  syncUrlParams({ q: '' });
                }}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="explorer-view-select">
            <ActiveViewIcon aria-hidden="true" className="h-4 w-4" />
            <select
              aria-label="Explorer layout mode"
              value={explorerView}
              onChange={(event) =>
                handleSwitchView(event.target.value as ExplorerViewMode)
              }
            >
              <option value="grid">Grid</option>
              <option value="map">Map</option>
              <option value="timeline">Timeline</option>
            </select>
          </div>

          <div role="group" aria-label="Explorer layout mode" className="explorer-layout-mode-group flex shrink-0 items-center rounded-xl border border-[var(--border)] p-1">
            {([
              { id: 'grid', icon: LayoutGrid, label: 'Grid' },
              { id: 'map', icon: Network, label: 'Map' },
              { id: 'timeline', icon: Clock, label: 'Timeline' },
            ] as const).map((view) => {
              const Icon = view.icon;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => handleSwitchView(view.id)}
                  aria-label={view.label}
                  aria-pressed={explorerView === view.id}
                  title={view.label}
                  className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ${
                    explorerView === view.id
                      ? 'bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="explorer-view-label">{view.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="explorer-filters"
            aria-label={filtersOpen ? 'Close Explorer filters' : 'Open Explorer filters'}
            className="explorer-filter-button inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="explorer-filter-label">Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-gold)] px-1 font-numeric text-[10px] text-[var(--bg)]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {filtersOpen && (
          <div
            ref={filtersPanelRef}
            id="explorer-filters"
            className="explorer-filter-popover"
            role="dialog"
            aria-label="Explorer filters"
          >
            <SheetHandle
              onDismiss={() => setFiltersOpen(false)}
              label="Close filters sheet"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Universe
                <select
                  value={selectedUniverse}
                  onChange={(e) => {
                    const val = e.target.value as 'All' | ContinuityUniverse;
                    setSelectedUniverse(val);
                    syncUrlParams({ universe: val });
                  }}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm"
                >
                  {UNIVERSE_OPTIONS.map((universe) => (
                    <option key={universe} value={universe} className="bg-[var(--surface)]">
                      {universe === 'All' ? 'All Universes' : universe}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Sort
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as SortOption)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id} className="bg-[var(--surface)]">
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">Scope</p>
                <div className="flex flex-wrap gap-1.5">
                  {SCOPE_FILTERS.map((scope) => (
                    <button
                      key={scope.id}
                      type="button"
                      onClick={() => setScopeFilter(scope.id)}
                      aria-pressed={scopeFilter === scope.id}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs ${scopeFilter === scope.id ? 'border-[var(--accent-gold)] text-[var(--accent-gold)]' : 'border-[var(--border)] text-[var(--text-muted)]'}`}
                    >
                      {scope.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">Group by</p>
                <div className="flex flex-wrap gap-1.5">
                  {(['none', 'universe', 'medium'] as const).map((option) => (
                    <button key={option} type="button" onClick={() => {
                      setGroupMode(option);
                      try { window.localStorage.setItem('dc-decoded-group-v1', option); } catch {}
                    }} aria-pressed={groupMode === option} className={`rounded-lg border px-2.5 py-1.5 text-xs ${groupMode === option ? 'border-[var(--accent-gold)] text-[var(--accent-gold)]' : 'border-[var(--border)] text-[var(--text-muted)]'}`}>
                      {option === 'none' ? 'None' : option === 'universe' ? 'Universe' : 'Medium'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">Background</p>
                <div className="flex flex-wrap gap-1.5">
                  {(['full', 'subtle', 'off'] as const).map((option) => (
                    <button key={option} type="button" onClick={() => {
                      setBackdropMode(option);
                      try { window.localStorage.setItem('dc-decoded-backdrop-v1', option); } catch {}
                    }} aria-pressed={backdropMode === option} className={`rounded-lg border px-2.5 py-1.5 text-xs ${backdropMode === option ? 'border-[var(--accent-gold)] text-[var(--accent-gold)]' : 'border-[var(--border)] text-[var(--text-muted)]'}`}>
                      {option === 'full' ? 'Full' : option === 'subtle' ? 'Subtle' : 'Off'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">Density</p>
                <div className="flex flex-wrap gap-1.5">
                  {(['posters', 'compact'] as const).map((option) => (
                    <button key={option} type="button" onClick={() => {
                      setDensity(option);
                      try { window.localStorage.setItem('dc-decoded-density-v1', option); } catch {}
                    }} aria-pressed={density === option} className={`rounded-lg border px-2.5 py-1.5 text-xs ${density === option ? 'border-[var(--accent-gold)] text-[var(--accent-gold)]' : 'border-[var(--border)] text-[var(--text-muted)]'}`}>
                      {option === 'posters' ? 'Posters' : 'Compact'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {MEDIUM_FILTERS.map((medium) => (
                <button key={medium} type="button" onClick={() => {
                  setSelectedMedium(medium);
                  syncUrlParams({ medium });
                }} aria-pressed={selectedMedium === medium} className={`rounded-full border px-3 py-1.5 text-xs ${selectedMedium === medium ? 'border-[var(--accent-gold)] text-[var(--accent-gold)]' : 'border-[var(--border)] text-[var(--text-muted)]'}`}>
                  {medium === 'All' ? 'All' : medium} ({mediumLiveCounts[medium] ?? 0})
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
              <span className="text-xs text-[var(--text-muted)]">{filteredNodes.length} matching stories</span>
              {hasActiveFilters && (
                <button type="button" onClick={handleResetFilters} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}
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
              className="explorer-card-grid space-y-8"
              onPointerOver={(event) => {
                const target = (event.target as HTMLElement).closest<HTMLElement>('[data-node-id]');
                const nodeId = target?.dataset.nodeId;
                const node = nodeId ? nodeMap.get(nodeId) : undefined;
                if (node) applyReactiveWorld(node);
              }}
              onPointerLeave={resetReactiveWorld}
              onFocusCapture={(event) => {
                const target = (event.target as HTMLElement).closest<HTMLElement>('[data-node-id]');
                const nodeId = target?.dataset.nodeId;
                const node = nodeId ? nodeMap.get(nodeId) : undefined;
                if (node) applyReactiveWorld(node);
              }}
              onBlurCapture={resetReactiveWorld}
              onClick={(event) => {
                if (!window.matchMedia('(hover: none)').matches) return;
                const target = (event.target as HTMLElement).closest<HTMLElement>('[data-node-id]');
                const nodeId = target?.dataset.nodeId;
                const node = nodeId ? nodeMap.get(nodeId) : undefined;
                if (node) applyReactiveWorld(node);
              }}
            >
              {groupedNodes.map((group) => {
                const representative = group.nodes[0];
                const world = representative ? resolveWorld(representative) : WORLD_REGISTRY['rift-multiverse'];
                const showBanner = groupMode !== 'none' && filteredNodes.length >= 6;
                const bannerNodes = group.nodes
                  .map((node) => ({ node, poster: getPoster(node.id) }))
                  .sort((a, b) => {
                    const rank = (poster: typeof a.poster) =>
                      poster?.credit === 'TMDB' ? 0 : poster ? 1 : 2;
                    return rank(a.poster) - rank(b.poster);
                  })
                  .slice(0, 3)
                  .map(({ node }) => node);
                return (
                  <section key={group.key} className="space-y-6">
                    {showBanner && (
                      <header className="explorer-chapter-banner" aria-labelledby={`chapter-${group.key.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`}>
                        <div className="explorer-chapter-art" aria-hidden="true">
                          <WorldMotif world={world} className="explorer-chapter-motif" />
                          <div className="explorer-chapter-poster-fan">
                            {bannerNodes.map((node, index) => (
                              <div key={node.id} className={`explorer-chapter-poster explorer-chapter-poster--${index + 1}`}>
                                <PosterImage node={node} width={342} sizes="72px" className="h-full w-full object-cover" />
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="explorer-chapter-scrim" />
                        <div className="relative z-10">
                          <h2
                            id={`chapter-${group.key.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`}
                            className="font-display text-3xl tracking-wide text-[var(--text-primary)]"
                          >
                            {group.label}
                          </h2>
                          <p className="mt-1 text-sm text-[var(--text-secondary)]">
                            {EXPLORER_GROUP_DESCRIPTIONS[group.label] ?? `${group.label}: ${group.nodes.length} story entries.`}
                          </p>
                          <p className="mt-2 font-numeric text-xs text-[var(--text-muted)]">
                            {group.nodes.length} {group.nodes.length === 1 ? 'story' : 'stories'}
                          </p>
                        </div>
                      </header>
                    )}
                    <div
                      data-density={density}
                      className={`explorer-group-grid grid gap-4 sm:gap-6 lg:gap-8 ${
                        selectedNode
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      }`}
                    >
                      {group.nodes.map((node: LoreNode, nodeIndex) => {
                        const isSelected = node.id === selectedNodeId;
                        const relations = connectedToSelectedMap.get(node.id);
                        const isConnected = Boolean(relations && relations.length > 0);
                        const isDimmed =
                          selectedNode !== null && !isSelected && !isConnected;
                        return (
                          <LoreCard
                            key={node.id}
                            node={node}
                            priority={group === groupedNodes[0] && nodeIndex === 0}
                            compact={density === 'compact'}
                            isSelected={isSelected}
                            isDimmed={isDimmed}
                            connectionCount={connectionCountMap.get(node.id) ?? 0}
                            fidelityBadge={getNodeFidelityBadge(node, CONNECTION_EDGES, nodeMap)}
                            connectedRelations={relations}
                            highlightQuery={searchQuery}
                            onSelect={handleSelectNode}
                          />
                        );
                      })}
                    </div>
                  </section>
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
                onClose={closeInspector}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile / Tablet Slide-Over Inspector */}
      {selectedNode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Lore details for ${selectedNode.title}`}
          className="fixed inset-x-0 top-[var(--header-height)] bottom-[var(--mobile-nav-height)] z-40 flex items-end justify-center p-3 nav:bottom-0 sm:items-center lg:hidden"
        >
          <button
            type="button"
            aria-label="Close lore inspector drawer"
            onClick={closeInspector}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div
            ref={mobileInspectorRef}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl"
          >
            <NodeInspector
              node={selectedNode}
              allNodes={LORE_NODES}
              edges={CONNECTION_EDGES}
              spoilerShield={spoilerShield}
              onSelectNode={handleJumpToNode}
              onOpenGlossaryTerm={(termId) => openGlossaryDrawer(termId)}
              onClose={closeInspector}
            />
          </div>
        </div>
      )}
    </div>
  );
}
