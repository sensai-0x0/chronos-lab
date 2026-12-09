/**
 * Pure cyber-defence complex systems mathematics:
 * 1. Adversarial Flatlands meaning-gap residual R = max(0, F - M).
 * 2. Defender Islands velocity-gradient tensor decomposition ∇u = symmetric shear + antisymmetric spin.
 * Zero DOM dependencies — deterministic and unit-testable.
 */

export interface ResidualResult {
  readonly residual: readonly number[];
  readonly totalSignal: number;
  readonly totalGap: number;
  readonly gapShare: number;
}

/** Computes positive-part residual R = (F − M)_+ and its share of total signal energy. */
export function meaningGapResidual(signal: readonly number[], memory: readonly number[]): ResidualResult {
  const n = Math.min(signal.length, memory.length);
  const residual: number[] = new Array(n);
  let totalSignal = 0;
  let totalGap = 0;

  for (let i = 0; i < n; i++) {
    const f = Math.max(0, signal[i] ?? 0);
    const m = Math.max(0, memory[i] ?? 0);
    const r = Math.max(0, f - m);
    residual[i] = r;
    totalSignal += f;
    totalGap += r;
  }

  return {
    residual,
    totalSignal,
    totalGap,
    gapShare: totalSignal > 0 ? totalGap / totalSignal : 0,
  };
}

export interface GradientDecomposition {
  readonly divergence: number;
  readonly vorticity: number;
  readonly shearMagnitude: number;
  readonly spinMagnitude: number;
}

/**
 * Decomposes a 2D velocity-gradient tensor ∇u = [[dux_dx, dux_dy], [duy_dx, duy_dy]]
 * into symmetric strain/shear S = ½(∇u + ∇uᵀ) and antisymmetric spin Ω = ½(∇u − ∇uᵀ).
 */
export function decomposeVelocityGradient(
  dux_dx: number,
  dux_dy: number,
  duy_dx: number,
  duy_dy: number,
): GradientDecomposition {
  const divergence = dux_dx + duy_dy;
  const vorticity = duy_dx - dux_dy;
  const s12 = 0.5 * (dux_dy + duy_dx);
  const shearMagnitude = Math.hypot(dux_dx, duy_dy, Math.SQRT2 * s12);
  const spinMagnitude = Math.abs(0.5 * vorticity);

  return {
    divergence,
    vorticity,
    shearMagnitude,
    spinMagnitude,
  };
}
