import { describe, expect, test } from "bun:test";
import {
  TRANSFORMATION_KEYS,
  createPulseScheduler,
  createRhythm,
  exponentialSample,
  isTransformationKey,
  kuramotoCoherence,
  kuramotoStep,
  logisticStep,
  lorenzStep,
  orderParameter,
  pitchforkStep,
  rule110Step,
  sandpileDrop,
  type TransformationKey,
} from "../src/mathematics/transformations";

const INDEPENDENT = TRANSFORMATION_KEYS.filter((key) => key !== "synchronisation") as Exclude<
  TransformationKey,
  "synchronisation"
>[];

describe("dynamics", () => {
  test("logistic map stays in [0, 1] for r ≤ 4", () => {
    let x = 0.2;
    for (let i = 0; i < 500; i += 1) {
      x = logisticStep(x, 3.56);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(1);
    }
  });

  test("order parameter switches across the critical point", () => {
    expect(orderParameter(0.2, 0.6, 0.05)).toBeLessThan(0.01);
    expect(orderParameter(0.6, 0.6, 0.05)).toBeCloseTo(0.5, 6);
    expect(orderParameter(0.9, 0.6, 0.05)).toBeGreaterThan(0.99);
  });

  test("Rule 110 matches its truth table", () => {
    // Neighbourhoods 111..000 map to 0,1,1,0,1,1,1,0.
    expect(rule110Step([0, 1, 0])).toEqual([1, 1, 0]);
    expect(rule110Step([1, 1, 1])).toEqual([0, 0, 0]);
    expect(rule110Step([0, 0, 0])).toEqual([0, 0, 0]);
  });

  test("Lorenz trajectories stay on the bounded attractor", () => {
    let state = [1, 1, 20] as const as readonly [number, number, number];
    for (let i = 0; i < 5000; i += 1) state = lorenzStep(state, 0.01);
    expect(Math.abs(state[0])).toBeLessThan(30);
    expect(state[2]).toBeGreaterThan(0);
    expect(state[2]).toBeLessThan(60);
  });

  test("pitchfork settles at ±√μ for μ > 0", () => {
    let x = 0.01;
    for (let i = 0; i < 2000; i += 1) x = pitchforkStep(x, 0.49, 0.05, 0);
    expect(x).toBeCloseTo(0.7, 3);
    let y = -0.01;
    for (let i = 0; i < 2000; i += 1) y = pitchforkStep(y, 0.49, 0.05, 0);
    expect(y).toBeCloseTo(-0.7, 3);
  });

  test("Kuramoto oscillators lock with strong coupling and stay spread without it", () => {
    const n = 12;
    const start = Array.from({ length: n }, (_, i) => (2 * Math.PI * i) / n + 0.1 * Math.sin(i));
    const omegas = Array.from({ length: n }, (_, i) => 2 * Math.PI * (1 + 0.05 * Math.sin(i * 1.7)));
    let coupled = start;
    let free = start;
    for (let i = 0; i < 4000; i += 1) {
      coupled = kuramotoStep(coupled, omegas, 4, 0.005);
      free = kuramotoStep(free, omegas, 0, 0.005);
    }
    expect(kuramotoCoherence(coupled).r).toBeGreaterThan(0.95);
    expect(kuramotoCoherence(free).r).toBeLessThan(0.6);
  });

  test("sandpile conserves grains inside and leaves every cell stable", () => {
    const size = 4;
    const full = Array.from({ length: size * size }, () => 3);
    const { grid, avalanche } = sandpileDrop(full, size, 5);
    expect(avalanche).toBeGreaterThan(0);
    for (const cell of grid) expect(cell).toBeLessThan(4);
    expect(grid.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(3 * size * size + 1);
    // Input is not mutated.
    expect(full.every((cell) => cell === 3)).toBe(true);
  });

  test("exponential samples are positive with the requested mean", () => {
    let sum = 0;
    const n = 2000;
    for (let i = 0; i < n; i += 1) sum += exponentialSample((i + 0.5) / n, 1000);
    expect(sum / n).toBeGreaterThan(900);
    expect(sum / n).toBeLessThan(1100);
  });
});

describe("rhythms", () => {
  test("every key is recognised", () => {
    for (const key of TRANSFORMATION_KEYS) expect(isTransformationKey(key)).toBe(true);
    expect(isTransformationKey("noise")).toBe(false);
  });

  test.each(INDEPENDENT)("%s produces finite, bounded pulses deterministically", (key) => {
    const a = createRhythm(key, 42);
    const b = createRhythm(key, 42);
    for (let i = 0; i < 200; i += 1) {
      const pa = a();
      const pb = b();
      expect(pa).toEqual(pb);
      expect(Number.isFinite(pa.delayMs)).toBe(true);
      expect(pa.delayMs).toBeGreaterThanOrEqual(60);
      expect(pa.delayMs).toBeLessThanOrEqual(6000);
      expect(pa.intensity).toBeGreaterThanOrEqual(0);
      expect(pa.intensity).toBeLessThanOrEqual(1);
    }
  });

  test("feedback bursts decay before resting", () => {
    const rhythm = createRhythm("feedback", 7);
    const first = rhythm();
    const second = rhythm();
    expect(second.intensity).toBeLessThan(first.intensity);
  });
});

describe("pulse scheduler", () => {
  const links = TRANSFORMATION_KEYS.flatMap((transformation) => [
    { id: `${transformation}-a`, transformation },
    { id: `${transformation}-b`, transformation },
  ]);

  test("every link pulses within a minute of simulated time", () => {
    const scheduler = createPulseScheduler(links, 1);
    const seen = new Set<string>();
    for (let t = 0; t < 60000; t += 16) for (const event of scheduler.advance(16)) seen.add(event.linkId);
    for (const link of links) expect(seen.has(link.id)).toBe(true);
  });

  test("is deterministic for a seed", () => {
    const run = () => {
      const scheduler = createPulseScheduler(links, 99);
      const log: string[] = [];
      for (let t = 0; t < 5000; t += 16) for (const event of scheduler.advance(16)) log.push(`${t}:${event.linkId}`);
      return log;
    };
    expect(run()).toEqual(run());
  });

  test("synchronisation links fall into step as coupling ramps up", () => {
    const synced = Array.from({ length: 8 }, (_, i) => ({ id: `s${i}`, transformation: "synchronisation" as const }));
    const scheduler = createPulseScheduler(synced, 3);
    for (let t = 0; t < 40000; t += 16) scheduler.advance(16);
    expect(scheduler.coherence()).toBeGreaterThan(0.9);
  });

  test("a long pause cannot flood events", () => {
    const scheduler = createPulseScheduler(links, 5);
    const events = scheduler.advance(60_000);
    expect(events.length).toBeLessThanOrEqual(links.length * 6 + links.length);
  });
});
