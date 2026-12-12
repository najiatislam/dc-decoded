'use client';

import {
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Eye,
  Link2,
  Maximize2,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  MEDIUM_BADGE_STYLES,
  RELATION_META,
} from '@/components/NodeInspector';
import type {
  ConnectionEdge,
  LoreNode,
  MediumType,
  RelationType,
} from '@/types/lore';

interface VisualNodeMapProps {
  nodes: LoreNode[];
  edges: ConnectionEdge[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

interface Point {
  x: number;
  y: number;
}

const SVG_WIDTH = 1040;
const MIN_CANVAS_HEIGHT = 640;

const EDGE_VISUAL_STYLES: Record<
  RelationType,
  { color: string; dash?: string; markerId: string; shortLabel: string }
> = {
  DIRECT_ADAPTATION: {
    color: 'var(--map-link-direct)',
    markerId: 'map-arrow-direct',
    shortLabel: 'Direct Adaptation',
  },
  LOOSE_INSPIRATION: {
    color: 'var(--map-link-neutral)',
    dash: '6 4',
    markerId: 'map-arrow-loose',
    shortLabel: 'Loose Inspiration',
  },
  TONAL_INSPIRATION: {
    color: 'var(--map-link-tonal)',
    dash: '3 4',
    markerId: 'map-arrow-tonal',
    shortLabel: 'Tonal Inspiration',
  },
  TIMELINE_SEQUEL: {
    color: 'var(--map-link-sequel)',
    markerId: 'map-arrow-sequel',
    shortLabel: 'Timeline Sequel',
  },
  CHARACTER_ORIGIN: {
    color: 'var(--map-link-origin)',
    dash: '8 3 2 3',
    markerId: 'map-arrow-origin',
    shortLabel: 'Character Origin',
  },
  MULTIVERSE_CROSSOVER: {
    color: 'var(--map-link-multiverse)',
    dash: '5 3',
    markerId: 'map-arrow-multiverse',
    shortLabel: 'Multiverse Crossover',
  },
};

const MEDIUM_NODE_COLORS: Record<
  MediumType,
  { fill: string; stroke: string; label: string }
> = {
  'Comic Arc': { fill: 'var(--world-art-ink)', stroke: 'var(--medium-comic)', label: 'Comic Arc' },
  'Live-Action Film': {
    fill: 'var(--world-art-ink)',
    stroke: 'var(--medium-film)',
    label: 'Live-Action Film',
  },
  'Animated Film': {
    fill: 'var(--world-art-ink)',
    stroke: 'var(--medium-animation)',
    label: 'Animated Film',
  },
  'Live-Action Series': {
    fill: 'var(--world-art-ink)',
    stroke: 'var(--medium-tv)',
    label: 'Live-Action Series',
  },
  'Animated Series': {
    fill: 'var(--world-art-ink)',
    stroke: 'var(--medium-animation)',
    label: 'Animated Series',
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

function truncateLabel(text: string, max = 22): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export default function VisualNodeMap({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
}: VisualNodeMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [draggedPositions, setDraggedPositions] = useState<
    Record<string, Point>
  >({});
  const [expandedMobileIds, setExpandedMobileIds] = useState<
    Record<string, boolean>
  >({});

  const interactionRef = useRef<
    | {
        mode: 'pan';
        startClientX: number;
        startClientY: number;
        originPan: Point;
      }
    | {
        mode: 'drag-node';
        nodeId: string;
        startClientX: number;
        startClientY: number;
        originNodePos: Point;
        moved: boolean;
      }
    | null
  >(null);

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

  const connectionCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const edge of visibleEdges) {
      counts.set(edge.sourceId, (counts.get(edge.sourceId) ?? 0) + 1);
      counts.set(edge.targetId, (counts.get(edge.targetId) ?? 0) + 1);
    }
    return counts;
  }, [visibleEdges]);

  const { basePositions, canvasHeight } = useMemo(() => {
    const colBuckets: [LoreNode[], LoreNode[], LoreNode[]] = [[], [], []];
    for (const node of nodes) {
      colBuckets[getColumnIndex(node)].push(node);
    }

    const maxRows = Math.max(
      colBuckets[0].length,
      colBuckets[1].length,
      colBuckets[2].length,
      1
    );
    const rowSpacing = 84;
    const topMargin = 78;
    const height = Math.max(MIN_CANVAS_HEIGHT, topMargin + maxRows * rowSpacing + 40);
    const colX = [175, 520, 865];

    const positions: Record<string, Point> = {};
    colBuckets.forEach((bucket, colIdx) => {
      const totalBucketHeight = (bucket.length - 1) * rowSpacing;
      const startY =
        topMargin + Math.max(0, (height - topMargin - 40 - totalBucketHeight) / 2);

      bucket.forEach((node, rowIdx) => {
        const staggerX = rowIdx % 2 === 0 ? -18 : 18;
        positions[node.id] = {
          x: colX[colIdx] + staggerX,
          y: startY + rowIdx * rowSpacing,
        };
      });
    });

    return { basePositions: positions, canvasHeight: height };
  }, [nodes]);

  const effectivePositions = useMemo(() => {
    const merged: Record<string, Point> = {};
    for (const node of nodes) {
      merged[node.id] =
        draggedPositions[node.id] ??
        basePositions[node.id] ?? { x: SVG_WIDTH / 2, y: 120 };
    }
    return merged;
  }, [nodes, draggedPositions, basePositions]);

  const focusNodeId = hoveredNodeId ?? selectedNodeId;

  const connectedNeighbors = useMemo(() => {
    const map = new Map<
      string,
      Array<{ edge: ConnectionEdge; direction: 'incoming' | 'outgoing' }>
    >();
    if (!focusNodeId) return map;

    for (const edge of visibleEdges) {
      if (edge.sourceId === focusNodeId) {
        const arr = map.get(edge.targetId) ?? [];
        arr.push({ edge, direction: 'outgoing' });
        map.set(edge.targetId, arr);
      } else if (edge.targetId === focusNodeId) {
        const arr = map.get(edge.sourceId) ?? [];
        arr.push({ edge, direction: 'incoming' });
        map.set(edge.sourceId, arr);
      }
    }
    return map;
  }, [focusNodeId, visibleEdges]);

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setDraggedPositions({});
  };

