'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Film,
  GitCompareArrows,
  Lock,
  Share2,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { useAppShell } from '@/components/AppShell';
import PosterImage from '@/components/PosterImage';
import {
  CANON_STATUS_STYLES,
  MEDIUM_BADGE_STYLES,
  RELATION_META,
} from '@/components/NodeInspector';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import type { ConnectionEdge, LoreNode, MediumType } from '@/types/lore';

interface ComparisonMatrixProps {
  spoilerShield: boolean;
  onSelectNodeInExplorer: (nodeId: string) => void;
  initialComicId?: string;
}

interface ComicWithAdaptations {
  comic: LoreNode;
  adaptations: Array<{
    edge: ConnectionEdge;
    screenNode: LoreNode;
  }>;
}

type FidelityFilter = 'all' | 'high' | 'balanced' | 'loose';

const SCREEN_MEDIUM_FILTERS: Array<'All' | MediumType> = [
  'All',
  'Live-Action Film',
  'Animated Film',
  'Live-Action Series',
  'Animated Series',
];

const FIDELITY_HEAT_CELLS: Record<
  1 | 2 | 3 | 4 | 5,
  { bg: string; badge: string; label: string }
> = {
  5: {
    bg: 'bg-[var(--heat-5-bg)] border-[var(--heat-5-border)]',
    badge: 'text-slate-200',
    label: '5/5 Beat-for-Beat',
  },
  4: {
    bg: 'bg-[var(--heat-4-bg)] border-[var(--heat-4-border)]',
    badge: 'text-slate-300',
    label: '4/5 High Fidelity',
  },
  3: {
    bg: 'bg-[var(--heat-3-bg)] border-[var(--heat-3-border)]',
    badge: 'text-slate-300',
    label: '3/5 Balanced Adaptation',
  },
  2: {
    bg: 'bg-[var(--heat-2-bg)] border-[var(--heat-2-border)]',
    badge: 'text-slate-400',
    label: '2/5 Loose Remix',
  },
  1: {
    bg: 'bg-[var(--heat-1-bg)] border-[var(--heat-1-border)]',
    badge: 'text-slate-400',
    label: '1/5 Multiversal Hinge',
  },
};

