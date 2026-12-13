'use client';

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  ViewTransition,
} from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Home,
  Info,
  Lock,
  Share2,
  Sparkles,
  Tv,
  Users,
} from 'lucide-react';
import { useAppShell } from '@/components/AppShell';
import {
  MEDIUM_BADGE_STYLES,
  RELATION_META,
} from '@/components/NodeInspector';
import { GLOSSARY_TERMS } from '@/data/glossary';
import WorldMotif from '@/components/WorldMotif';
import PosterImage from '@/components/PosterImage';
import TmdbBackdrop from '@/components/TmdbBackdrop';
import TmdbMark from '@/components/TmdbMark';
import { resolveWorld } from '@/lib/worlds';
import { recordLastVisitedNode } from '@/lib/progressStore';
import type { ConnectionEdge, GlossaryTerm, LoreNode, MediumType } from '@/types/lore';

interface NodeDetailClientProps {
  node: LoreNode;
  allNodes: LoreNode[];
  edges: ConnectionEdge[];
}

const BOOKMARKS_KEY = 'dc-decoded-bookmarks';
const EMPTY_BOOKMARKS: Record<string, boolean> = {};
let cachedRawBookmarks: string | null = null;
let cachedParsedBookmarks: Record<string, boolean> = EMPTY_BOOKMARKS;
const bookmarkListeners = new Set<() => void>();

function getBookmarksSnapshot(): Record<string, boolean> {
  if (typeof window === 'undefined') return EMPTY_BOOKMARKS;
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (raw === cachedRawBookmarks) return cachedParsedBookmarks;
    cachedRawBookmarks = raw;
    if (!raw) {
      cachedParsedBookmarks = EMPTY_BOOKMARKS;
      return cachedParsedBookmarks;
    }
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const sanitized: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'boolean') sanitized[k] = v;
      }
      cachedParsedBookmarks = sanitized;
    } else {
      cachedParsedBookmarks = EMPTY_BOOKMARKS;
    }
    return cachedParsedBookmarks;
  } catch {
    return EMPTY_BOOKMARKS;
  }
}

function getServerBookmarksSnapshot(): Record<string, boolean> {
  return EMPTY_BOOKMARKS;
}

function subscribeBookmarks(callback: () => void): () => void {
  bookmarkListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === BOOKMARKS_KEY) {
      cachedRawBookmarks = null;
      callback();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    bookmarkListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function toggleBookmarkInStorage(nodeId: string) {
  if (typeof window === 'undefined') return;
  const current = getBookmarksSnapshot();
  const next = { ...current };
  if (next[nodeId]) {
    delete next[nodeId];
  } else {
    next[nodeId] = true;
  }
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(BOOKMARKS_KEY, serialized);
    cachedRawBookmarks = serialized;
    cachedParsedBookmarks = next;
    for (const listener of bookmarkListeners) {
      listener();
    }
  } catch {
    // Ignore storage quota/privacy errors
  }
}

const FIDELITY_SCALE_EXPLANATIONS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: '1/5 — Multiversal Hinge: Shares a continuity pivot or concept while telling a largely independent story.',
  2: '2/5 — Loose Remix: Borrows iconic imagery or a core premise while heavily rewriting characters and plot.',
  3: '3/5 — Shared Core DNA: Preserves the central conflict, tone, or character arc while updating setting and villains.',
  4: '4/5 — Strong Adaptation: Faithfully captures major story beats, themes, and key supporting cast with light streamlining.',
  5: '5/5 — Beat-for-Beat / Direct Canon: Closely mirrors the source material or continues direct canonical continuity.',
};

function MediumGlyph({
  medium,
  className,
}: {
  medium: MediumType;
  className?: string;
}) {
  switch (medium) {
    case 'Comic Arc':
      return <BookOpen className={className} />;
    case 'Live-Action Film':
    case 'Animated Film':
      return <Film className={className} />;
    case 'Live-Action Series':
    case 'Animated Series':
      return <Tv className={className} />;
  }
}

