import louvain from "graphology-communities-louvain";
import pagerank from "graphology-metrics/centrality/pagerank";
import { seededRandom } from "../mathematics/hash";
import type { MemoryGraph } from "./types";

export interface MemoryAnalysis {
  readonly graph: MemoryGraph;
  readonly communityCount: number;
  readonly modularity: number;
}

const LOUVAIN_SEED = 1;

/**
 * Returns a copy of the graph with `community` (Louvain) and `importance` (PageRank
 * normalised so the most important memory is 1). The input graph is not modified.
 */
export function analyseMemory(source: MemoryGraph): MemoryAnalysis {
  const graph = source.copy() as MemoryGraph;
  if (graph.order === 0) return { graph, communityCount: 0, modularity: 0 };

  const communities = louvain.detailed(graph, { getEdgeWeight: "weight", rng: seededRandom(LOUVAIN_SEED) });
  const ranks = pagerank(graph, { getEdgeWeight: "weight" });
  const maxRank = Math.max(...Object.values(ranks));

  graph.updateEachNodeAttributes((node, attributes) => ({
    ...attributes,
    community: communities.communities[node] ?? 0,
    importance: maxRank > 0 ? (ranks[node] ?? 0) / maxRank : 1,
  }));

  return { graph, communityCount: communities.count, modularity: communities.modularity };
}
