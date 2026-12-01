import { ConnectedComponent, DUCK_COLORS, DuckShape, GiftEdge, Participant } from '../types';

export function createParticipant(name: string, index: number): Participant {
  const duckShape = (index % 4) as DuckShape;
  const color = DUCK_COLORS[index % DUCK_COLORS.length];
  return {
    id: `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}_${index}`,
    name: name.trim(),
    duckShape,
    duckColorId: color.id,
    manualPos: null,
  };
}

export function getDuckColor(colorId: string) {
  return DUCK_COLORS.find((c) => c.id === colorId) ?? DUCK_COLORS[0];
}

export function getGiverIds(edges: GiftEdge[]): Set<string> {
  return new Set(edges.map((e) => e.fromId));
}

export function getReceiverIds(edges: GiftEdge[]): Set<string> {
  return new Set(edges.map((e) => e.toId));
}

/** Participants who haven't given a gift yet (eligible for spinning wheel / starting next tree) */
export function getRemainingGivers(participants: Participant[], edges: GiftEdge[]): Participant[] {
  const givers = getGiverIds(edges);
  return participants.filter((p) => !givers.has(p.id));
}

/**
 * Computes weakly connected components across active edges (plus any active root/currentGiverId
 * that doesn't have an edge yet so the first picked duck immediately appears on the chalkboard!).
 */
export function computeComponents(
  participants: Participant[],
  edges: GiftEdge[],
  roots: string[],
  currentGiverId: string | null
): ConnectedComponent[] {
  const participantMap = new Map(participants.map((p) => [p.id, p]));
  const activeNodeIds = new Set<string>();

  for (const e of edges) {
    if (participantMap.has(e.fromId)) activeNodeIds.add(e.fromId);
    if (participantMap.has(e.toId)) activeNodeIds.add(e.toId);
  }
  for (const r of roots) {
    if (participantMap.has(r)) activeNodeIds.add(r);
  }
  if (currentGiverId && participantMap.has(currentGiverId)) {
    activeNodeIds.add(currentGiverId);
  }

  // Adjacency (undirected for weakly connected components)
  const adj = new Map<string, Set<string>>();
  for (const id of activeNodeIds) {
    adj.set(id, new Set());
  }
  for (const e of edges) {
    if (adj.has(e.fromId) && adj.has(e.toId)) {
      adj.get(e.fromId)!.add(e.toId);
      adj.get(e.toId)!.add(e.fromId);
    }
  }

  const visited = new Set<string>();
  const components: ConnectedComponent[] = [];

  // Order traversal starting from known roots first so component order stays stable
  const seedOrder = [
    ...roots.filter((id) => activeNodeIds.has(id)),
    ...Array.from(activeNodeIds).filter((id) => !roots.includes(id)),
  ];

  for (const seed of seedOrder) {
    if (visited.has(seed)) continue;

    const compNodes: string[] = [];
    const queue = [seed];
    visited.add(seed);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      compNodes.push(curr);
      for (const next of adj.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }

    const compNodeSet = new Set(compNodes);
    const compEdges = edges
      .filter((e) => compNodeSet.has(e.fromId) && compNodeSet.has(e.toId))
      .sort((a, b) => a.order - b.order);

    const rootId = roots.find((r) => compNodeSet.has(r)) ?? compNodes[0] ?? null;

    // Order nodes along directed edges starting from rootId when possible
    const orderedNodeIds: string[] = [];
    const seenOrder = new Set<string>();
    const outMap = new Map<string, string[]>();
    for (const e of compEdges) {
      const arr = outMap.get(e.fromId) ?? [];
      arr.push(e.toId);
      outMap.set(e.fromId, arr);
    }

    const dfsOrder = (nodeId: string) => {
      if (seenOrder.has(nodeId)) return;
      seenOrder.add(nodeId);
      orderedNodeIds.push(nodeId);
      for (const next of outMap.get(nodeId) ?? []) {
        dfsOrder(next);
      }
    };

    if (rootId) dfsOrder(rootId);
    for (const id of compNodes) {
      if (!seenOrder.has(id)) dfsOrder(id);
    }

    // Closed loop check: every node in this component has at least 1 outgoing & 1 incoming edge, and >= 2 nodes (or self loop)
    const inDeg = new Map<string, number>();
    const outDeg = new Map<string, number>();
    for (const e of compEdges) {
      outDeg.set(e.fromId, (outDeg.get(e.fromId) ?? 0) + 1);
      inDeg.set(e.toId, (inDeg.get(e.toId) ?? 0) + 1);
    }
    const isClosedLoop =
      compEdges.length > 0 &&
      compNodes.every((id) => (outDeg.get(id) ?? 0) >= 1 && (inDeg.get(id) ?? 0) >= 1);

    components.push({
      id: `comp_${rootId ?? compNodes[0]}`,
      nodeIds: compNodes,
      edges: compEdges,
      rootId,
      isClosedLoop,
      orderedNodeIds,
    });
  }

  return components;
}
