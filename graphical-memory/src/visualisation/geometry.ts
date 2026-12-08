/** Force-graph replaces link endpoints with node objects once the layout starts. */
export function endpointId(end: unknown): string {
  if (typeof end === "string") return end;
  if (typeof end === "number") return String(end);
  if (end && typeof end === "object" && "id" in end) return String((end as { id: unknown }).id);
  return "";
}

export function isFocusLink(link: { source?: unknown; target?: unknown }, highlighted: ReadonlySet<string>): boolean {
  return highlighted.size > 0 && highlighted.has(endpointId(link.source)) && highlighted.has(endpointId(link.target));
}

const RADIUS_BASE = 1.6;
const RADIUS_PER_IMPORTANCE = 4.5;
const DEPTH_SCALE = { far: 0.65, near: 1.25 } as const;

/** 2D radius: importance sets the size, depth in the 3D layout scales it (nearer = larger). */
export function nodeRadius2D(importance: number, depthUnit: number): number {
  const depthScale = DEPTH_SCALE.far + (DEPTH_SCALE.near - DEPTH_SCALE.far) * depthUnit;
  return (RADIUS_BASE + RADIUS_PER_IMPORTANCE * importance) * depthScale;
}