  const handleZoomBy = (delta: number) => {
    setZoom((prev) => Math.min(2.1, Math.max(0.55, Number((prev + delta).toFixed(2)))));
  };

  const handleWheel = (event: ReactWheelEvent<SVGSVGElement>) => {
    event.preventDefault();
    const step = event.deltaY < 0 ? 0.1 : -0.1;
    handleZoomBy(step);
  };

  const handleCanvasPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    interactionRef.current = {
      mode: 'pan',
      startClientX: event.clientX,
      startClientY: event.clientY,
      originPan: { ...pan },
    };
  };

  const handleNodePointerDown = (
    event: ReactPointerEvent<SVGGElement>,
    nodeId: string
  ) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    svgRef.current?.setPointerCapture(event.pointerId);
    const pos = effectivePositions[nodeId] ?? { x: 0, y: 0 };
    interactionRef.current = {
      mode: 'drag-node',
      nodeId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originNodePos: { ...pos },
      moved: false,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const active = interactionRef.current;
    if (!active) return;

    const dxScreen = event.clientX - active.startClientX;
    const dyScreen = event.clientY - active.startClientY;

    if (active.mode === 'pan') {
      setPan({
        x: active.originPan.x + dxScreen,
        y: active.originPan.y + dyScreen,
      });
      return;
    }

    if (Math.hypot(dxScreen, dyScreen) > 4) {
      active.moved = true;
    }

    const svgEl = svgRef.current;
    const scaleFactor =
      svgEl && svgEl.clientWidth > 0
        ? (SVG_WIDTH / svgEl.clientWidth) / zoom
        : 1 / zoom;

    setDraggedPositions((prev) => ({
      ...prev,
      [active.nodeId]: {
        x: active.originNodePos.x + dxScreen * scaleFactor,
        y: active.originNodePos.y + dyScreen * scaleFactor,
      },
    }));
  };

  const handlePointerUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    const active = interactionRef.current;
    if (!active) return;

    try {
      svgRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture wasn't active
    }

    if (active.mode === 'drag-node' && !active.moved) {
      onSelectNode(active.nodeId);
    }

    interactionRef.current = null;
  };

  const edgeRenderList = useMemo(() => {
    const items = visibleEdges
      .map((edge) => {
        const src = effectivePositions[edge.sourceId];
        const tgt = effectivePositions[edge.targetId];
        const srcNode = nodeMap.get(edge.sourceId);
        const tgtNode = nodeMap.get(edge.targetId);
        if (!src || !tgt || !srcNode || !tgtNode) return null;

        const srcCol = getColumnIndex(srcNode);
        const tgtCol = getColumnIndex(tgtNode);

        let cx1: number;
        let cy1: number;
        let cx2: number;
        let cy2: number;

        if (srcCol === tgtCol) {
          const offset = srcCol === 0 ? -75 : 75;
          cx1 = src.x + offset;
          cy1 = src.y;
          cx2 = tgt.x + offset;
          cy2 = tgt.y;
        } else {
          const dx = (tgt.x - src.x) * 0.45;
          const lift = Math.abs(tgtCol - srcCol) === 2 ? -42 : 0;
          cx1 = src.x + dx;
          cy1 = src.y + lift;
          cx2 = tgt.x - dx;
          cy2 = tgt.y + lift;
        }

        const d = `M ${src.x} ${src.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${tgt.x} ${tgt.y}`;
        const midX = cubicPoint(src.x, cx1, cx2, tgt.x, 0.5);
        const midY = cubicPoint(src.y, cy1, cy2, tgt.y, 0.5);

        const isHighlighted =
          focusNodeId !== null &&
          (edge.sourceId === focusNodeId || edge.targetId === focusNodeId);

        return { edge, d, midX, midY, isHighlighted };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return items.sort(
      (a, b) => Number(a.isHighlighted) - Number(b.isHighlighted)
    );
  }, [effectivePositions, focusNodeId, nodeMap, visibleEdges]);

  if (nodes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-slate-400">
        No lore nodes match the current filters to render on the Visual Node
        Map.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Legend & Controls Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-300">
            <span className="font-bold tracking-wider text-slate-400 uppercase">
              Edges:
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
                  <svg width="22" height="8" aria-hidden="true">
                    <line
                      x1="0"
                      y1="4"
                      x2="22"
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
            <span>
              {visibleEdges.length} visible edges • Node size = link count
            </span>
          </span>
        </div>

        {/* Desktop Interactive Zoom / Pan Controls */}
        <div className="hidden flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 md:flex">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <Move className="h-3.5 w-3.5 text-sky-400" />
            <span>
              Drag background to pan • Drag any node to reposition • Hover to
              isolate neighbors • Click to inspect
            </span>
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleZoomBy(-0.15)}
              aria-label="Zoom out"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 text-slate-300 hover:border-sky-500/50 hover:text-[var(--text-primary)]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-12 text-center font-numeric text-xs font-semibold text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomBy(0.15)}
              aria-label="Zoom in"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 text-slate-300 hover:border-sky-500/50 hover:text-[var(--text-primary)]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="ml-1 inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-[var(--border-hover)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset view</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Interactive Pan/Zoom/Drag SVG Canvas (>= 768px) */}
      <div className="hidden overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] shadow-inner md:block">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_WIDTH} ${canvasHeight}`}
          onWheel={handleWheel}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-[640px] w-full cursor-grab touch-none select-none active:cursor-grabbing"
          role="img"
          aria-label="Interactive DC continuity node map"
        >
          <defs>
            {Object.entries(EDGE_VISUAL_STYLES).map(([key, style]) => (
              <marker
                key={key}
                id={style.markerId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={style.color} />
              </marker>
            ))}
          </defs>

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Column Headers */}
            <g className="pointer-events-none">
              <text
                x="175"
                y="34"
                textAnchor="middle"
                fill="var(--map-link-origin)"
                fontSize="12"
                fontWeight="700"
                letterSpacing="1.6"
              >
                COMICS
              </text>
              <text
                x="520"
                y="34"
                textAnchor="middle"
                fill="var(--map-link-neutral)"
                fontSize="12"
                fontWeight="700"
                letterSpacing="1.6"
              >
                LIVE-ACTION FILMS &amp; SERIES
              </text>
              <text
                x="865"
                y="34"
                textAnchor="middle"
                fill="var(--map-link-tonal)"
                fontSize="12"
                fontWeight="700"
                letterSpacing="1.6"
              >
                ANIMATED FILMS &amp; SERIES
              </text>
            </g>

            {/* Edges */}
            {edgeRenderList.map(({ edge, d, midX, midY, isHighlighted }) => {
              const style = EDGE_VISUAL_STYLES[edge.relationType];
              const baseWidth = 1.1 + edge.fidelityScore * 0.52;
              const strokeWidth = isHighlighted ? baseWidth + 1.1 : baseWidth;
              const strokeOpacity = focusNodeId
                ? isHighlighted
                  ? 0.96
                  : 0.08
                : 0.35 + edge.fidelityScore * 0.07;

              return (
                <g key={edge.id} className="pointer-events-none">
                  <path
                    d={d}
                    fill="none"
                    stroke={style.color}
                    strokeOpacity={strokeOpacity}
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
                        fill="var(--surface-subtle)"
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

            {/* Nodes */}
            {nodes.map((node) => {
              const pos = effectivePositions[node.id] ?? { x: 0, y: 0 };
              const count = connectionCountMap.get(node.id) ?? 0;
              const radius = 19 + Math.min(count, 7) * 2;
              const colors = MEDIUM_NODE_COLORS[node.medium];

              const isSelected = node.id === selectedNodeId;
              const isHovered = node.id === hoveredNodeId;
              const isNeighbor = connectedNeighbors.has(node.id);
              const isDimmed =
                focusNodeId !== null &&
                node.id !== focusNodeId &&
                !isNeighbor;

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onPointerEnter={() => setHoveredNodeId(node.id)}
                  onPointerLeave={() =>
                    setHoveredNodeId((prev) => (prev === node.id ? null : prev))
                  }
                  onPointerDown={(event) => handleNodePointerDown(event, node.id)}
                  style={{ opacity: isDimmed ? 0.22 : 1 }}
                  className="cursor-pointer transition-opacity duration-150 motion-reduce:transition-none"
                >
                  {(isSelected || isHovered || isNeighbor) && (
                    <circle
                      r={radius + 6}
                      fill="none"
                      stroke={
                        isSelected
                          ? 'var(--accent-gold)'
                          : isHovered
                            ? 'var(--medium-comic)'
                            : 'var(--medium-tv)'
                      }
                      strokeWidth="2"
                      strokeOpacity="0.85"
                    />
                  )}

                  <circle
                    r={radius}
                    fill={colors.fill}
                    stroke={isSelected ? 'var(--accent-gold)' : colors.stroke}
                    strokeWidth={isSelected ? 3 : 2}
                  />

                  <text
                    y="-2"
                    textAnchor="middle"
                    fill="var(--map-node-text)"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {node.year}
                  </text>
                  <text
                    y="10"
                    textAnchor="middle"
                    fill="var(--map-node-muted)"
                    fontSize="8.5"
                    fontWeight="600"
                  >
                    {count} {count === 1 ? 'link' : 'links'}
                  </text>

                  <g transform={`translate(0, ${radius + 14})`}>
                    <rect
                      x="-84"
                      y="-10"
                      width="168"
                      height="18"
                      rx="6"
                      fill="var(--surface-subtle)"
                      fillOpacity="0.9"
                      stroke="var(--border)"
                      strokeWidth="1"
                    />
                    <text
                      y="2.5"
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      {truncateLabel(node.title, 24)}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Mobile Tap-to-Expand Fallback (< 768px) */}
      <div className="space-y-3 md:hidden">
        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-sky-400" />
            Tap any story to expand its connections
          </span>
        </div>

        {nodes.map((node) => {
          const isExpanded = Boolean(expandedMobileIds[node.id]);
          const isSelected = node.id === selectedNodeId;
          const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
          const neighborEdges = visibleEdges
            .filter(
              (edge) => edge.sourceId === node.id || edge.targetId === node.id
            )
            .map((edge) => ({
              edge,
              direction:
                edge.sourceId === node.id
                  ? ('outgoing' as const)
                  : ('incoming' as const),
              otherNode: nodeMap.get(
                edge.sourceId === node.id ? edge.targetId : edge.sourceId
              ),
            }))
            .filter(
              (
                item
              ): item is {
                edge: ConnectionEdge;
                direction: 'incoming' | 'outgoing';
                otherNode: LoreNode;
              } => Boolean(item.otherNode)
            );

          return (
            <div
              key={node.id}
              className={`rounded-2xl border bg-[var(--surface)] p-3.5 ${
                isSelected ? 'border-sky-400 ring-1 ring-sky-400/40' : 'border-[var(--border)]'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedMobileIds((prev) => ({
                    ...prev,
                    [node.id]: !prev[node.id],
                  }))
                }
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${mediumStyle.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${mediumStyle.dot}`}
                      />
                      {node.medium}
                    </span>
                    <span className="font-numeric text-[11px] text-slate-400">
                      {node.year}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-bold text-slate-100">
                    {node.title}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 font-numeric text-[11px] text-sky-300">
                    {neighborEdges.length}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="mt-3 space-y-2.5 border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectNode(node.id)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-300"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect &ldquo;{node.title}&rdquo;</span>
                  </button>

                  {neighborEdges.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No visible connections under current filters.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {neighborEdges.map(({ edge, direction, otherNode }) => {
                        const rel = RELATION_META[edge.relationType];
                        return (
                          <button
                            key={edge.id}
                            type="button"
                            onClick={() => onSelectNode(otherNode.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-left"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-200">
                                {otherNode.title} ({otherNode.year})
                              </p>
                              <span
                                className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${rel.badge}`}
                              >
                                {direction === 'incoming' ? (
                                  <ArrowDownLeft className="h-2.5 w-2.5" />
                                ) : (
                                  <ArrowUpRight className="h-2.5 w-2.5" />
                                )}
                                {rel.label} ({edge.fidelityScore}/5)
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
