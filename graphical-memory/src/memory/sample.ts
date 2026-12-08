import Graph from "graphology";
import { seededRandom } from "../mathematics/hash";
import type {
  MemoryEdgeAttributes,
  MemoryGraph,
  MemoryKind,
  MemoryNodeAttributes,
  RelationKind,
} from "./types";

/**
 * Deterministic synthetic memory graph for developing the visuals. It is sample data, not
 * real memory: replace it with an adapter over your memory store.
 */
export interface SampleSpec {
  readonly seed: number;
  readonly clusters: number;
  readonly perCluster: number;
  readonly crossLinks: number;
}

export const DEFAULT_SAMPLE: SampleSpec = { seed: 20261208, clusters: 6, perCluster: 28, crossLinks: 40 };

const TOPICS = ["Ingestion", "Recall", "Planning", "Language", "Perception", "Reflection", "Motor", "Valence"];
const KINDS: readonly MemoryKind[] = ["episodic", "semantic", "procedural", "working"];
const RELATIONS: readonly RelationKind[] = ["association", "causal", "temporal", "semantic"];
const EPOCH = Date.UTC(2026, 0, 1);
const SPAN_MS = 1000 * 60 * 60 * 24 * 330;
const MIN_WEIGHT = 0.15;
const EXTRA_LINK_PROBABILITY = 0.55;
const MAX_ATTEMPTS_PER_LINK = 20;

function validate(spec: SampleSpec): void {
  const positive = (value: number) => Number.isInteger(value) && value > 0;
  if (!positive(spec.clusters) || !positive(spec.perCluster) || !Number.isInteger(spec.crossLinks) || spec.crossLinks < 0) {
    throw new Error(`Invalid sample spec: ${JSON.stringify(spec)}`);
  }
}

const pick = <T>(items: readonly T[], random: () => number): T => items[Math.floor(random() * items.length)] as T;
const nodeId = (cluster: number, index: number) => `m-${cluster}-${index}`;

function link(graph: MemoryGraph, source: string, target: string, attributes: MemoryEdgeAttributes): boolean {
  if (source === target || graph.hasEdge(source, target) || graph.hasEdge(target, source)) return false;
  graph.addEdgeWithKey(`e:${source}>${target}`, source, target, attributes);
  return true;
}

function edgeAttributes(random: () => number): MemoryEdgeAttributes {
  return { relation: pick(RELATIONS, random), weight: MIN_WEIGHT + (1 - MIN_WEIGHT) * random() };
}

function addCluster(graph: MemoryGraph, cluster: number, spec: SampleSpec, random: () => number): void {
  const topic = TOPICS[cluster % TOPICS.length] as string;
  for (let index = 0; index < spec.perCluster; index += 1) {
    const kind = pick(KINDS, random);
    const attributes: MemoryNodeAttributes = {
      label: `${topic} · ${kind} ${index + 1}`,
      kind,
      salience: random(),
      createdAt: Math.round(EPOCH + random() * SPAN_MS),
    };
    graph.addNode(nodeId(cluster, index), attributes);
    if (index === 0) continue;
    link(graph, nodeId(cluster, index), nodeId(cluster, Math.floor(random() * index)), edgeAttributes(random));
    if (random() < EXTRA_LINK_PROBABILITY) {
      link(graph, nodeId(cluster, index), nodeId(cluster, Math.floor(random() * index)), edgeAttributes(random));
    }
  }
}

function addCrossLinks(graph: MemoryGraph, spec: SampleSpec, random: () => number): void {
  if (spec.clusters < 2) return;
  for (let added = 0; added < spec.crossLinks; added += 1) {
    for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_LINK; attempt += 1) {
      const a = Math.floor(random() * spec.clusters);
      const b = Math.floor(random() * spec.clusters);
      if (a === b) continue;
      const source = nodeId(a, Math.floor(random() * spec.perCluster));
      const target = nodeId(b, Math.floor(random() * spec.perCluster));
      if (link(graph, source, target, { ...edgeAttributes(random), relation: "association" })) break;
    }
  }
}

export function generateSampleMemory(spec: SampleSpec = DEFAULT_SAMPLE): MemoryGraph {
  validate(spec);
  const random = seededRandom(spec.seed);
  const graph: MemoryGraph = new Graph<MemoryNodeAttributes, MemoryEdgeAttributes>({
    type: "directed",
    multi: false,
    allowSelfLoops: false,
  });
  for (let cluster = 0; cluster < spec.clusters; cluster += 1) addCluster(graph, cluster, spec, random);
  addCrossLinks(graph, spec, random);
  return graph;
}
