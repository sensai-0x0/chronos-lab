// Attractor vector fields and their display scales (attractors live at very different sizes).
import { aizawa, lorenz, rossler, type VectorField } from '../mathematics/attractors';
import type { AttractorName } from '../schemas/simulation';

export interface AttractorView {
  readonly field: VectorField;
  readonly scale: number;
  readonly centre: readonly [number, number, number];
  readonly seed: readonly [number, number, number];
}

export const attractorViews: Record<AttractorName, AttractorView> = {
  lorenz: { field: lorenz(), scale: 0.06, centre: [0, 0, 25], seed: [1, 1, 1] },
  rossler: { field: rossler(), scale: 0.12, centre: [0, 0, 3], seed: [1, 0, 0] },
  aizawa: { field: aizawa(), scale: 1.1, centre: [0, 0, 0.5], seed: [0.1, 0, 0] },
};
