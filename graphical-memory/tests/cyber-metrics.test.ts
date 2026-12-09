import { describe, expect, test } from "bun:test";
import { decomposeVelocityGradient, meaningGapResidual } from "../src/mathematics/cyber-metrics";

describe("cyber complex systems metrics", () => {
  test("computes non-negative meaning gap residual R = max(0, F - M)", () => {
    const res = meaningGapResidual([10, 4, 2], [6, 5, 2]);
    expect(res.residual).toEqual([4, 0, 0]);
    expect(res.totalSignal).toBe(16);
    expect(res.totalGap).toBe(4);
    expect(res.gapShare).toBeCloseTo(0.25, 6);
  });

  test("decomposes pure rotation into spin without divergence", () => {
    // Pure solid-body rotation: u = (-y, x) => dux/dx=0, dux/dy=-1, duy/dx=1, duy/dy=0
    const rot = decomposeVelocityGradient(0, -1, 1, 0);
    expect(rot.divergence).toBe(0);
    expect(rot.vorticity).toBe(2);
    expect(rot.spinMagnitude).toBe(1);
    expect(rot.shearMagnitude).toBe(0);
  });
});
