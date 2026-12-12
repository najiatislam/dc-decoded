'use client';

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  Eye,
  Film,
  Home,
  Layers,
  Lock,
  Play,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useAppShell } from '@/components/AppShell';
import LoreCard, { getNodeFidelityBadge } from '@/components/LoreCard';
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
const SPOILER_PROMPT_STORAGE_KEY = 'dc-decoded-spoiler-prompt-done';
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
    if (
      event.key === null ||
      event.key === TOUR_STORAGE_KEY ||
      event.key === SPOILER_PROMPT_STORAGE_KEY
    ) {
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

function MultiverseHeroArt() {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full max-w-[340px] select-none"
    >
      <defs>
        <radialGradient id="portalGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.35" />
          <stop offset="65%" stopColor="#EAB308" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Multiverse glow */}
      <circle cx="180" cy="140" r="128" fill="url(#portalGlow)" />

      {/* Concentric Multiverse Orbital Rings */}
      <circle
        cx="180"
        cy="140"
        r="110"
        stroke="#2563EB"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeDasharray="10 6"
      />
      <circle
        cx="180"
        cy="140"
        r="82"
        stroke="#EAB308"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeDasharray="18 5"
      />
      <ellipse
        cx="180"
        cy="140"
        rx="126"
        ry="42"
        transform="rotate(-20 180 140)"
        stroke="#10B981"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />

      {/* Abstract Gotham / Metropolis Geometric Skyline Silhouettes */}
      <path
        d="M52 222V165H76V138H96V222H52Z"
        fill="#1E293B"
        fillOpacity="0.85"
      />
      <path
        d="M254 222V148H278V122H302V222H254Z"
        fill="#1E293B"
        fillOpacity="0.85"
      />

      {/* Original Abstract Hero Cape & Crest Silhouette (Zero copyrighted emblems) */}
      <path
        d="M180 54L154 114L114 214L180 192L246 214L206 114L180 54Z"
        fill="#0F172A"
        stroke="#2563EB"
        strokeWidth="2"
      />
      <circle cx="180" cy="70" r="14" fill="#EAB308" fillOpacity="0.9" />
      <path
        d="M150 112C162 128 198 128 210 112L232 198L180 180L128 198L150 112Z"
        fill="#2563EB"
        fillOpacity="0.28"
      />

      {/* Speed-Arc & Cosmic Nodes */}
      <path
        d="M84 94L138 112L116 130L156 146"
        stroke="#EAB308"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="84" cy="94" r="4" fill="#EAB308" />
      <circle cx="276" cy="92" r="5" fill="#8B5CF6" />
      <circle cx="102" cy="196" r="4.5" fill="#10B981" />
      <circle cx="260" cy="186" r="4" fill="#38BDF8" />
    </svg>
  );
}

