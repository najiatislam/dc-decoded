'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  Film,
  Home,
  Layers,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import LoreCard, { getNodeFidelityBadge } from '@/components/LoreCard';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import type { ContinuityUniverse, LoreNode } from '@/types/lore';

export type PortalId = 'universes' | 'comics' | 'characters';

interface GuideShelf {
  partLabel: string;
  title: string;
  description: string;
  stepPrefix: string;
  nodes: LoreNode[];
}

interface SubGuide {
  id: string;
  label: string;
  tagline: string;
  badge: string;
  shelves: GuideShelf[];
}

interface EditorialHubProps {
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onQuickSearchToExplorer: (query: string) => void;
  onOpenTracks: () => void;
}

const PORTAL_CARDS: Array<{
  id: PortalId;
  title: string;
  eyebrow: string;
  description: string;
  highlights: string[];
  accentBorder: string;
  accentBg: string;
  accentText: string;
}> = [
  {
    id: 'universes',
    title: 'Screen Universes',
    eyebrow: 'Portal 01',
    description:
      'Pick a movie or TV continuity—from James Gunn’s new DCU to the Nolanverse and DCAU—and see its source comics alongside its watch order.',
    highlights: [
      'DCU (2024–Present)',
      'DCEU',
      'Nolanverse',
      'DCAU / Timmverse',
      'Arrowverse',
      'Elseworlds',
    ],
    accentBorder: 'hover:border-amber-400/60',
    accentBg: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
    accentText: 'text-amber-300',
  },
  {
    id: 'comics',
    title: 'Comic Eras & Events',
    eyebrow: 'Portal 02',
    description:
      'Start with the foundational graphic novels and universe-resetting Crisis events that shaped decades of DC films and animated series.',
    highlights: [
      'Crisis & Multiverse Reboots',
      'Origins & Noir',
      'Deconstruction & Elseworlds',
    ],
    accentBorder: 'hover:border-sky-400/60',
    accentBg: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
    accentText: 'text-sky-300',
  },
  {
    id: 'characters',
    title: 'Character Spotlights',
    eyebrow: 'Portal 03',
    description:
      'Follow curated character reading-and-watch shelves tracing Batman, Superman & Supergirl, and The Flash from page to screen.',
    highlights: ['Batman', 'Superman & Supergirl', 'The Flash'],
    accentBorder: 'hover:border-emerald-400/60',
    accentBg: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
    accentText: 'text-emerald-300',
  },
];

function PortalIcon({
  portalId,
  className,
}: {
  portalId: PortalId;
  className?: string;
}) {
  switch (portalId) {
    case 'universes':
      return <Film className={className} />;
    case 'comics':
      return <BookOpen className={className} />;
    case 'characters':
      return <Users className={className} />;
  }
}

