// Validated simulation settings shared by the controls and the store.
import { z } from 'zod';

export const visualisations = ['manifold', 'orbit', 'weave', 'surface', 'flow', 'particles'] as const;
export const attractorNames = ['lorenz', 'rossler', 'aizawa'] as const;

export const simulationSettingsSchema = z.object({
  visualisation: z.enum(visualisations),
  attractor: z.enum(attractorNames),
  timeScale: z.number().min(0).max(8),
  coupling: z.number().min(0).max(10),
  oscillators: z.number().int().min(2).max(512),
  particles: z.number().int().min(100).max(50_000),
});

export type SimulationSettings = z.infer<typeof simulationSettingsSchema>;
export type VisualisationName = (typeof visualisations)[number];
export type AttractorName = (typeof attractorNames)[number];

export const defaultSettings: SimulationSettings = simulationSettingsSchema.parse({
  visualisation: 'orbit',
  attractor: 'lorenz',
  timeScale: 1,
  coupling: 1.5,
  oscillators: 64,
  particles: 4000,
});
