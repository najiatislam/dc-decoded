'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Film,
  Link2,
  Tv,
} from 'lucide-react';
import {
  CANON_STATUS_STYLES,
  MEDIUM_BADGE_STYLES,
  RELATION_META,
} from '@/components/NodeInspector';
import type { ConnectionEdge, LoreNode, RelationType } from '@/types/lore';

interface VisualNodeMapProps {
  nodes: LoreNode[];
  edges: ConnectionEdge[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

interface NodeBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerX: number;
  centerY: number;
}

interface EdgePathData {
  edge: ConnectionEdge;
  d: string;
  midX: number;
  midY: number;
  isHighlighted: boolean;
  isIncoming: boolean;
  isOutgoing: boolean;
}

const EDGE_VISUAL_STYLES: Record<
  RelationType,
  { color: string; dash?: string; markerId: string; shortLabel: string }
> = {
  DIRECT_ADAPTATION: {
    color: '#34d399',
    markerId: 'arrow-direct',
    shortLabel: 'Direct Adaptation',
  },
  LOOSE_INSPIRATION: {
    color: '#fbbf24',
    dash: '6 4',
    markerId: 'arrow-loose',
    shortLabel: 'Loose Inspiration',
  },
  TONAL_INSPIRATION: {
    color: '#a78bfa',
    dash: '3 4',
    markerId: 'arrow-tonal',
    shortLabel: 'Tonal Inspiration',
  },
  TIMELINE_SEQUEL: {
    color: '#22d3ee',
    markerId: 'arrow-sequel',
    shortLabel: 'Timeline Sequel',
  },
  CHARACTER_ORIGIN: {
    color: '#818cf8',
    dash: '8 3 2 3',
    markerId: 'arrow-origin',
    shortLabel: 'Character Origin',
  },
  MULTIVERSE_CROSSOVER: {
    color: '#e879f9',
    dash: '5 3',
    markerId: 'arrow-multiverse',
    shortLabel: 'Multiverse Crossover',
  },
};

function getColumnIndex(node: LoreNode): 0 | 1 | 2 {
  if (node.medium === 'Comic Arc') return 0;
  if (
    node.medium === 'Live-Action Film' ||
    node.medium === 'Live-Action Series'
  ) {
    return 1;
  }
  return 2;
}

function cubicPoint(p0: number, p1: number, p2: number, p3: number, t = 0.5) {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

export default function VisualNodeMap({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
}: VisualNodeMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [boxes, setBoxes] = useState<Record<string, NodeBox>>({});
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const columns = useMemo(() => {
    const comics: LoreNode[] = [];
    const liveAction: LoreNode[] = [];
    const animated: LoreNode[] = [];

    for (const node of nodes) {
      const col = getColumnIndex(node);
      if (col === 0) comics.push(node);
      else if (col === 1) liveAction.push(node);
      else animated.push(node);
    }

    return { comics, liveAction, animated };
  }, [nodes]);

  const nodeMap = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes]
  );

  const visibleEdges = useMemo(
    () =>
      edges.filter(
        (edge) => nodeMap.has(edge.sourceId) && nodeMap.has(edge.targetId)
      ),
    [edges, nodeMap]
  );

  const connectedToSelectedMap = useMemo(() => {
    const map = new Map<
      string,
      Array<{ edge: ConnectionEdge; direction: 'incoming' | 'outgoing' }>
    >();
    if (!selectedNodeId) return map;

    for (const edge of visibleEdges) {
      if (edge.sourceId === selectedNodeId) {
        const arr = map.get(edge.targetId) ?? [];
        arr.push({ edge, direction: 'outgoing' });
        map.set(edge.targetId, arr);
      } else if (edge.targetId === selectedNodeId) {
        const arr = map.get(edge.sourceId) ?? [];
        arr.push({ edge, direction: 'incoming' });
        map.set(edge.sourceId, arr);
      }
    }
    return map;
  }, [visibleEdges, selectedNodeId]);

  const measurePositions = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const nextBoxes: Record<string, NodeBox> = {};

