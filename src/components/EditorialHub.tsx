'use client';

import {
  useEffect,
  useRef,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FormEvent,
} from 'react';
import Link from 'next/link';
import HeroArt from '@/components/HeroArt';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  Film,
  Home,
  Layers,
  Play,
  Route,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppShell } from '@/components/AppShell';
import LoreCard, { getNodeFidelityBadge } from '@/components/LoreCard';
import PosterImage from '@/components/PosterImage';
import WorldMotif from '@/components/WorldMotif';
import { resolveWorld } from '@/lib/worlds';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import { LEARNING_TRACKS } from '@/data/learningTracks';
import {
  getOverallProgressSummary,
  getProgressSnapshot,
  getServerProgressSnapshot,
  getStepKey,
  subscribeProgress,
} from '@/lib/progressStore';
import type { ContinuityUniverse, LoreNode } from '@/types/lore';

export type PortalId = 'universes' | 'comics' | 'characters';
type PersonaId = 'beginner' | 'movies' | 'comics';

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
}

const TOUR_STORAGE_KEY = 'dc-decoded-tour-dismissed';
const onboardingListeners = new Set<() => void>();

function readBoolStorage(key: string): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function subscribeOnboarding(callback: () => void): () => void {
  onboardingListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === TOUR_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    onboardingListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function writeOnboardingFlag(key: string, value: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage errors
  }
  for (const listener of onboardingListeners) {
    listener();
  }
}

const TOUR_STEPS = [
  {
    step: 1,
    title: 'Pick Your Starting Point',
    body: 'Choose your familiarity level in "Who are you?" or jump into a Category Portal for structured, numbered shelves instead of a raw database.',
  },
  {
    step: 2,
    title: 'See What Changed On Screen',
    body: 'Click any poster card to inspect its 5-dot Fidelity Meter, green faithful beats, and amber screen deviations.',
  },
  {
    step: 3,
    title: 'Earn Track Badges Safely',
    body: 'Follow Beginner Tracks to unlock "First Issue", "Multiverse Explorer", and "Crisis Survivor" badges while Spoiler Shield protects endings.',
  },
];

const PERSONA_OPTIONS: Array<{
  id: PersonaId;
  title: string;
  tagline: string;
  recommendationTitle: string;
  recommendationDetail: string;
  ctaLabel: string;
  ctaHref: string;
  nodeIds: string[];
}> = [
  {
    id: 'beginner',
    title: 'Total beginner',
    tagline: 'Never read a DC comic and not sure which movies connect.',
    recommendationTitle: "Recommended: James Gunn's New DCU Track",
    recommendationDetail:
      'Start with a zero-homework, 5-step sequence beginning with Creature Commandos and Superman (2025).',
    ctaLabel: 'Start New DCU Track',
    ctaHref: '/tracks?track=new-dcu-from-zero',
    nodeIds: ['creature-commandos-2024', 'all-star-superman', 'superman-2025'],
  },
  {
    id: 'movies',
    title: "I've seen the movies",
    tagline: 'Loved The Batman or Batman Begins and want the comics behind them.',
    recommendationTitle: 'Recommended: Batman & Flashpoint Source Comics',
    recommendationDetail:
      'Compare Nolan, Reeves, and Snyder films directly against the graphic novels that shaped them.',
    ctaLabel: 'Open Comic vs. Screen Matrix',
    ctaHref: '/matrix',
    nodeIds: ['batman-year-one', 'long-halloween', 'flashpoint-comic'],
  },
  {
    id: 'comics',
    title: 'I read comics',
    tagline: 'Know Crisis & Watchmen and want to see how screen adaptations held up.',
    recommendationTitle: 'Recommended: Adaptation Fidelity & Multiverse Map',
    recommendationDetail:
      'Jump into our Visual Node Map and side-by-side fidelity scores across 26 comic and screen entries.',
    ctaLabel: 'Open Full Explorer',
    ctaHref: '/explore',
    nodeIds: ['crisis-1985-comic', 'kingdom-come', 'watchmen-1986-comic'],
  },
];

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
    accentBorder: 'hover:border-[var(--border-hover)]',
    accentBg: 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]',
    accentText: 'text-[var(--text-secondary)]',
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
    accentBorder: 'hover:border-[var(--border-hover)]',
    accentBg: 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]',
    accentText: 'text-[var(--text-secondary)]',
  },
  {
    id: 'characters',
    title: 'Character Spotlights',
    eyebrow: 'Portal 03',
    description:
      'Follow curated character reading-and-watch shelves tracing Batman, Superman & Supergirl, and The Flash from page to screen.',
    highlights: ['Batman', 'Superman & Supergirl', 'The Flash'],
    accentBorder: 'hover:border-[var(--border-hover)]',
    accentBg: 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]',
    accentText: 'text-[var(--text-secondary)]',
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

