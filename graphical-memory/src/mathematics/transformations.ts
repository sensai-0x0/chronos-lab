import { seededRandom, unitHash } from "./hash";

/**
 * The nine complex-systems transformations that type the Motif Journey's links, each with a
 * small dynamical system that drives the rhythm of pulses along its links. Everything here is
 * renderer-free and deterministic for a seed; the renderer only asks "which links pulse now?".
 *
 * The dynamics are illustrative motion, not a model of music history.
 */
export const TRANSFORMATION_KEYS = [
  "phase-transition",
  "bifurcation",
  "emergence",
  "feedback",
  "attractor",
  "synchronisation",
  "diffusion",
  "symmetry-breaking",
  "criticality",
] as const;

export type TransformationKey = (typeof TRANSFORMATION_KEYS)[number];

export function isTransformationKey(value: unknown): value is TransformationKey {
  return typeof value === "string" && (TRANSFORMATION_KEYS as readonly string[]).includes(value);
}

/* ------------------------------------------------------------------ dynamics */

/** Logistic map x → r·x·(1 − x). */
export function logisticStep(x: number, r: number): number {
  return r * x * (1 - x);
}

/** Smooth order parameter in [0, 1] that jumps as `lambda` crosses `critical`. */
export function orderParameter(lambda: number, critical: number, width: number): number {
  return 0.5 * (1 + Math.tanh((lambda - critical) / width));
}

/** One step of elementary cellular automaton Rule 110 on a ring. */
export function rule110Step(cells: readonly number[]): number[] {
  const n = cells.length;
  return cells.map((_, i) => {
    const left = cells[(i - 1 + n) % n] ?? 0;
    const centre = cells[i] ?? 0;
    const right = cells[(i + 1) % n] ?? 0;
    const pattern = (left << 2) | (centre << 1) | right;
    return (110 >> pattern) & 1;
  });
}

export type Vec3 = readonly [number, number, number];
export const LORENZ = { sigma: 10, rho: 28, beta: 8 / 3 } as const;

function lorenzDerivative([x, y, z]: Vec3): Vec3 {
  return [LORENZ.sigma * (y - x), x * (LORENZ.rho - z) - y, x * y - LORENZ.beta * z];
}

