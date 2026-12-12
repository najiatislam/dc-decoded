'use client';

import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
  LayoutGrid,
  Link2,
  Network,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import ComparisonMatrix from '@/components/ComparisonMatrix';
import GlossaryDrawer from '@/components/GlossaryDrawer';
import LearningTracks from '@/components/LearningTracks';
import Navbar, { type NavTab } from '@/components/Navbar';
import NodeInspector, {
  CANON_STATUS_STYLES,
  MEDIUM_BADGE_STYLES,
  RELATION_META,
} from '@/components/NodeInspector';
import VisualNodeMap from '@/components/VisualNodeMap';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import { GLOSSARY_TERMS } from '@/data/glossary';
import type {
  ConnectionEdge,
  ContinuityUniverse,
  LoreNode,
  MediumType,
} from '@/types/lore';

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

type ExplorerViewMode = 'grid' | 'map';
type ScopeFilter = 'all' | 'comics' | 'screen';

const SCOPE_FILTERS: Array<{ id: ScopeFilter; label: string }> = [
  { id: 'all', label: 'All Connected' },
  { id: 'comics', label: 'Comics Only' },
  { id: 'screen', label: 'Screen Only' },
];

interface ConnectedNodeRelation {
  edge: ConnectionEdge;
  direction: 'incoming' | 'outgoing';
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<NavTab>('explorer');
  const [explorerView, setExplorerView] = useState<ExplorerViewMode>('grid');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [spoilerShield, setSpoilerShield] = useState(true);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [highlightedTermId, setHighlightedTermId] = useState<string | null>(
    null
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMedium, setSelectedMedium] = useState<'All' | MediumType>(
    'All'
  );
  const [selectedUniverse, setSelectedUniverse] = useState<
    'All' | ContinuityUniverse
  >('All');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode = useMemo(
    () => LORE_NODES.find((node) => node.id === selectedNodeId) ?? null,
    [selectedNodeId]
  );

