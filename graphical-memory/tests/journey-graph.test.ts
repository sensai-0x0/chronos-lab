import { describe, expect, test } from "bun:test";
import {
  ancestry,
  buildJourneyGraph,
  childrenOf,
  crossLinksOf,
  emphasis,
  eraIds,
  journeyView,
  lineageEmphasis,
  visibleNodeIds,
} from "../src/journey/graph";
import { parseJourney } from "../src/journey/schema";
import { TRANSFORMATION_COLOURS, nodeColour, timeColour } from "../src/visualisation/journey/journey-palette";
import { TRANSFORMATION_KEYS } from "../src/mathematics/transformations";

const journey = parseJourney(await Bun.file(new URL("../public/data/motif-journey.json", import.meta.url)).json());
const graph = buildJourneyGraph(journey);
const trace = journey.nodes.find((node) => node.layer === 3) as { id: string };

describe("journey graph", () => {
  test("holds every node and link", () => {
    expect(graph.order).toBe(journey.nodes.length);
    expect(graph.size).toBe(journey.links.length);
  });

  test("eras come back in arc order", () => {
    const eras = eraIds(graph);
    expect(eras.length).toBe(30);
    eras.forEach((id, i) => expect(graph.getNodeAttribute(id, "order")).toBe(i));
  });

  test("every node knows its era", () => {
    graph.forEachNode((id, a) => {
      expect(a.era).toBe(ancestry(graph, id)[0] as string);
      expect(graph.getNodeAttribute(a.era, "layer")).toBe(0);
    });
  });

  test("ancestry runs from era-shifter to the node", () => {
    const path = ancestry(graph, trace.id);
    expect(path.length).toBe(4);
    expect(path.map((id) => graph.getNodeAttribute(id, "layer"))).toEqual([0, 1, 2, 3]);
    expect(ancestry(graph, "missing")).toEqual([]);
    expect(ancestry(graph, null)).toEqual([]);
  });

  test("children come back in authored order", () => {
    const kids = childrenOf(graph, "vaucanson");
    expect(kids.length).toBe(3);
    expect(kids.map((id) => graph.getNodeAttribute(id, "order"))).toEqual([0, 1, 2]);
  });
});

describe("progressive disclosure", () => {
  test("only era-shifters show with no focus", () => {
    const visible = visibleNodeIds(graph, null);
    expect(visible.size).toBe(30);
  });

  test("focusing an era-shifter reveals its motifs only", () => {
    const visible = visibleNodeIds(graph, "theremin");
    expect(visible.size).toBe(30 + childrenOf(graph, "theremin").length);
  });

  test("focusing a trace reveals the whole path and each level's siblings", () => {
    const visible = visibleNodeIds(graph, trace.id);
    for (const id of ancestry(graph, trace.id)) {
      expect(visible.has(id)).toBe(true);
      for (const child of childrenOf(graph, id)) expect(visible.has(child)).toBe(true);
    }
  });

  test("views only contain links between visible nodes and are fresh objects", () => {
    const view = journeyView(graph, "xenakis.drawing-as-composing");
    const ids = new Set(view.nodes.map((node) => node.id));
    for (const link of view.links) {
      expect(ids.has(link.source)).toBe(true);
      expect(ids.has(link.target)).toBe(true);
    }
    expect(view.links.some((link) => link.kind === "transformation")).toBe(true);
    const again = journeyView(graph, "xenakis.drawing-as-composing");
    expect(again.nodes[0]).not.toBe(view.nodes[0]);
    expect(again.nodes[0]).toEqual(view.nodes[0] as (typeof again.nodes)[number]);
  });

  test("cross-links list both directions with explanations", () => {
    const links = crossLinksOf(graph, "schaeffer");
    expect(links.some((entry) => entry.direction === "out")).toBe(true);
    expect(links.some((entry) => entry.direction === "in")).toBe(true);
    for (const entry of links) expect(entry.link.relationship.length).toBeGreaterThan(20);
  });

  test("emphasis covers the focus path and neighbours", () => {
    const around = emphasis(graph, "reich.tape-drift");
    expect(around.has("reich")).toBe(true);
    expect(around.has("schaeffer.locked-groove")).toBe(true);
    expect(emphasis(graph, null).size).toBe(0);
  });

  test("lineageEmphasis separates ancestors and descendants", () => {
    const lin = lineageEmphasis(graph, "schaeffer");
    expect(lin.all.has("schaeffer")).toBe(true);
    expect(lin.ancestors.size).toBeGreaterThan(0);
    expect(lin.descendants.size).toBeGreaterThan(0);
  });
});

describe("journey palette", () => {
  test("time gradient spans amber to cyan", () => {
    expect(timeColour(0)).toBe("#e6a84c");
    expect(timeColour(1)).toBe("#5ee7ff");
    expect(timeColour(0.5)).toMatch(/^#[0-9a-f]{6}$/);
  });

  test("deeper layers move towards starlight", () => {
    expect(nodeColour(0, 0)).toBe("#e6a84c");
    expect(nodeColour(0, 3)).not.toBe(nodeColour(0, 0));
  });

  test("every transformation has a colour", () => {
    for (const key of TRANSFORMATION_KEYS) expect(TRANSFORMATION_COLOURS[key]).toMatch(/^#[0-9a-f]{6}$/);
  });
});