function getWhereToReadOrWatch(node: LoreNode): {
  heading: string;
  channels: string[];
  beginnerTip: string;
} {
  if (node.medium === 'Comic Arc') {
    return {
      heading: 'Where to Read',
      channels: [
        'DC Universe Infinite (digital subscription catalog)',
        'Collected paperback / hardcover graphic novel editions at local comic shops & libraries',
        'Digital comic storefronts (Kindle / Comixology / Apple Books)',
      ],
      beginnerTip:
        'Look for the collected trade paperback or Deluxe Edition so you get the full arc in one book without tracking single issues.',
    };
  }

  if (node.universe === 'Arrowverse') {
    return {
      heading: 'Where to Watch',
      channels: [
        'Major subscription streaming libraries carrying The CW DC catalog (region-dependent, e.g., Netflix / Max)',
        'Digital purchase per season or episode (Apple TV, Prime Video, Google TV)',
        'Complete Series Blu-ray / DVD box sets',
      ],
      beginnerTip:
        'For Crisis on Infinite Earths (2019), watch all 5 crossover parts in broadcast order across Supergirl, Batwoman, The Flash, Arrow, and Legends of Tomorrow.',
    };
  }

  return {
    heading: 'Where to Watch',
    channels: [
      'Max (primary streaming home for DC Studios, DCEU, Nolanverse, and DCAU titles in supported regions)',
      'Digital rental or purchase (Apple TV, Prime Video, YouTube Movies)',
      '4K UHD / Blu-ray physical editions with commentary and extras',
    ],
    beginnerTip:
      node.canonStatus === 'Elseworlds'
        ? 'This standalone story is ready to watch without watching any prior DC movies.'
        : `Part of ${node.universe} continuity—check the "Read & Watch Next" shelf below for the cleanest follow-up.`,
  };
}