  const connectionCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const edge of CONNECTION_EDGES) {
      counts.set(edge.sourceId, (counts.get(edge.sourceId) ?? 0) + 1);
      counts.set(edge.targetId, (counts.get(edge.targetId) ?? 0) + 1);
    }
    return counts;
  }, []);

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

  const filteredNodes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return LORE_NODES.filter((node) => {
      if (scopeFilter === 'comics' && node.medium !== 'Comic Arc') {
        return false;
      }
      if (scopeFilter === 'screen' && node.medium === 'Comic Arc') {
        return false;
      }
      if (selectedMedium !== 'All' && node.medium !== selectedMedium) {
        return false;
      }
      if (selectedUniverse !== 'All' && node.universe !== selectedUniverse) {
        return false;
      }
      if (!query) return true;

      return (
        node.title.toLowerCase().includes(query) ||
        String(node.year).includes(query) ||
        node.universe.toLowerCase().includes(query) ||
        node.beginnerSummary.toLowerCase().includes(query) ||
        node.creators.some((creator) =>
          creator.toLowerCase().includes(query)
        ) ||
        node.keyCharacters.some((character) =>
          character.toLowerCase().includes(query)
        )
      );
    });
  }, [searchQuery, scopeFilter, selectedMedium, selectedUniverse]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    scopeFilter !== 'all' ||
    selectedMedium !== 'All' ||
    selectedUniverse !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setScopeFilter('all');
    setSelectedMedium('All');
    setSelectedUniverse('All');
  };

  const handleOpenGlossary = (termId?: string) => {
    setHighlightedTermId(termId ?? null);
    setIsGlossaryOpen(true);
  };

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId((prev) => (prev === nodeId ? null : nodeId));
  };

  const handleJumpToNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
  };

  const handleSelectNodeInExplorer = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setActiveTab('explorer');
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        spoilerShield={spoilerShield}
        onToggleSpoilerShield={() => setSpoilerShield((prev) => !prev)}
        onOpenGlossary={() => handleOpenGlossary()}
        glossaryCount={GLOSSARY_TERMS.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {activeTab === 'explorer' && (
          <div className="space-y-6">
            {/* Search & Filter Controls */}
            <section className="rounded-2xl border border-[#1E293B] bg-[#111827] p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search titles, creators, characters, or years (e.g. Flashpoint, Gunn, 2025)..."
                    className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] py-2.5 pr-9 pl-10 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500/60 focus:ring-1 focus:ring-sky-500/40 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search query"
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* View Toggle + Universe Dropdown + Reset */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Segmented View Toggle */}
                  <div
                    role="group"
                    aria-label="Explorer layout mode"
                    className="inline-flex items-center rounded-xl border border-[#1E293B] bg-[#090D16] p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setExplorerView('grid')}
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
                      onClick={() => setExplorerView('map')}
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
                  </div>

                  <label className="flex items-center gap-2 rounded-xl border border-[#1E293B] bg-[#090D16] px-3 py-2 text-xs text-slate-400">
                    <Filter className="h-3.5 w-3.5 text-sky-400" />
                    <span className="sr-only">Filter by Continuity Universe</span>
                    <select
                      value={selectedUniverse}
                      onChange={(e) =>
                        setSelectedUniverse(
                          e.target.value as 'All' | ContinuityUniverse
                        )
                      }
                      className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none sm:text-sm"
                    >
                      {UNIVERSE_OPTIONS.map((universe) => (
                        <option
                          key={universe}
                          value={universe}
                          className="bg-[#111827] text-slate-100"
                        >
                          {universe === 'All' ? 'All Universes' : universe}
                        </option>
                      ))}
                    </select>
                  </label>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Scope & MediumType Filter Pills */}
              <div className="mt-4 flex flex-col gap-3 border-t border-[#1E293B] pt-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Scope Pills */}
                  <div
                    role="group"
                    aria-label="Quick scope filter"
                    className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#1E293B] bg-[#090D16] p-0.5"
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
                    className="hidden h-4 w-px bg-[#1E293B] sm:inline-block"
                  />

                  {/* MediumType Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MEDIUM_FILTERS.map((medium) => {
                      const isActive = selectedMedium === medium;
                      const mediumDot =
                        medium === 'All'
                          ? null
                          : MEDIUM_BADGE_STYLES[medium].dot;

                      return (
                        <button
                          key={medium}
                          type="button"
                          onClick={() => setSelectedMedium(medium)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                            isActive
                              ? 'border-sky-400/60 bg-sky-500/15 text-sky-200 shadow-sm'
                              : 'border-[#1E293B] bg-[#090D16] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          {mediumDot && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${mediumDot}`}
                            />
                          )}
                          <span>
                            {medium === 'All' ? 'All Mediums' : medium}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>
                    Showing{' '}
                    <strong className="text-slate-200">
                      {filteredNodes.length}
                    </strong>{' '}
                    of {LORE_NODES.length} nodes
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

            {/* Interactive Graph Grid + Inspector Split Layout */}
            <div
              className={`grid gap-6 ${
                selectedNode ? 'lg:grid-cols-12' : 'grid-cols-1'
              }`}
            >
              {/* Node Grid */}
              <section
                aria-label="Lore nodes grid"
                className={selectedNode ? 'lg:col-span-7 xl:col-span-7' : ''}
              >
                {!selectedNode && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1E293B] bg-[#111827]/70 px-4 py-2.5 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-sky-400" />
                      Select any comic, film, or animated series card to
                      illuminate its direct continuity links and open the Lore
                      Inspector.
                    </span>
                    <span className="text-slate-400">
                      {CONNECTION_EDGES.length} mapped relationships
                    </span>
                  </div>
                )}

                {filteredNodes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#1E293B] bg-[#111827]/60 p-12 text-center">
                    <p className="text-base font-semibold text-slate-200">
                      No DC stories match your current filters
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try clearing your search query or switching back to All
                      Mediums / All Universes.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                    >
                      Reset all filters
                    </button>
                  </div>
                ) : explorerView === 'map' ? (
                  <VisualNodeMap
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
                      const isConnected = Boolean(
                        relations && relations.length > 0
                      );
                      const isDimmed =
                        selectedNode !== null && !isSelected && !isConnected;

                      const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
                      const canonStyle = CANON_STATUS_STYLES[node.canonStatus];
                      const totalConnections =
                        connectionCountMap.get(node.id) ?? 0;

                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => handleSelectNode(node.id)}
                          aria-pressed={isSelected}
                          className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                            isSelected
                              ? 'border-sky-400 bg-sky-500/10 shadow-lg ring-2 ring-sky-500/35'
                              : isConnected
                                ? 'border-cyan-400/60 bg-[#111827] shadow-md ring-1 ring-cyan-400/30 hover:border-cyan-300'
                                : `border-[#1E293B] bg-[#111827] hover:border-slate-600 hover:bg-slate-900/90 ${
                                    isDimmed ? 'opacity-55 hover:opacity-100' : ''
                                  }`
                          }`}
                        >
                          <div>
                            {/* Selected or Connected Relationship Banner */}
                            {isSelected && (
                              <div className="mb-2.5 flex items-center justify-between rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200">
                                <span>Currently Inspecting</span>
                                <span>Click to close</span>
                              </div>
                            )}

                            {!isSelected && isConnected && relations && (
                              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                                {relations.map(({ edge, direction }) => {
                                  const rel = RELATION_META[edge.relationType];
                                  return (
                                    <span
                                      key={edge.id}
                                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${rel.badge}`}
                                    >
                                      {direction === 'incoming' ? (
                                        <ArrowDownLeft className="h-3 w-3" />
                                      ) : (
                                        <ArrowUpRight className="h-3 w-3" />
                                      )}
                                      <span>{rel.label}</span>
                                      <span className="opacity-75">
                                        ({edge.fidelityScore}/5)
                                      </span>
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            {/* Top Badges */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mediumStyle.badge}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${mediumStyle.dot}`}
                                />
                                {node.medium}
                              </span>

                              <span className="font-mono text-xs font-semibold text-slate-400">
                                {node.year}
                              </span>
                            </div>

                            {/* Title */}
                            <h2 className="mt-3 text-base font-bold tracking-tight text-slate-100 group-hover:text-sky-300">
                              {node.title}
                            </h2>

                            {/* Universe + Canon Status */}
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md border border-[#1E293B] bg-[#090D16] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                                {node.universe}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${canonStyle}`}
                              >
                                {node.canonStatus}
                              </span>
                            </div>

                            {/* Beginner Summary */}
                            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-400">
                              {node.beginnerSummary}
                            </p>
                          </div>

                          {/* Card Footer */}
                          <div className="mt-4 flex items-center justify-between border-t border-[#1E293B] pt-3 text-[11px] text-slate-400">
                            <span className="truncate pr-2">
                              {node.creators[0]}
                              {node.creators.length > 1
                                ? ` +${node.creators.length - 1}`
                                : ''}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-300">
                              <Link2 className="h-3 w-3 text-sky-400" />
                              {totalConnections} links
                            </span>
                          </div>
                        </button>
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
                      onOpenGlossaryTerm={(termId) =>
                        handleOpenGlossary(termId)
                      }
                      onClose={() => setSelectedNodeId(null)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Mobile / Tablet Slide-Over Inspector */}
            {selectedNode && (
              <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/75 p-3 backdrop-blur-xs sm:items-center lg:hidden">
                <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl">
                  <NodeInspector
                    node={selectedNode}
                    allNodes={LORE_NODES}
                    edges={CONNECTION_EDGES}
                    spoilerShield={spoilerShield}
                    onSelectNode={handleJumpToNode}
                    onOpenGlossaryTerm={(termId) => handleOpenGlossary(termId)}
                    onClose={() => setSelectedNodeId(null)}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Comic vs. Screen Matrix */}
        {activeTab === 'matrix' && (
          <ComparisonMatrix
            spoilerShield={spoilerShield}
            onSelectNodeInExplorer={handleSelectNodeInExplorer}
          />
        )}

        {/* Beginner Tracks */}
        {activeTab === 'tracks' && (
          <LearningTracks
            onSelectNodeInExplorer={handleSelectNodeInExplorer}
          />
        )}
      </main>

      <GlossaryDrawer
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
        highlightedTermId={highlightedTermId}
        onSelectTerm={setHighlightedTermId}
      />
    </div>
  );
}
