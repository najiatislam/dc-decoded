'use client';

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Film,
  GitCompareArrows,
  Lock,
  Tv,
  Users,
} from 'lucide-react';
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
}

interface ComicWithAdaptations {
  comic: LoreNode;
  adaptations: Array<{
    edge: ConnectionEdge;
    screenNode: LoreNode;
  }>;
}

function getScreenIcon(medium: MediumType) {
  switch (medium) {
    case 'Live-Action Film':
    case 'Animated Film':
      return Film;
    case 'Live-Action Series':
    case 'Animated Series':
      return Tv;
    default:
      return BookOpen;
  }
}

export default function ComparisonMatrix({
  spoilerShield,
  onSelectNodeInExplorer,
}: ComparisonMatrixProps) {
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

  const [selectedComicId, setSelectedComicId] = useState<string>(
    () => comicsWithAdaptations[0]?.comic.id ?? ''
  );
  const [revealedSpoilerComicId, setRevealedSpoilerComicId] = useState<
    string | null
  >(null);

  const activeEntry = useMemo(
    () =>
      comicsWithAdaptations.find(
        (entry) => entry.comic.id === selectedComicId
      ) ?? comicsWithAdaptations[0],
    [comicsWithAdaptations, selectedComicId]
  );

  if (!activeEntry) {
    return (
      <div className="rounded-2xl border border-dashed border-[#1E293B] bg-[#111827] p-8 text-center text-sm text-slate-400">
        No comic-to-screen adaptation comparisons found in the lore graph.
      </div>
    );
  }

  const { comic, adaptations } = activeEntry;
  const isSpoilerVisible =
    !spoilerShield || revealedSpoilerComicId === comic.id;

  return (
    <div className="space-y-6">
      {/* Header & Source Comic Selector */}
      <section className="rounded-2xl border border-[#1E293B] bg-[#111827] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-300">
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-100">
                Comic vs. Screen Matrix
              </h2>
              <p className="text-xs text-slate-400">
                Compare an original DC comic arc side-by-side against every
                live-action and animated adaptation.
              </p>
            </div>
          </div>

          <span className="self-start rounded-full border border-[#1E293B] bg-[#090D16] px-3 py-1 text-xs font-medium text-slate-300 sm:self-auto">
            {adaptations.length} screen{' '}
            {adaptations.length === 1 ? 'adaptation' : 'adaptations'} mapped
          </span>
        </div>

        {/* Comic Selector Pills */}
        <div className="mt-4 border-t border-[#1E293B] pt-4">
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
                      : 'border-[#1E293B] bg-[#090D16] text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>{entry.comic.title}</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    ({entry.comic.year})
                  </span>
                  <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                    {entry.adaptations.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Columns */}
      <section aria-label="Comic vs Screen side-by-side comparison">
        <div className="grid grid-cols-1 gap-4 lg:grid-flow-col lg:auto-cols-[minmax(310px,1fr)] lg:overflow-x-auto lg:pb-2">
          {/* Column 1: Original Source Comic */}
          <article className="flex flex-col justify-between rounded-2xl border border-sky-500/40 bg-[#111827] p-5 shadow-lg">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-sky-300 uppercase">
                  <BookOpen className="h-3 w-3" />
                  Original Source Comic
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {comic.year}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-50">
                  {comic.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  <span className="font-semibold text-slate-300">
                    Creators:{' '}
                  </span>
                  {comic.creators.join(', ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md border border-[#1E293B] bg-[#090D16] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                  {comic.universe}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${CANON_STATUS_STYLES[comic.canonStatus]}`}
                >
                  {comic.canonStatus}
                </span>
              </div>

              <div>
                <h4 className="text-[11px] font-bold tracking-wider text-sky-400 uppercase">
                  Source Premise
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {comic.beginnerSummary}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  <Users className="h-3.5 w-3.5" />
                  <span>Key Characters</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {comic.keyCharacters.map((character) => (
                    <span
                      key={character}
                      className="rounded-lg border border-[#1E293B] bg-[#090D16] px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {character}
                    </span>
                  ))}
                </div>
              </div>

              {/* Spoiler-Protected Ending */}
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-rose-300 uppercase">
                    <Lock className="h-3 w-3 text-rose-400" />
                    Comic Ending
                  </span>

                  {spoilerShield && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSpoilerComicId((prev) =>
                          prev === comic.id ? null : comic.id
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-200 hover:bg-rose-500/20"
                    >
                      {isSpoilerVisible ? (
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

                <div
                  onClick={() => {
                    if (spoilerShield && !isSpoilerVisible) {
                      setRevealedSpoilerComicId(comic.id);
                    }
                  }}
                  role={
                    spoilerShield && !isSpoilerVisible ? 'button' : undefined
                  }
                  tabIndex={spoilerShield && !isSpoilerVisible ? 0 : undefined}
                  onKeyDown={(event) => {
                    if (
                      spoilerShield &&
                      !isSpoilerVisible &&
                      (event.key === 'Enter' || event.key === ' ')
                    ) {
                      event.preventDefault();
                      setRevealedSpoilerComicId(comic.id);
                    }
                  }}
                  className={`mt-2 rounded-lg p-1.5 ${
                    spoilerShield && !isSpoilerVisible
                      ? 'cursor-pointer select-none hover:bg-rose-500/5'
                      : ''
                  }`}
                >
                  <p
                    className={`text-xs leading-relaxed text-slate-200 transition-all duration-200 ${
                      isSpoilerVisible ? 'blur-none' : 'blur-sm'
                    }`}
                  >
                    {comic.spoilerEnding}
                  </p>
                  {spoilerShield && !isSpoilerVisible && (
                    <div className="mt-2 flex justify-center">
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-[#090D16]/90 px-2.5 py-0.5 text-[10px] font-semibold text-rose-200">
                        <Eye className="h-3 w-3" />
                        Click to reveal comic ending
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-[#1E293B] pt-4">
              <button
                type="button"
                onClick={() => onSelectNodeInExplorer(comic.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
              >
                <span>Open Source in Explorer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>

          {/* Columns 2+: Screen Adaptations */}
          {adaptations.map(({ edge, screenNode }) => {
            const mediumStyle = MEDIUM_BADGE_STYLES[screenNode.medium];
            const canonStyle = CANON_STATUS_STYLES[screenNode.canonStatus];
            const relationMeta = RELATION_META[edge.relationType];
            const ScreenIcon = getScreenIcon(screenNode.medium);

            return (
              <article
                key={edge.id}
                className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#111827] p-5 shadow-lg transition-colors hover:border-slate-700"
              >
                <div className="space-y-4">
                  {/* Medium + Year */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mediumStyle.badge}`}
                    >
                      <ScreenIcon className="h-3 w-3" />
                      {screenNode.medium}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {screenNode.year}
                    </span>
                  </div>

                  {/* Title & Relation Type */}
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-slate-50">
                      {screenNode.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-[#1E293B] bg-[#090D16] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                        {screenNode.universe}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${canonStyle}`}
                      >
                        {screenNode.canonStatus}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${relationMeta.badge}`}
                      >
                        {relationMeta.label}
                      </span>
                    </div>
                  </div>

                  {/* Visual 5-dot Fidelity Score */}
                  <div className="rounded-xl border border-[#1E293B] bg-[#090D16]/80 px-3.5 py-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400">
                        Fidelity Score
                      </span>
                      <div
                        className="flex items-center gap-2"
                        aria-label={`Fidelity score ${edge.fidelityScore} out of 5`}
                      >
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((dot) => {
                            const isFilled = dot <= edge.fidelityScore;
                            const fillColor =
                              edge.fidelityScore >= 4
                                ? 'bg-emerald-400'
                                : edge.fidelityScore === 3
                                  ? 'bg-sky-400'
                                  : 'bg-amber-400';

                            return (
                              <span
                                key={dot}
                                className={`h-2.5 w-2.5 rounded-full ${
                                  isFilled ? fillColor : 'bg-slate-700'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-200">
                          {edge.fidelityScore}/5
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* What Stayed Faithful */}
                  <div>
                    <h4 className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                      What Stayed Faithful
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {edge.whatStayedFaithful.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-200"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* What Changed on Screen */}
                  <div>
                    <h4 className="text-[10px] font-bold tracking-wider text-amber-400 uppercase">
                      What Changed on Screen
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {edge.whatChangedOnScreen.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-400"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Open in Explorer CTA */}
                <div className="mt-5 border-t border-[#1E293B] pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectNodeInExplorer(screenNode.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#1E293B] bg-[#090D16] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/50 hover:bg-sky-500/15 hover:text-sky-200"
                  >
                    <span>Open in Explorer</span>
                    <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
