/**
 * Geometry of the Motif Journey. Era-shifters sit on a rising conical helix, the time arc,
 * ordered by date (evenly spaced by order, not by year, since the 20th century is crowded).
 * Deeper layers bloom from their parent on a Fibonacci sphere, using the same golden angle
 * that packs seeds in a sunflower.
 */
export interface Point3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface ArcOptions {
  readonly turns: number;
  readonly radiusStart: number;
  readonly radiusEnd: number;
  readonly height: number;
}

export const DEFAULT_ARC: ArcOptions = { turns: 1.5, radiusStart: 200, radiusEnd: 320, height: 620 };

export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Rest length of the link from a node to its parent, by the child's layer. */
export const LINK_DISTANCE_BY_LAYER = [0, 56, 34, 22] as const;

/** Relative node size by layer. */
export const NODE_VALUE_BY_LAYER = [9, 3.2, 1.6, 1] as const;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A point on the arc for t ∈ [0, 1]; y is the time axis, rising from past to present. */
export function arcPoint(t: number, options: ArcOptions = DEFAULT_ARC): Point3 {
  const u = Math.min(1, Math.max(0, t));
  const theta = 2 * Math.PI * options.turns * u + Math.PI / 3;
  const radius = lerp(options.radiusStart, options.radiusEnd, u);
  return { x: radius * Math.cos(theta), y: -options.height / 2 + options.height * u, z: radius * Math.sin(theta) };
}

/** Positions for `count` era-shifters spread evenly along the arc. */
export function eraPositions(count: number, options: ArcOptions = DEFAULT_ARC): Point3[] {
  if (count <= 0) return [];
  if (count === 1) return [arcPoint(0, options)];
  return Array.from({ length: count }, (_, i) => arcPoint(i / (count - 1), options));
}

/** Evenly spaced samples along the whole arc, for drawing its spine. */
export function arcSamples(samples: number, options: ArcOptions = DEFAULT_ARC): Point3[] {
  return eraPositions(Math.max(2, samples), options);
}

/** Offset of child `index` of `count` on a Fibonacci sphere of the given radius. */
export function bloomOffset(index: number, count: number, radius: number): Point3 {
  const n = Math.max(1, count);
  const y = 1 - (2 * (index + 0.5)) / n;
  const ring = Math.sqrt(Math.max(0, 1 - y * y));
  const phi = index * GOLDEN_ANGLE;
  return { x: radius * ring * Math.cos(phi), y: radius * y, z: radius * ring * Math.sin(phi) };
}

export function addPoints(a: Point3, b: Point3): Point3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

/** Position of era `index` in a timeline of `count` along a gradient, in [0, 1]. */
export function eraUnit(index: number, count: number): number {
  return count <= 1 ? 0 : Math.min(1, Math.max(0, index / (count - 1)));
}

export interface LinearTimelineOptions {
  readonly spanX: number;
  readonly riseY: number;
  readonly waveZ: number;
}

export const DEFAULT_LINEAR_TIMELINE: LinearTimelineOptions = {
  spanX: 980,
  riseY: 140,
  waveZ: 55,
};

/**
 * Linear evolutionary timeline: places era-shifters left-to-right across X from past (1738)
 * to present (2022) with a gentle upward evolutionary rise and subtle wave depth.
 */
export function linearEraPositions(
  count: number,
  options: LinearTimelineOptions = DEFAULT_LINEAR_TIMELINE,
): Point3[] {
  if (count <= 0) return [];
  if (count === 1) return [{ x: 0, y: 0, z: 0 }];
  return Array.from({ length: count }, (_, i) => {
    const u = i / (count - 1);
    return {
      x: -options.spanX / 2 + options.spanX * u,
      y: -options.riseY / 2 + options.riseY * u + Math.sin(u * Math.PI * 3) * 18,
      z: Math.sin(u * Math.PI * 2) * options.waveZ,
    };
  });
}
