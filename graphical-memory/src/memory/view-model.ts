import type { MemoryGraph, MemoryKind, RelationKind } from "./types";

/**
 * Plain objects handed to a force-graph view. The force-graph libraries add positions to these
 * and replace link endpoints with node references, so each view gets its own fresh copy and
 * the Graphology graph stays the untouched source of truth.
 */
export interface ViewNode {
  readonly id: string;
  readonly label: string;
  readonly kind: MemoryKind;
  readonly salience: number;
  readonly createdAt: number;
  readonly community: number;
  readonly importance: number;
}

export interface ViewLink {
  readonly id: string;
  readonly source: string;
  readonly target: string;
  readonly relation: RelationKind;
  readonly weight: number;
  readonly intraCommunity: boolean;
}

export interface ViewModel {
  readonly nodes: ViewNode[];
  readonly links: ViewLink[];
}

export function toViewModel(graph: MemoryGraph): ViewModel {
  const nodes = graph.mapNodes((id, a): ViewNode => ({
    id,
    label: a.label,
    kind: a.kind,
    salience: a.salience,
    createdAt: a.createdAt,
    community: a.community ?? 0,
    importance: a.importance ?? 0,
  }));
  const links = graph.mapEdges((id, a, source, target, sourceAttributes, targetAttributes): ViewLink => ({
    id,
    source,
    target,
    relation: a.relation,
    weight: a.weight,
    intraCommunity: (sourceAttributes.community ?? 0) === (targetAttributes.community ?? 0),
  }));
  return { nodes, links };
}

/** The node plus all neighbours in either direction; empty when nothing is focused. */
export function neighbourhood(graph: MemoryGraph, nodeId: string | null): ReadonlySet<string> {
  if (nodeId === null || !graph.hasNode(nodeId)) return new Set();
  return new Set([nodeId, ...graph.neighbors(nodeId)]);
}

export function rankByImportance(nodes: readonly ViewNode[], limit: number): ViewNode[] {
  return [...nodes].sort((a, b) => b.importance - a.importance).slice(0, limit);
}
