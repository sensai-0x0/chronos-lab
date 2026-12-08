import type Graph from "graphology";

export type MemoryKind = "episodic" | "semantic" | "procedural" | "working";
export type RelationKind = "association" | "causal" | "temporal" | "semantic";

export interface MemoryNodeAttributes {
  readonly label: string;
  readonly kind: MemoryKind;
  /** How strongly the memory was encoded, in [0, 1]. */
  readonly salience: number;
  /** Encoding time, epoch milliseconds. */
  readonly createdAt: number;
  /** Louvain community, assigned by `analyseMemory`. */
  readonly community?: number;
  /** PageRank normalised to (0, 1], assigned by `analyseMemory`. */
  readonly importance?: number;
}

export interface MemoryEdgeAttributes {
  readonly relation: RelationKind;
  /** Association strength in (0, 1]. */
  readonly weight: number;
}

export type MemoryGraph = Graph<MemoryNodeAttributes, MemoryEdgeAttributes>;
