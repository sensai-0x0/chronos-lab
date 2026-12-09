/**
 * Pure mathematics for the Cadence Harmonograph:
 * Two damped pendulums plus a slow rotary swirl drawing a Lissajous figure,
 * continued-fraction ratio approximation, and precession period.
 * Zero DOM dependencies — deterministic and unit-testable.
 */

export interface HarmonographParams {
  readonly rho: number; // frequency ratio
  readonly detune: number; // small detuning offset
  readonly phi: number; // phase offset (radians)
  readonly damping: number; // exponential decay rate δ
  readonly swirl: number; // rotary coupling amplitude k
  readonly jitter: number; // stochastic phase jitter
}

export interface HarmonographSample {
  readonly x: number; // normalized [-1, 1]
  readonly y: number; // normalized [-1, 1]
  readonly streamA: number;
  readonly streamB: number;
}

export interface SimpleRatio {
  readonly p: number;
  readonly q: number;
  readonly beat: number;
  readonly precessionPeriod: number | null;
}

export type HarmonographPresetKey = "beacon" | "golden" | "unison" | "jitter";

export const HARMONOGRAPH_PRESETS: Readonly<Record<HarmonographPresetKey, { readonly label: string; readonly params: HarmonographParams }>> = {
  beacon: {
    label: "Beacon at 3 : 2",
    params: { rho: 1.5, detune: 0.006, phi: 1.2, damping: 0.007, swirl: 0.3, jitter: 0 },
  },
  golden: {
    label: "Golden drift",
    params: { rho: 1.62, detune: -0.002, phi: 0.4, damping: 0.005, swirl: 0.15, jitter: 0 },
  },
  unison: {
    label: "Near unison",
    params: { rho: 1.0, detune: 0.004, phi: 1.57, damping: 0.006, swirl: 0.45, jitter: 0 },
  },
  jitter: {
    label: "Jittered beacon",
    params: { rho: 1.5, detune: 0.006, phi: 1.2, damping: 0.007, swirl: 0.3, jitter: 0.04 },
  },
};

/** Computes the continued fraction [a0; a1, a2, ...] of a positive real number. */
export function continuedFraction(value: number, maxTerms = 6): number[] {
  const out: number[] = [];
  let x = Math.max(1e-6, value);
  for (let i = 0; i < maxTerms; i++) {
    const floor = Math.floor(x);
    out.push(floor);
    const rem = x - floor;
    if (rem < 1e-6) break;
    x = 1 / rem;
  }
  return out;
}

/** Finds the nearest simple ratio p : q (1 ≤ q ≤ maxQ) and its precession period 2π / |qρ − p|. */
export function nearestSimpleRatio(rho: number, maxQ = 9): SimpleRatio {
  let bestP = 1;
  let bestQ = 1;
  let bestErr = Number.POSITIVE_INFINITY;

  for (let q = 1; q <= maxQ; q++) {
    const p = Math.round(rho * q);
    const err = Math.abs(rho - p / q);
    if (p > 0 && err < bestErr - 1e-9) {
      bestErr = err;
      bestP = p;
      bestQ = q;
    }
    if (err < 0.03) break;
  }

  const beat = Math.abs(bestQ * rho - bestP);
  return {
    p: bestP,
    q: bestQ,
    beat,
    precessionPeriod: beat < 1e-4 ? null : (2 * Math.PI) / beat,
  };
}

/** Evaluates normalized harmonograph coordinates at time t. */
export function harmonographPosition(
  t: number,
  params: HarmonographParams,
  phases: readonly [number, number, number],
): HarmonographSample {
  const decay = Math.exp(-params.damping * t);
  const r = params.rho + params.detune;
  const k = params.swirl;
  const norm = 1 / (1 + k);

  const sA = Math.sin(t + phases[0]);
  const sB = Math.sin(r * t + phases[1]);
  const x = decay * norm * (sA + k * Math.sin(0.997 * t + phases[2]));
  const y = decay * norm * (sB + k * Math.cos(0.997 * t + phases[2]));

  return {
    x,
    y,
    streamA: decay * sA,
    streamB: decay * sB,
  };
}

const INK_STOPS: readonly (readonly [number, number, number])[] = [
  [56, 189, 248], // neural cyan
  [155, 123, 255], // violet
  [255, 111, 181], // pink
  [230, 168, 76], // resonance gold
];

/** Interpolates ink RGB along progress ∈ [0, 1]. */
export function harmonographInkRgb(progress: number): readonly [number, number, number] {
  const s = Math.min(0.999, Math.max(0, progress)) * (INK_STOPS.length - 1);
  const idx = Math.floor(s);
  const frac = s - idx;
  const a = INK_STOPS[idx] ?? INK_STOPS[0]!;
  const b = INK_STOPS[idx + 1] ?? INK_STOPS[INK_STOPS.length - 1]!;
  return [
    Math.round(a[0] + (b[0] - a[0]) * frac),
    Math.round(a[1] + (b[1] - a[1]) * frac),
    Math.round(a[2] + (b[2] - a[2]) * frac),
  ];
}
