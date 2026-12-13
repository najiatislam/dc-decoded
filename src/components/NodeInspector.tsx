'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Layers,
  Lock,
  Sparkles,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { GLOSSARY_TERMS } from '@/data/glossary';
import type {
  CanonStatus,
  ConnectionEdge,
  LoreNode,
  MediumType,
  RelationType,
} from '@/types/lore';
import { getWorldStyle, resolveWorld } from '@/lib/worlds';
import PosterImage from '@/components/PosterImage';
import SheetHandle from '@/components/SheetHandle';

export const MEDIUM_BADGE_STYLES: Record<
  MediumType,
  { badge: string; dot: string; icon: string; label: string }
> = {
  'Comic Arc': {
    badge: 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]',
    dot: 'bg-[var(--medium-comic)]',
    icon: 'text-[var(--medium-comic)]',
    label: 'Comic Arc',
  },
  'Live-Action Film': {
    badge: 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]',
    dot: 'bg-[var(--medium-film)]',
    icon: 'text-[var(--medium-film)]',
    label: 'Live-Action Film',
  },
  'Animated Film': {
    badge: 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]',
    dot: 'bg-[var(--medium-animation)]',
    icon: 'text-[var(--medium-animation)]',
    label: 'Animated Film',
  },
  'Live-Action Series': {
    badge: 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]',
    dot: 'bg-[var(--medium-tv)]',
    icon: 'text-[var(--medium-tv)]',
    label: 'Live-Action Series',
  },
  'Animated Series': {
    badge: 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]',
    dot: 'bg-[var(--medium-animation)]',
    icon: 'text-[var(--medium-animation)]',
    label: 'Animated Series',
  },
};

export const CANON_STATUS_STYLES: Record<CanonStatus, string> = {
  'Hard Canon': 'border-emerald-500/35 bg-emerald-500/15 text-[var(--medium-animation)]',
  'Soft Canon': 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]',
  Elseworlds: 'border-fuchsia-500/35 bg-fuchsia-500/15 text-[var(--status-fuchsia)]',
  'Source Material': 'border-blue-500/35 bg-blue-500/15 text-[var(--accent-blue)]',
};

export const RELATION_META: Record<
  RelationType,
  { label: string; badge: string }
> = {
  DIRECT_ADAPTATION: {
    label: 'Direct Adaptation',
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-[var(--medium-animation)]',
  },
  LOOSE_INSPIRATION: {
    label: 'Loose Inspiration',
    badge: 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]',
  },
  CHARACTER_ORIGIN: {
    label: 'Character Origin',
    badge: 'border-indigo-500/40 bg-indigo-500/15 text-[var(--status-indigo)]',
  },
  TONAL_INSPIRATION: {
    label: 'Tonal Inspiration',
    badge: 'border-violet-500/40 bg-violet-500/15 text-[var(--medium-tv)]',
  },
  TIMELINE_SEQUEL: {
    label: 'Timeline Sequel',
    badge: 'border-cyan-500/40 bg-cyan-500/15 text-[var(--map-link-sequel)]',
  },
  MULTIVERSE_CROSSOVER: {
    label: 'Multiverse Crossover',
    badge: 'border-fuchsia-500/40 bg-fuchsia-500/15 text-[var(--status-fuchsia)]',
  },
};

