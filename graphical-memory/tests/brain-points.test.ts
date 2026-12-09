import { describe, expect, test } from "bun:test";
import { generateBrainCloud, projectMorphedBrain, regionForMemoryKind } from "../src/mathematics/brain-points";

describe("point-cloud brain mathematics", () => {
  test("generates a deterministic cloud with finite coordinates", () => {
    const a = generateBrainCloud(120);
    const b = generateBrainCloud(120);
    expect(a.length).toBe(120);
    expect(a).toEqual(b);
    for (const p of a) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
      expect(Number.isFinite(p.z)).toBe(true);
    }
  });

  test("maps memory kinds to anatomical regions and shifts active points", () => {
    const cloud = generateBrainCloud(100);
    expect(regionForMemoryKind("episodic")).toBe("hippocampus");
    expect(regionForMemoryKind("semantic")).toBe("temporal");
    expect(regionForMemoryKind("procedural")).toBe("cerebellum");

    const p1 = projectMorphedBrain(cloud, "hippocampus", 0, 0.25);
    const p2 = projectMorphedBrain(cloud, "prefrontal", 0, 0.25);
    expect(p1).not.toEqual(p2);
  });
});
