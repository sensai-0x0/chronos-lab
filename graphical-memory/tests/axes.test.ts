import { describe, expect, test } from "bun:test";
import { AXES, DEFAULT_AXES, axisDefinition, withAxis } from "../src/mathematics/axes";
import { DEFAULT_DEPTH, clampDepth } from "../src/mathematics/dimension";

describe("memory axes", () => {
  test("defaults match the experimentation console", () => {
    expect(DEFAULT_AXES).toEqual({
      cadence: 3.3,
      coherence: 0.5,
      curvature: 3.0,
      convergence: 0.3,
      luminosity: 1.5,
    });
  });

  test("every default lies inside its own range", () => {
    for (const axis of AXES) {
      expect(DEFAULT_AXES[axis.key]).toBeGreaterThanOrEqual(axis.min);
      expect(DEFAULT_AXES[axis.key]).toBeLessThanOrEqual(axis.max);
    }
  });

  test("withAxis returns a new object and leaves the original untouched", () => {
    const next = withAxis(DEFAULT_AXES, "coherence", 0.8);
    expect(next.coherence).toBe(0.8);
    expect(DEFAULT_AXES.coherence).toBe(0.5);
    expect(next).not.toBe(DEFAULT_AXES);
  });

  test("withAxis clamps out-of-range values", () => {
    const coherence = axisDefinition("coherence");
    expect(withAxis(DEFAULT_AXES, "coherence", 7).coherence).toBe(coherence.max);
    expect(withAxis(DEFAULT_AXES, "coherence", -1).coherence).toBe(coherence.min);
  });

  test("withAxis falls back to the default for non-finite input", () => {
    expect(withAxis(DEFAULT_AXES, "cadence", Number.NaN).cadence).toBe(3.3);
    expect(withAxis(DEFAULT_AXES, "cadence", Number.POSITIVE_INFINITY).cadence).toBe(3.3);
  });
});

describe("dimension blend", () => {
  test("defaults to full depth", () => {
    expect(DEFAULT_DEPTH).toBe(1);
  });

  test("clamps to [0, 1] and rejects non-finite values", () => {
    expect(clampDepth(-0.2)).toBe(0);
    expect(clampDepth(1.4)).toBe(1);
    expect(clampDepth(0.25)).toBe(0.25);
    expect(clampDepth(Number.NaN)).toBe(DEFAULT_DEPTH);
  });
});
