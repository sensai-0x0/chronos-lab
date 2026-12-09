import { describe, expect, test } from "bun:test";
import { sampleRecallCurve } from "../src/mathematics/temporal-recall";

describe("temporal recall arc mathematics", () => {
  test("forgetting curve decays monotonically", () => {
    const pts = sampleRecallCurve("forgetting", 40);
    expect(pts.length).toBe(40);
    expect(pts[0]!.strength).toBeGreaterThan(pts[pts.length - 1]!.strength);
  });

  test("involuntary recall produces a high-vividity sensory flare", () => {
    const pts = sampleRecallCurve("involuntary", 80);
    const maxStrength = Math.max(...pts.map((p) => p.strength));
    expect(maxStrength).toBeGreaterThan(0.85);
    expect(pts[0]!.strength).toBeLessThan(0.3);
  });
});
