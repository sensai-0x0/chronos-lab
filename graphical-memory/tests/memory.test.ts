import { describe, expect, test } from "bun:test";
import { analyseMemory } from "../src/memory/analyse";
import { generateSampleMemory } from "../src/memory/sample";
import { neighbourhood, rankByImportance, toViewModel } from "../src/memory/view-model";

const SPEC = { seed: 7, clusters: 4, perCluster: 12, crossLinks: 10 } as const;

describe("generateSampleMemory", () => {
  test("is deterministic for a seed", () => {
    const a = generateSampleMemory(SPEC).export();
    const b = generateSampleMemory(SPEC).export();
    expect(a).toEqual(b);
  });

  test("produces the requested number of memories with valid attributes", () => {
    const graph = generateSampleMemory(SPEC);
    expect(graph.order).toBe(48);
    graph.forEachNode((_, attributes) => {
      expect(attributes.salience).toBeGreaterThanOrEqual(0);
      expect(attributes.salience).toBeLessThanOrEqual(1);
      expect(attributes.label.length).toBeGreaterThan(0);
    });
    graph.forEachEdge((_, attributes, source, target) => {
      expect(source).not.toBe(target);
      expect(attributes.weight).toBeGreaterThan(0);
      expect(attributes.weight).toBeLessThanOrEqual(1);
    });
  });

  test("rejects invalid specifications", () => {
    expect(() => generateSampleMemory({ ...SPEC, clusters: 0 })).toThrow();
    expect(() => generateSampleMemory({ ...SPEC, perCluster: -1 })).toThrow();
  });
});

describe("analyseMemory", () => {
  test("adds communities and normalised importance without mutating the input", () => {
    const graph = generateSampleMemory(SPEC);
    const before = graph.export();
    const result = analyseMemory(graph);

    expect(graph.export()).toEqual(before);
    expect(result.communityCount).toBeGreaterThan(1);
    let maxImportance = 0;
    result.graph.forEachNode((_, attributes) => {
      expect(Number.isInteger(attributes.community)).toBe(true);
      expect(attributes.importance).toBeGreaterThan(0);
      expect(attributes.importance).toBeLessThanOrEqual(1);
      maxImportance = Math.max(maxImportance, attributes.importance ?? 0);
    });
    expect(maxImportance).toBe(1);
  });

  test("is deterministic", () => {
    const a = analyseMemory(generateSampleMemory(SPEC));
    const b = analyseMemory(generateSampleMemory(SPEC));
    expect(a.graph.export()).toEqual(b.graph.export());
  });
});

describe("view model", () => {
  const { graph } = analyseMemory(generateSampleMemory(SPEC));

  test("builds fresh node and link objects matching the graph", () => {
    const first = toViewModel(graph);
    const second = toViewModel(graph);
    expect(first.nodes.length).toBe(graph.order);
    expect(first.links.length).toBe(graph.size);
    expect(first.nodes[0]).not.toBe(second.nodes[0]);
    expect(first.nodes[0]).toEqual(second.nodes[0]);
  });

  test("marks links inside one community", () => {
    const { links } = toViewModel(graph);
    for (const link of links) {
      const same =
        graph.getNodeAttribute(link.source, "community") ===
        graph.getNodeAttribute(link.target, "community");
      expect(link.intraCommunity).toBe(same);
    }
  });

  test("neighbourhood includes the node and its neighbours", () => {
    const node = graph.nodes()[0] as string;
    const around = neighbourhood(graph, node);
    expect(around.has(node)).toBe(true);
    for (const neighbour of graph.neighbors(node)) expect(around.has(neighbour)).toBe(true);
    expect(neighbourhood(graph, "missing").size).toBe(0);
    expect(neighbourhood(graph, null).size).toBe(0);
  });

  test("ranks memories by importance, highest first", () => {
    const ranked = rankByImportance(toViewModel(graph).nodes, 5);
    expect(ranked.length).toBe(5);
    for (let i = 1; i < ranked.length; i += 1) {
      expect((ranked[i - 1] as { importance: number }).importance).toBeGreaterThanOrEqual(
        (ranked[i] as { importance: number }).importance,
      );
    }
  });
});
