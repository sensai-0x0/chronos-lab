import { describe, expect, test } from "bun:test";
import {
  DEFAULT_ARC,
  GOLDEN_ANGLE,
  arcPoint,
  arcSamples,
  bloomOffset,
  eraPositions,
  eraUnit,
  linearEraPositions,
} from "../src/mathematics/journey-layout";

describe("time arc", () => {
  test("rises monotonically from past to present", () => {
    const points = eraPositions(30);
    expect(points.length).toBe(30);
    for (let i = 1; i < points.length; i += 1) {
      expect((points[i] as { y: number }).y).toBeGreaterThan((points[i - 1] as { y: number }).y);
    }
    expect(points[0]?.y).toBeCloseTo(-DEFAULT_ARC.height / 2, 6);
    expect(points[29]?.y).toBeCloseTo(DEFAULT_ARC.height / 2, 6);
  });

  test("radius widens along the arc", () => {
    const start = arcPoint(0);
    const end = arcPoint(1);
    expect(Math.hypot(start.x, start.z)).toBeCloseTo(DEFAULT_ARC.radiusStart, 6);
    expect(Math.hypot(end.x, end.z)).toBeCloseTo(DEFAULT_ARC.radiusEnd, 6);
  });

  test("clamps t and handles small counts", () => {
    expect(arcPoint(-1)).toEqual(arcPoint(0));
    expect(arcPoint(2)).toEqual(arcPoint(1));
    expect(eraPositions(0)).toEqual([]);
    expect(eraPositions(1)).toEqual([arcPoint(0)]);
    expect(arcSamples(1).length).toBe(2);
    expect(eraUnit(0, 1)).toBe(0);
    expect(eraUnit(29, 30)).toBe(1);
  });
});

describe("bloom", () => {
  test("children sit on a sphere of the requested radius", () => {
    for (let i = 0; i < 7; i += 1) {
      const p = bloomOffset(i, 7, 40);
      expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(40, 6);
    }
  });

  test("children are distinct and spread by the golden angle", () => {
    const points = Array.from({ length: 5 }, (_, i) => bloomOffset(i, 5, 10));
    const keys = new Set(points.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`));
    expect(keys.size).toBe(5);
    expect(GOLDEN_ANGLE).toBeCloseTo(2.39996, 4);
  });
});

describe("linear evolutionary timeline", () => {
  test("advances monotonically along x from past to present", () => {
    const pts = linearEraPositions(30);
    expect(pts.length).toBe(30);
    for (let i = 1; i < pts.length; i++) {
      expect(pts[i]!.x).toBeGreaterThan(pts[i - 1]!.x);
    }
  });
});
