import { describe, expect, test } from "bun:test";
import {
  HARMONOGRAPH_PRESETS,
  continuedFraction,
  harmonographInkRgb,
  harmonographPosition,
  nearestSimpleRatio,
} from "../src/mathematics/harmonograph";

describe("harmonograph mathematics", () => {
  test("finds exact simple ratios and precession periods", () => {
    const exact = nearestSimpleRatio(1.5);
    expect(exact.p).toBe(3);
    expect(exact.q).toBe(2);
    expect(exact.precessionPeriod).toBeNull();

    const detuned = nearestSimpleRatio(1.506);
    expect(detuned.p).toBe(3);
    expect(detuned.q).toBe(2);
    expect(detuned.precessionPeriod).not.toBeNull();
  });

  test("computes continued fractions accurately", () => {
    expect(continuedFraction(1.5, 6)).toEqual([1, 2]);
    // Golden ratio starts [1; 1, 1, 1, ...]
    const phi = (1 + Math.sqrt(5)) / 2;
    expect(continuedFraction(phi, 5)).toEqual([1, 1, 1, 1, 1]);
  });

  test("decays amplitude smoothly over time and returns valid ink RGB", () => {
    const p0 = harmonographPosition(1, HARMONOGRAPH_PRESETS.beacon.params, [0, 1.2, 0.7]);
    const pLater = harmonographPosition(400, HARMONOGRAPH_PRESETS.beacon.params, [0, 1.2, 0.7]);
    expect(Math.hypot(pLater.x, pLater.y)).toBeLessThan(Math.hypot(p0.x, p0.y));
    const rgb = harmonographInkRgb(0.5);
    expect(rgb.every((c) => c >= 0 && c <= 255)).toBe(true);
  });
});
