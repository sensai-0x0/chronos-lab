/**
 * Pure 4D space-time tesseract (hypercube) mathematics where the 4th coordinate w represents time.
 * Zero DOM or rendering dependencies — deterministic and unit-testable.
 */

export interface Vec4 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

export interface Projected4DVertex {
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  readonly wTime: number;
}

export const TESSERACT_VERTICES: readonly Vec4[] = Array.from({ length: 16 }, (_, i) => ({
  x: i & 1 ? 1 : -1,
  y: i & 2 ? 1 : -1,
  z: i & 4 ? 1 : -1,
  w: i & 8 ? 1 : -1,
}));

export const TESSERACT_EDGES: readonly (readonly [number, number])[] = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i ^ (1 << bit);
      if (i < j) edges.push([i, j]);
    }
  }
  return edges;
})();

/**
 * Rotates a 4D hypercube through space-time planes (x-w, y-w, x-z) at `timeSec`
 * and perspective-projects from 4D -> 3D -> 2D.
 */
export function projectTesseract4D(timeSec: number): readonly Projected4DVertex[] {
  const angleXW = timeSec * 0.65;
  const angleYW = timeSec * 0.42;
  const angleXZ = timeSec * 0.28;

  const cosXW = Math.cos(angleXW);
  const sinXW = Math.sin(angleXW);
  const cosYW = Math.cos(angleYW);
  const sinYW = Math.sin(angleYW);
  const cosXZ = Math.cos(angleXZ);
  const sinXZ = Math.sin(angleXZ);

  return TESSERACT_VERTICES.map((v) => {
    // Rotate in X-W (space-time)
    const x1 = v.x * cosXW - v.w * sinXW;
    const w1 = v.x * sinXW + v.w * cosXW;

    // Rotate in Y-W (space-time)
    const y1 = v.y * cosYW - w1 * sinYW;
    const w2 = v.y * sinYW + w1 * cosYW;

    // Rotate in X-Z (spatial)
    const x2 = x1 * cosXZ - v.z * sinXZ;
    const z2 = x1 * sinXZ + v.z * cosXZ;

    // 4D -> 3D perspective projection along time axis w
    const wDist = 2.8 - w2;
    const scale4 = 1.6 / Math.max(0.6, wDist);
    const x3 = x2 * scale4;
    const y3 = y1 * scale4;
    const z3 = z2 * scale4;

    // 3D -> 2D perspective projection
    const zDist = 4.2 - z3;
    const scale3 = 2.2 / Math.max(0.8, zDist);

    return {
      x: x3 * scale3,
      y: y3 * scale3,
      depth: Math.max(0, Math.min(1, (z3 + 1.5) / 3)),
      wTime: Math.max(0, Math.min(1, (w2 + 1.4) / 2.8)),
    };
  });
}