export default function NodeDetailClient({
  node,
  allNodes,
  edges,
}: NodeDetailClientProps) {
  const { spoilerShield, openGlossaryDrawer, showToast } = useAppShell();

  useEffect(() => {
    recordLastVisitedNode(node.id);
  }, [node.id]);
  const [spoilerRevealed, setSpoilerRevealed] = useState(false);
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);
  const [selectedFidelityLevel, setSelectedFidelityLevel] = useState<
    Record<string, 1 | 2 | 3 | 4 | 5>
  >({});
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied' | 'shared'>(
    'idle'
  );

  const bookmarksMap = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getServerBookmarksSnapshot
  );
  const isBookmarked = Boolean(bookmarksMap[node.id]);

  const nodeMap = useMemo(
    () => new Map(allNodes.map((item) => [item.id, item])),
    [allNodes]
  );

  const incomingConnections = useMemo(
    () =>
      edges
        .filter((edge) => edge.targetId === node.id)
        .map((edge) => ({ edge, otherNode: nodeMap.get(edge.sourceId) }))
        .filter(
          (item): item is { edge: ConnectionEdge; otherNode: LoreNode } =>
            Boolean(item.otherNode)
        ),
    [edges, node.id, nodeMap]
  );

  const outgoingConnections = useMemo(
    () =>
      edges
        .filter((edge) => edge.sourceId === node.id)
        .map((edge) => ({ edge, otherNode: nodeMap.get(edge.targetId) }))
        .filter(
          (item): item is { edge: ConnectionEdge; otherNode: LoreNode } =>
            Boolean(item.otherNode)
        ),
    [edges, node.id, nodeMap]
  );

  const allConnections = useMemo(
    () => [
      ...incomingConnections.map((item) => ({
        ...item,
        direction: 'incoming' as const,
      })),
      ...outgoingConnections.map((item) => ({
        ...item,
        direction: 'outgoing' as const,
      })),
    ],
    [incomingConnections, outgoingConnections]
  );

  const linkedGlossary = useMemo(
    () =>
      node.glossaryTerms
        .map((key) =>
          GLOSSARY_TERMS.find(
            (term) =>
              term.id === key || term.term.toLowerCase() === key.toLowerCase()
          )
        )
        .filter((term): term is GlossaryTerm => Boolean(term)),
    [node.glossaryTerms]
  );

  const recommendations = useMemo(() => {
    const seen = new Set<string>([node.id]);
    const list: Array<{ node: LoreNode; reason: string }> = [];

    for (const { edge, otherNode } of outgoingConnections) {
      if (!seen.has(otherNode.id)) {
        seen.add(otherNode.id);
        list.push({
          node: otherNode,
          reason: RELATION_META[edge.relationType].label,
        });
      }
    }

    for (const { otherNode } of incomingConnections) {
      if (!seen.has(otherNode.id)) {
        seen.add(otherNode.id);
        list.push({
          node: otherNode,
          reason: 'Source Inspiration',
        });
      }
    }

    for (const candidate of allNodes) {
      if (list.length >= 4) break;
      if (seen.has(candidate.id)) continue;
      if (candidate.universe === node.universe) {
        seen.add(candidate.id);
        list.push({
          node: candidate,
          reason: `Same Universe (${node.universe})`,
        });
      }
    }

    return list.slice(0, 4);
  }, [allNodes, incomingConnections, node.id, node.universe, outgoingConnections]);

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${node.title} (${node.year}) — DC Decoded`,
          text: node.beginnerSummary,
          url: shareUrl,
        });
        setShareFeedback('shared');
        showToast(`Shared ${node.title}`, 'success');
        window.setTimeout(() => setShareFeedback('idle'), 2200);
        return;
      } catch {
        // User cancelled or Web Share unavailable; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback('copied');
      showToast('Story link copied to clipboard', 'success');
      window.setTimeout(() => setShareFeedback('idle'), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
  const world = resolveWorld(node);
  const showCanonStatus = !(
    node.canonStatus === 'Elseworlds' &&
    node.universe === 'Elseworlds / Standalone'
  );
  const isSpoilerVisible = !spoilerShield || spoilerRevealed;
  const whereGuide = getWhereToReadOrWatch(node);

  return (
    <div className="space-y-8">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:bg-[var(--surface)] hover:text-[var(--accent-blue)]"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Home</span>
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-60" />
        <Link
          href={`/explore?medium=${encodeURIComponent(node.medium)}`}
          className="rounded-lg px-2 py-1 transition-colors hover:bg-[var(--surface)] hover:text-[var(--accent-blue)]"
        >
          {node.medium}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-60" />
        <span className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--text-primary)]">
          {node.title}
        </span>
      </nav>

      {/* Hero Header */}
      <header
        className={`node-world-hero node-world-hero--${world.id} relative overflow-hidden border-y border-[var(--border)] shadow-xl`}
      >
        <div className="node-world-hero__art" aria-hidden="true">
          <TmdbBackdrop nodeId={node.id} />
          <ViewTransition
            name="world-backdrop"
            share="auto"
            enter="auto"
            default="none"
          >
            <WorldMotif world={world} className="node-world-hero__artwork" />
          </ViewTransition>
        </div>
        <div className="node-world-hero__content flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="order-first flex shrink-0 items-start lg:order-none">
            <div className="relative h-auto w-28 overflow-hidden rounded-xl border border-[var(--border)] shadow-2xl sm:w-36 lg:w-44">
              <div className="aspect-[2/3]">
                <PosterImage
                  node={node}
                  width={500}
                  sizes="(max-width: 640px) 112px, (max-width: 1024px) 144px, 176px"
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <p className="mt-2 flex max-w-44 flex-wrap items-center gap-1.5 text-[9px] leading-tight text-[var(--text-muted)]">
              <TmdbMark className="h-3 w-12 shrink-0" />
              <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
            </p>
            {node.medium === 'Comic Arc' && (
              <p className="mt-2 max-w-44 text-[9px] leading-tight text-[var(--text-muted)]">
                Comic covers via Open Library (openlibrary.org). Cover art belongs to its respective publishers.
              </p>
            )}
          </div>
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${mediumStyle.badge}`}
              >
                <MediumGlyph
                  medium={node.medium}
                  className={`h-3.5 w-3.5 ${mediumStyle.icon}`}
                />
                <span>{node.medium}</span>
              </span>

              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]">
                {node.universe}
              </span>
            </div>

            <h1 className="font-display mt-4 text-4xl leading-none tracking-wide text-[var(--text-primary)] sm:text-5xl">
              {node.title}{' '}
              <span className="font-numeric text-2xl text-[var(--text-secondary)] sm:text-3xl">
                ({node.year})
              </span>
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
              {node.beginnerSummary}
            </p>
          </div>

          {/* Share & Bookmark Actions */}
          <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]"
            >
              {shareFeedback === 'idle' ? (
                <>
                  <Share2 className="h-4 w-4 text-[var(--accent-blue)]" />
                  <span>Share</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>
                    {shareFeedback === 'copied' ? 'Link Copied!' : 'Shared!'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                const nextBookmarked = !isBookmarked;
                toggleBookmarkInStorage(node.id);
                showToast(
                  nextBookmarked
                    ? `Bookmarked "${node.title}"`
                    : `Removed "${node.title}" from bookmarks`,
                  nextBookmarked ? 'gold' : 'info'
                );
              }}
              aria-pressed={isBookmarked}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                isBookmarked
                  ? 'border-[var(--accent-gold)]/60 bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]'
                  : 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
              />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content + Key Facts Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Columns: Deep Lore, Glossary Tooltips, Spoiler Ending */}
        <div className="space-y-6 lg:col-span-8">
          {/* Deep Lore Breakdown */}
          <section className="node-continuity-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <h2 className="font-display text-2xl tracking-wide text-[var(--text-primary)]">
              Continuity Breakdown
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              {node.deepLoreBreakdown}
            </p>
          </section>

          {/* Inline Glossary Term Hover / Tap Tooltips */}
          {linkedGlossary.length > 0 && (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
                  <BookOpen className="h-4 w-4 text-[var(--accent-blue)]" />
                  <span>Inline Glossary Terms (Hover or Tap)</span>
                </h2>
                <Link
                  href="/glossary"
                  className="text-xs font-semibold text-[var(--accent-blue)] hover:underline"
                >
                  Open full glossary →
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {linkedGlossary.map((term) => {
                  const isTooltipOpen = activeTooltipId === term.id;
                  return (
                    <div
                      key={term.id}
                      className="group relative"
                      onMouseLeave={() => {
                        if (isTooltipOpen) setActiveTooltipId(null);
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTooltipId((prev) =>
                            prev === term.id ? null : term.id
                          )
                        }
                        aria-expanded={isTooltipOpen}
                        className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
                      >
                        <Info className="h-3.5 w-3.5" />
                        <span>{term.term}</span>
                      </button>

                      {/* Hover / Focus / Tap Tooltip Card */}
                      <div
                        role="tooltip"
                        className={`node-glossary-tooltip absolute bottom-full left-0 z-30 mb-2 w-72 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5 text-left shadow-2xl transition-all sm:w-80 ${
                          isTooltipOpen
                            ? 'pointer-events-auto opacity-100'
                            : 'pointer-events-none opacity-0 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100'
                        }`}
                      >
                        <p className="text-xs font-bold text-[var(--text-primary)]">
                          {term.term}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                          {term.shortDefinition}
                        </p>
                        <p className="mt-2 border-t border-[var(--border)] pt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          <strong>Why it matters: </strong>
                          {term.whyItMattersForBeginners}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => openGlossaryDrawer(term.id)}
                            className="text-[11px] font-semibold text-[var(--accent-blue)] hover:underline"
                          >
                            Open in Drawer
                          </button>
                          <Link
                            href={`/glossary#${term.id}`}
                            className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            View on Glossary page →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Spoiler-Protected Ending */}
          <section className="node-spoiler-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[var(--world-glow)]" />
                <h2 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
                  Spoiler-Protected Ending
                </h2>
              </div>

              {spoilerShield && (
                <button
                  type="button"
                  onClick={() => setSpoilerRevealed((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--world-primary)]/45 bg-[var(--surface-raised)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--world-glow)]"
                >
                  {isSpoilerVisible ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Reveal</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div
              onClick={() => {
                if (spoilerShield && !isSpoilerVisible) {
                  setSpoilerRevealed(true);
                }
              }}
              role={spoilerShield && !isSpoilerVisible ? 'button' : undefined}
              tabIndex={spoilerShield && !isSpoilerVisible ? 0 : undefined}
              onKeyDown={(event) => {
                if (
                  spoilerShield &&
                  !isSpoilerVisible &&
                  (event.key === 'Enter' || event.key === ' ')
                ) {
                  event.preventDefault();
                  setSpoilerRevealed(true);
                }
              }}
              className={`mt-3 rounded-xl p-2 transition-all ${
                spoilerShield && !isSpoilerVisible
                  ? 'cursor-pointer select-none hover:bg-[var(--world-primary)]/5'
                  : ''
              }`}
            >
              <p
                aria-hidden={!isSpoilerVisible}
                className={`text-sm leading-relaxed text-[var(--text-primary)] transition-all duration-200 ${
                  isSpoilerVisible ? 'blur-none' : 'blur-sm'
                }`}
              >
                {node.spoilerEnding}
              </p>

              {spoilerShield && !isSpoilerVisible && (
                <div className="mt-3 flex justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--world-primary)]/45 bg-[var(--surface-subtle)] px-3.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
                    <Eye className="h-3.5 w-3.5" />
                    Click to reveal ending (Spoiler Shield ON)
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Key Facts & Where to Read/Watch */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Key Facts */}
          <section className="node-key-facts rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-display text-xl tracking-wide text-[var(--text-primary)]">
              Key Facts
            </h2>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                <dt className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-muted)]">
                  <Calendar className="h-3.5 w-3.5" />
                  Release Year
                </dt>
                <dd className="font-numeric font-bold text-[var(--text-primary)]">
                  {node.year}
                </dd>
              </div>

              {showCanonStatus && (
                <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                  <dt className="font-semibold text-[var(--text-muted)]">
                    Canon Status
                  </dt>
                  <dd className="font-semibold text-[var(--text-primary)]">
                    {node.canonStatus}
                  </dd>
                </div>
              )}

              <div className="border-b border-[var(--border)] pb-2.5">
                <dt className="font-semibold text-[var(--text-muted)]">
                  Creators
                </dt>
                <dd className="mt-1 font-medium text-[var(--text-primary)]">
                  {node.creators.join(', ')}
                </dd>
              </div>

              <div>
                <dt className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-muted)]">
                  <Users className="h-3.5 w-3.5" />
                  Key Characters
                </dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {node.keyCharacters.map((character) => (
                    <span
                      key={character}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)]"
                    >
                      {character}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </section>

          {/* Where to Read / Watch Guidance */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-display text-xl tracking-wide text-[var(--text-primary)]">
              {whereGuide.heading}
            </h2>
            <ul className="mt-3 space-y-2">
              {whereGuide.channels.map((channel) => (
                <li
                  key={channel}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-muted)]"
                >
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" />
                  <span>{channel}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3 text-xs leading-relaxed text-[var(--text-muted)]">
              <p className="font-bold text-[var(--text-secondary)]">
                Beginner Tip
              </p>
              <p className="mt-1">{whereGuide.beginnerTip}</p>
            </div>
          </section>
        </aside>
      </div>

      {/* Mini Neighbor Connection Graph */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-[var(--text-primary)]">
              Neighbor Connection Graph
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Direct incoming inspirations and outgoing adaptations or sequels.
            </p>
          </div>
          <Link
            href={`/explore?node=${encodeURIComponent(node.id)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)]"
          >
            <span>Open in Full Graph</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 items-center gap-4 lg:grid-cols-3">
          {/* Incoming Sources */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
              Incoming Sources ({incomingConnections.length})
            </p>
            {incomingConnections.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-xs text-[var(--text-muted)]">
                Original starting point — no incoming sources.
              </div>
            ) : (
              incomingConnections.map(({ edge, otherNode }) => (
                <Link
                  key={edge.id}
                  href={`/node/${otherNode.id}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3 transition-colors hover:border-[var(--accent-blue)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {otherNode.title} ({otherNode.year})
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {RELATION_META[edge.relationType].label} •{' '}
                      {edge.fidelityScore}/5
                    </p>
                  </div>
                  <ArrowDownLeft className="h-4 w-4 shrink-0 text-sky-400" />
                </Link>
              ))
            )}
          </div>

          {/* Center Current Node */}
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[var(--accent-blue)] bg-[var(--accent-blue)]/10 p-5 text-center shadow-lg">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${mediumStyle.badge}`}
            >
              <MediumGlyph
                medium={node.medium}
                className={`h-3 w-3 ${mediumStyle.icon}`}
              />
              <span>{node.medium}</span>
            </span>
            <p className="font-display mt-2 text-2xl tracking-wide text-[var(--text-primary)]">
              {node.title}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              <span className="font-numeric">{node.year}</span> • {node.universe}
            </p>
          </div>

          {/* Outgoing Connections */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
              Outgoing Adaptations &amp; Sequels ({outgoingConnections.length})
            </p>
            {outgoingConnections.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-xs text-[var(--text-muted)]">
                Latest endpoint in this continuity branch.
              </div>
            ) : (
              outgoingConnections.map(({ edge, otherNode }) => (
                <Link
                  key={edge.id}
                  href={`/node/${otherNode.id}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3 transition-colors hover:border-[var(--accent-gold)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {otherNode.title} ({otherNode.year})
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {RELATION_META[edge.relationType].label} •{' '}
                      {edge.fidelityScore}/5
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Interactive 5-Dot Fidelity Meter & Side-by-Side Faithful vs. Changed */}
      {allConnections.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-[var(--text-primary)]">
              Comic vs. Screen Fidelity Breakdown
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Click any dot on the 5-dot Fidelity Meter to inspect what each
              score level means, and compare what stayed faithful versus what
              changed.
            </p>
          </div>

          <div className="space-y-4">
            {allConnections.map(({ edge, otherNode, direction }) => {
              const rel = RELATION_META[edge.relationType];
              const activeLevel =
                selectedFidelityLevel[edge.id] ?? edge.fidelityScore;

              return (
                <article
                  key={edge.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${rel.badge}`}
                        >
                          {rel.label}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">
                          {direction === 'incoming'
                            ? 'Adapted / Inspired From'
                            : 'Leads Into / Adapted As'}
                        </span>
                      </div>
                      <Link
                        href={`/node/${otherNode.id}`}
                        className="mt-1.5 inline-flex items-center gap-1.5 text-lg font-bold text-[var(--text-primary)] hover:text-[var(--accent-blue)]"
                      >
                        <span>
                          {otherNode.title} ({otherNode.year})
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>

                    {/* Interactive 5-dot Fidelity Meter */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                          Interactive Fidelity Meter
                        </span>
                        <div className="flex items-center gap-1.5">
                          {([1, 2, 3, 4, 5] as const).map((dot) => {
                            const isEdgeFilled = dot <= edge.fidelityScore;
                            const isSelectedDot = dot === activeLevel;
                            return (
                              <button
                                key={dot}
                                type="button"
                                onClick={() =>
                                  setSelectedFidelityLevel((prev) => ({
                                    ...prev,
                                    [edge.id]: dot,
                                  }))
                                }
                                aria-label={`Inspect fidelity level ${dot} of 5`}
                                className={`h-3.5 w-3.5 rounded-full transition-transform hover:scale-110 ${
                                  isEdgeFilled
                                    ? edge.fidelityScore >= 4
                                      ? 'bg-emerald-400'
                                      : edge.fidelityScore === 3
                                        ? 'bg-sky-400'
                                        : 'bg-slate-400'
                                    : 'bg-[var(--border-hover)]'
                                } ${
                                  isSelectedDot
                                    ? 'ring-2 ring-[var(--accent-gold)] ring-offset-2 ring-offset-[var(--surface-raised)]'
                                    : ''
                                }`}
                              />
                            );
                          })}
                          <span className="ml-1 font-numeric text-xs font-bold text-[var(--text-primary)]">
                            {edge.fidelityScore}/5
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 max-w-xs text-[11px] leading-snug text-[var(--text-muted)]">
                        {FIDELITY_SCALE_EXPLANATIONS[activeLevel]}
                      </p>
                    </div>
                  </div>

                  {/* Side-by-side Faithful vs. Changed Columns */}
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                      <h3 className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
                        What Stayed Faithful
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {edge.whatStayedFaithful.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-primary)]"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4">
                      <h3 className="text-[11px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                        What Changed on Screen
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {edge.whatChangedOnScreen.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-primary)]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-slate-400"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Read / Watch Next Recommendations */}
      {recommendations.length > 0 && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display inline-flex items-center gap-2 text-2xl tracking-wide text-[var(--text-primary)]">
              <Compass className="h-5 w-5 text-[var(--text-secondary)]" />
              <span>Read &amp; Watch Next</span>
            </h2>
            <Link
              href="/tracks"
              className="text-xs font-semibold text-[var(--accent-blue)] hover:underline"
            >
              View guided tracks →
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map(({ node: rec, reason }) => (
              <Link
                key={rec.id}
                href={`/node/${rec.id}`}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-blue)]"
              >
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                    <Sparkles className="h-2.5 w-2.5" />
                    <span>{reason}</span>
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                    {rec.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    {rec.year} • {rec.medium}
                  </p>
                </div>

                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-blue)]">
                  <span>Inspect story</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
