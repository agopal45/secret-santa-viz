import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import rough from 'roughjs';
import { ZoomIn, ZoomOut, Maximize2, Sparkles, Trash2, Crown, PlayCircle } from 'lucide-react';
import { ConnectedComponent, GiftEdge, Participant } from '../types';
import { getDuckColor } from '../utils/graph';
import { NodePosition } from '../utils/layout';
import { RubberDuckIcon } from './RubberDuckIcon';

interface ChalkGraphCanvasProps {
  participants: Participant[];
  edges: GiftEdge[];
  components: ConnectedComponent[];
  positions: Map<string, NodePosition>;
  currentGiverId: string | null;
  latestEdgeId: string | null;
  onMoveNode: (participantId: string, pos: { x: number; y: number }) => void;
  onAutoArrange: () => void;
  onDeleteEdge: (edgeId: string) => void;
  onSetCurrentGiver: (participantId: string) => void;
}

const NODE_HIT_RADIUS = 46;

export const ChalkGraphCanvas: React.FC<ChalkGraphCanvasProps> = ({
  participants,
  edges,
  components,
  positions,
  currentGiverId,
  latestEdgeId,
  onMoveNode,
  onAutoArrange,
  onDeleteEdge,
  onSetCurrentGiver,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const roughSvgRef = useRef<SVGSVGElement | null>(null);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Dragging state (pan or node drag)
  const dragState = useRef<
    | { type: 'pan'; startX: number; startY: number; origPanX: number; origPanY: number }
    | { type: 'node'; id: string; startX: number; startY: number; origX: number; origY: number; moved: boolean }
    | null
  >(null);

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants]
  );

  const rootSet = useMemo(
    () =>
      new Set(
        components
          .map((c) => c.rootId)
          .filter((id): id is string => Boolean(id))
      ),
    [components]
  );

  const visibleIds = useMemo(() => Array.from(positions.keys()), [positions]);

  const fitToView = useCallback(() => {
    const el = containerRef.current;
    if (!el || positions.size === 0) {
      setPan({ x: 0, y: 0 });
      setZoom(1);
      return;
    }

    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const pos of positions.values()) {
      minX = Math.min(minX, pos.x - 85);
      maxX = Math.max(maxX, pos.x + 85);
      minY = Math.min(minY, pos.y - 85);
      maxY = Math.max(maxY, pos.y + 95);
    }

    const rect = el.getBoundingClientRect();
    const contentW = Math.max(200, maxX - minX);
    const contentH = Math.max(200, maxY - minY);
    const padding = 80;
    const availW = Math.max(240, rect.width - padding);
    const availH = Math.max(240, rect.height - padding);

    const nextZoom = Math.min(1.25, Math.max(0.35, Math.min(availW / contentW, availH / contentH)));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setZoom(nextZoom);
    setPan({
      x: -centerX * nextZoom,
      y: -centerY * nextZoom,
    });
  }, [positions]);

  // Auto-fit gracefully when node count on board changes significantly
  const prevVisibleCount = useRef(0);
  useEffect(() => {
    if (visibleIds.length > 0 && visibleIds.length !== prevVisibleCount.current) {
      // Fit when first appearing or every few nodes added if bounding box grew
      fitToView();
    }
    prevVisibleCount.current = visibleIds.length;
  }, [visibleIds.length, fitToView]);

  // Compute curved edge geometry so arrows look organic and never collide
  const edgeGeometries = useMemo(() => {
    return edges
      .map((edge) => {
        const fromPos = positions.get(edge.fromId);
        const toPos = positions.get(edge.toId);
        if (!fromPos || !toPos) return null;

        const isSelfLoop = edge.fromId === edge.toId;
        if (isSelfLoop) {
          const x = fromPos.x;
          const y = fromPos.y;
          const path = `M ${x + 28} ${y - 34} C ${x + 75} ${y - 95}, ${x - 75} ${y - 95}, ${x - 28} ${y - 34}`;
          return {
            edge,
            path,
            arrowTip: { x: x - 28, y: y - 34 },
            arrowAngle: Math.PI * 0.65,
            labelPos: { x, y: y - 82 },
          };
        }

        const dx = toPos.x - fromPos.x;
        const dy = toPos.y - fromPos.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;

        // Perpendicular vector for slight hand-drawn curve
        const px = -uy;
        const py = ux;

        // Check if reverse edge exists -> curve stronger so arrows stay separate
        const hasReverse = edges.some((e) => e.fromId === edge.toId && e.toId === edge.fromId);
        const curveOffset = hasReverse ? Math.min(46, dist * 0.22) : Math.min(26, dist * 0.12);

        // Elliptical node boundary clearance so arrows never touch the duck circle or bottom name pill
        const getClearance = (dirX: number, dirY: number, extra: number) => {
          const rx = NODE_HIT_RADIUS + 8 + extra;
          const ry = (dirY > 0 ? 68 : 54) + extra;
          return 1 / Math.hypot(dirX / rx, dirY / ry);
        };

        const startClear = getClearance(ux, uy, 2);
        const endClear = getClearance(-ux, -uy, 6);

        const startX = fromPos.x + ux * startClear;
        const startY = fromPos.y + uy * startClear;
        const endX = toPos.x - ux * endClear;
        const endY = toPos.y - uy * endClear;

        const midX = (fromPos.x + toPos.x) / 2 + px * curveOffset;
        const midY = (fromPos.y + toPos.y) / 2 + py * curveOffset;

        // Tangent at t=1 of quadratic bezier (from P1=mid to P2=end)
        const angle = Math.atan2(endY - midY, endX - midX);

        // Label at quadratic bezier t=0.5
        const labelX = 0.25 * startX + 0.5 * midX + 0.25 * endX;
        const labelY = 0.25 * startY + 0.5 * midY + 0.25 * endY;

        return {
          edge,
          path: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
          arrowTip: { x: endX, y: endY },
          arrowAngle: angle,
          labelPos: { x: labelX, y: labelY },
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [edges, positions]);

  // Draw Rough.js sketchy chalk paths for component halos & edges
  useEffect(() => {
    const svg = roughSvgRef.current;
    if (!svg) return;
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    const rc = rough.svg(svg);

    // 1. Subtle dashed chalk loop halos around closed loops
    for (const comp of components) {
      if (!comp.isClosedLoop || comp.nodeIds.length < 2) continue;
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (const id of comp.nodeIds) {
        const pos = positions.get(id);
        if (!pos) continue;
        minX = Math.min(minX, pos.x);
        maxX = Math.max(maxX, pos.x);
        minY = Math.min(minY, pos.y);
        maxY = Math.max(maxY, pos.y);
      }
      if (!Number.isFinite(minX)) continue;
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const w = maxX - minX + 165;
      const h = maxY - minY + 170;

      const halo = rc.ellipse(cx, cy, w, h, {
        stroke: 'rgba(74, 222, 128, 0.28)',
        strokeWidth: 2,
        roughness: 2.2,
        strokeLineDash: [10, 8],
        seed: comp.nodeIds.length * 17 + 3,
      });
      svg.appendChild(halo);
    }

    // 2. Sketchy chalk arrows for every edge
    for (const geo of edgeGeometries) {
      const isLatest = geo.edge.id === latestEdgeId;
      const isSelected = geo.edge.id === selectedEdgeId;
      const fromP = participantMap.get(geo.edge.fromId);
      const fromColor = fromP ? getDuckColor(fromP.duckColorId).fill : '#f8faf5';

      const strokeColor = isSelected
        ? '#fb7185'
        : isLatest
        ? '#fde047'
        : fromColor;

      const curveNode = rc.path(geo.path, {
        stroke: strokeColor,
        strokeWidth: isSelected || isLatest ? 3.2 : 2.3,
        roughness: 1.35,
        bowing: 1.1,
        seed: geo.edge.order * 31 + 7,
      });
      curveNode.style.opacity = isSelected || isLatest ? '1' : '0.84';
      svg.appendChild(curveNode);

      // Hand-drawn arrowhead
      const headLen = 14;
      const spread = 0.48;
      const x1 = geo.arrowTip.x - headLen * Math.cos(geo.arrowAngle - spread);
      const y1 = geo.arrowTip.y - headLen * Math.sin(geo.arrowAngle - spread);
      const x2 = geo.arrowTip.x - headLen * Math.cos(geo.arrowAngle + spread);
      const y2 = geo.arrowTip.y - headLen * Math.sin(geo.arrowAngle + spread);

      const headPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${geo.arrowTip.x.toFixed(1)} ${geo.arrowTip.y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const headNode = rc.path(headPath, {
        stroke: strokeColor,
        strokeWidth: isSelected || isLatest ? 3.2 : 2.4,
        roughness: 1.1,
        seed: geo.edge.order * 13 + 5,
      });
      svg.appendChild(headNode);
    }
  }, [components, edgeGeometries, latestEdgeId, selectedEdgeId, positions, participantMap]);

  const handlePointerDownBackground = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    setSelectedEdgeId(null);
    setSelectedNodeId(null);
    dragState.current = {
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handlePointerDownNode = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    const pos = positions.get(id);
    if (!pos) return;
    setSelectedEdgeId(null);
    dragState.current = {
      type: 'node',
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragState.current;
    if (!drag) return;

    if (drag.type === 'pan') {
      setPan({
        x: drag.origPanX + (e.clientX - drag.startX),
        y: drag.origPanY + (e.clientY - drag.startY),
      });
    } else if (drag.type === 'node') {
      const dx = (e.clientX - drag.startX) / zoom;
      const dy = (e.clientY - drag.startY) / zoom;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
      }
      if (drag.moved) {
        onMoveNode(drag.id, { x: drag.origX + dx, y: drag.origY + dy });
      }
    }
  };

  const handlePointerUp = () => {
    const drag = dragState.current;
    if (drag && drag.type === 'node' && !drag.moved) {
      setSelectedNodeId((prev) => (prev === drag.id ? null : drag.id));
    }
    dragState.current = null;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setZoom((z) => Math.min(2.2, Math.max(0.3, z * factor)));
  };

  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) ?? null;
  const selectedNode = participants.find((p) => p.id === selectedNodeId) ?? null;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDownBackground}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
      className="relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing touch-none"
    >
      {/* Empty state hint before first person is picked */}
      {visibleIds.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="mb-2 opacity-90">
            <RubberDuckIcon shape={3} colorId="lemon" size={88} />
          </div>
          <p className="text-2xl md:text-3xl text-yellow-100/85">
            Chalkboard is ready!
          </p>
          <p className="text-lg text-white/60 max-w-md mt-1">
            Spin the wheel or pick the first gift giver above to draw the first rubber duck onto the board.
          </p>
        </div>
      )}

      {/* World transform layer centered at 50%, 50% */}
      <div
        className="absolute left-1/2 top-1/2 origin-center will-change-transform"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {/* Unclipped SVG layer for Rough.js arrows & component halos */}
        <svg
          ref={roughSvgRef}
          width="4000"
          height="4000"
          viewBox="-2000 -2000 4000 4000"
          className="pointer-events-none absolute -left-[2000px] -top-[2000px] overflow-visible"
        />

        {/* Interactive SVG overlay for clicking edge labels / hitting edges */}
        <svg
          width="4000"
          height="4000"
          viewBox="-2000 -2000 4000 4000"
          className="absolute -left-[2000px] -top-[2000px] overflow-visible pointer-events-none"
        >
          {edgeGeometries.map((geo) => {
            const isSelected = geo.edge.id === selectedEdgeId;
            return (
              <g key={geo.edge.id} className="pointer-events-auto cursor-pointer">
                {/* Wide invisible hit target */}
                <path
                  d={geo.path}
                  stroke="transparent"
                  strokeWidth="22"
                  fill="none"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedNodeId(null);
                    setSelectedEdgeId((prev) => (prev === geo.edge.id ? null : geo.edge.id));
                  }}
                />
                {/* Order badge (#1, #2...) */}
                <g
                  transform={`translate(${geo.labelPos.x}, ${geo.labelPos.y})`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedNodeId(null);
                    setSelectedEdgeId((prev) => (prev === geo.edge.id ? null : geo.edge.id));
                  }}
                >
                  <circle
                    r="11"
                    fill={isSelected ? '#be123c' : '#13201b'}
                    stroke={isSelected ? '#fecdd3' : 'rgba(255,255,255,0.55)'}
                    strokeWidth="1.5"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#f8faf5"
                    fontSize="11"
                  >
                    {geo.edge.order}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Component Loop Status Badges */}
        {components.map((comp) => {
          if (!comp.isClosedLoop || comp.nodeIds.length < 2) return null;
          let minY = Infinity,
            minX = Infinity,
            maxX = -Infinity;
          for (const id of comp.nodeIds) {
            const pos = positions.get(id);
            if (!pos) continue;
            minY = Math.min(minY, pos.y);
            minX = Math.min(minX, pos.x);
            maxX = Math.max(maxX, pos.x);
          }
          if (!Number.isFinite(minY)) return null;
          return (
            <div
              key={comp.id}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-emerald-300/60 bg-emerald-950/80 px-3 py-0.5 text-xs font-bold text-emerald-200 shadow"
              style={{
                left: (minX + maxX) / 2,
                top: minY - 94,
              }}
            >
              Loop of {comp.nodeIds.length} ✓
            </div>
          );
        })}

        {/* Rubber Duck Nodes */}
        {visibleIds.map((id) => {
          const p = participantMap.get(id);
          const pos = positions.get(id);
          if (!p || !pos) return null;

          const isCurrent = p.id === currentGiverId;
          const isRoot = rootSet.has(p.id);
          const isSelected = p.id === selectedNodeId;
          const color = getDuckColor(p.duckColorId);
          const hasGiven = edges.some((e) => e.fromId === p.id);
          const hasReceived = edges.some((e) => e.toId === p.id);

          return (
            <div
              key={p.id}
              onPointerDown={(e) => handlePointerDownNode(e, p.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group"
              style={{ left: pos.x, top: pos.y }}
            >
              {/* Active turn dashed ring */}
              {isCurrent && (
                <div
                  className="pointer-events-none absolute -top-2 w-[94px] h-[94px] rounded-full border-2 border-dashed border-yellow-300"
                />
              )}

              {/* Root Badge */}
              {isRoot && (
                <div
                  className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-amber-500/25 border border-amber-300/70 px-2.5 py-0.5 text-[11px] text-amber-200 whitespace-nowrap"
                  title="Started this group"
                >
                  <Crown size={11} />
                  Root
                </div>
              )}

              {/* Chalk circle around duck */}
              <div
                className={`relative flex items-center justify-center w-[78px] h-[78px] rounded-full transition-transform group-hover:scale-105 ${
                  isSelected
                    ? 'ring-2 ring-sky-300 bg-sky-400/15'
                    : isCurrent
                    ? 'bg-yellow-300/15'
                    : hasGiven && hasReceived
                    ? 'bg-white/5'
                    : 'bg-black/20'
                }`}
                style={{
                  border: `2px ${hasGiven ? 'solid' : 'dashed'} ${
                    isCurrent ? '#fde047' : color.stroke + '88'
                  }`,
                }}
              >
                <div>
                  <RubberDuckIcon shape={p.duckShape} colorId={p.duckColorId} size={62} />
                </div>
              </div>

              {/* Hand-drawn Name Banner */}
              <div
                className={`mt-1.5 px-3 py-1 rounded-lg text-sm leading-relaxed whitespace-nowrap border ${
                  isCurrent
                    ? 'bg-yellow-300 text-slate-950 border-yellow-100 shadow-lg'
                    : 'bg-black/55 text-white border-white/25'
                }`}
              >
                {p.name}
              </div>

              {isCurrent && (
                <div className="mt-1 text-xs text-yellow-200">
                  Giving Now
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Edge Popover (Delete / Fix connection) */}
      {selectedEdge && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="chalk-panel absolute bottom-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2.5"
        >
          <span className="text-base">
            Gift #{selectedEdge.order}:{' '}
            <strong className="text-yellow-200">
              {participantMap.get(selectedEdge.fromId)?.name}
            </strong>{' '}
            →{' '}
            <strong className="text-emerald-200">
              {participantMap.get(selectedEdge.toId)?.name}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => {
              onDeleteEdge(selectedEdge.id);
              setSelectedEdgeId(null);
            }}
            className="chalk-btn chalk-btn-coral px-3 py-1 text-sm font-bold"
          >
            <Trash2 size={14} />
            Remove Arrow
          </button>
        </div>
      )}

      {/* Selected Node Quick Actions */}
      {selectedNode && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="chalk-panel absolute bottom-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2.5"
        >
          <RubberDuckIcon shape={selectedNode.duckShape} colorId={selectedNode.duckColorId} size={34} />
          <span className="text-lg font-bold">{selectedNode.name}</span>
          {selectedNode.id !== currentGiverId && !edges.some((e) => e.fromId === selectedNode.id) && (
            <button
              type="button"
              onClick={() => {
                onSetCurrentGiver(selectedNode.id);
                setSelectedNodeId(null);
              }}
              className="chalk-btn chalk-btn-primary px-3 py-1 text-sm font-bold"
            >
              <PlayCircle size={15} />
              Make Current Giver
            </button>
          )}
        </div>
      )}

      {/* Bottom-right Pan/Zoom & Auto-Arrange Controls */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-5 right-4 z-20 flex items-center gap-1.5 chalk-panel px-2.5 py-1.5"
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.2, z * 1.18))}
          className="chalk-btn p-1.5"
          title="Zoom In"
        >
          <ZoomIn size={16} />
        </button>
        <span className="text-sm w-11 text-center text-white/80">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.3, z / 1.18))}
          className="chalk-btn p-1.5"
          title="Zoom Out"
        >
          <ZoomOut size={16} />
        </button>
        <button
          type="button"
          onClick={fitToView}
          className="chalk-btn px-2.5 py-1 text-sm"
          title="Fit all components to screen"
        >
          <Maximize2 size={14} />
          Fit
        </button>
        <button
          type="button"
          onClick={() => {
            onAutoArrange();
            setTimeout(fitToView, 20);
          }}
          className="chalk-btn px-2.5 py-1 text-sm text-yellow-200"
          title="Snap dragged ducks back into neat trees & loops"
        >
          <Sparkles size={14} />
          Auto-Arrange
        </button>
      </div>
    </div>
  );
};
