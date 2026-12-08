import type { MemoryAxes } from "./axes";
import { unitHash } from "./hash";

/**
 * Renderer-neutral visual parameters derived from the memory axes. Both views read these, so
 * the 2D and 3D renderings always express the same axis values.
 *
 * These mappings are a visual proposal, not a validated model of memory dynamics.
 */
export interface VisualParameters {
  readonly particleSpeed: number;
  readonly pulseIntervalMs: number | null;
  readonly intraLinkStrength: number;
  readonly interLinkStrength: number;
  readonly intraLinkDistance: number;
  readonly interLinkDistance: number;
  readonly curvatureScale: number;
  readonly chargeStrength: number;
  readonly centralPull: number;
  readonly bloomStrength: number;
  readonly bloomRadius: number;
  readonly bloomThreshold: number;
  readonly linkOpacity: number;
  readonly glowBlur: number;
}

const PARTICLE_SPEED_PER_CADENCE = 0.002;
const PULSES_PER_SECOND_PER_CADENCE = 1;
const MS_PER_SECOND = 1000;
const CURVATURE_TO_LINK_CURVE = 0.1;
const CURVE_VARIATION = 0.5;

const INTRA_STRENGTH = { min: 0.1, max: 1 } as const;
const INTER_STRENGTH = { min: 0.02, max: 0.3 } as const;
const INTRA_DISTANCE = { loose: 70, tight: 18 } as const;
const INTER_DISTANCE = { loose: 90, tight: 160 } as const;
const CHARGE = { open: -140, closed: -25 } as const;
const CENTRAL_PULL_MAX = 0.12;

const BLOOM_RADIUS = 0.55;
const BLOOM_THRESHOLD = 0.2;
const LINK_OPACITY = { base: 0.08, perLuminosity: 0.12, max: 0.6 } as const;
const GLOW_BLUR_PER_LUMINOSITY = 8;

const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;

export function deriveVisuals(axes: MemoryAxes): VisualParameters {
  const { cadence, coherence, curvature, convergence, luminosity } = axes;
  return Object.freeze({
    particleSpeed: cadence * PARTICLE_SPEED_PER_CADENCE,
    pulseIntervalMs: cadence > 0 ? MS_PER_SECOND / (cadence * PULSES_PER_SECOND_PER_CADENCE) : null,
    intraLinkStrength: lerp(INTRA_STRENGTH.min, INTRA_STRENGTH.max, coherence),
    interLinkStrength: lerp(INTER_STRENGTH.max, INTER_STRENGTH.min, coherence),
    intraLinkDistance: lerp(INTRA_DISTANCE.loose, INTRA_DISTANCE.tight, coherence),
    interLinkDistance: lerp(INTER_DISTANCE.loose, INTER_DISTANCE.tight, coherence),
    curvatureScale: curvature * CURVATURE_TO_LINK_CURVE,
    chargeStrength: lerp(CHARGE.open, CHARGE.closed, convergence),
    centralPull: convergence * CENTRAL_PULL_MAX,
    bloomStrength: luminosity,
    bloomRadius: BLOOM_RADIUS,
    bloomThreshold: BLOOM_THRESHOLD,
    linkOpacity: Math.min(LINK_OPACITY.max, LINK_OPACITY.base + LINK_OPACITY.perLuminosity * luminosity),
    glowBlur: luminosity * GLOW_BLUR_PER_LUMINOSITY,
  });
}

/** Per-link curvature in [scale, 1.5 × scale): stable per link so arcs fan out instead of overlapping. */
export function linkCurvatureFor(linkId: string, curvatureScale: number): number {
  return curvatureScale * (1 + CURVE_VARIATION * unitHash(linkId));
}

/** Per-link rotation of the arc around its own axis, in [0, 2π). */
export function linkRotationFor(linkId: string): number {
  return unitHash(`${linkId}:rotation`) * 2 * Math.PI;
}