function AnimatedCounter({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      return;
    }

    let started = false;
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || started) return;
        started = true;
        const start = performance.now();
        const duration = 1200;
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(value * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <div ref={ref} className="text-center">
      <p className="font-numeric text-3xl font-bold tabular-nums text-[var(--text-primary)] sm:text-4xl">
        {display}
      </p>
      <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">{label}</p>
    </div>
  );
}

export default function EditorialHub({
  selectedNodeId,
  onSelectNode,
  onQuickSearchToExplorer,
}: EditorialHubProps) {
  const { showToast, shieldIntroDismissed } = useAppShell();
  const [activePortal, setActivePortal] = useState<PortalId | null>(null);
  const [activeSubGuideId, setActiveSubGuideId] = useState<string>('');
  const [quickQuery, setQuickQuery] = useState('');
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>('beginner');
  const [tourStepIndex, setTourStepIndex] = useState(0);

  const isTourDismissed = useSyncExternalStore(
    subscribeOnboarding,
    () => readBoolStorage(TOUR_STORAGE_KEY),
    () => true
  );

  const progressStore = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const overallSummary = useMemo(
    () => getOverallProgressSummary(progressStore),
    [progressStore]
  );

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

  const adaptationCount = useMemo(
    () => LORE_NODES.filter((node) => node.medium !== 'Comic Arc').length,
    []
  );

  const resumeContext = useMemo(() => {
    const hasProgress =
      overallSummary.completed > 0 || Boolean(progressStore.lastVisitedNodeId);
    if (!hasProgress) return null;

    const activeTrack =
      LEARNING_TRACKS.find((t) => t.id === progressStore.lastActiveTrackId) ??
      LEARNING_TRACKS[0];

    const nextStepId = activeTrack?.stepNodeIds.find(
      (id) => !progressStore.completedSteps[getStepKey(activeTrack.id, id)]
    );
    const nextStepNode = nextStepId ? nodeMap.get(nextStepId) ?? null : null;
    const lastVisitedNode = progressStore.lastVisitedNodeId
      ? nodeMap.get(progressStore.lastVisitedNodeId) ?? null
      : null;

    return {
      activeTrack,
      nextStepNode,
      lastVisitedNode,
    };
  }, [
    nodeMap,
    overallSummary.completed,
    progressStore.completedSteps,
    progressStore.lastActiveTrackId,
    progressStore.lastVisitedNodeId,
  ]);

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

  const handleRandomLore = () => {
    const candidates = LORE_NODES.filter((item) => item.id !== selectedNodeId);
    const pool = candidates.length > 0 ? candidates : LORE_NODES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      onSelectNode(picked.id);
      showToast(`Random discovery: ${picked.title} (${picked.year})`, 'info');
    }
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

  const activePersona =
    PERSONA_OPTIONS.find((item) => item.id === selectedPersona) ??
    PERSONA_OPTIONS[0];
  const activePersonaNodes = useMemo(
    () =>
      activePersona.nodeIds
        .map((id) => nodeMap.get(id))
        .filter((node): node is LoreNode => Boolean(node)),
    [activePersona, nodeMap]
  );

  const popularStartingNodes = useMemo(
    () =>
      ['batman-begins-2005', 'flashpoint-comic', 'all-star-superman']
        .map((id) => nodeMap.get(id))
        .filter((node): node is LoreNode => Boolean(node)),
    [nodeMap]
  );

  // =========================================================================
  // CHAPTERED GUIDE VIEW (When a Portal is Opened)
  // =========================================================================
  if (activePortal && activePortalMeta && activeSubGuide) {
    return (
      <div className="space-y-6">
        {/* Sticky Breadcrumb Bar */}
        <div className="sticky top-[var(--header-height)] z-20 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 shadow-lg backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Guide breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setActivePortal(null)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-300 transition-colors hover:bg-[var(--surface-raised)] hover:text-sky-300"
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
                className="rounded-lg px-2 py-1 text-slate-300 transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            >
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              <span>All Portals</span>
            </button>
          </div>
        </div>

        {/* Sub-Guide Selector & Editorial Intro */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${activePortalMeta.accentBg}`}
                >
                  <PortalIcon portalId={activePortal} className="h-3 w-3" />
                  <span>{activePortalMeta.title}</span>
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-slate-300">
                  {activeSubGuide.badge}
                </span>
              </div>

              <h2 className="font-display mt-3 text-3xl tracking-wide text-slate-50 sm:text-4xl">
                {activeSubGuide.label}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                {activeSubGuide.tagline}
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs text-slate-300">
              <span className="font-semibold text-sky-300">
                {activeSubGuide.shelves.length}
              </span>{' '}
              structured chapters • Click any poster card to inspect diffs
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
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
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-slate-400 hover:border-[var(--border-hover)] hover:text-slate-200'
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
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 sm:p-6"
            >
              <div className="mb-5 flex flex-col gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-0.5 font-numeric text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                    {shelf.partLabel}
                  </span>
                  <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
                    {shelf.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {shelf.description}
                  </p>
                </div>
                <span className="shrink-0 font-numeric text-xs text-slate-400">
                  {shelf.nodes.length}{' '}
                  {shelf.nodes.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
                {shelf.nodes.map((node, index) => (
                  <div key={node.id} className="w-[260px] shrink-0 snap-start sm:w-auto">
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
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  const currentTourStep = TOUR_STEPS[tourStepIndex] ?? TOUR_STEPS[0];

  // =========================================================================
  // EDITORIAL LANDING PAGE (Default Guides Hub)
  // =========================================================================
  return (
    <div className="home-page space-y-8">
      {/* Hero Section with Artwork & Primary CTAs */}
      <section className="world-title-glow bg-corner-glow bg-halftone relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-8 lg:px-10 lg:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1 text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              Beginner-First DC Continuity Guide
            </span>

            <h1 className="font-display mt-4 text-4xl leading-none tracking-wide text-slate-50 uppercase sm:text-6xl">
              New to DC? Start here.
            </h1>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Spoiler-safe</span>
            </span>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Decode how DC Comics graphic novels connect to live-action films,
              animated series, and multiverse events—without spoilers or
              continuity homework.
            </p>

            {/* Primary CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/tracks"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--accent-gold-fill)] bg-[var(--accent-gold-fill)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] shadow-lg transition-opacity hover:opacity-90"
              >
                <Compass className="h-4 w-4" />
                <span>Start Beginner Track</span>
              </Link>

              <Link
                href="/explore"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-5 py-2.5 text-sm font-bold text-slate-100 transition-colors hover:border-[var(--border-hover)]"
              >
                <span>Explore the Universe</span>
                <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
              </Link>
            </div>

            {/* Quick Search Trigger */}
            <form
              onSubmit={handleQuickSearchSubmit}
              className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={quickQuery}
                  aria-label="Quick search stories"
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Quick search any comic, movie, series, or hero..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 focus:border-[var(--accent-gold)] focus:ring-1 focus:ring-[var(--accent-gold)]/40 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
              >
                <span>Search</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <HeroArt />
          </div>
        </div>
      </section>

      {!isTourDismissed && shieldIntroDismissed && currentTourStep && (
        <section
          aria-label="First-visit guided tour"
          className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Quick Tour · Step{' '}
              <span className="font-numeric">{currentTourStep.step}</span> of{' '}
              <span className="font-numeric">{TOUR_STEPS.length}</span>
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--text-primary)]">
                {currentTourStep.title}.
              </span>{' '}
              {currentTourStep.body}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {tourStepIndex > 0 && (
              <button
                type="button"
                onClick={() => setTourStepIndex((prev) => prev - 1)}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--border-hover)]"
              >
                Back
              </button>
            )}

            {tourStepIndex < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setTourStepIndex((prev) => prev + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-hover)]"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => writeOnboardingFlag(TOUR_STORAGE_KEY, true)}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-hover)]"
              >
                Done
              </button>
            )}

            <button
              type="button"
              onClick={() => writeOnboardingFlag(TOUR_STORAGE_KEY, true)}
              className="rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Live Stats Strip + Random Lore Discovery Button */}
      <section
        aria-label="Continuity statistics and random discovery"
        className="bg-halftone flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="grid w-full max-w-xl grid-cols-3 gap-3">
          <AnimatedCounter value={LORE_NODES.length} label="stories" />
          <AnimatedCounter value={adaptationCount} label="adaptations" />
          <AnimatedCounter value={CONNECTION_EDGES.length} label="connections" />
        </div>

        <button
          type="button"
          onClick={handleRandomLore}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] sm:min-h-0"
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>Random Lore</span>
        </button>
      </section>

      {/* Continue Where You Left Off (Visible when localStorage progress exists) */}
      {resumeContext && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]">
                <Play className="h-4 w-4" />
              </span>
              <div>
                <p className="font-numeric text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                  Continue Where You Left Off • {overallSummary.completed}/
                  {overallSummary.total} Track Steps ({overallSummary.percent}%)
                </p>
                <h2 className="mt-1 text-base font-bold text-slate-100 sm:text-lg">
                  {resumeContext.nextStepNode
                    ? `Next up in ${resumeContext.activeTrack?.title}: ${resumeContext.nextStepNode.title}`
                    : resumeContext.lastVisitedNode
                      ? `Last viewed: ${resumeContext.lastVisitedNode.title} (${resumeContext.lastVisitedNode.year})`
                      : 'Resume your DC Decoded journey'}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {resumeContext.lastVisitedNode && (
                <Link
                  href={`/node/${resumeContext.lastVisitedNode.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500/50"
                >
                  <span>Reopen {resumeContext.lastVisitedNode.title}</span>
                </Link>
              )}
              <Link
                href={
                  resumeContext.activeTrack
                    ? `/tracks?track=${encodeURIComponent(resumeContext.activeTrack.id)}`
                    : '/tracks'
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-hover)]"
              >
                <span>Resume Track</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* "Who are you?" Interactive 3-Card Router */}
      <section aria-label="Choose your starting persona" className="space-y-4">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-slate-100 sm:text-3xl">
            Who Are You?
          </h2>
          <p className="text-xs text-slate-400 sm:text-sm">
            Pick your starting background to get an instant curated shelf and
            best-fit route.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PERSONA_OPTIONS.map((persona) => {
            const isSelected = persona.id === selectedPersona;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => setSelectedPersona(persona.id)}
                aria-pressed={isSelected}
                className={`rounded-2xl border p-5 text-left transition-all ${
                  isSelected
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/10 shadow-lg ring-2 ring-[var(--accent-gold)]/35'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-hover)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-slate-50">
                    {persona.title}
                  </span>
                  {isSelected && (
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)] uppercase">
                      Recommended
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {persona.tagline}
                </p>
              </button>
            );
          })}
        </div>

        {/* Recommended Shelf Preview for Selected Persona */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                {activePersona.recommendationTitle}
              </p>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                {activePersona.recommendationDetail}
              </p>
            </div>
            <Link
              href={activePersona.ctaHref}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-sky-400/50 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 sm:self-auto"
            >
              <span>{activePersona.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
            {activePersonaNodes.map((node) => (
              <div key={node.id} className="w-[260px] shrink-0 snap-start sm:w-auto">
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
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section
        aria-label="How DC Decoded works"
        className="home-section-rhythm rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-8 sm:px-8 sm:py-10"
      >
        <h2 className="font-display text-2xl tracking-wide text-slate-100 sm:text-3xl">
          How It Works
        </h2>
        <div className="relative mt-7 grid grid-cols-1 items-start gap-8 md:grid-cols-3">
          <span
            aria-hidden="true"
            className="absolute top-7 right-[16.6667%] left-[16.6667%] hidden border-t border-[var(--border-hover)] md:block"
          />
          {[
            {
              numeral: '01',
              step: 'Pick a story',
              desc: 'Start with any movie, animated series, or comic arc via our Category Portals or Search.',
              accent: 'border-sky-500/35 bg-sky-500/10 text-sky-300',
              icon: Compass,
            },
            {
              numeral: '02',
              step: 'See how it changed',
              desc: 'Compare 5-dot Fidelity Scores, faithful comic beats, and screen deviations—with spoilers blurred.',
              accent: 'border-orange-500/35 bg-orange-500/10 text-orange-300',
              icon: BookOpen,
            },
            {
              numeral: '03',
              step: 'Follow a track',
              desc: 'Check off curated Beginner Tracks to build continuity confidence and unlock local badges.',
              accent: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
              icon: Route,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
            <div
              key={item.numeral}
              className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-4 md:flex md:flex-col md:items-center md:text-center"
            >
              <span
                className={`relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-full border ${item.accent}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-numeric text-xs font-bold tracking-wider text-[var(--text-muted)]">{item.numeral}</p>
                <h3 className="mt-1 text-sm font-bold text-[var(--text-primary)] sm:text-base">{item.step}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">{item.desc}</p>
              </div>
            </div>
          ); })}
        </div>
      </section>

      {/* Popular Starting Points */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
              Popular Starting Points
            </span>
            <h2 className="font-display mt-1 text-2xl tracking-wide text-slate-100">
              Batman Begins, Flashpoint &amp; All-Star Superman
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-sky-300 hover:text-sky-200 sm:self-auto"
          >
            <span>Browse all {LORE_NODES.length} entries</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid auto-rows-fr grid-cols-1 gap-5 overflow-x-auto pb-2 md:grid-cols-3 md:overflow-visible">
          {popularStartingNodes.map((node) => (
            <div key={node.id} className="min-w-0">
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
            </div>
          ))}
        </div>
      </section>

      {/* 3 Main Category Portals */}
      <section aria-label="Main guide portals">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-slate-100 sm:text-3xl">
              Choose Your Entry Portal
            </h2>
            <p className="text-xs text-slate-400 sm:text-sm">
              Every portal opens a structured, numbered chaptered guide instead
              of an unfiltered database dump.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PORTAL_CARDS.map((portal, portalIndex) => {
            const portalNodeIds =
              portal.id === 'universes'
                ? ['superman-2025', 'batman-begins-2005', 'the-batman-2022']
                : portal.id === 'comics'
                  ? ['flashpoint-comic', 'watchmen-1986-comic', 'kingdom-come']
                  : ['all-star-superman', 'the-flash-2023', 'the-batman-2022'];
            const portalNodes = portalNodeIds
              .map((id) => nodeMap.get(id))
              .filter((node): node is LoreNode => Boolean(node));
            const portalWorld = portalNodes[0]
              ? resolveWorld(portalNodes[0])
              : resolveWorld(LORE_NODES[0]);
            return (
              <button
                key={portal.id}
                type="button"
                onClick={() => handleOpenPortal(portal.id)}
                className="home-portal-tile group relative min-h-[320px] overflow-hidden rounded-2xl border border-[var(--border)] text-left shadow-lg"
                style={{ '--portal-world': portalWorld.dark['--world-primary'] } as CSSProperties}
              >
                <WorldMotif world={portalWorld} className="absolute inset-0 h-full w-full opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/15" />
                <div className="relative z-10 flex min-h-[320px] flex-col justify-between p-6">
                  <div className="flex items-start justify-between">
                    <span className="font-numeric text-3xl font-bold tabular-nums text-white/70">
                      0{portalIndex + 1}
                    </span>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/25 text-white">
                      <PortalIcon portalId={portal.id} className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="portal-poster-collage" aria-hidden="true">
                      {portalNodes.slice(0, 3).map((node, index) => (
                        <div key={node.id} className={`portal-poster portal-poster--${index + 1}`}>
                          <PosterImage node={node} width={342} sizes="96px" showSkeleton className="h-full w-full object-cover" />
                        </div>
                      ))}
                    </div>
                    <h3 className="font-display mt-5 text-2xl tracking-wide text-white uppercase">
                      {portal.title}
                    </h3>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {portal.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {portal.highlights.slice(0, 3).map((item) => (
                        <span key={item} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
                          <PortalIcon portalId={portal.id} className="h-3.5 w-3.5 text-slate-300" />
                          {item}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 inline-flex items-center gap-2 border-t border-white/20 pt-4 text-xs font-bold text-white">
                      <span>Open Chaptered Guide</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