export default function EditorialHub({
  selectedNodeId,
  onSelectNode,
  onQuickSearchToExplorer,
  onOpenTracks,
}: EditorialHubProps) {
  const [activePortal, setActivePortal] = useState<PortalId | null>(null);
  const [activeSubGuideId, setActiveSubGuideId] = useState<string>('');
  const [quickQuery, setQuickQuery] = useState('');

  const nodeMap = useMemo(
    () => new Map(LORE_NODES.map((node) => [node.id, node])),
    []
  );

  const connectionCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const edge of CONNECTION_EDGES) {
      counts.set(edge.sourceId, (counts.get(edge.sourceId) ?? 0) + 1);
      counts.set(edge.targetId, (counts.get(edge.targetId) ?? 0) + 1);
    }
    return counts;
  }, []);

  const subGuidesByPortal = useMemo<Record<PortalId, SubGuide[]>>(() => {
    const pickNodes = (ids: string[]) =>
      ids
        .map((id) => nodeMap.get(id))
        .filter((node): node is LoreNode => Boolean(node));

    const buildUniverseGuide = (
      universe: ContinuityUniverse,
      id: string,
      label: string,
      tagline: string,
      badge: string
    ): SubGuide => {
      const screenNodes = LORE_NODES.filter(
        (node) => node.universe === universe && node.medium !== 'Comic Arc'
      ).sort((a, b) => a.year - b.year);

      const screenIdSet = new Set(screenNodes.map((node) => node.id));
      const inspiringComicIds = Array.from(
        new Set(
          CONNECTION_EDGES.filter((edge) => screenIdSet.has(edge.targetId))
            .map((edge) => nodeMap.get(edge.sourceId))
            .filter(
              (source): source is LoreNode =>
                Boolean(source && source.medium === 'Comic Arc')
            )
            .map((comic) => comic.id)
        )
      );

      const inspiringComics = pickNodes(inspiringComicIds).sort(
        (a, b) => a.year - b.year
      );

      const shelves: GuideShelf[] = [];
      if (inspiringComics.length > 0) {
        shelves.push({
          partLabel: 'Part 1',
          title: 'Source Comics That Inspired It',
          description:
            'Read these key comic arcs first (or check their spoiler-free cards) to spot the characters, tone, and plot DNA adapted on screen.',
          stepPrefix: 'Comic',
          nodes: inspiringComics,
        });
      }

      shelves.push({
        partLabel: inspiringComics.length > 0 ? 'Part 2' : 'Part 1',
        title: 'Chronological Watch Order',
        description:
          'Watch these releases in order to follow the continuity cleanly without tripping over other timelines.',
        stepPrefix: 'Watch',
        nodes: screenNodes,
      });

      return { id, label, tagline, badge, shelves };
    };

    const universes: SubGuide[] = [
      buildUniverseGuide(
        'DCU (2024–Present)',
        'dcu',
        'DCU (2024–Present)',
        'James Gunn and Peter Safran’s rebooted shared universe launching with Chapter One: Gods and Monsters.',
        'Active Continuity'
      ),
      buildUniverseGuide(
        'DCEU (2013–2023)',
        'dceu',
        'DCEU (2013–2023)',
        'Warner Bros.’ previous interconnected film era stretching from Man of Steel and BvS to The Flash.',
        'Completed Era'
      ),
      buildUniverseGuide(
        'Nolanverse',
        'nolanverse',
        'Nolanverse',
        'Christopher Nolan’s grounded, street-level realism redefining Bruce Wayne’s early years in Gotham.',
        'Classic Trilogy'
      ),
      buildUniverseGuide(
        'DCAU / Timmverse',
        'dcau',
        'DCAU / Timmverse',
        'Bruce Timm and Paul Dini’s cohesive animated universe—widely loved as the best all-around DC starting point.',
        'Animation Gold Standard'
      ),
      buildUniverseGuide(
        'Arrowverse',
        'arrowverse',
        'Arrowverse',
        'The CW’s interconnected live-action television multiverse culminating in Crisis on Infinite Earths.',
        'TV Multiverse'
      ),
      buildUniverseGuide(
        'Elseworlds / Standalone',
        'elseworlds',
        'Elseworlds',
        'Self-contained films and animated features outside main shared continuity—zero homework required.',
        'Standalone Worlds'
      ),
    ];

    const comics: SubGuide[] = [
      {
        id: 'crisis-events',
        label: 'Crisis & Multiverse Reboots',
        tagline:
          'Understand why DC continuity resets—from 1985’s original Crisis to Flashpoint and their screen crossovers.',
        badge: 'Continuity Keys',
        shelves: [
          {
            partLabel: 'Part 1',
            title: 'Universe-Shaping Comic Events',
            description:
              'These two landmark events coined DC’s "Crisis" reset mechanics and launched modern eras.',
            stepPrefix: 'Event',
            nodes: pickNodes(['crisis-1985-comic', 'flashpoint-comic']),
          },
          {
            partLabel: 'Part 2',
            title: 'Screen Crisis & Timeline Adaptations',
            description:
              'Watch how animation, Arrowverse TV, and DCEU cinema adapted these multiversal resets.',
            stepPrefix: 'Screen',
            nodes: pickNodes([
              'flashpoint-paradox-2013',
              'the-flash-2014-series',
              'crisis-on-infinite-earths-2019',
              'the-flash-2023',
              'crisis-tomorrow-2024',
            ]),
          },
        ],
      },
      {
        id: 'origins-noir',
        label: 'Origins & Crime Noir Classics',
        tagline:
          'Grounded early-career graphic novels that define street-level Gotham and modern DC storytelling.',
        badge: 'Essential Reading',
        shelves: [
          {
            partLabel: 'Part 1',
            title: 'Post-Crisis Gotham Foundations',
            description:
              'Start here for Batman’s rookie year, Jim Gordon’s alliance, and the fall of Harvey Dent.',
            stepPrefix: 'Read',
            nodes: pickNodes(['batman-year-one', 'long-halloween']),
          },
          {
            partLabel: 'Part 2',
            title: 'Modern Heroic Reinventions',
            description:
              'Standout modern character books shaping DCU films and series today.',
            stepPrefix: 'Read',
            nodes: pickNodes([
              'all-star-superman',
              'supergirl-wot',
              'green-lantern-earth-one',
            ]),
          },
        ],
      },
      {
        id: 'deconstruction',
        label: '1986–1996 Deconstruction Icons',
        tagline:
          'Mature, boundary-pushing graphic novels that reshaped how superheroes are written on page and screen.',
        badge: 'Modern Myth',
        shelves: [
          {
            partLabel: 'Part 1',
            title: 'The Landmark Graphic Novels',
            description:
              'Three transformative works exploring aging legends, Cold War paranoia, and superhuman responsibility.',
            stepPrefix: 'Classic',
            nodes: pickNodes([
              'dkr-comic',
              'watchmen-1986-comic',
              'kingdom-come',
            ]),
          },
          {
            partLabel: 'Part 2',
            title: 'Screen Echoes & Adaptations',
            description:
              'See where their visual language and moral questions resurface in cinema and animation.',
            stepPrefix: 'Screen',
            nodes: pickNodes([
              'batman-tas-1992',
              'dkr-animated-2012',
              'bvs-2016',
              'superman-2025',
            ]),
          },
        ],
      },
    ];

    const characters: SubGuide[] = [
      {
        id: 'batman',
        label: 'Batman',
        tagline:
          'From Year One rookie detective to armored veteran—every essential Gotham comic and screen milestone.',
        badge: 'Gotham Spotlight',
        shelves: [
          {
            partLabel: 'Part 1',
            title: 'Essential Batman Source Comics',
            description:
              'Three must-know comic arcs that virtually every Batman film and animated show borrows from.',
            stepPrefix: 'Comic',
            nodes: pickNodes([
              'batman-year-one',
              'long-halloween',
              'dkr-comic',
            ]),
          },
          {
            partLabel: 'Part 2',
            title: 'Screen Evolution (Animated & Live-Action)',
            description:
              'Compare how Bruce Timm, Christopher Nolan, Zack Snyder, and Matt Reeves interpreted the Dark Knight.',
            stepPrefix: 'Watch',
            nodes: pickNodes([
              'batman-tas-1992',
              'batman-begins-2005',
              'dkr-animated-2012',
              'bvs-2016',
              'the-batman-2022',
            ]),
          },
        ],
      },
      {
        id: 'superman-supergirl',
        label: 'Superman & Supergirl',
        tagline:
          'Trace the House of El from Silver Age wonder and Kingdom Come idealism into the new 2025–2026 DCU.',
        badge: 'Metropolis & Beyond',
        shelves: [
          {
            partLabel: 'Part 1',
            title: 'Kryptonian Comic Blueprints',
            description:
              'Discover the hopeful Clark Kent and hardened spacefaring Kara Zor-El stories inspiring modern DC Studios.',
            stepPrefix: 'Comic',
            nodes: pickNodes([
              'all-star-superman',
              'kingdom-come',
              'supergirl-wot',
            ]),
          },
          {
            partLabel: 'Part 2',
            title: 'Animated Legacy & New DCU Features',
            description:
              'Follow Superman and Supergirl from Justice League Unlimited and BvS into Gunn’s DCU.',
            stepPrefix: 'Watch',
            nodes: pickNodes([
              'jlu-2004',
              'bvs-2016',
              'superman-2025',
              'supergirl-2026',
            ]),
          },
        ],
      },
      {
        id: 'the-flash',
        label: 'The Flash',
        tagline:
          'Learn how Barry Allen’s Speed Force powers DC’s biggest multiverse crossovers and continuity resets.',
        badge: 'Speed Force',
        shelves: [
          {
            partLabel: 'Part 1',
            title: 'Multiverse-Defining Flash Comics',
            description:
              'Start with Barry’s 1985 Crisis sacrifice and his 2011 Flashpoint time-travel catalyst.',
            stepPrefix: 'Comic',
            nodes: pickNodes(['crisis-1985-comic', 'flashpoint-comic']),
          },
          {
            partLabel: 'Part 2',
            title: 'Animated, Arrowverse & Cinema Runs',
            description:
              'Watch how Flashpoint and Crisis shaped the DCAMU, CW’s Arrowverse, and the DCEU finale.',
            stepPrefix: 'Watch',
            nodes: pickNodes([
              'flashpoint-paradox-2013',
              'the-flash-2014-series',
              'crisis-on-infinite-earths-2019',
              'the-flash-2023',
              'crisis-tomorrow-2024',
            ]),
          },
        ],
      },
    ];

    return { universes, comics, characters };
  }, [nodeMap]);

  const handleOpenPortal = (portalId: PortalId, defaultSubGuideId?: string) => {
    const guides = subGuidesByPortal[portalId];
    setActivePortal(portalId);
    setActiveSubGuideId(defaultSubGuideId ?? guides[0]?.id ?? '');
  };

  const handleQuickSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    onQuickSearchToExplorer(quickQuery.trim());
  };

  const activePortalMeta = activePortal
    ? PORTAL_CARDS.find((card) => card.id === activePortal) ?? null
    : null;
  const activePortalGuides = activePortal
    ? subGuidesByPortal[activePortal]
    : [];
  const activeSubGuide =
    activePortalGuides.find((guide) => guide.id === activeSubGuideId) ??
    activePortalGuides[0] ??
    null;

  // =========================================================================
  // CHAPTERED GUIDE VIEW (When a Portal is Opened)
  // =========================================================================
  if (activePortal && activePortalMeta && activeSubGuide) {
    return (
      <div className="space-y-6">
        {/* Sticky Breadcrumb Bar */}
        <div className="sticky top-[68px] z-20 rounded-2xl border border-[#1E293B] bg-[#090D16]/95 px-4 py-3 shadow-lg backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Guide breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setActivePortal(null)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-300 transition-colors hover:bg-slate-800 hover:text-sky-300"
              >
                <Home className="h-3.5 w-3.5 text-sky-400" />
                <span>Home</span>
              </button>

              <ChevronRight className="h-3.5 w-3.5 text-slate-600" />

              <button
                type="button"
                onClick={() =>
                  setActiveSubGuideId(activePortalGuides[0]?.id ?? '')
                }
                className="rounded-lg px-2 py-1 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              >
                {activePortalMeta.title}
              </button>

              <ChevronRight className="h-3.5 w-3.5 text-slate-600" />

              <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-semibold text-sky-300">
                {activeSubGuide.label}
              </span>
            </nav>

            <button
              type="button"
              onClick={() => setActivePortal(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#111827] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
            >
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              <span>All Portals</span>
            </button>
          </div>
        </div>

        {/* Sub-Guide Selector & Editorial Intro */}
        <section className="rounded-2xl border border-[#1E293B] bg-[#111827] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activePortalMeta.accentBg}`}
                >
                  <PortalIcon portalId={activePortal} className="h-3 w-3" />
                  <span>{activePortalMeta.title}</span>
                </span>
                <span className="rounded-full border border-[#1E293B] bg-[#090D16] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  {activeSubGuide.badge}
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-50">
                {activeSubGuide.label}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                {activeSubGuide.tagline}
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-[#1E293B] bg-[#090D16] px-4 py-2.5 text-xs text-slate-300">
              <span className="font-semibold text-sky-300">
                {activeSubGuide.shelves.length}
              </span>{' '}
              structured chapters • Click any poster card to inspect diffs
            </div>
          </div>

          {/* Sub-Guide Pills */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-[#1E293B] pt-4">
            {activePortalGuides.map((guide) => {
              const isSelected = guide.id === activeSubGuide.id;
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setActiveSubGuideId(guide.id)}
                  aria-pressed={isSelected}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? 'border-sky-400/70 bg-sky-500/15 text-sky-200 ring-1 ring-sky-500/35'
                      : 'border-[#1E293B] bg-[#090D16] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {guide.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Numbered Chapter Shelves */}
        <div className="space-y-8">
          {activeSubGuide.shelves.map((shelf) => (
            <section
              key={shelf.partLabel + shelf.title}
              className="rounded-2xl border border-[#1E293B] bg-[#0C1220] p-5 sm:p-6"
            >
              <div className="mb-5 flex flex-col gap-2 border-b border-[#1E293B] pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                    {shelf.partLabel}
                  </span>
                  <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
                    {shelf.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {shelf.description}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-slate-400">
                  {shelf.nodes.length}{' '}
                  {shelf.nodes.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {shelf.nodes.map((node, index) => (
                  <LoreCard
                    key={node.id}
                    node={node}
                    isSelected={node.id === selectedNodeId}
                    connectionCount={connectionCountMap.get(node.id) ?? 0}
                    fidelityBadge={getNodeFidelityBadge(
                      node,
                      CONNECTION_EDGES,
                      nodeMap
                    )}
                    stepTag={`${shelf.stepPrefix} #${index + 1}`}
                    onSelect={onSelectNode}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // EDITORIAL HUB FRONT DOOR (Initial Landing View)
  // =========================================================================
  return (
    <div className="space-y-8">
      {/* Hero Header with 1-Sentence Pitch & Quick Search Trigger */}
      <section className="relative overflow-hidden rounded-3xl border border-[#1E293B] bg-gradient-to-br from-[#111A2E] via-[#111827] to-[#090D16] p-6 shadow-2xl sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
        />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-sky-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Beginner-First DC Continuity Guide
          </span>

          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
            Where DC Comics Meet the Screen—Decoded Without Spoilers.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Navigate DC’s movies, animated series, and essential comic events
            through curated guides that reveal what inspired each screen
            universe and what actually stayed faithful.
          </p>

          {/* Quick Search Trigger */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Quick search any comic, movie, series, or hero (e.g. Superman, Flashpoint)..."
                className="w-full rounded-xl border border-[#1E293B] bg-[#090D16]/90 py-3 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500/60 focus:ring-1 focus:ring-sky-500/40 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-sky-400/50 bg-sky-500/20 px-5 py-3 text-sm font-semibold text-sky-200 transition-colors hover:bg-sky-500/30"
            >
              <span>Search Full Explorer</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Jump Tags */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Popular jumps:</span>
            <button
              type="button"
              onClick={() => handleOpenPortal('universes', 'dcu')}
              className="rounded-full border border-[#1E293B] bg-[#090D16] px-3 py-1 font-medium text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-200"
            >
              DCU 2024–Present
            </button>
            <button
              type="button"
              onClick={() => handleOpenPortal('characters', 'batman')}
              className="rounded-full border border-[#1E293B] bg-[#090D16] px-3 py-1 font-medium text-slate-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-200"
            >
              Batman Spotlight
            </button>
            <button
              type="button"
              onClick={() => handleOpenPortal('comics', 'crisis-events')}
              className="rounded-full border border-[#1E293B] bg-[#090D16] px-3 py-1 font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-sky-200"
            >
              Crisis &amp; Flashpoint Reboots
            </button>
            <button
              type="button"
              onClick={onOpenTracks}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              <Compass className="h-3 w-3" />
              <span>Zero-Knowledge Tracks</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3 Main Category Portals */}
      <section aria-label="Main guide portals">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
              Choose Your Entry Portal
            </h3>
            <p className="text-xs text-slate-400 sm:text-sm">
              Every portal opens a structured, numbered guide instead of an
              unfiltered database dump.
            </p>
          </div>
          <span className="hidden font-mono text-xs text-slate-400 sm:inline">
            {LORE_NODES.length} stories • {CONNECTION_EDGES.length} connections
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PORTAL_CARDS.map((portal) => (
            <button
              key={portal.id}
              type="button"
              onClick={() => handleOpenPortal(portal.id)}
              className={`group flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#111827] p-6 text-left shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#141C2E] ${portal.accentBorder}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${portal.accentBg}`}
                  >
                    <PortalIcon portalId={portal.id} className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    {portal.eyebrow}
                  </span>
                </div>

                <h4 className="mt-5 text-xl font-extrabold tracking-tight text-slate-50 group-hover:text-sky-300">
                  {portal.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {portal.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {portal.highlights.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-[#1E293B] bg-[#090D16] px-2.5 py-1 text-[11px] font-medium text-slate-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`mt-6 inline-flex items-center gap-2 border-t border-[#1E293B] pt-4 text-xs font-bold ${portal.accentText}`}
              >
                <span>Open Chaptered Guide</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Starter Shelf */}
      <section className="rounded-2xl border border-[#1E293B] bg-[#0C1220] p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 border-b border-[#1E293B] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
              Editor’s Front-Row Shelf
            </span>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-100">
              Start Here: 3 High-Impact Bridges Between Page &amp; Screen
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onQuickSearchToExplorer('')}
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-sky-300 hover:text-sky-200 sm:self-auto"
          >
            <span>Browse all {LORE_NODES.length} entries</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {['all-star-superman', 'superman-2025', 'the-batman-2022']
            .map((id) => nodeMap.get(id))
            .filter((node): node is LoreNode => Boolean(node))
            .map((node) => (
              <LoreCard
                key={node.id}
                node={node}
                isSelected={node.id === selectedNodeId}
                connectionCount={connectionCountMap.get(node.id) ?? 0}
                fidelityBadge={getNodeFidelityBadge(
                  node,
                  CONNECTION_EDGES,
                  nodeMap
                )}
                onSelect={onSelectNode}
              />
            ))}
        </div>
      </section>
    </div>
  );
}
