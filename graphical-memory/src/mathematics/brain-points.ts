import { unitHash } from "./hash";

/**
 * Deterministic 3D point-cloud brain geometry that shifts its root form and regional
 * resonance depending on which memory kind or community is inspected.
 */

export type BrainRegion = "prefrontal" | "hippocampus" | "temporal" | "parietal" | "cerebellum";

export interface BrainPoint {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly region: BrainRegion;
}

export interface ProjectedBrainPoint {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly region: BrainRegion;
  readonly active: boolean;
}

const REGIONS: readonly BrainRegion[] = ["prefrontal", "hippocampus", "temporal", "parietal", "cerebellum"];

const REGION_CENTERS: Readonly<Record<BrainRegion, readonly [number, number, number]>> = {
  prefrontal: [-0.52, -0.06, 0.14],
  hippocampus: [0.02, 0.12, 0.04],
  temporal: [-0.08, 0.24, 0.34],
  parietal: [0.22, -0.34, 0.12],
  cerebellum: [0.54, 0.32, 0.08],
};

function classifyRegion(x: number, y: number): BrainRegion {
  if (x > 0.34 && y > 0.14) return "cerebellum";
  if (x < -0.28) return "prefrontal";
  if (y < -0.18) return "parietal";
  if (Math.hypot(x - 0.02, y - 0.12) < 0.24) return "hippocampus";
  return "temporal";
}

/** Generates a deterministic sagittal/3D point cloud shaped like a human brain silhouette. */
export function generateBrainCloud(count = 240): readonly BrainPoint[] {
  const n = Math.max(30, Math.floor(count));
  const points: BrainPoint[] = [];

  for (let i = 0; i < n; i++) {
    const u = unitHash(`brain-u-${i}`);
    const v = unitHash(`brain-v-${i}`);
    const w = unitHash(`brain-w-${i}`);

    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 0.52 + 0.48 * Math.cbrt(w);

    // Base cerebral ellipsoid
    let x = Math.sin(phi) * Math.cos(theta) * r * 0.92;
    let y = Math.cos(phi) * r * 0.66;
    let z = Math.sin(phi) * Math.sin(theta) * r * 0.56;

    // Slight frontal tuck & lower temporal bulge + cerebellum lobe
    if (i % 6 === 0) {
      x = 0.44 + (u - 0.5) * 0.34;
      y = 0.32 + (v - 0.5) * 0.26;
      z = (w - 0.5) * 0.36;
    } else {
      y -= 0.06 * Math.cos(x * 3.1);
      if (y > 0.2 && x < -0.1) y *= 0.65;
    }

    points.push({
      id: i,
      x,
      y,
      z,
      region: classifyRegion(x, y),
    });
  }

  return points;
}

export function regionForMemoryKind(kind: string | null, community = 0): BrainRegion {
  if (!kind) return REGIONS[((community % REGIONS.length) + REGIONS.length) % REGIONS.length] ?? "hippocampus";
  const lower = kind.toLowerCase();
  if (lower.includes("episodic")) return "hippocampus";
  if (lower.includes("semantic") || lower.includes("concept")) return "temporal";
  if (lower.includes("procedural") || lower.includes("motor")) return "cerebellum";
  if (lower.includes("working") || lower.includes("decision")) return "prefrontal";
  return "parietal";
}

/**
 * Morphs and projects the brain point cloud toward the active region's root form
 * with gentle rotational breathing at time `timeSec`.
 */
export function projectMorphedBrain(
  points: readonly BrainPoint[],
  activeRegion: BrainRegion,
  timeSec: number,
  morphIntensity = 0.24,
): readonly ProjectedBrainPoint[] {
  const [cx, cy, cz] = REGION_CENTERS[activeRegion];
  const yaw = Math.sin(timeSec * 0.45) * 0.28;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  return points.map((p) => {
    const isActive = p.region === activeRegion;
    const pull = isActive ? morphIntensity : -morphIntensity * 0.14;
    const breathe = 1 + 0.03 * Math.sin(timeSec * 1.4 + p.id * 0.15);

    const mx = (p.x + (cx - p.x) * pull) * breathe;
    const my = (p.y + (cy - p.y) * pull) * breathe;
    const mz = (p.z + (cz - p.z) * pull) * breathe;

    const rx = mx * cosY - mz * sinY;
    const rz = mx * sinY + mz * cosY;
    const perspective = 1 / (2.4 - rz * 0.55);

    return {
      x: rx * perspective * 2.1,
      y: my * perspective * 2.1,
      depth: (rz + 1) * 0.5,
      region: p.region,
      active: isActive,
    };
  });
}

export interface NeuralSynapse {
  readonly fromX: number;
  readonly fromY: number;
  readonly toX: number;
  readonly toY: number;
  readonly intensity: number;
}

/** Computes firing synaptic connections among active neurons in the projected brain cloud. */
export function computeNeuralPulses(
  projected: readonly ProjectedBrainPoint[],
  timeSec: number,
  maxLinks = 18,
): readonly NeuralSynapse[] {
  const active = projected.filter((p) => p.active);
  if (active.length < 2) return [];

  const links: NeuralSynapse[] = [];
  const stride = Math.max(1, Math.floor(active.length / maxLinks));
  for (let i = 0; i < active.length && links.length < maxLinks; i += stride) {
    const a = active[i];
    const b = active[(i + 3) % active.length];
    if (!a || !b) continue;
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (dist > 0.72) continue;
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(timeSec * 3.4 + i * 0.8));
    links.push({
      fromX: a.x,
      fromY: a.y,
      toX: b.x,
      toY: b.y,
      intensity: pulse,
    });
  }
  return links;
}