function MediumBadgeIcon({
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

interface NodeInspectorProps {
  node: LoreNode | null;
  allNodes: LoreNode[];
  edges: ConnectionEdge[];
  spoilerShield: boolean;
  onSelectNode: (nodeId: string) => void;
  onOpenGlossaryTerm: (termId: string) => void;
  onClose?: () => void;
}

export default function NodeInspector({
  node,
  allNodes,
  edges,
  spoilerShield,
  onSelectNode,
  onOpenGlossaryTerm,
  onClose,
}: NodeInspectorProps) {
  const [revealedSpoilerNodeId, setRevealedSpoilerNodeId] = useState<
    string | null
  >(null);

  const nodeMap = useMemo(
    () => new Map(allNodes.map((item) => [item.id, item])),
    [allNodes]
  );

  const connectedEdges = useMemo(() => {
    if (!node) return [];

    const incoming = edges
      .filter((edge) => edge.targetId === node.id)
      .map((edge) => ({
        edge,
        direction: 'incoming' as const,
        otherNode: nodeMap.get(edge.sourceId),
      }));

    const outgoing = edges
      .filter((edge) => edge.sourceId === node.id)
      .map((edge) => ({
        edge,
        direction: 'outgoing' as const,
        otherNode: nodeMap.get(edge.targetId),
      }));

    return [...incoming, ...outgoing].filter(
      (
        item
      ): item is {
        edge: ConnectionEdge;
        direction: 'incoming' | 'outgoing';
        otherNode: LoreNode;
      } => Boolean(item.otherNode)
    );
  }, [node, edges, nodeMap]);

  if (!node) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-500/30 bg-sky-500/10 text-[var(--text-secondary)]">
          <Layers className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-base font-bold text-[var(--text-primary)]">
          Select a Story Node
        </h2>
        <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
          Click any comic arc, film, or animated series on the left to inspect
          its continuity status, spoiler-protected ending, and comic-to-screen
          fidelity connections.
        </p>
      </div>
    );
  }

  const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
  const canonStyle = CANON_STATUS_STYLES[node.canonStatus];
  const world = resolveWorld(node);
  const isSpoilerRevealed =
    !spoilerShield || revealedSpoilerNodeId === node.id;

  return (
    <aside
      aria-label={`Inspector for ${node.title}`}
      className="surface-card flex flex-col rounded-2xl shadow-xl"
    >
      {onClose && (
        <SheetHandle onDismiss={onClose} label="Close lore inspector sheet" />
      )}
      {/* Inspector Header */}
      <div
        data-world-root=""
        className="node-inspector__header border-b border-[var(--border)] p-5"
        style={getWorldStyle(world)}
      >
        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-4">
          <div className="relative h-36 w-24 overflow-hidden rounded-xl border border-[var(--border)]">
            <PosterImage
              key={node.id}
              node={node}
              width={500}
              sizes="96px"
              priority
              showSkeleton
              className="h-full w-full object-cover"
            />
          </div>
          <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mediumStyle.badge}`}
            >
              <MediumBadgeIcon
                medium={node.medium}
                className={`h-3 w-3 ${mediumStyle.icon}`}
              />
              {node.medium}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${canonStyle}`}
            >
              {node.canonStatus}
            </span>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close node inspector"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <h2 className="mt-3 text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {node.title}
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            {node.year}
          </span>
          <span className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            {node.universe}
          </span>
          {node.essentialReadingOrderRank !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
              <Sparkles className="h-3 w-3" />
              Track Rank #{node.essentialReadingOrderRank}
            </span>
          )}
        </div>

        <p className="mt-3 text-xs text-[var(--text-muted)]">
          <span className="font-semibold text-[var(--text-secondary)]">Creators: </span>
          {node.creators.join(', ')}
        </p>

        <div className="mt-4">
          <Link
            href={`/node/${node.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-sky-500/25"
          >
            <span>Open Dedicated Lore Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-5 p-5">
        {/* Spoiler-free Beginner Summary */}
        <section>
          <h3 className="text-[11px] font-bold tracking-wider text-[var(--text-primary)] uppercase">
            Beginner Summary (Spoiler-Free)
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {node.beginnerSummary}
          </p>
        </section>

        {/* Deep Lore Breakdown */}
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
          <h3 className="text-[11px] font-bold tracking-wider text-[var(--text-primary)] uppercase">
            Deep Lore Breakdown
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            {node.deepLoreBreakdown}
          </p>
        </section>

        {/* Key Characters */}
        <section>
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
            <Users className="h-3.5 w-3.5" />
            <span>Key Characters</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {node.keyCharacters.map((character) => (
              <span
                key={character}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
              >
                {character}
              </span>
            ))}
          </div>
        </section>

        {/* Clickable Glossary Terms */}
        {node.glossaryTerms.length > 0 && (
          <section>
            <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              <span>Linked Glossary Terms</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {node.glossaryTerms.map((termKey) => {
                const matchedTerm = GLOSSARY_TERMS.find(
                  (item) =>
                    item.id === termKey ||
                    item.term.toLowerCase() === termKey.toLowerCase()
                );
                const label = matchedTerm ? matchedTerm.term : termKey;
                const targetId = matchedTerm ? matchedTerm.id : termKey;

                return (
                  <button
                    key={termKey}
                    type="button"
                    onClick={() => onOpenGlossaryTerm(targetId)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/10 px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-sky-400/60 hover:bg-sky-500/20"
                  >
                    <BookOpen className="h-3 w-3" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Spoiler-Protected Ending */}
        <section className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-rose-400" />
              <h3 className="text-[11px] font-bold tracking-wider text-[var(--status-danger)] uppercase">
                Spoiler-Protected Ending
              </h3>
            </div>

            {spoilerShield && (
              <button
                type="button"
                onClick={() =>
                  setRevealedSpoilerNodeId((prev) =>
                    prev === node.id ? null : node.id
                  )
                }
                className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-[var(--status-danger)] transition-colors hover:bg-rose-500/20"
              >
                {isSpoilerRevealed ? (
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
              if (spoilerShield && !isSpoilerRevealed) {
                setRevealedSpoilerNodeId(node.id);
              }
            }}
            role={spoilerShield && !isSpoilerRevealed ? 'button' : undefined}
            tabIndex={spoilerShield && !isSpoilerRevealed ? 0 : undefined}
            onKeyDown={(event) => {
              if (
                spoilerShield &&
                !isSpoilerRevealed &&
                (event.key === 'Enter' || event.key === ' ')
              ) {
                event.preventDefault();
                setRevealedSpoilerNodeId(node.id);
              }
            }}
            className={`relative mt-2.5 rounded-lg p-2 transition-all ${
              spoilerShield && !isSpoilerRevealed
                ? 'cursor-pointer select-none hover:bg-rose-500/5'
                : ''
            }`}
          >
            <p
              aria-hidden={!isSpoilerRevealed}
              className={`text-xs leading-relaxed text-[var(--text-secondary)] transition-all duration-200 sm:text-sm ${
                isSpoilerRevealed ? 'blur-none' : 'blur-sm'
              }`}
            >
              {node.spoilerEnding}
            </p>

            {spoilerShield && !isSpoilerRevealed && (
              <div className="mt-2 flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-[var(--surface-subtle)] px-3 py-1 text-[11px] font-semibold text-[var(--status-danger)] shadow-sm">
                  <Eye className="h-3.5 w-3.5" />
                  Click to reveal ending (Spoiler Shield ON)
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Connected Incoming & Outgoing Edges */}
        <section className="border-t border-[var(--border)] pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
              Continuity Connections ({connectedEdges.length})
            </h3>
            <span className="text-[11px] text-[var(--text-muted)]">
              Click a target to jump
            </span>
          </div>

          {connectedEdges.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
              No direct continuity edges recorded for this entry yet.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {connectedEdges.map(({ edge, direction, otherNode }) => {
                const relation = RELATION_META[edge.relationType];
                const otherMedium = MEDIUM_BADGE_STYLES[otherNode.medium];

                return (
                  <div
                    key={edge.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 transition-colors hover:border-[var(--border-hover)]"
                  >
                    {/* Edge Direction & Relation */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
                        {direction === 'incoming' ? (
                          <>
                            <ArrowDownLeft className="h-3.5 w-3.5 text-sky-400" />
                            <span>Adapted / Influenced By</span>
                          </>
                        ) : (
                          <>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                            <span>Leads Into / Inspired</span>
                          </>
                        )}
                      </span>

                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${relation.badge}`}
                      >
                        {relation.label}
                      </span>
                    </div>

                    {/* Clickable Connected Node */}
                    <button
                      type="button"
                      onClick={() => onSelectNode(otherNode.id)}
                      className="mt-2.5 flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left transition-all hover:border-sky-500/50 hover:bg-[var(--surface-raised)]/80"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {otherNode.title}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                          <span>{otherNode.year}</span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.2 text-[10px] font-medium ${otherMedium.badge}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${otherMedium.dot}`}
                            />
                            {otherNode.medium}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-sky-400" />
                    </button>

                    {/* 5-dot Fidelity Meter */}
                    <div className="mt-3 flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">
                        Adaptation Fidelity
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
                                  : 'bg-slate-400';

                            return (
                              <span
                                key={dot}
                                className={`h-2 w-2 rounded-full ${
                                  isFilled ? fillColor : 'bg-[var(--border-hover)]'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                          {edge.fidelityScore}/5
                        </span>
                      </div>
                    </div>

                    {/* What Stayed Faithful & What Changed */}
                    <div className="mt-2.5 space-y-2.5">
                      {edge.whatStayedFaithful.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold tracking-wider text-[var(--medium-animation)] uppercase">
                            What Stayed Faithful
                          </p>
                          <ul className="mt-1 space-y-1">
                            {edge.whatStayedFaithful.map((point) => (
                              <li
                                key={point}
                                className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {edge.whatChangedOnScreen.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            What Changed on Screen
                          </p>
                          <ul className="mt-1 space-y-1">
                            {edge.whatChangedOnScreen.map((point) => (
                              <li
                                key={point}
                                className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-slate-400"
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
