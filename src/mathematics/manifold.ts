// Parametric 2-manifolds embedded in R³, sampled into indexed triangle meshes.
export type Vec3 = readonly [number, number, number];
/** Maps (u, v) ∈ [0, 1]² to a point in R³. */
export type Parametrisation = (u: number, v: number) => Vec3;

export interface Mesh {
  readonly positions: Float32Array;
  readonly indices: Uint32Array;
}

const TAU = Math.PI * 2;

export const sphere = (radius = 1): Parametrisation => (u, v) => {
  const theta = u * TAU;
  const phi = v * Math.PI;
  return [radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta)];
};

export const torus = (major = 1, minor = 0.35): Parametrisation => (u, v) => {
  const theta = u * TAU;
  const phi = v * TAU;
  const ring = major + minor * Math.cos(phi);
  return [ring * Math.cos(theta), minor * Math.sin(phi), ring * Math.sin(theta)];
};

/** Figure-eight immersion of the Klein bottle. */
export const kleinBottle = (radius = 1): Parametrisation => (u, v) => {
  const theta = u * TAU;
  const phi = v * TAU;
  const w = radius + Math.cos(theta / 2) * Math.sin(phi) - Math.sin(theta / 2) * Math.sin(2 * phi);
  return [w * Math.cos(theta), Math.sin(theta / 2) * Math.sin(phi) + Math.cos(theta / 2) * Math.sin(2 * phi), w * Math.sin(theta)];
};

export function sampleManifold(f: Parametrisation, uSteps: number, vSteps: number): Mesh {
  if (uSteps < 1 || vSteps < 1) throw new RangeError('Need at least one step in each direction');
  const positions = new Float32Array((uSteps + 1) * (vSteps + 1) * 3);
  for (let i = 0; i <= uSteps; i++) {
    for (let j = 0; j <= vSteps; j++) {
      const [x, y, z] = f(i / uSteps, j / vSteps);
      positions.set([x, y, z], (i * (vSteps + 1) + j) * 3);
    }
  }
  const indices = new Uint32Array(uSteps * vSteps * 6);
  let k = 0;
  for (let i = 0; i < uSteps; i++) {
    for (let j = 0; j < vSteps; j++) {
      const a = i * (vSteps + 1) + j;
      const b = a + vSteps + 1;
      indices.set([a, b, a + 1, b, b + 1, a + 1], k);
      k += 6;
    }
  }
  return { positions, indices };
}
