/**
 * The 2D ↔ 3D blend. 0 flattens every memory onto the plane, 1 gives the full depth of the
 * force layout; values between compress depth continuously.
 */
export const DEFAULT_DEPTH = 1;

export function clampDepth(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DEPTH;
  return Math.min(1, Math.max(0, value));
}
