'use client';

import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Film,
  Link2,
  Sparkles,
  Star,
  Tv,
} from 'lucide-react';
import {
  CANON_STATUS_STYLES,
  MEDIUM_BADGE_STYLES,
  RELATION_META,
} from '@/components/NodeInspector';
import type { ConnectionEdge, LoreNode, MediumType } from '@/types/lore';

export interface LoreCardFidelityBadge {
  score: number;
  label: string;
}

export interface LoreCardRelation {
  edge: ConnectionEdge;
  direction: 'incoming' | 'outgoing';
}

export function getNodeFidelityBadge(
  node: LoreNode,
  edges: ConnectionEdge[],
  nodeMap: Map<string, LoreNode>
): LoreCardFidelityBadge | null {
  if (node.medium === 'Comic Arc') {
    const screenAdaptationScores = edges
      .filter((edge) => {
        if (edge.sourceId !== node.id) return false;
        const target = nodeMap.get(edge.targetId);
        return Boolean(target && target.medium !== 'Comic Arc');
      })
      .map((edge) => edge.fidelityScore);

    if (screenAdaptationScores.length === 0) return null;

    const maxScore = Math.max(...screenAdaptationScores);
    return {
      score: maxScore,
      label:
        screenAdaptationScores.length === 1
          ? `${maxScore}/5 Adaptation`
          : `${maxScore}/5 Top Fidelity`,
    };
  }

  const comicSourceScores = edges
    .filter((edge) => {
      if (edge.targetId !== node.id) return false;
      const source = nodeMap.get(edge.sourceId);
      return Boolean(source && source.medium === 'Comic Arc');
    })
    .map((edge) => edge.fidelityScore);

  if (comicSourceScores.length === 0) return null;

  const maxScore = Math.max(...comicSourceScores);
  return {
    score: maxScore,
    label: `${maxScore}/5 Comic Fidelity`,
  };
}

interface LoreCardProps {
  node: LoreNode;
  isSelected?: boolean;
  isDimmed?: boolean;
  connectionCount?: number;
  fidelityBadge?: LoreCardFidelityBadge | null;
  connectedRelations?: LoreCardRelation[];
  stepTag?: string;
  highlightQuery?: string;
  onSelect: (nodeId: string) => void;
}

const POSTER_BANNER_STYLES: Record<
  MediumType,
  {
    gradient: string;
    accentBar: string;
    eyebrow: string;
    eyebrowColor: string;
  }
> = {
  'Comic Arc': {
    gradient: 'from-sky-950/90 via-blue-950/75 to-[#0D1526]',
    accentBar: 'bg-sky-400',
    eyebrow: 'SOURCE ISSUE',
    eyebrowColor: 'text-sky-300/90',
  },
  'Live-Action Film': {
    gradient: 'from-amber-950/80 via-slate-900/95 to-[#0D1526]',
    accentBar: 'bg-amber-400',
    eyebrow: 'FEATURE FILM',
    eyebrowColor: 'text-amber-300/90',
  },
  'Animated Film': {
    gradient: 'from-violet-950/85 via-slate-900/95 to-[#0D1526]',
    accentBar: 'bg-violet-400',
    eyebrow: 'ANIMATED FEATURE',
    eyebrowColor: 'text-violet-300/90',
  },
  'Live-Action Series': {
    gradient: 'from-emerald-950/80 via-slate-900/95 to-[#0D1526]',
    accentBar: 'bg-emerald-400',
    eyebrow: 'LIVE-ACTION SERIES',
    eyebrowColor: 'text-emerald-300/90',
  },
  'Animated Series': {
    gradient: 'from-cyan-950/80 via-slate-900/95 to-[#0D1526]',
    accentBar: 'bg-cyan-400',
    eyebrow: 'ANIMATED SERIES',
    eyebrowColor: 'text-cyan-300/90',
  },
};

