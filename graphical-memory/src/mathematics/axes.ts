/**
 * The five memory axes from the experimentation console. Each is a bounded scalar; the
 * mapping from axes to visuals lives in `derive.ts`, so this module stays renderer-free.
 */
export type AxisKey = "cadence" | "coherence" | "curvature" | "convergence" | "luminosity";

export interface AxisDefinition {
  readonly key: AxisKey;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly defaultValue: number;
  readonly description: string;
}

export type MemoryAxes = Readonly<Record<AxisKey, number>>;

export const AXES: readonly AxisDefinition[] = [
  {
    key: "cadence",
    label: "Cadence",
    min: 0,
    max: 10,
    step: 0.1,
    defaultValue: 3.3,
    description: "Rhythm of recall: how often pulses fire and how fast they travel along links.",
  },
  {
    key: "coherence",
    label: "Coherence",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0.5,
    description: "How tightly memories in the same community bind, relative to cross-community links.",
  },
  {
    key: "curvature",
    label: "Curvature",
    min: 0,
    max: 6,
    step: 0.1,
    defaultValue: 3.0,
    description: "How strongly links arc, weaving the graph instead of drawing straight lines.",
  },
  {
    key: "convergence",
    label: "Convergence",
    min: 0,
    max: 1,
    step: 0.01,
    defaultValue: 0.3,
    description: "Pull of every memory towards the centre against the repulsion that spreads them out.",
  },
  {
    key: "luminosity",
    label: "Luminosity",
    min: 0,
    max: 3,
    step: 0.05,
    defaultValue: 1.5,
    description: "Glow intensity: bloom in 3D, halo blur in 2D and link opacity in both.",
  },
];

export function axisDefinition(key: AxisKey): AxisDefinition {
  const found = AXES.find((axis) => axis.key === key);
  if (!found) throw new Error(`Unknown memory axis: ${key}`);
  return found;
}

export const DEFAULT_AXES: MemoryAxes = Object.freeze(
  Object.fromEntries(AXES.map((axis) => [axis.key, axis.defaultValue])) as Record<AxisKey, number>,
);

function clampAxis(definition: AxisDefinition, value: number): number {
  if (!Number.isFinite(value)) return definition.defaultValue;
  return Math.min(definition.max, Math.max(definition.min, value));
}

/** Returns a new axes object with one axis changed (clamped to its range). */
export function withAxis(axes: MemoryAxes, key: AxisKey, value: number): MemoryAxes {
  return Object.freeze({ ...axes, [key]: clampAxis(axisDefinition(key), value) });
}
