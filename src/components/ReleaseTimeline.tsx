'use client';

import { useMemo, useState } from 'react';
import { Calendar, Clock, Link2 } from 'lucide-react';
import {
  CANON_STATUS_STYLES,
  MEDIUM_BADGE_STYLES,
} from '@/components/NodeInspector';
import type { ConnectionEdge, LoreNode, MediumType } from '@/types/lore';

interface ReleaseTimelineProps {
  nodes: LoreNode[];
  edges: ConnectionEdge[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

interface EraGroup {
  id: string;
  label: string;
  range: string;
  description: string;
  nodes: LoreNode[];
}

const TIMELINE_MEDIUM_FILTERS: Array<'All' | MediumType> = [
  'All',
  'Comic Arc',
  'Live-Action Film',
  'Animated Film',
  'Live-Action Series',
  'Animated Series',
];

function getEraId(year: number): string {
  if (year <= 1999) return 'era-1985-1996';
  if (year <= 2016) return 'era-2004-2016';
  if (year <= 2023) return 'era-2018-2023';
  return 'era-2024-2026';
}

const ERA_DEFINITIONS: Array<{
  id: string;
  label: string;
  range: string;
  description: string;
}> = [
  {
    id: 'era-1985-1996',
    label: 'Foundations & Deconstruction',
    range: '1985 – 1996',
    description:
      'Crisis reboots, gritty Gotham noir origins, and the DCAU launch.',
  },
  {
    id: 'era-2004-2016',
    label: 'Modern Origins & Early Universes',
    range: '2004 – 2016',
    description:
      'Nolanverse realism, JLU’s peak, Flashpoint, and early DCEU cinema.',
  },
  {
    id: 'era-2018-2023',
    label: 'Multiverse & Standalone Noir',
    range: '2018 – 2023',
    description:
      'Arrowverse Crisis, Elseworlds detective cinema, and the DCEU’s final reset.',
  },
  {
    id: 'era-2024-2026',
    label: 'The New DCU & Crisis Era',
    range: '2024 – 2026',
    description:
      'James Gunn’s Chapter One: Gods and Monsters across animation, film, and TV.',
  },
];

export default function ReleaseTimeline({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
}: ReleaseTimelineProps) {
  const [timelineMedium, setTimelineMedium] = useState<'All' | MediumType>(
    'All'
  );

  const connectionCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const edge of edges) {
      counts.set(edge.sourceId, (counts.get(edge.sourceId) ?? 0) + 1);
      counts.set(edge.targetId, (counts.get(edge.targetId) ?? 0) + 1);
    }
    return counts;
  }, [edges]);

  const mediumCounts = useMemo(() => {
    const counts: Record<string, number> = { All: nodes.length };
    for (const node of nodes) {
      counts[node.medium] = (counts[node.medium] ?? 0) + 1;
    }
    return counts;
  }, [nodes]);

  const timelineNodes = useMemo(() => {
    const filtered =
      timelineMedium === 'All'
        ? nodes
        : nodes.filter((node) => node.medium === timelineMedium);

    return [...filtered].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.title.localeCompare(b.title);
    });
  }, [nodes, timelineMedium]);

  const eraGroups = useMemo<EraGroup[]>(() => {
    return ERA_DEFINITIONS.map((era) => ({
      ...era,
      nodes: timelineNodes.filter((node) => getEraId(node.year) === era.id),
    })).filter((group) => group.nodes.length > 0);
  }, [timelineNodes]);

  if (nodes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-slate-400">
        No stories match your current filters to display on the Release
        Timeline.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Timeline Medium Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {TIMELINE_MEDIUM_FILTERS.map((medium) => {
            const isActive = timelineMedium === medium;
            const dot =
              medium === 'All' ? null : MEDIUM_BADGE_STYLES[medium].dot;
            const count = mediumCounts[medium] ?? 0;

            return (
              <button
                key={medium}
                type="button"
                onClick={() => setTimelineMedium(medium)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] text-slate-400 hover:border-[var(--border-hover)] hover:text-slate-200'
                }`}
              >
                {dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
                <span>
                  {medium === 'All' ? 'All' : medium} ({count})
                </span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 font-numeric text-xs text-slate-400">
          <Clock className="h-3.5 w-3.5 text-sky-400" />
          <span>{timelineNodes.length} chronological releases</span>
        </span>
      </div>

      {/* Horizontal Era-Grouped Timeline */}
      {eraGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-xs text-slate-400">
          No releases in this medium under the active Explorer filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 sm:p-6">
          <div className="flex flex-col gap-6 md:min-w-max md:flex-row md:items-stretch">
            {eraGroups.map((era, eraIdx) => (
              <section
                key={era.id}
                className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 md:w-[320px] md:shrink-0"
              >
                {/* Era Header */}
                <div className="border-b border-[var(--border)] pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-0.5 font-numeric text-[11px] font-bold text-[var(--text-secondary)]">
                      <Calendar className="h-3 w-3" />
                      {era.range}
                    </span>
                    <span className="font-numeric text-[11px] text-slate-400">
                      Era {eraIdx + 1} • {era.nodes.length}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-100">
                    {era.label}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {era.description}
                  </p>
                </div>

                {/* Chronological Spine inside Era */}
                <div className="relative mt-4 flex-1 space-y-3 pl-5 before:absolute before:top-2 before:bottom-2 before:left-1.5 before:w-0.5 before:bg-[var(--border)]">
                  {era.nodes.map((node) => {
                    const isSelected = node.id === selectedNodeId;
                    const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
                    const canonStyle = CANON_STATUS_STYLES[node.canonStatus];
                    const links = connectionCountMap.get(node.id) ?? 0;

                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => onSelectNode(node.id)}
                        aria-pressed={isSelected}
                        className={`relative block w-full rounded-xl border p-3 text-left transition-all ${
                          isSelected
                            ? 'border-sky-400 bg-sky-500/15 ring-1 ring-sky-400/50'
                            : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-hover)]'
                        }`}
                      >
                        {/* Timeline Node Marker Dot */}
                        <span
                          aria-hidden="true"
                          className={`absolute top-4 -left-[19px] h-2.5 w-2.5 rounded-full ring-2 ring-[var(--surface)] ${mediumStyle.dot}`}
                        />

                        <div className="flex items-center justify-between gap-2">
                          <span className="font-numeric text-xs font-extrabold text-[var(--text-primary)]">
                            {node.year}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${mediumStyle.badge}`}
                          >
                            {node.medium}
                          </span>
                        </div>

                        <p className="mt-1.5 text-sm font-bold text-slate-100">
                          {node.title}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
                          <span
                            className={`rounded-full border px-2 py-0.5 font-semibold ${canonStyle}`}
                          >
                            {node.canonStatus}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Link2 className="h-3 w-3 text-sky-400" />
                            {links}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
