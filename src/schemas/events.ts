// Every event on the lab's stream is validated at the boundary.
import { z } from 'zod';

const time = z.number().finite().nonnegative();

export const incidentEventSchema = z.object({
  kind: z.literal('incident'),
  time,
  payload: z.object({ intensity: z.number().min(0).max(1), label: z.string().max(120).optional() }),
});

export const phaseEventSchema = z.object({
  kind: z.literal('phase'),
  time,
  payload: z.object({ phases: z.array(z.number().finite()).max(10_000) }),
});

export const markerEventSchema = z.object({
  kind: z.literal('marker'),
  time,
  payload: z.object({ label: z.string().min(1).max(120) }),
});

export const labEventSchema = z.discriminatedUnion('kind', [incidentEventSchema, phaseEventSchema, markerEventSchema]);
export type LabEvent = z.infer<typeof labEventSchema>;