/** One fourth-order Runge–Kutta step of the Lorenz system. */
export function lorenzStep(state: Vec3, dt: number): Vec3 {
  const add = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const k1 = lorenzDerivative(state);
  const k2 = lorenzDerivative(add(state, k1, dt / 2));
  const k3 = lorenzDerivative(add(state, k2, dt / 2));
  const k4 = lorenzDerivative(add(state, k3, dt));
  return [
    state[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    state[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    state[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
  ];
}

/** Euler step of the pitchfork normal form ẋ = μx − x³, plus a small kick. */
export function pitchforkStep(x: number, mu: number, dt: number, kick: number): number {
  return x + dt * (mu * x - x * x * x) + kick;
}

/** Euler step of the Kuramoto model: dθᵢ/dt = ωᵢ + (K/N) Σⱼ sin(θⱼ − θᵢ). */
export function kuramotoStep(phases: readonly number[], omegas: readonly number[], coupling: number, dt: number): number[] {
  const n = phases.length;
  if (n === 0) return [];
  // Mean-field form: (K/N) Σ sin(θⱼ − θᵢ) = K·r·sin(ψ − θᵢ).
  const { r, psi } = kuramotoCoherence(phases);
  return phases.map((theta, i) => theta + dt * ((omegas[i] ?? 0) + coupling * r * Math.sin(psi - theta)));
}

/** Kuramoto order parameter r ∈ [0, 1] (1 = perfectly in step) and mean phase ψ. */
export function kuramotoCoherence(phases: readonly number[]): { r: number; psi: number } {
  if (phases.length === 0) return { r: 0, psi: 0 };
  let re = 0;
  let im = 0;
  for (const theta of phases) {
    re += Math.cos(theta);
    im += Math.sin(theta);
  }
  re /= phases.length;
  im /= phases.length;
  return { r: Math.hypot(re, im), psi: Math.atan2(im, re) };
}

/**
 * Drops one grain on an Abelian sandpile (Bak–Tang–Wiesenfeld) and topples until stable.
 * Grains toppling off the edge are lost. Returns a new grid and the avalanche size.
 */
export function sandpileDrop(grid: readonly number[], size: number, index: number, threshold = 4): { grid: number[]; avalanche: number } {
  const next = [...grid];
  next[index] = (next[index] ?? 0) + 1;
  let avalanche = 0;
  const stack = [index];
  while (stack.length > 0) {
    const cell = stack.pop() as number;
    if ((next[cell] ?? 0) < threshold) continue;
    next[cell] = (next[cell] ?? 0) - threshold;
    avalanche += 1;
    const row = Math.floor(cell / size);
    const col = cell % size;
    const neighbours = [
      row > 0 ? cell - size : -1,
      row < size - 1 ? cell + size : -1,
      col > 0 ? cell - 1 : -1,
      col < size - 1 ? cell + 1 : -1,
    ];
    for (const neighbour of neighbours) {
      if (neighbour < 0) continue;
      next[neighbour] = (next[neighbour] ?? 0) + 1;
      if ((next[neighbour] ?? 0) >= threshold) stack.push(neighbour);
    }
    if ((next[cell] ?? 0) >= threshold) stack.push(cell);
  }
  return { grid: next, avalanche };
}

/** Exponential waiting time (mean `mean`) from a uniform sample u ∈ [0, 1). */
export function exponentialSample(u: number, mean: number): number {
  return -mean * Math.log(1 - Math.min(u, 0.999999));
}

/* ------------------------------------------------------------------ rhythms */

/** One pulse: how long after the previous pulse it fires, and how strong it is (0–1). */
export interface Pulse {
  readonly delayMs: number;
  readonly intensity: number;
}

export type RhythmSource = () => Pulse;

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
const pulse = (delayMs: number, intensity: number): Pulse => ({
  delayMs: clamp(delayMs, 60, 6000),
  intensity: clamp(intensity, 0, 1),
});

const PHASE_CYCLE_MS = 16000;
const LOGISTIC_R = 3.56;
const CA_WIDTH = 31;
const ECHO = { spacingMs: 260, floor: 0.08, restMs: 1800 } as const;
const LORENZ_DT = 0.01;
const PITCHFORK_PERIOD = 24;
const SANDPILE_SIZE = 6;

/** A rhythm generator for every transformation except synchronisation (which is shared). */
export function createRhythm(key: Exclude<TransformationKey, "synchronisation">, seed: number): RhythmSource {
  const random = seededRandom(seed);
  switch (key) {
    case "phase-transition": {
      let clock = random() * PHASE_CYCLE_MS;
      return () => {
        const lambda = (clock % PHASE_CYCLE_MS) / PHASE_CYCLE_MS;
        const m = orderParameter(lambda, 0.6, 0.05);
        const delay = 1000 / (0.4 + 3.2 * m);
        clock += delay;
        return pulse(delay, 0.3 + 0.7 * m);
      };
    }
    case "bifurcation": {
      let x = 0.1 + 0.8 * random();
      return () => {
        x = logisticStep(x, LOGISTIC_R);
        return pulse(220 + 900 * x, x);
      };
    }
    case "emergence": {
      let cells: number[] = Array.from({ length: CA_WIDTH }, () => (random() < 0.5 ? 1 : 0));
      const centre = Math.floor(CA_WIDTH / 2);
      return () => {
        let steps = 0;
        do {
          cells = rule110Step(cells);
          steps += 1;
        } while (cells[centre] === 0 && steps < 12);
        const density = cells.reduce((sum, cell) => sum + cell, 0) / CA_WIDTH;
        return pulse(160 * steps, density);
      };
    }
    case "feedback": {
      let gain = 0.6 + 0.25 * random();
      let level = 1;
      return () => {
        if (level < ECHO.floor) {
          gain = 0.6 + 0.25 * random();
          level = 1;
          return pulse(ECHO.restMs + 800 * random(), level);
        }
        const current = level;
        level *= gain;
        return pulse(ECHO.spacingMs, current);
      };
    }
    case "attractor": {
      let state: Vec3 = [1 + random(), 1, 20 + 5 * random()];
      return () => {
        const side = Math.sign(state[0]) || 1;
        let steps = 0;
        do {
          state = lorenzStep(state, LORENZ_DT);
          steps += 1;
        } while (Math.sign(state[0]) === side && steps < 400);
        return pulse(steps * 18, Math.abs(state[2]) / 45);
      };
    }
    case "diffusion": {
      return () => pulse(exponentialSample(random(), 1100), 0.5 + 0.5 * random());
    }
    case "symmetry-breaking": {
      let x = 0.01 * (random() - 0.5);
      let count = 0;
      return () => {
        const mu = -1 + (2 * (count % PITCHFORK_PERIOD)) / (PITCHFORK_PERIOD - 1);
        if (count % PITCHFORK_PERIOD === 0) x = 0.01 * (random() - 0.5);
        for (let i = 0; i < 10; i += 1) x = pitchforkStep(x, mu, 0.1, 0.004 * (random() - 0.5));
        count += 1;
        return pulse(650 + 420 * x, Math.abs(x));
      };
    }
    case "criticality": {
      let grid = Array.from({ length: SANDPILE_SIZE * SANDPILE_SIZE }, () => Math.floor(random() * 4));
      const queue: Pulse[] = [];
      return () => {
        const queued = queue.shift();
        if (queued) return queued;
        let waited = 0;
        for (let grain = 0; grain < 200; grain += 1) {
          const drop = sandpileDrop(grid, SANDPILE_SIZE, Math.floor(random() * grid.length));
          grid = drop.grid;
          waited += 120;
          if (drop.avalanche > 0) {
            const strength = Math.min(1, 0.25 + Math.log2(1 + drop.avalanche) / 5);
            const echoes = Math.min(drop.avalanche, 8) - 1;
            for (let i = 0; i < echoes; i += 1) queue.push(pulse(70, strength * (1 - i / 10)));
            return pulse(waited, strength);
          }
        }
        return pulse(waited, 0.15);
      };
    }
  }
}

/* ------------------------------------------------------------------ scheduler */

export interface PulseLink {
  readonly id: string;
  readonly transformation: TransformationKey;
}

export interface PulseEvent {
  readonly linkId: string;
  readonly intensity: number;
}

export interface PulseScheduler {
  /** Advances simulated time and returns the pulses that fire within it. */
  advance(dtMs: number): PulseEvent[];
  /** Kuramoto coherence of the synchronisation links, in [0, 1]. */
  coherence(): number;
}

const MAX_STEP_MS = 250;
const MAX_EVENTS_PER_LINK = 6;
const KURAMOTO = { baseHz: 0.9, spreadHz: 0.2, coupling: 2.5, rampMs: 20000, stepMs: 20 } as const;
const TWO_PI = 2 * Math.PI;

/** Mixes the global seed with a stable per-link value so every link has its own rhythm. */
export function linkSeed(linkId: string, seed: number): number {
  return (Math.floor(unitHash(linkId) * 0x1_0000_0000) ^ seed) >>> 0;
}

/**
 * Drives pulses for a set of links. Synchronisation links form one Kuramoto population whose
 * coupling ramps up, so they audibly fall into step; every other link runs its own rhythm.
 */
export function createPulseScheduler(links: readonly PulseLink[], seed: number): PulseScheduler {
  const independent = links
    .filter((link) => link.transformation !== "synchronisation")
    .map((link) => {
      const source = createRhythm(link.transformation as Exclude<TransformationKey, "synchronisation">, linkSeed(link.id, seed));
      const start = seededRandom(linkSeed(`${link.id}:start`, seed))();
      return { id: link.id, source, due: start * 1500 };
    });

  const synced = links.filter((link) => link.transformation === "synchronisation");
  const random = seededRandom(seed ^ 0x5eed);
  let phases = synced.map(() => random() * TWO_PI);
  const omegas = synced.map(() => TWO_PI * (KURAMOTO.baseHz + KURAMOTO.spreadHz * (2 * random() - 1)));
  let elapsed = 0;

  return {
    advance(dtMs) {
      const dt = Math.min(Math.max(dtMs, 0), MAX_STEP_MS);
      const events: PulseEvent[] = [];

      for (const entry of independent) {
        entry.due -= dt;
        let fired = 0;
        while (entry.due <= 0 && fired < MAX_EVENTS_PER_LINK) {
          const next = entry.source();
          events.push({ linkId: entry.id, intensity: next.intensity });
          entry.due += next.delayMs;
          fired += 1;
        }
        if (entry.due <= 0) entry.due = 0;
      }

      if (synced.length > 0) {
        let remaining = dt;
        while (remaining > 0) {
          const step = Math.min(KURAMOTO.stepMs, remaining);
          elapsed += step;
          const coupling = KURAMOTO.coupling * Math.min(1, elapsed / KURAMOTO.rampMs);
          const next = kuramotoStep(phases, omegas, coupling, step / 1000);
          next.forEach((theta, i) => {
            if (Math.floor(theta / TWO_PI) > Math.floor((phases[i] ?? 0) / TWO_PI)) {
              events.push({ linkId: (synced[i] as PulseLink).id, intensity: kuramotoCoherence(next).r });
            }
          });
          phases = next.map((theta) => (theta > 1e6 ? theta % TWO_PI : theta));
          remaining -= step;
        }
      }
      return events;
    },
    coherence: () => kuramotoCoherence(phases).r,
  };
}
