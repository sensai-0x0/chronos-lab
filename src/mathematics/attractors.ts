// Strange attractors as autonomous ODEs, integrated with classical fourth-order Runge–Kutta.
export type State = readonly number[];
export type VectorField = (state: State) => number[];

export const lorenz = (sigma = 10, rho = 28, beta = 8 / 3): VectorField => ([x, y, z]) => [
  sigma * (y - x),
  x * (rho - z) - y,
  x * y - beta * z,
];

export const rossler = (a = 0.2, b = 0.2, c = 5.7): VectorField => ([x, y, z]) => [-y - z, x + a * y, b + z * (x - c)];

/** Aizawa attractor, a torus-like flow. */
export const aizawa = (a = 0.95, b = 0.7, c = 0.6, d = 3.5, e = 0.25, f = 0.1): VectorField => ([x, y, z]) => [
  (z - b) * x - d * y,
  d * x + (z - b) * y,
  c + a * z - z ** 3 / 3 - (x * x + y * y) * (1 + e * z) + f * z * x ** 3,
];

const axpy = (state: State, k: readonly number[], h: number) => state.map((v, i) => v + h * k[i]);

export function rk4Step(field: VectorField, state: State, dt: number): number[] {
  const k1 = field(state);
  const k2 = field(axpy(state, k1, dt / 2));
  const k3 = field(axpy(state, k2, dt / 2));
  const k4 = field(axpy(state, k3, dt));
  return state.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/** Returns steps + 1 states, starting with the initial state. */
export function integrate(field: VectorField, initial: State, dt: number, steps: number): number[][] {
  const path: number[][] = [[...initial]];
  for (let i = 0; i < steps; i++) path.push(rk4Step(field, path[i], dt));
  return path;
}
