import { ConnectedComponent, Participant } from '../types';

export interface NodePosition {
  x: number;
  y: number;
}

/**
 * Computes clean non-overlapping positions for each connected component
 * (and optional waiting participants) on the chalkboard.
 */
export function computeAutoLayout(
  components: ConnectedComponent[],
  participants: Participant[],
  showWaitingOnBoard: boolean
): Map<string, NodePosition> {
  const positions = new Map<string, NodePosition>();
  const activeIds = new Set<string>();
  for (const c of components) {
    for (const id of c.nodeIds) activeIds.add(id);
  }

  // First compute local layouts for each component (centered around (0,0)) along with bounding box
  interface PlacedComponent {
    comp: ConnectedComponent;
    localPos: Map<string, NodePosition>;
    width: number;
    height: number;
  }

  const NODE_RADIUS = 56;
  const placedComponents: PlacedComponent[] = [];

  for (const comp of components) {
    const localPos = new Map<string, NodePosition>();
    const nodes = comp.orderedNodeIds;
    const count = nodes.length;

    if (count === 1) {
      localPos.set(nodes[0], { x: 0, y: 0 });
    } else if (comp.isClosedLoop) {
      // Arrange closed loop in a clean circle!
      const minSpacing = 148;
      const radius = Math.max(115, (count * minSpacing) / (2 * Math.PI));
      nodes.forEach((id, i) => {
        // Start root at top (-PI/2) and go clockwise
        const angle = -Math.PI / 2 + (2 * Math.PI * i) / count;
        localPos.set(id, {
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
        });
      });
    } else {
      // Growing chain / tree: arrange in an organic gentle arc / snake row
      // If <= 6 nodes in chain, curved U-arc so closing the loop back to root looks natural!
      if (count <= 7 && comp.edges.length === count - 1) {
        const minSpacing = 148;
        const radius = Math.max(125, ((count + 1) * minSpacing) / (2 * Math.PI));
        const arcSpan = Math.min(Math.PI * 1.65, (count / (count + 0.8)) * Math.PI * 2);
        const startAngle = -Math.PI / 2 - arcSpan / 2 + Math.PI * 0.15;
        nodes.forEach((id, i) => {
          const t = count === 1 ? 0 : i / (count - 1);
          const angle = startAngle + t * arcSpan;
          localPos.set(id, {
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius,
          });
        });
      } else {
        // General tree / multi-branch BFS layers from root
        const outAdj = new Map<string, string[]>();
        for (const e of comp.edges) {
          const list = outAdj.get(e.fromId) ?? [];
          list.push(e.toId);
          outAdj.set(e.fromId, list);
        }
        const depth = new Map<string, number>();
        const layers = new Map<number, string[]>();
        const root = comp.rootId ?? nodes[0];
        const q = [root];
        depth.set(root, 0);

        while (q.length > 0) {
          const curr = q.shift()!;
          const d = depth.get(curr)!;
          const arr = layers.get(d) ?? [];
          arr.push(curr);
          layers.set(d, arr);
          for (const nxt of outAdj.get(curr) ?? []) {
            if (!depth.has(nxt)) {
              depth.set(nxt, d + 1);
              q.push(nxt);
            }
          }
        }
        for (const id of nodes) {
          if (!depth.has(id)) {
            const d = layers.size;
            depth.set(id, d);
            layers.set(d, [id]);
          }
        }

        const layerGap = 155;
        const siblingGap = 145;
        const sortedLayers = Array.from(layers.entries()).sort((a, b) => a[0] - b[0]);
        for (const [d, layerNodes] of sortedLayers) {
          const totalW = (layerNodes.length - 1) * siblingGap;
          layerNodes.forEach((id, idx) => {
            localPos.set(id, {
              x: idx * siblingGap - totalW / 2,
              y: d * layerGap,
            });
          });
        }
      }
    }

    // Normalize bounding box of this component around its center
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const pos of localPos.values()) {
      minX = Math.min(minX, pos.x);
      maxX = Math.max(maxX, pos.x);
      minY = Math.min(minY, pos.y);
      maxY = Math.max(maxY, pos.y);
    }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    for (const [id, pos] of localPos.entries()) {
      localPos.set(id, { x: pos.x - cx, y: pos.y - cy });
    }

    placedComponents.push({
      comp,
      localPos,
      width: Math.max(160, maxX - minX + NODE_RADIUS * 2.4),
      height: Math.max(160, maxY - minY + NODE_RADIUS * 2.4),
    });
  }

  // Pack components into rows with comfortable margin
  const MAX_ROW_WIDTH = 1100;
  const COMP_GAP_X = 90;
  const COMP_GAP_Y = 90;

  let cursorX = 0;
  let cursorY = 0;
  let rowHeight = 0;

  interface RowPlacement {
    item: PlacedComponent;
    centerX: number;
    centerY: number;
  }
  const rowPlacements: RowPlacement[] = [];
  let currentRow: { item: PlacedComponent; x: number }[] = [];

  const flushRow = (yBase: number, rHeight: number) => {
    if (currentRow.length === 0) return;
    const last = currentRow[currentRow.length - 1];
    const rowWidth = last.x + last.item.width / 2;
    const shiftX = -rowWidth / 2;
    for (const entry of currentRow) {
      rowPlacements.push({
        item: entry.item,
        centerX: entry.x + shiftX,
        centerY: yBase + rHeight / 2,
      });
    }
    currentRow = [];
  };

  for (const item of placedComponents) {
    if (currentRow.length > 0 && cursorX + item.width > MAX_ROW_WIDTH) {
      flushRow(cursorY, rowHeight);
      cursorY += rowHeight + COMP_GAP_Y;
      cursorX = 0;
      rowHeight = 0;
    }
    const centerX = cursorX + item.width / 2;
    currentRow.push({ item, x: centerX });
    cursorX += item.width + COMP_GAP_X;
    rowHeight = Math.max(rowHeight, item.height);
  }
  flushRow(cursorY, rowHeight);

  // Center entire layout vertically around y = 0
  let totalMinY = Infinity,
    totalMaxY = -Infinity;
  for (const rp of rowPlacements) {
    for (const pos of rp.item.localPos.values()) {
      totalMinY = Math.min(totalMinY, rp.centerY + pos.y);
      totalMaxY = Math.max(totalMaxY, rp.centerY + pos.y);
    }
  }
  const globalCenterY = Number.isFinite(totalMinY) ? (totalMinY + totalMaxY) / 2 : 0;

  for (const rp of rowPlacements) {
    for (const [id, pos] of rp.item.localPos.entries()) {
      positions.set(id, {
        x: rp.centerX + pos.x,
        y: rp.centerY + pos.y - globalCenterY,
      });
    }
  }

  // Waiting nodes dock below active components if enabled
  if (showWaitingOnBoard) {
    const waiting = participants.filter((p) => !activeIds.has(p.id));
    if (waiting.length > 0) {
      const cols = Math.min(8, Math.max(4, Math.ceil(Math.sqrt(waiting.length * 1.5))));
      const spacingX = 130;
      const spacingY = 120;
      const startY = (Number.isFinite(totalMaxY) ? totalMaxY - globalCenterY + 180 : -60);
      waiting.forEach((p, idx) => {
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        const rowCount = Math.min(cols, waiting.length - row * cols);
        const rowW = (rowCount - 1) * spacingX;
        positions.set(p.id, {
          x: col * spacingX - rowW / 2,
          y: startY + row * spacingY,
        });
      });
    }
  }

  return positions;
}

export function resolveParticipantPositions(
  participants: Participant[],
  components: ConnectedComponent[],
  showWaitingOnBoard: boolean
): Map<string, NodePosition> {
  const auto = computeAutoLayout(components, participants, showWaitingOnBoard);
  const finalMap = new Map<string, NodePosition>();

  for (const [id, autoPos] of auto.entries()) {
    const p = participants.find((item) => item.id === id);
    if (p?.manualPos) {
      finalMap.set(id, p.manualPos);
    } else {
      finalMap.set(id, autoPos);
    }
  }

  return finalMap;
}
