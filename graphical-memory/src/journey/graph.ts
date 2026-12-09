import Graph from "graphology";
import type { TransformationKey } from "../mathematics/transformations";
import type {
  JourneyGraph,
  JourneyLink,
  JourneyLinkAttributes,
  JourneyLinkKind,
  JourneyNode,
  JourneyNodeAttributes,
  LayerDepth,
  MotifJourney,
} from "./types";

/**
 * The Motif Journey as a Graphology graph, plus the progressive-disclosure rules: every
 * era-shifter is always visible, and selecting a node reveals the children of it and of each
 * of its ancestors. The graph is the source of truth; views get fresh plain objects.
 */
export function buildJourneyGraph(journey: MotifJourney): JourneyGraph {
  const graph: JourneyGraph = new Graph<JourneyNodeAttributes, JourneyLinkAttributes>({
    type: "directed",
    multi: true,
    allowSelfLoops: false,
  });
  const byId = new Map(journey.nodes.map((node) => [node.id, node]));
  const eraIndex = new Map(journey.nodes.filter((node) => node.layer === 0).map((node) => [node.id, node.order]));

  const rootOf = (node: JourneyNode): string => {
    let current = node;
    while (current.parent !== null) current = byId.get(current.parent) ?? current;
    return current.id;
  };

  for (const node of journey.nodes) {
    const era = rootOf(node);
    graph.addNode(node.id, { ...node, era, eraIndex: eraIndex.get(era) ?? 0 });
  }
  for (const link of journey.links) graph.addDirectedEdgeWithKey(link.id, link.source, link.target, link);
  return graph;
}

/** Ids from the era-shifter down to `id`, inclusive; empty for unknown ids. */
export function ancestry(graph: JourneyGraph, id: string | null): string[] {
  if (id === null || !graph.hasNode(id)) return [];
  const path: string[] = [];
  let current: string | null = id;
  while (current !== null && graph.hasNode(current)) {
    path.unshift(current);
    current = graph.getNodeAttribute(current, "parent");
  }
  return path;
}

/** Children of `id` in authored order. */
export function childrenOf(graph: JourneyGraph, id: string): string[] {
  if (!graph.hasNode(id)) return [];
  return graph
    .outEdges(id)
    .filter((edge) => graph.getEdgeAttribute(edge, "kind") === "unfolds")
    .map((edge) => graph.target(edge))
    .sort((a, b) => graph.getNodeAttribute(a, "order") - graph.getNodeAttribute(b, "order"));
}

/** Era-shifters in arc order. */
export function eraIds(graph: JourneyGraph): string[] {
  return graph
    .filterNodes((_, attributes) => attributes.layer === 0)
    .sort((a, b) => graph.getNodeAttribute(a, "order") - graph.getNodeAttribute(b, "order"));
}

/** Nodes on screen for a focus: all era-shifters plus the children along the focus path. */
export function visibleNodeIds(graph: JourneyGraph, focusId: string | null): ReadonlySet<string> {
  const visible = new Set(eraIds(graph));
  for (const id of ancestry(graph, focusId)) {
    visible.add(id);
    for (const child of childrenOf(graph, id)) visible.add(child);
  }
  return visible;
}

export interface CrossLink {
  readonly link: JourneyLink;
  readonly otherId: string;
  readonly direction: "out" | "in";
}

/** Transformation links touching `id`, outgoing first, in data order. */
export function crossLinksOf(graph: JourneyGraph, id: string): CrossLink[] {
  if (!graph.hasNode(id)) return [];
  const pick = (edges: string[], direction: "out" | "in"): CrossLink[] =>
    edges
      .map((edge) => graph.getEdgeAttributes(edge))
      .filter((link) => link.kind === "transformation")
      .map((link) => ({ link, otherId: direction === "out" ? link.target : link.source, direction }));
  return [...pick(graph.outEdges(id), "out"), ...pick(graph.inEdges(id), "in")];
}

/* ------------------------------------------------------------------ view model */

