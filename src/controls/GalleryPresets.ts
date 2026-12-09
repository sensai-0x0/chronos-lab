import type { SimulationSettings } from '../schemas/simulation';

export interface GalleryPreset {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly settings: Partial<SimulationSettings>;
  readonly camera: readonly [number, number, number];
  readonly baseHz: number;
}

export const GALLERY_PRESETS: readonly GalleryPreset[] = [
  {
    id: 'lorenz-butterfly',
    name: 'Lorenz Butterfly',
    subtitle: 'Twin-winged strange attractor',
    settings: { visualisation: 'orbit', attractor: 'lorenz', timeScale: 1.35, coupling: 1.5 },
    camera: [0, 1.5, 5.0],
    baseHz: 220,
  },
  {
    id: 'rossler-ribbon',
    name: 'Rössler Ribbon',
    subtitle: 'Folding spiral manifold',
    settings: { visualisation: 'orbit', attractor: 'rossler', timeScale: 1.6, coupling: 1.2 },
    camera: [3.2, 2.4, 4.2],
    baseHz: 261.63,
  },
  {
    id: 'kuramoto-fireflies',
    name: 'Kuramoto Fireflies',
    subtitle: 'Coupled oscillators locking phase',
    settings: { visualisation: 'weave', coupling: 3.6, timeScale: 1.15, oscillators: 96 },
    camera: [0, 2.8, 4.6],
    baseHz: 293.66,
  },
  {
    id: 'aizawa-torus',
    name: 'Aizawa Torus',
    subtitle: 'Polar filaments in 3D flow',
    settings: { visualisation: 'flow', attractor: 'aizawa', timeScale: 1.4, coupling: 2.1 },
    camera: [-2.8, 1.8, 4.4],
    baseHz: 329.63,
  },
];
