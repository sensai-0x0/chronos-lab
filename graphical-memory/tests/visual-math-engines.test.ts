import { describe, expect, test } from "bun:test";
import {
  computeProximityTopology,
  flowVelocity,
  kuramotoCoherence,
  sampleOrbitCurve,
  sampleTorusManifold,
  stepKuramoto,
  stepLorenzRK4,
} from "../src/mathematics/visual-math-engines";

describe("visual math engines", () => {
  test("Kuramoto coupling drives identical oscillators toward coherence", () => {
    let phases = [0, 0.5, 1.0, 1.5];
    const freqs = [1, 1, 1, 1];
    const initialR = kuramotoCoherence(phases);
    for (let i = 0; i < 60; i++) {
      phases = stepKuramoto(phases, freqs, 3.5, 0.05);
    }
    expect(kuramotoCoherence(phases)).toBeGreaterThan(initialR);
  });

  test("Lorenz RK4 stays bounded on the attractor", () => {
    let state: readonly [number, number, number] = [1, 1, 1];
    for (let i = 0; i < 400; i++) {
      state = stepLorenzRK4(state, 0.008);
    }
    expect(Math.hypot(state[0], state[1], state[2])).toBeLessThan(80);
  });

  test("samples orbit, torus manifold, flow, and proximity topology", () => {
    expect(sampleOrbitCurve(1.2, 1.5, 64).length).toBe(64);
    expect(sampleTorusManifold(12, 8, 0.5).length).toBe(96);
    const v = flowVelocity(0.2, -0.3, 1.0);
    expect(Number.isFinite(v.x) && Number.isFinite(v.y)).toBe(true);

    const topo = computeProximityTopology(
      [
        { x: 0, y: 0 },
        { x: 0.1, y: 0 },
        { x: 5, y: 5 },
      ],
      0.5,
    );
    expect(topo.betti0).toBe(2);
    expect(topo.edges.length).toBe(1);
    expect(topo.euler).toBe(2);
  });
});