    for (const node of nodes) {
      const el = nodeRefs.current[node.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      nextBoxes[node.id] = {
        left: rect.left - containerRect.left,
        right: rect.right - containerRect.left,
        top: rect.top - containerRect.top,
        bottom: rect.bottom - containerRect.top,
        centerX: rect.left - containerRect.left + rect.width / 2,
        centerY: rect.top - containerRect.top + rect.height / 2,
      };
    }

    setCanvasSize({
      width: containerRect.width,
      height: containerRect.height,
    });
    setBoxes(nextBoxes);
  }, [nodes]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(measurePositions);

    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new ResizeObserver(() => {
      measurePositions();
    });
    observer.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [measurePositions, selectedNodeId]);

  const edgePaths = useMemo<EdgePathData[]>(() => {
    const results: EdgePathData[] = [];

    for (const edge of visibleEdges) {
      const srcBox = boxes[edge.sourceId];
      const tgtBox = boxes[edge.targetId];
      const srcNode = nodeMap.get(edge.sourceId);
      const tgtNode = nodeMap.get(edge.targetId);
      if (!srcBox || !tgtBox || !srcNode || !tgtNode) continue;

      const srcCol = getColumnIndex(srcNode);
      const tgtCol = getColumnIndex(tgtNode);

      let x1: number;
      let y1: number;
      let x2: number;
      let y2: number;
      let cx1: number;
      let cy1: number;
      let cx2: number;
      let cy2: number;

      if (srcCol === tgtCol) {
        // Same-column connection: route arc cleanly along the outer flank
        const bowLeft = srcCol === 0;
        x1 = bowLeft ? srcBox.left : srcBox.right;
        x2 = bowLeft ? tgtBox.left : tgtBox.right;
        y1 = srcBox.centerY;
        y2 = tgtBox.centerY;
        const offset = bowLeft ? -38 : 38;
        cx1 = x1 + offset;
        cy1 = y1;
        cx2 = x2 + offset;
        cy2 = y2;
      } else if (srcCol < tgtCol) {
        x1 = srcBox.right;
        y1 = srcBox.centerY;
        x2 = tgtBox.left;
        y2 = tgtBox.centerY;

        // Slight vertical arc lift for 2-column spans (Comics -> Animated)
        const spanLift = tgtCol - srcCol === 2 ? -34 : 0;
        const dx = (x2 - x1) * 0.48;
        cx1 = x1 + dx;
        cy1 = y1 + spanLift;
        cx2 = x2 - dx;
        cy2 = y2 + spanLift;
      } else {
        // Right-to-left connection (e.g., Animated -> Live-Action)
        x1 = srcBox.left;
        y1 = srcBox.centerY;
        x2 = tgtBox.right;
        y2 = tgtBox.centerY;

        const spanLift = srcCol - tgtCol === 2 ? 34 : 0;
        const dx = (x1 - x2) * 0.48;
        cx1 = x1 - dx;
        cy1 = y1 + spanLift;
        cx2 = x2 + dx;
        cy2 = y2 + spanLift;
      }

      const d = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
      const midX = cubicPoint(x1, cx1, cx2, x2, 0.5);
      const midY = cubicPoint(y1, cy1, cy2, y2, 0.5);

      const isOutgoing = selectedNodeId === edge.sourceId;
      const isIncoming = selectedNodeId === edge.targetId;
      const isHighlighted = isOutgoing || isIncoming;

      results.push({
        edge,
        d,
        midX,
        midY,
        isHighlighted,
        isIncoming,
        isOutgoing,
      });
    }

    // Draw dimmed edges first, highlighted edges on top
    return results.sort(
      (a, b) => Number(a.isHighlighted) - Number(b.isHighlighted)
    );
  }, [visibleEdges, boxes, nodeMap, selectedNodeId]);

  const renderNodeCard = (node: LoreNode) => {
    const isSelected = node.id === selectedNodeId;
    const relations = connectedToSelectedMap.get(node.id);
    const isConnected = Boolean(relations && relations.length > 0);
    const isDimmed = selectedNodeId !== null && !isSelected && !isConnected;
    const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
    const canonStyle = CANON_STATUS_STYLES[node.canonStatus];

    return (
      <button
        key={node.id}
        ref={(el) => {
          nodeRefs.current[node.id] = el;
        }}
        type="button"
        onClick={() => onSelectNode(node.id)}
        aria-pressed={isSelected}
        className={`relative z-10 w-full rounded-xl border p-3 text-left transition-all ${
          isSelected
            ? 'border-sky-400 bg-sky-500/15 shadow-lg ring-2 ring-sky-500/40'
            : isConnected
              ? 'border-cyan-400/70 bg-[#111827] shadow-md ring-1 ring-cyan-400/35 hover:border-cyan-300'
              : `border-[#1E293B] bg-[#111827] hover:border-slate-500 ${
                  isDimmed ? 'opacity-40 hover:opacity-95' : ''
                }`
        }`}
      >
        {/* Relationship pill when connected to selected node */}
        {!isSelected && isConnected && relations && (
          <div className="mb-1.5 flex flex-wrap gap-1">
            {relations.map(({ edge, direction }) => {
              const rel = RELATION_META[edge.relationType];
              return (
                <span
                  key={edge.id}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${rel.badge}`}
                >
                  {direction === 'incoming' ? (
                    <ArrowDownLeft className="h-2.5 w-2.5" />
                  ) : (
                    <ArrowUpRight className="h-2.5 w-2.5" />
                  )}
                  <span>{rel.label}</span>
                  <span className="opacity-80">({edge.fidelityScore}/5)</span>
                </span>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${mediumStyle.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${mediumStyle.dot}`} />
            {node.medium}
          </span>
          <span className="font-mono text-[11px] font-semibold text-slate-400">
            {node.year}
          </span>
        </div>

        <p className="mt-2 text-sm font-bold leading-snug text-slate-100">
          {node.title}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded border border-[#1E293B] bg-[#090D16] px-1.5 py-0.5 text-[10px] text-slate-300">
            {node.universe}
          </span>
          <span
            className={`rounded-full border px-1.5 py-0.5 text-[9px] font-semibold ${canonStyle}`}
          >
            {node.canonStatus}
          </span>
        </div>
      </button>
    );
  };

  if (nodes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#1E293B] bg-[#111827]/60 p-10 text-center text-sm text-slate-400">
        No lore nodes match the current filters to render on the Visual Node
        Map.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1E293B] bg-[#111827] px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-300">
          <span className="font-bold tracking-wider text-slate-400 uppercase">
            Edge Legend:
          </span>

          {(
            [
              'DIRECT_ADAPTATION',
              'LOOSE_INSPIRATION',
              'TONAL_INSPIRATION',
              'TIMELINE_SEQUEL',
              'CHARACTER_ORIGIN',
              'MULTIVERSE_CROSSOVER',
            ] as RelationType[]
          ).map((type) => {
            const style = EDGE_VISUAL_STYLES[type];
            return (
              <span key={type} className="inline-flex items-center gap-1.5">
                <svg width="24" height="8" aria-hidden="true">
                  <line
                    x1="0"
                    y1="4"
                    x2="24"
                    y2="4"
                    stroke={style.color}
                    strokeWidth="2.5"
                    strokeDasharray={style.dash}
                    strokeLinecap="round"
                  />
                </svg>
                <span>{style.shortLabel}</span>
              </span>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <Link2 className="h-3.5 w-3.5 text-sky-400" />
          <span>{visibleEdges.length} visible edges</span>
        </span>
      </div>

      {/* Bipartite Graph Canvas */}
      <div className="overflow-x-auto rounded-2xl border border-[#1E293B] bg-[#0B101B] p-4 sm:p-6">
        <div
          ref={containerRef}
          className="relative min-w-[760px] px-4"
        >
          {/* SVG Connection Layer */}
          <svg
            width={canvasSize.width}
            height={canvasSize.height}
            className="pointer-events-none absolute inset-0 z-0 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              {Object.entries(EDGE_VISUAL_STYLES).map(([key, style]) => (
                <marker
                  key={key}
                  id={style.markerId}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={style.color} />
                </marker>
              ))}
            </defs>

            {edgePaths.map(({ edge, d, midX, midY, isHighlighted }) => {
              const style = EDGE_VISUAL_STYLES[edge.relationType];
              const opacity = selectedNodeId
                ? isHighlighted
                  ? 0.95
                  : 0.1
                : 0.42;
              const strokeWidth = isHighlighted ? 2.6 : 1.6;

              return (
                <g key={edge.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={style.color}
                    strokeOpacity={opacity}
                    strokeWidth={strokeWidth}
                    strokeDasharray={style.dash}
                    strokeLinecap="round"
                    markerEnd={
                      isHighlighted ? `url(#${style.markerId})` : undefined
                    }
                  />

                  {isHighlighted && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-18"
                        y="-10"
                        width="36"
                        height="20"
                        rx="9"
                        fill="#090D16"
                        stroke={style.color}
                        strokeWidth="1.4"
                      />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fill={style.color}
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {edge.fidelityScore}/5
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* 3-Column HTML Node Grid */}
          <div className="relative z-10 grid grid-cols-3 gap-12 lg:gap-16">
            {/* Column 1: Comics */}
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-sky-300 uppercase">
                  <BookOpen className="h-3.5 w-3.5" />
                  Comics
                </span>
                <span className="font-mono text-[11px] font-semibold text-sky-300">
                  {columns.comics.length}
                </span>
              </div>

              <div className="space-y-3">
                {columns.comics.length > 0 ? (
                  columns.comics.map(renderNodeCard)
                ) : (
                  <div className="rounded-xl border border-dashed border-[#1E293B] p-4 text-center text-xs text-slate-500">
                    No comics in filter
                  </div>
                )}
              </div>
            </div>

            {/* Column 2: Live-Action Films & Series */}
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-300 uppercase">
                  <Film className="h-3.5 w-3.5" />
                  Live-Action
                </span>
                <span className="font-mono text-[11px] font-semibold text-amber-300">
                  {columns.liveAction.length}
                </span>
              </div>

              <div className="space-y-3">
                {columns.liveAction.length > 0 ? (
                  columns.liveAction.map(renderNodeCard)
                ) : (
                  <div className="rounded-xl border border-dashed border-[#1E293B] p-4 text-center text-xs text-slate-500">
                    No live-action works in filter
                  </div>
                )}
              </div>
            </div>

            {/* Column 3: Animated Films & Series */}
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-violet-300 uppercase">
                  <Tv className="h-3.5 w-3.5" />
                  Animated
                </span>
                <span className="font-mono text-[11px] font-semibold text-violet-300">
                  {columns.animated.length}
                </span>
              </div>

              <div className="space-y-3">
                {columns.animated.length > 0 ? (
                  columns.animated.map(renderNodeCard)
                ) : (
                  <div className="rounded-xl border border-dashed border-[#1E293B] p-4 text-center text-xs text-slate-500">
                    No animated works in filter
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
