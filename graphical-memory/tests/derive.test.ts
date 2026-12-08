import { describe, expect, test } from "bun:test";
import { DEFAULT_AXES, withAxis } from "../src/mathematics/axes";
import { deriveVisuals, linkCurvatureFor, linkRotationFor } from "../src/mathematics/derive";

describe("deriveVisuals", () => {
  test("is deterministic for the same axes", () => {
    expect(deriveVisuals(DEFAULT_AXES)).toEqual(deriveVisuals(DEFAULT_AXES));
  });

  test("cadence drives particle speed and pulse rhythm", () => {
    const slow = deriveVisuals(withAxis(DEFAULT_AXES, "cadence", 1));
    const fast = deriveVisuals(withAxis(DEFAULT_AXES, "cadence", 8));
    expect(fast.particleSpeed).toBeGreaterThan(slow.particleSpeed);
    expect(fast.pulseIntervalMs).toBeLessThan(slow.pulseIntervalMs as number);
    expect(fast.particleSpeed).toBeLessThan(0.5); // force-graph discourages speeds above 0.5
  });

  test("zero cadence stops pulses", () => {
    expect(deriveVisuals(withAxis(DEFAULT_AXES, "cadence", 0)).pulseIntervalMs).toBeNull();
  });

  test("coherence binds clusters tighter and loosens cross-cluster links", () => {
    const loose = deriveVisuals(withAxis(DEFAULT_AXES, "coherence", 0));
    const tight = deriveVisuals(withAxis(DEFAULT_AXES, "coherence", 1));
    expect(tight.intraLinkStrength).toBeGreaterThan(loose.intraLinkStrength);
    expect(tight.interLinkStrength).toBeLessThan(loose.interLinkStrength);
    expect(tight.intraLinkDistance).toBeLessThan(loose.intraLinkDistance);
  });

  test("convergence pulls towards the centre and weakens repulsion", () => {
    const open = deriveVisuals(withAxis(DEFAULT_AXES, "convergence", 0));
    const closed = deriveVisuals(withAxis(DEFAULT_AXES, "convergence", 1));
    expect(closed.centralPull).toBeGreaterThan(open.centralPull);
    expect(Math.abs(closed.chargeStrength)).toBeLessThan(Math.abs(open.chargeStrength));
    expect(open.chargeStrength).toBeLessThan(0);
  });

  test("luminosity drives bloom and link opacity within bounds", () => {
    const dark = deriveVisuals(withAxis(DEFAULT_AXES, "luminosity", 0));
    const bright = deriveVisuals(withAxis(DEFAULT_AXES, "luminosity", 3));
    expect(dark.bloomStrength).toBe(0);
    expect(bright.bloomStrength).toBeGreaterThan(dark.bloomStrength);
    expect(bright.linkOpacity).toBeLessThanOrEqual(1);
    expect(bright.glowBlur).toBeGreaterThan(dark.glowBlur);
  });

  test("curvature scales link bend", () => {
    expect(deriveVisuals(withAxis(DEFAULT_AXES, "curvature", 0)).curvatureScale).toBe(0);
    expect(deriveVisuals(DEFAULT_AXES).curvatureScale).toBeCloseTo(0.3);
  });
});

describe("per-link geometry", () => {
  test("curvature is stable per link and scales linearly", () => {
    const a = linkCurvatureFor("edge-1", 0.3);
    expect(linkCurvatureFor("edge-1", 0.3)).toBe(a);
    expect(linkCurvatureFor("edge-1", 0.6)).toBeCloseTo(a * 2);
    expect(linkCurvatureFor("edge-1", 0)).toBe(0);
  });

  test("curvature stays within [scale, 1.5 × scale]", () => {
    for (let i = 0; i < 200; i += 1) {
      const value = linkCurvatureFor(`edge-${i}`, 0.4);
      expect(value).toBeGreaterThanOrEqual(0.4);
      expect(value).toBeLessThan(0.6);
    }
  });

  test("rotation is stable and within one turn", () => {
    const rotation = linkRotationFor("edge-9");
    expect(linkRotationFor("edge-9")).toBe(rotation);
    expect(rotation).toBeGreaterThanOrEqual(0);
    expect(rotation).toBeLessThan(2 * Math.PI);
  });
});
