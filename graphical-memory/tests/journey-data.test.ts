import { describe, expect, test } from "bun:test";
import { JourneyFormatError, parseJourney } from "../src/journey/schema";
import { TRANSFORMATION_KEYS } from "../src/mathematics/transformations";

const raw = await Bun.file(new URL("../public/data/motif-journey.json", import.meta.url)).json();
const journey = parseJourney(raw);

describe("motif-journey.json", () => {
  test("parses against the contract", () => {
    expect(journey.format).toBe("chronos.motif-journey");
    expect(journey.layers.map((layer) => layer.depth)).toEqual([0, 1, 2, 3]);
  });

  test("has 30 era-shifters in date order", () => {
    const eras = journey.nodes.filter((node) => node.layer === 0).sort((a, b) => a.order - b.order);
    expect(eras.length).toBe(30);
    for (let i = 1; i < eras.length; i += 1) {
      expect((eras[i]?.year ?? 0) >= (eras[i - 1]?.year ?? 0)).toBe(true);
    }
    expect(eras[0]?.year).toBeLessThan(1800);
  });

  test("every era-shifter opens three layers deep", () => {
    const children = (id: string) => journey.nodes.filter((node) => node.parent === id);
    for (const era of journey.nodes.filter((node) => node.layer === 0)) {
      const motifs = children(era.id);
      expect(motifs.length).toBeGreaterThanOrEqual(3);
      for (const motif of motifs) {
        expect(motif.role?.length).toBeGreaterThan(0);
        const details = children(motif.id);
        expect(details.length).toBeGreaterThanOrEqual(2);
        for (const detail of details) {
          const traces = children(detail.id);
          expect(traces.length).toBeGreaterThanOrEqual(1);
          for (const trace of traces) expect(trace.kind).toBeDefined();
        }
      }
    }
  });

  test("every transformation is described and used, and every cross-link explains itself", () => {
    expect(journey.transformations.map((t) => t.id).sort()).toEqual([...TRANSFORMATION_KEYS].sort());
    const cross = journey.links.filter((link) => link.kind === "transformation");
    expect(cross.length).toBeGreaterThanOrEqual(40);
    const used = new Set(cross.map((link) => link.transformation));
    for (const key of TRANSFORMATION_KEYS) expect(used.has(key)).toBe(true);
    for (const link of cross) expect(link.relationship.length).toBeGreaterThan(40);
  });

  test("every era-shifter takes part in at least one transformation", () => {
    const eraOf = (id: string) => id.split(".")[0];
    const touched = new Set(
      journey.links.filter((link) => link.kind === "transformation").flatMap((link) => [eraOf(link.source), eraOf(link.target)]),
    );
    for (const era of journey.nodes.filter((node) => node.layer === 0)) expect(touched.has(era.id)).toBe(true);
  });

  test("images carry an https source, author, licence and basis", () => {
    const images = journey.nodes.flatMap((node) => (node.image ? [node.image] : []));
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      expect(image.url.startsWith("https://commons.wikimedia.org/")).toBe(true);
      expect(image.page.startsWith("https://commons.wikimedia.org/wiki/File:")).toBe(true);
      expect(image.licence.length).toBeGreaterThan(0);
      expect(image.licenceBasis.length).toBeGreaterThan(0);
    }
  });
});

describe("parseJourney", () => {
  const clone = () => JSON.parse(JSON.stringify(raw)) as { nodes: Record<string, unknown>[]; links: Record<string, unknown>[] };

  test("rejects duplicate ids", () => {
    const doc = clone();
    doc.nodes.push({ ...doc.nodes[0] });
    expect(() => parseJourney(doc)).toThrow(JourneyFormatError);
  });

  test("rejects links to unknown nodes", () => {
    const doc = clone();
    doc.links.push({ id: "x:bad", kind: "transformation", source: "vaucanson", target: "nowhere", transformation: "feedback", relationship: "x" });
    expect(() => parseJourney(doc)).toThrow(/unknown node/);
  });

  test("rejects unknown transformations", () => {
    const doc = clone();
    const cross = doc.links.find((entry) => entry.kind === "transformation") as Record<string, unknown>;
    cross.transformation = "magic";
    expect(() => parseJourney(doc)).toThrow(/unknown transformation/);
  });

  test("rejects a child one layer too deep", () => {
    const doc = clone();
    const motif = doc.nodes.find((entry) => entry.layer === 1) as Record<string, unknown>;
    motif.layer = 2;
    expect(() => parseJourney(doc)).toThrow(/one deeper/);
  });

  test("rejects non-https images", () => {
    const doc = clone();
    const withImage = doc.nodes.find((entry) => entry.image) as { image: Record<string, unknown> };
    withImage.image.url = "http://example.com/a.jpg";
    expect(() => parseJourney(doc)).toThrow(/https/);
  });
});