export default function EditorialHub({
  selectedNodeId,
  onSelectNode,
  onQuickSearchToExplorer,
}: EditorialHubProps) {
  const { spoilerShield, setSpoilerShield, showToast } = useAppShell();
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

  const isSpoilerPromptDone = useSyncExternalStore(
    subscribeOnboarding,
    () => readBoolStorage(SPOILER_PROMPT_STORAGE_KEY),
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

              <h2 className="font-display mt-3 text-3xl tracking-wide text-slate-50 sm:text-4xl">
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

  const currentTourStep = TOUR_STEPS[tourStepIndex] ?? TOUR_STEPS[0];

  // =========================================================================
  // EDITORIAL LANDING PAGE (Default Guides Hub)
  // =========================================================================
  return (
    <div className="space-y-8">
      {/* Initial Spoiler Shield Prompt Banner */}
      {!isSpoilerPromptDone && (
        <section
          aria-label="Initial spoiler shield preference"
          className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-4 shadow-lg"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-100 sm:text-sm">
                  Spoiler Shield is currently{' '}
                  {spoilerShield ? 'ON' : 'OFF'} — want to keep story endings
                  hidden?
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Endings stay blurred until you click them. You can toggle this
                  anytime from the top bar.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSpoilerShield(true);
                  writeOnboardingFlag(SPOILER_PROMPT_STORAGE_KEY, true);
                  showToast('Spoiler Shield kept ON', 'success');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Keep Hidden</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSpoilerShield(false);
                  writeOnboardingFlag(SPOILER_PROMPT_STORAGE_KEY, true);
                  showToast('Spoiler Shield turned OFF', 'info');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#111827] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-amber-400/50 hover:text-amber-200"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Show Endings</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  writeOnboardingFlag(SPOILER_PROMPT_STORAGE_KEY, true)
                }
                aria-label="Dismiss spoiler prompt"
                className="rounded-lg p-1.5 text-slate-400 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Hero Section with Custom SVG Collage & Primary CTAs */}
      <section className="relative overflow-hidden rounded-3xl border border-[#1E293B] bg-gradient-to-br from-[#111A2E] via-[#111827] to-[#090D16] p-6 shadow-2xl sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[var(--accent-gold)] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Beginner-First DC Continuity Guide
            </span>

            <h1 className="font-display mt-4 text-4xl leading-none tracking-wide text-slate-50 sm:text-6xl">
              New to DC? Start here.
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Decode how DC Comics graphic novels connect to live-action films,
              animated series, and multiverse events—without spoilers or
              continuity homework.
            </p>

            {/* Primary CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/tracks"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--accent-blue)] bg-[var(--accent-blue)] px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-opacity hover:opacity-90"
              >
                <Compass className="h-4 w-4" />
                <span>Start Beginner Track</span>
              </Link>

              <Link
                href="/explore"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1E293B] bg-[#090D16]/90 px-5 py-2.5 text-sm font-bold text-slate-100 transition-colors hover:border-[var(--accent-gold)]"
              >
                <span>Explore the Universe</span>
                <ArrowRight className="h-4 w-4 text-[var(--accent-gold)]" />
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
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Quick search any comic, movie, series, or hero..."
                  className="w-full rounded-xl border border-[#1E293B] bg-[#090D16]/90 py-2.5 pr-4 pl-10 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500/60 focus:ring-1 focus:ring-sky-500/40 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-sky-400/50 bg-sky-500/15 px-4 py-2.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25"
              >
                <span>Search</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <MultiverseHeroArt />
          </div>
        </div>
      </section>

      {/* Live Stats Strip + Random Lore Discovery Button */}
      <section
        aria-label="Continuity statistics and random discovery"
        className="flex flex-col gap-3 rounded-2xl border border-[#1E293B] bg-[#111827] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs font-semibold text-slate-200 sm:text-sm">
          <span className="text-sky-300">{LORE_NODES.length} stories</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="text-amber-300">{adaptationCount} adaptations</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="text-emerald-300">
            {CONNECTION_EDGES.length} connections
          </span>
        </div>

        <button
          type="button"
          onClick={handleRandomLore}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--accent-gold)]/45 bg-[var(--accent-gold)]/10 px-4 py-2 text-xs font-bold text-[var(--accent-gold)] transition-colors hover:bg-[var(--accent-gold)]/20 sm:min-h-0"
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>Random Lore</span>
        </button>
      </section>

      {/* Dismissible First-Visit 3-Step Tooltip Tour */}
      {!isTourDismissed && currentTourStep && (
        <section
          aria-label="First-visit guided tour"
          className="rounded-2xl border border-sky-500/40 bg-sky-950/20 p-5 shadow-lg"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-sky-400/40 bg-sky-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-sky-300 uppercase">
                  Quick Tour • Step {currentTourStep.step} of{' '}
                  {TOUR_STEPS.length}
                </span>
              </div>
              <h2 className="mt-2 text-base font-bold text-slate-100">
                {currentTourStep.title}
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                {currentTourStep.body}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {tourStepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setTourStepIndex((prev) => prev - 1)}
                  className="rounded-xl border border-[#1E293B] bg-[#111827] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-600"
                >
                  Back
                </button>
              )}

              {tourStepIndex < TOUR_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setTourStepIndex((prev) => prev + 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3.5 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/30"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => writeOnboardingFlag(TOUR_STORAGE_KEY, true)}
                  className="rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
                >
                  Got It
                </button>
              )}

              <button
                type="button"
                onClick={() => writeOnboardingFlag(TOUR_STORAGE_KEY, true)}
                className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Skip tour
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Continue Where You Left Off (Visible when localStorage progress exists) */}
      {resumeContext && (
        <section className="rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-950/35 via-[#111827] to-[#090D16] p-5 shadow-lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/45 bg-emerald-500/20 text-emerald-300">
                <Play className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#090D16] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500/50"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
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
                    ? 'border-[var(--accent-blue)] bg-sky-500/10 shadow-lg ring-2 ring-[var(--accent-blue)]/35'
                    : 'border-[#1E293B] bg-[#111827] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-slate-50">
                    {persona.title}
                  </span>
                  {isSelected && (
                    <span className="rounded-full bg-[var(--accent-blue)]/20 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 uppercase">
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
        <div className="rounded-2xl border border-[#1E293B] bg-[#0C1220] p-5 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 border-b border-[#1E293B] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[var(--accent-gold)] uppercase">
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activePersonaNodes.map((node) => (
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
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section
        aria-label="How DC Decoded works"
        className="rounded-2xl border border-[#1E293B] bg-[#111827] p-5 sm:p-6"
      >
        <h2 className="font-display text-2xl tracking-wide text-slate-100 sm:text-3xl">
          How It Works
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              step: '1. Pick a story',
              desc: 'Start with any movie, animated series, or comic arc via our Category Portals or Search.',
              accent: 'text-sky-300 border-sky-500/35 bg-sky-500/10',
            },
            {
              step: '2. See how it changed',
              desc: 'Compare 5-dot Fidelity Scores, faithful comic beats, and screen deviations—with spoilers blurred.',
              accent: 'text-amber-300 border-amber-500/35 bg-amber-500/10',
            },
            {
              step: '3. Follow a track',
              desc: 'Check off curated Beginner Tracks to build continuity confidence and unlock local badges.',
              accent: 'text-emerald-300 border-emerald-500/35 bg-emerald-500/10',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#1E293B] bg-[#090D16]/80 p-4"
            >
              <span
                className={`inline-block rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${item.accent}`}
              >
                {item.step}
              </span>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Starting Points */}
      <section className="rounded-2xl border border-[#1E293B] bg-[#0C1220] p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 border-b border-[#1E293B] pb-4 sm:flex-row sm:items-center sm:justify-between">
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularStartingNodes.map((node) => (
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
          {PORTAL_CARDS.map((portal) => (
            <button
              key={portal.id}
              type="button"
              onClick={() => handleOpenPortal(portal.id)}
              className={`group flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#111827] p-6 text-left shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[var(--surface-raised)] ${portal.accentBorder}`}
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

                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-slate-50 group-hover:text-sky-300">
                  {portal.title}
                </h3>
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
    </div>
  );
}