export interface JourneyViewNode {
  readonly id: string;
  readonly title: string;
  readonly layer: LayerDepth;
  readonly parent: string | null;
  readonly order: number;
  readonly year?: number;
  readonly era: string;
  readonly eraIndex: number;
  readonly siblingCount: number;
}

export interface JourneyViewLink {
  readonly id: string;
  readonly source: string;
  readonly target: string;
  readonly kind: JourneyLinkKind;
  readonly transformation?: TransformationKey;
}

export interface JourneyView {
  readonly nodes: JourneyViewNode[];
  readonly links: JourneyViewLink[];
}

/** Fresh plain objects for the renderer: the visible nodes and the links between them. */
export function journeyView(graph: JourneyGraph, focusId: string | null): JourneyView {
  const visible = visibleNodeIds(graph, focusId);
  const nodes = [...visible].map((id): JourneyViewNode => {
    const a = graph.getNodeAttributes(id);
    const siblings = a.parent === null ? graph.order : childrenOf(graph, a.parent).length;
    return {
      id,
      title: a.title,
      layer: a.layer,
      parent: a.parent,
      order: a.order,
      ...(a.year === undefined ? {} : { year: a.year }),
      era: a.era,
      eraIndex: a.eraIndex,
      siblingCount: siblings,
    };
  });
  const links = graph
    .filterEdges((_, __, source, target) => visible.has(source) && visible.has(target))
    .map((edge): JourneyViewLink => {
      const a = graph.getEdgeAttributes(edge);
      return {
        id: a.id,
        source: a.source,
        target: a.target,
        kind: a.kind,
        ...(a.transformation === undefined ? {} : { transformation: a.transformation }),
      };
    });
  return { nodes, links };
}

/** The focus path plus every node directly linked to the hovered or focused node. */
export function emphasis(graph: JourneyGraph, id: string | null): ReadonlySet<string> {
  if (id === null || !graph.hasNode(id)) return new Set();
  return new Set([...ancestry(graph, id), ...graph.neighbors(id)]);
}

export interface LineageSets {
  readonly ancestors: ReadonlySet<string>;
  readonly descendants: ReadonlySet<string>;
  readonly all: ReadonlySet<string>;
}

/**
 * Computes full evolutionary lineage of `id`:
 * - ancestors: hierarchical parents plus incoming directed influences (up to 3 hops)
 * - descendants: hierarchical children plus outgoing directed influences (up to 3 hops)
 */
export function lineageEmphasis(graph: JourneyGraph, id: string | null): LineageSets {
  if (id === null || !graph.hasNode(id)) {
    return { ancestors: new Set(), descendants: new Set(), all: new Set() };
  }

  const ancestors = new Set<string>();
  const descendants = new Set<string>();

  // Walk backward for ancestors (in-edges + parent chain)
  const backQueue: { node: string; depth: number }[] = [{ node: id, depth: 0 }];
  const backSeen = new Set<string>([id]);
  while (backQueue.length > 0) {
    const item = backQueue.shift();
    if (!item || item.depth >= 3) continue;
    for (const edge of graph.inEdges(item.node)) {
      const src = graph.source(edge);
      if (!backSeen.has(src)) {
        backSeen.add(src);
        ancestors.add(src);
        backQueue.push({ node: src, depth: item.depth + 1 });
      }
    }
  }
  for (const anc of ancestry(graph, id)) {
    if (anc !== id) ancestors.add(anc);
  }

  // Walk forward for descendants (out-edges)
  const fwdQueue: { node: string; depth: number }[] = [{ node: id, depth: 0 }];
  const fwdSeen = new Set<string>([id]);
  while (fwdQueue.length > 0) {
    const item = fwdQueue.shift();
    if (!item || item.depth >= 3) continue;
    for (const edge of graph.outEdges(item.node)) {
      const tgt = graph.target(edge);
      if (!fwdSeen.has(tgt)) {
        fwdSeen.add(tgt);
        descendants.add(tgt);
        fwdQueue.push({ node: tgt, depth: item.depth + 1 });
      }
    }
  }

  const all = new Set<string>([id, ...ancestors, ...descendants]);
  return { ancestors, descendants, all };
}