function MediumPosterIcon({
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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedText({
  text,
  query,
}: {
  text: string;
  query?: string;
}) {
  const trimmed = query?.trim() ?? '';
  if (!trimmed || trimmed.length < 2) {
    return <>{text}</>;
  }

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={`${part}-${idx}`}
            className="rounded bg-[var(--accent-gold)]/25 px-0.5 text-[var(--accent-gold)]"
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${idx}`}>{part}</span>
        )
      )}
    </>
  );
}

export default function LoreCard({
  node,
  isSelected = false,
  isDimmed = false,
  connectionCount = 0,
  fidelityBadge = null,
  connectedRelations,
  stepTag,
  highlightQuery,
  onSelect,
}: LoreCardProps) {
  const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
  const canonStyle = CANON_STATUS_STYLES[node.canonStatus];
  const posterStyle = POSTER_BANNER_STYLES[node.medium];
  const isConnected = Boolean(connectedRelations && connectedRelations.length > 0);

  const fidelityPillStyle =
    fidelityBadge && fidelityBadge.score >= 4
      ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
      : fidelityBadge && fidelityBadge.score >= 3
        ? 'border-sky-500/35 bg-sky-500/15 text-sky-300'
        : 'border-amber-500/35 bg-amber-500/15 text-amber-300';

  const editorialBadge =
    node.essentialReadingOrderRank !== undefined
      ? node.essentialReadingOrderRank <= 3
        ? {
            label: 'Start Here',
            classes:
              'border-[var(--accent-gold)]/50 bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]',
          }
        : {
            label: 'Essential',
            classes: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
          }
      : null;

  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      aria-pressed={isSelected}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border text-left transition-all motion-reduce:transition-none ${
        isSelected
          ? 'border-sky-400 bg-[#111827] shadow-xl ring-2 ring-sky-500/40'
          : isConnected
            ? 'border-cyan-400/65 bg-[#111827] shadow-lg ring-1 ring-cyan-400/35 hover:border-cyan-300'
            : `border-[#1E293B] bg-[#111827] hover:-translate-y-0.5 hover:border-slate-500 hover:shadow-xl motion-reduce:hover:translate-y-0 ${
                isDimmed ? 'opacity-55 hover:opacity-100' : ''
              }`
      }`}
    >
      {/* Top Poster / Issue Cover Banner */}
      <div className="w-full">
        <div
          className={`relative overflow-hidden border-b border-[#1E293B] bg-gradient-to-br ${posterStyle.gradient} px-4 pt-3.5 pb-4`}
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-1 ${posterStyle.accentBar}`}
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-1 -bottom-3 font-mono text-5xl font-black tracking-tighter text-white/[0.04] select-none"
          >
            {node.year}
          </span>

          {/* Top Metadata Strip */}
          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${mediumStyle.badge}`}
            >
              <MediumPosterIcon medium={node.medium} className="h-3 w-3" />
              <span>{node.medium}</span>
            </span>

            <div className="flex items-center gap-1.5">
              {editorialBadge && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${editorialBadge.classes}`}
                >
                  <Star className="h-2.5 w-2.5 fill-current" />
                  <span>{editorialBadge.label}</span>
                </span>
              )}
              {stepTag && (
                <span className="rounded-md border border-white/15 bg-black/40 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-slate-200 uppercase">
                  {stepTag}
                </span>
              )}
              <span className="rounded-md border border-white/10 bg-[#090D16]/85 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-200">
                {node.year}
              </span>
            </div>
          </div>

          {/* Typographic Cover Title */}
          <div className="relative mt-3.5">
            <p
              className={`text-[10px] font-extrabold tracking-[0.16em] uppercase ${posterStyle.eyebrowColor}`}
            >
              {posterStyle.eyebrow}
            </p>
            <h3 className="mt-1 text-base font-extrabold leading-snug tracking-tight text-slate-50 transition-colors group-hover:text-sky-300 sm:text-lg">
              <HighlightedText text={node.title} query={highlightQuery} />
            </h3>
            <p className="mt-1 truncate text-[11px] font-medium text-slate-400">
              <HighlightedText
                text={node.creators.join(' • ')}
                query={highlightQuery}
              />
            </p>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4">
          {isSelected && (
            <div className="mb-3 flex items-center justify-between rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200">
              <span>Currently Inspecting</span>
              <span>Click to close</span>
            </div>
          )}

          {!isSelected && isConnected && connectedRelations && (
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {connectedRelations.map(({ edge, direction }) => {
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
                    <span className="opacity-75">({edge.fidelityScore}/5)</span>
                  </span>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md border border-[#1E293B] bg-[#090D16] px-2 py-0.5 text-[11px] font-medium text-slate-300">
              {node.universe}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${canonStyle}`}
            >
              {node.canonStatus}
            </span>
            {fidelityBadge && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${fidelityPillStyle}`}
              >
                <Sparkles className="h-2.5 w-2.5" />
                <span>{fidelityBadge.label}</span>
              </span>
            )}
          </div>

          <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-400">
            <HighlightedText
              text={node.beginnerSummary}
              query={highlightQuery}
            />
          </p>
        </div>
      </div>

      {/* Card Footer */}
      <div className="flex w-full items-center justify-between border-t border-[#1E293B] bg-[#0D1320]/60 px-4 py-2.5 text-[11px] text-slate-400">
        <span className="truncate pr-2">
          {node.keyCharacters.slice(0, 2).join(', ')}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-300">
          <Link2 className="h-3 w-3 text-sky-400" />
          <span>{connectionCount} links</span>
        </span>
      </div>
    </button>
  );
}
