'use client';
import type { CSSProperties } from 'react';

import {
  BookOpen,
  Film,
  Link2,
  Tv,
} from 'lucide-react';
import PosterImage from '@/components/PosterImage';
import {
  MEDIUM_BADGE_STYLES,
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
  compact?: boolean;
  onSelect: (nodeId: string) => void;
}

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
            className="rounded bg-[var(--text-secondary)]/20 px-0.5 text-[var(--text-primary)]"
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
  compact = false,
  onSelect,
}: LoreCardProps) {
  const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
  const isConnected = Boolean(connectedRelations && connectedRelations.length > 0);
  const cardMediumColor =
    node.medium === 'Comic Arc'
      ? 'var(--medium-comic)'
      : node.medium === 'Live-Action Film'
        ? 'var(--medium-film)'
        : node.medium === 'Live-Action Series'
          ? 'var(--medium-tv)'
          : 'var(--medium-animation)';

  const editorialBadge =
    node.essentialReadingOrderRank !== undefined
      ? node.essentialReadingOrderRank <= 3
        ? {
            label: 'Start Here',
            classes:
              'border-[var(--border-hover)] bg-[var(--surface-raised)] text-[var(--text-primary)]',
          }
        : {
            label: 'Essential',
            classes:
              'border-dashed border-[var(--border)] bg-transparent text-[var(--text-secondary)]',
          }
      : null;

  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      aria-pressed={isSelected}
      style={{ '--card-medium': cardMediumColor } as CSSProperties}
      className={`surface-card lore-poster-card group relative flex h-full ${compact ? 'max-h-72 flex-row' : 'flex-col'} justify-between overflow-hidden rounded-2xl text-left transition-all duration-300 motion-reduce:transition-none ${
        isSelected
          ? 'border-[var(--accent-gold)] bg-[var(--surface)] shadow-xl ring-2 ring-[var(--accent-gold)]/40'
          : isConnected
            ? 'border-cyan-400/65 bg-[var(--surface)] shadow-lg ring-1 ring-cyan-400/35 hover:border-cyan-300'
            : `hover:-translate-y-[3px] hover:border-[var(--border-hover)] hover:shadow-xl motion-reduce:hover:translate-y-0 ${
                isDimmed ? 'opacity-55 hover:opacity-100' : ''
              }`
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 z-20 w-1 ${mediumStyle.dot}`}
      />
      {/* Top Poster */}
      <div className={compact ? 'grid w-full grid-cols-[96px_minmax(0,1fr)]' : 'w-full'}>
        <div className={compact ? 'relative h-full overflow-hidden border-r border-[var(--border)] bg-[var(--surface-subtle)]' : 'relative aspect-[2/3] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-subtle)]'}>
          <PosterImage
            node={node}
            width={342}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        </div>

        {/* Card Body */}
        <div className="p-4">
          {isSelected && (
            <div className="mb-3 flex items-center justify-between rounded-lg border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
              <span>Currently Inspecting</span>
              <span>Click to close</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mediumStyle.badge}`}>
              <MediumPosterIcon medium={node.medium} className={`h-3 w-3 ${mediumStyle.icon}`} />
              {node.medium}
            </span>
            {editorialBadge && (
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${editorialBadge.classes}`}>
                {editorialBadge.label}
              </span>
            )}
            {!editorialBadge && stepTag && (
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                {stepTag}
              </span>
            )}
            {fidelityBadge && (
              <span
                title={`Fidelity ${fidelityBadge.score}/5`}
                className="group/fidelity inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]"
              >
                <span className="sr-only">Fidelity {fidelityBadge.score}/5</span>
                {([1, 2, 3, 4, 5] as const).map((dot) => (
                  <span
                    key={dot}
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${dot <= fidelityBadge.score ? 'bg-[var(--accent-gold)]' : 'bg-[var(--border-hover)]'}`}
                  />
                ))}
                <span aria-hidden="true">Fidelity {fidelityBadge.score}/5</span>
              </span>
            )}
          </div>

          <h3 className="mt-3 text-base font-extrabold leading-snug text-[var(--text-primary)] sm:text-lg">
            <HighlightedText text={node.title} query={highlightQuery} />
          </h3>
          <p className="mt-1 truncate text-[11px] font-medium text-[var(--text-muted)]">
            <HighlightedText text={node.creators.join(' • ')} query={highlightQuery} />
          </p>
          <p className="mt-3 font-numeric text-xs text-[var(--text-muted)]">{node.year}</p>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
            <HighlightedText
              text={node.beginnerSummary}
              query={highlightQuery}
            />
          </p>
        </div>
      </div>

      {/* Card Footer */}
      <div className="flex w-full items-center justify-between border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-[11px] text-slate-400">
        <span className="truncate pr-2">
          {node.keyCharacters.slice(0, 2).join(', ')}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-300">
          <Link2 className="h-3 w-3 text-sky-400" />
          <span>{connectionCount} {connectionCount === 1 ? 'link' : 'links'}</span>
        </span>
      </div>
    </button>
  );
}
