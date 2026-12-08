// Kuramoto model of coupled phase oscillators: dθᵢ/dt = ωᵢ + (K/N) Σⱼ sin(θⱼ − θᵢ).
export interface OrderParameter {
  /** Coherence in [0, 1]: 1 is full synchrony. */
  readonly r: number;
  /** Mean phase ψ. */
  readonly psi: number;
}

export function orderParameter(phases: readonly number[]): OrderParameter {
  if (phases.length === 0) return { r: 0, psi: 0 };
  let re = 0;
  let im = 0;
  for (const theta of phases) {
    re += Math.cos(theta);
    im += Math.sin(theta);
  }
  return { r: Math.hypot(re, im) / phases.length, psi: Math.atan2(im, re) };
}

/** One Euler step using the mean-field form (O(N)). Returns new phases. */
export function kuramotoStep(phases: readonly number[], omegas: readonly number[], coupling: number, dt: number): number[] {
  if (phases.length !== omegas.length) throw new RangeError('phases and omegas must have equal length');
  const { r, psi } = orderParameter(phases);
  return phases.map((theta, i) => theta + dt * (omegas[i] + coupling * r * Math.sin(psi - theta)));
}