function ScreenMediumIcon({
  medium,
  className,
}: {
  medium: MediumType;
  className?: string;
}) {
  switch (medium) {
    case 'Live-Action Film':
    case 'Animated Film':
      return <Film className={className} />;
    case 'Live-Action Series':
    case 'Animated Series':
      return <Tv className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export default function ComparisonMatrix({
  spoilerShield,
  onSelectNodeInExplorer,
  initialComicId,
}: ComparisonMatrixProps) {
  const { showToast } = useAppShell();

  const comicsWithAdaptations = useMemo<ComicWithAdaptations[]>(() => {
    const nodeMap = new Map(LORE_NODES.map((node) => [node.id, node]));

    return LORE_NODES.filter((node) => node.medium === 'Comic Arc')
      .map((comic) => {
        const adaptations = CONNECTION_EDGES.filter(
          (edge) => edge.sourceId === comic.id
        )
          .map((edge) => {
            const target = nodeMap.get(edge.targetId);
            if (!target || target.medium === 'Comic Arc') return null;
            return { edge, screenNode: target };
          })
          .filter(
            (
              item
            ): item is {
              edge: ConnectionEdge;
              screenNode: LoreNode;
            } => item !== null
          )
          .sort((a, b) => b.edge.fidelityScore - a.edge.fidelityScore);

        return { comic, adaptations };
      })
      .filter((entry) => entry.adaptations.length > 0);
  }, []);

  const resolvedInitialId = useMemo(() => {
    if (
      initialComicId &&
      comicsWithAdaptations.some((c) => c.comic.id === initialComicId)
    ) {
      return initialComicId;
    }
    return comicsWithAdaptations[0]?.comic.id ?? '';
  }, [comicsWithAdaptations, initialComicId]);

  const [selectedComicId, setSelectedComicId] =
    useState<string>(resolvedInitialId);
  const [mediumFilter, setMediumFilter] = useState<'All' | MediumType>('All');
  const [fidelityFilter, setFidelityFilter] = useState<FidelityFilter>('all');
  const [revealedSpoilerIds, setRevealedSpoilerIds] = useState<
    Record<string, boolean>
  >({});
  const [expandedNotesIds, setExpandedNotesIds] = useState<
    Record<string, boolean>
  >({});
  const [copiedLink, setCopiedLink] = useState(false);

  const activeEntry = useMemo(
    () =>
      comicsWithAdaptations.find(
        (entry) => entry.comic.id === selectedComicId
      ) ?? comicsWithAdaptations[0],
    [comicsWithAdaptations, selectedComicId]
  );

  const filteredAdaptations = useMemo(() => {
    if (!activeEntry) return [];
    return activeEntry.adaptations.filter(({ edge, screenNode }) => {
      if (mediumFilter !== 'All' && screenNode.medium !== mediumFilter) {
        return false;
      }
      if (fidelityFilter === 'high' && edge.fidelityScore < 4) return false;
      if (fidelityFilter === 'balanced' && edge.fidelityScore !== 3)
        return false;
      if (fidelityFilter === 'loose' && edge.fidelityScore > 2) return false;
      return true;
    });
  }, [activeEntry, fidelityFilter, mediumFilter]);

  if (!activeEntry) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-slate-400">
        No comic-to-screen adaptation comparisons found in the lore graph.
      </div>
    );
  }

  const { comic, adaptations } = activeEntry;
  const isComicSpoilerVisible =
    !spoilerShield || Boolean(revealedSpoilerIds[comic.id]);

  const handleCopyShareLink = async () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/matrix?comic=${encodeURIComponent(
      comic.id
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showToast('Link copied', 'success');
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      showToast(`Copy link: ${url}`, 'info');
    }
  };

  const toggleNotes = (edgeId: string) => {
    setExpandedNotesIds((prev) => ({ ...prev, [edgeId]: !prev[edgeId] }));
  };

  const toggleSpoilerFor = (id: string) => {
    setRevealedSpoilerIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header, Comic Selector & Medium/Fidelity Filters */}
      <section className="world-title-glow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]">
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-3xl tracking-wide text-slate-100 sm:text-4xl">
                Comic vs. Screen Matrix
              </h1>
              <p className="text-xs text-slate-400 sm:text-sm">
                Compare an original DC comic arc against its adaptations with
                heat-colored fidelity scores and diff markers.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 sm:self-auto"
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span>Comparison Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>Copy shareable comparison link</span>
              </>
            )}
          </button>
        </div>

        {/* Comic Selector Pills */}
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <p className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Select Source Comic Arc
          </p>
          <div className="flex flex-wrap gap-2">
            {comicsWithAdaptations.map((entry) => {
              const isSelected = entry.comic.id === comic.id;
              return (
                <button
                  key={entry.comic.id}
                  type="button"
                  onClick={() => setSelectedComicId(entry.comic.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                    isSelected
                      ? 'border-sky-400/70 bg-sky-500/15 text-sky-200 shadow-sm ring-1 ring-sky-500/30'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-slate-300 hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>{entry.comic.title}</span>
                  <span className="font-numeric text-[11px] text-slate-400">
                    ({entry.comic.year})
                  </span>
                  <span className="rounded-md bg-[var(--surface-raised)] px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                    {entry.adaptations.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Medium & Fidelity Filters + Diff Legend */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--border)] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {SCREEN_MEDIUM_FILTERS.map((med) => (
                <button
                  key={med}
                  type="button"
                  onClick={() => setMediumFilter(med)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    mediumFilter === med
                      ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {med === 'All' ? 'All Screen Mediums' : med}
                </button>
              ))}
            </div>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[var(--border)] sm:inline-block"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Fidelity' },
                  { id: 'high', label: 'High (4–5)' },
                  { id: 'balanced', label: 'Balanced (3)' },
                  { id: 'loose', label: 'Loose (1–2)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFidelityFilter(item.id)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    fidelityFilter === item.id
                      ? 'border-[var(--accent-gold)]/60 bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <strong className="font-mono">✓</strong> Kept
            </span>
            <span className="inline-flex items-center gap-1 text-sky-300">
              <strong className="font-mono">~</strong> Adapted
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
              <strong className="font-mono">✗</strong> Changed
            </span>
            <span className="font-numeric text-slate-300">
              ({filteredAdaptations.length}/{adaptations.length} shown)
            </span>
          </div>
        </div>
      </section>

      {filteredAdaptations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-semibold text-slate-200">
            No adaptations match the selected medium or fidelity filter
          </p>
          <button
            type="button"
            onClick={() => {
              setMediumFilter('All');
              setFidelityFilter('all');
            }}
            className="mt-3 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-300"
          >
            Reset matrix filters
          </button>
        </div>
      ) : (
        <>
          {/* =============================================================== */}
          {/* DESKTOP STICKY HEADER + STICKY FIRST COLUMN TABLE (>= 768px)   */}
          {/* =============================================================== */}
          <section
            aria-label="Desktop side-by-side comparison table"
            className="hidden overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] shadow-xl min-[769px]:block min-[769px]:max-h-[78vh]"
          >
            <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
              <thead>
                <tr>
                  {/* Top-Left Sticky Corner Cell */}
                  <th
                    scope="col"
                    className="sticky top-0 left-0 z-30 w-[300px] min-w-[280px] border-r border-b border-[var(--border)] bg-[var(--surface-raised)] p-4 align-top"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-sky-300 uppercase">
                        <BookOpen className="h-3 w-3" />
                        Source Comic
                      </span>
                    </div>
                    <Link href={`/node/${comic.id}`} className="mt-2.5 grid grid-cols-[64px_minmax(0,1fr)] gap-3">
                      <span className="relative block aspect-[2/3] w-16 overflow-hidden rounded-lg border border-[var(--border)]">
                        <PosterImage node={comic} width={342} sizes="64px" showSkeleton className="h-full w-full object-cover" />
                      </span>
                      <span>
                        <h2 className="text-lg font-extrabold text-slate-50">{comic.title}</h2>
                        <span className="mt-1 block text-[11px] font-normal text-slate-400">{comic.creators.join(', ')}</span>
                      </span>
                    </Link>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectNodeInExplorer(comic.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/20"
                      >
                        <span>Explorer</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <Link
                        href={`/node/${comic.id}`}
                        className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-[var(--border-hover)]"
                      >
                        Lore Page
                      </Link>
                    </div>
                  </th>

                  {/* Sticky Screen Adaptation Header Cells */}
                  {filteredAdaptations.map(({ edge, screenNode }) => {
                    const mediumStyle = MEDIUM_BADGE_STYLES[screenNode.medium];
                    const canonStyle = CANON_STATUS_STYLES[screenNode.canonStatus];

                    return (
                      <th
                        key={edge.id}
                        scope="col"
                        className="sticky top-0 z-20 min-w-[290px] border-r border-b border-[var(--border)] bg-[var(--surface)] p-4 align-top last:border-r-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${mediumStyle.badge}`}
                          >
                            <ScreenMediumIcon
                              medium={screenNode.medium}
                              className={`h-3 w-3 ${mediumStyle.icon}`}
                            />
                            <span>{screenNode.medium}</span>
                          </span>
                        </div>

                        <Link href={`/node/${screenNode.id}`} className="mt-2.5 grid grid-cols-[64px_minmax(0,1fr)] gap-3">
                          <span className="relative block aspect-[2/3] w-16 overflow-hidden rounded-lg border border-[var(--border)]">
                            <PosterImage node={screenNode} width={342} sizes="64px" showSkeleton className="h-full w-full object-cover" />
                          </span>
                          <span>
                            <h2 className="text-lg font-extrabold text-slate-50">{screenNode.title}</h2>
                            <span className="mt-1 block font-numeric text-xs text-slate-400">{screenNode.year}</span>
                          </span>
                        </Link>

                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <span className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] font-medium text-slate-300">
                            {screenNode.universe}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${canonStyle}`}
                          >
                            {screenNode.canonStatus}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectNodeInExplorer(screenNode.id)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-500/50 hover:text-sky-300"
                          >
                            <span>Open in Explorer</span>
                            <ArrowRight className="h-3 w-3 text-sky-400" />
                          </button>
                          <Link
                            href={`/node/${screenNode.id}`}
                            className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-[11px] font-semibold text-slate-400 hover:text-slate-200"
                          >
                            Lore Page
                          </Link>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody>
                {/* Row 1: Premise & Heat-Colored Fidelity Cell */}
                <tr>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-r border-b border-[var(--border)] bg-[var(--surface-raised)] p-4 align-top font-normal"
                  >
                    <p className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
                      Source Premise &amp; Cast
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200">
                      {comic.beginnerSummary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {comic.keyCharacters.slice(0, 5).map((char) => (
                        <span
                          key={char}
                          className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] text-slate-300"
                        >
                          {char}
                        </span>
                      ))}
                    </div>
                  </th>

                  {filteredAdaptations.map(({ edge }) => {
                    const heat = FIDELITY_HEAT_CELLS[edge.fidelityScore];
                    const rel = RELATION_META[edge.relationType];
                    return (
                      <td
                        key={`${edge.id}-fidelity`}
                        className="border-r border-b border-[var(--border)] p-4 align-top last:border-r-0"
                      >
                        <div className={`rounded-xl border p-3.5 ${heat.bg}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-numeric text-xs font-extrabold ${heat.badge}`}
                            >
                              {heat.label}
                            </span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((dot) => (
                                <span
                                  key={dot}
                                  className={`h-2 w-2 rounded-full ${
                                    dot <= edge.fidelityScore
                                      ? 'bg-current ' + heat.badge
                                      : 'bg-[var(--border-hover)]'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="mt-2.5">
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${rel.badge}`}
                            >
                              {rel.label}
                            </span>
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Row 2: Visual Diff Breakdown (✓ Kept, ~ Adapted, ✗ Changed) + Expandable Notes */}
                <tr>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-r border-b border-[var(--border)] bg-[var(--surface-raised)] p-4 align-top font-normal"
                  >
                    <p className="text-[11px] font-bold tracking-wider text-slate-300 uppercase">
                      Page-to-Screen Diffs
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      Compare faithful comic beats (✓), medium &amp; tone
                      adaptations (~), and major changes on screen (✗).
                    </p>
                  </th>

                  {filteredAdaptations.map(({ edge, screenNode }) => {
                    const isExpanded = Boolean(expandedNotesIds[edge.id]);
                    return (
                      <td
                        key={`${edge.id}-diffs`}
                        className="border-r border-b border-[var(--border)] p-4 align-top last:border-r-0"
                      >
                        <div className="space-y-3">
                          {/* ✓ Kept */}
                          <div>
                            <p className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                              Kept Faithful
                            </p>
                            <ul className="mt-1.5 space-y-1.5">
                              {edge.whatStayedFaithful.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-200"
                                >
                                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-emerald-500/20 font-mono text-[11px] font-bold text-emerald-300">
                                    ✓
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* ✗ Changed */}
                          <div>
                            <p className="text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                              Changed on Screen
                            </p>
                            <ul className="mt-1.5 space-y-1.5">
                              {edge.whatChangedOnScreen.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                                >
                                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-rose-500/20 font-mono text-[11px] font-bold text-rose-300">
                                    ✗
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* ~ Adapted + Expandable Detailed Notes */}
                          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                            <button
                              type="button"
                              onClick={() => toggleNotes(edge.id)}
                              className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-sky-300"
                            >
                              <span className="inline-flex items-center gap-2">
                                <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-sky-500/20 font-mono text-[11px] font-bold text-sky-300">
                                  ~
                                </span>
                                <span>
                                  {isExpanded
                                    ? 'Hide adaptation notes'
                                    : 'Expand adaptation notes'}
                                </span>
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>

                            {isExpanded && (
                              <div className="mt-2.5 space-y-2 border-t border-[var(--border)] pt-2.5 text-xs leading-relaxed text-slate-300">
                                <p>{screenNode.deepLoreBreakdown}</p>
                                <p className="text-[11px] text-slate-400">
                                  <strong className="text-slate-200">
                                    Creators:{' '}
                                  </strong>
                                  {screenNode.creators.join(', ')}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Row 3: Spoiler-Protected Endings */}
                <tr>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-r border-[var(--border)] bg-[var(--surface-raised)] p-4 align-top font-normal"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-rose-300 uppercase">
                        <Lock className="h-3 w-3 text-rose-400" />
                        Comic Ending
                      </span>
                      {spoilerShield && (
                        <button
                          type="button"
                          onClick={() => toggleSpoilerFor(comic.id)}
                          className="rounded border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-200"
                        >
                          {isComicSpoilerVisible ? 'Hide' : 'Reveal'}
                        </button>
                      )}
                    </div>

                    <p
                      aria-hidden={!isComicSpoilerVisible}
                      onClick={() => {
                        if (spoilerShield && !isComicSpoilerVisible) {
                          toggleSpoilerFor(comic.id);
                        }
                      }}
                      className={`mt-2 text-xs leading-relaxed text-slate-200 transition-all ${
                        isComicSpoilerVisible
                          ? 'blur-none'
                          : 'cursor-pointer blur-sm select-none'
                      }`}
                    >
                      {comic.spoilerEnding}
                    </p>
                  </th>

                  {filteredAdaptations.map(({ edge, screenNode }) => {
                    const isScreenSpoilerVisible =
                      !spoilerShield ||
                      Boolean(revealedSpoilerIds[screenNode.id]);

                    return (
                      <td
                        key={`${edge.id}-ending`}
                        className="border-r border-[var(--border)] p-4 align-top last:border-r-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-rose-300 uppercase">
                            <Lock className="h-3 w-3 text-rose-400" />
                            Screen Ending
                          </span>
                          {spoilerShield && (
                            <button
                              type="button"
                              onClick={() => toggleSpoilerFor(screenNode.id)}
                              className="rounded border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-200"
                            >
                              {isScreenSpoilerVisible ? 'Hide' : 'Reveal'}
                            </button>
                          )}
                        </div>
                        <p
                          aria-hidden={!isScreenSpoilerVisible}
                          onClick={() => {
                            if (spoilerShield && !isScreenSpoilerVisible) {
                              toggleSpoilerFor(screenNode.id);
                            }
                          }}
                          className={`mt-2 text-xs leading-relaxed text-slate-300 transition-all ${
                            isScreenSpoilerVisible
                              ? 'blur-none'
                              : 'cursor-pointer blur-sm select-none'
                          }`}
                        >
                          {screenNode.spoilerEnding}
                        </p>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </section>

          {/* =============================================================== */}
          {/* MOBILE STACKED COMPARISON CARDS (< 768px)                       */}
          {/* =============================================================== */}
          <section
            aria-label="Mobile stacked comparison cards"
            className="space-y-4 min-[769px]:hidden"
          >
            <Link
              href={`/node/${comic.id}`}
              className="matrix-mobile-source-summary sticky top-[calc(var(--header-height)+8px)] z-30 grid grid-cols-[52px_minmax(0,1fr)] items-center gap-3 rounded-xl border border-sky-500/45 bg-[var(--surface)] p-3 shadow-lg backdrop-blur-md"
            >
              <span className="relative block aspect-[2/3] w-[52px] overflow-hidden rounded-lg border border-[var(--border)]">
                <PosterImage
                  node={comic}
                  width={342}
                  sizes="52px"
                  showSkeleton
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold tracking-wider text-[var(--accent-blue)] uppercase">
                  Source comic · {comic.year}
                </span>
                <span className="mt-1 block line-clamp-2 text-sm font-bold text-[var(--text-primary)]">
                  {comic.title}
                </span>
              </span>
            </Link>

            {/* Stacked Source Comic Card */}
            <article className="rounded-2xl border border-sky-500/45 bg-[var(--surface)] p-4 shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300 uppercase">
                  <BookOpen className="h-3 w-3" />
                  Original Source Comic
                </span>
              </div>

              <div className="mt-3 grid grid-cols-[88px_minmax(0,1fr)] gap-3">
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-[var(--border)]">
                  <PosterImage node={comic} width={342} sizes="88px" showSkeleton className="h-full w-full object-cover" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-50">{comic.title}</h2>
                  <p className="mt-1 font-numeric text-xs text-slate-400">{comic.year}</p>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Creators: {comic.creators.join(', ')}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-slate-200">
                {comic.beginnerSummary}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {comic.keyCharacters.slice(0, 4).map((char) => (
                  <span
                    key={char}
                    className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] text-slate-300"
                  >
                    {char}
                  </span>
                ))}
              </div>

              {/* Comic Spoiler Ending */}
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-950/15 p-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300 uppercase">
                    <Lock className="h-3 w-3" />
                    Comic Ending
                  </span>
                  {spoilerShield && (
                    <button
                      type="button"
                      onClick={() => toggleSpoilerFor(comic.id)}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-200"
                    >
                      {isComicSpoilerVisible ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          <span>Reveal</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <p
                  aria-hidden={!isComicSpoilerVisible}
                  className={`mt-1.5 text-xs leading-relaxed text-slate-200 ${
                    isComicSpoilerVisible ? 'blur-none' : 'blur-sm select-none'
                  }`}
                >
                  {comic.spoilerEnding}
                </p>
              </div>
            </article>

            {/* Stacked Adaptation Cards */}
            {filteredAdaptations.map(({ edge, screenNode }) => {
              const mediumStyle = MEDIUM_BADGE_STYLES[screenNode.medium];
              const canonStyle = CANON_STATUS_STYLES[screenNode.canonStatus];
              const heat = FIDELITY_HEAT_CELLS[edge.fidelityScore];
              const rel = RELATION_META[edge.relationType];
              const isExpanded = Boolean(expandedNotesIds[edge.id]);

              return (
                <article
                  key={edge.id}
                  className="surface-card rounded-2xl p-4 shadow-lg"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${mediumStyle.badge}`}
                    >
                      <ScreenMediumIcon
                        medium={screenNode.medium}
                        className={`h-3 w-3 ${mediumStyle.icon}`}
                      />
                      <span>{screenNode.medium}</span>
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-[88px_minmax(0,1fr)] gap-3">
                    <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-[var(--border)]">
                      <PosterImage node={screenNode} width={342} sizes="88px" showSkeleton className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-50">{screenNode.title}</h3>
                      <p className="mt-1 font-numeric text-xs text-slate-400">{screenNode.year}</p>
                    </div>
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] text-slate-300">
                      {screenNode.universe}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${canonStyle}`}
                    >
                      {screenNode.canonStatus}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${rel.badge}`}
                    >
                      {rel.label}
                    </span>
                  </div>

                  {/* Heat-colored Fidelity Banner */}
                  <div className={`mt-3 rounded-xl border p-3 ${heat.bg}`}>
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-numeric text-xs font-bold ${heat.badge}`}
                      >
                        {heat.label}
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <span
                            key={dot}
                            className={`fidelity-dot h-2 w-2 rounded-full ${
                              dot <= edge.fidelityScore
                                ? 'bg-current ' + heat.badge
                                : 'bg-[var(--border-hover)]'
                            }`}
                            style={{ animationDelay: `${dot * 80}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Visual Diffs */}
                  <div className="mt-3 space-y-2.5">
                    <ul className="space-y-1.5">
                      {edge.whatStayedFaithful.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-slate-200"
                        >
                          <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-emerald-500/20 font-mono text-[11px] font-bold text-emerald-300">
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                      {edge.whatChangedOnScreen.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-slate-300"
                        >
                          <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-rose-500/20 font-mono text-[11px] font-bold text-rose-300">
                            <X className="h-3 w-3" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                      <button
                        type="button"
                        onClick={() => toggleNotes(edge.id)}
                        className="flex w-full items-center justify-between text-xs font-semibold text-sky-300"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-sky-500/20 font-mono text-[11px] font-bold">
                            ~
                          </span>
                          <span>
                            {isExpanded
                              ? 'Hide detailed notes'
                              : 'Detailed adaptation notes'}
                          </span>
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {isExpanded && (
                        <p className="mt-2 border-t border-[var(--border)] pt-2 text-xs leading-relaxed text-slate-300">
                          {screenNode.deepLoreBreakdown}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectNodeInExplorer(screenNode.id)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs font-semibold text-slate-200"
                    >
                      <span>Open in Explorer</span>
                      <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
                    </button>
                    <Link
                      href={`/node/${screenNode.id}`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-sky-500/35 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300"
                    >
                      Lore Page
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
