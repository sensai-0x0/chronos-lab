import { StateSchema } from "@langchain/langgraph";
import * as z from "zod";
import {
  AgentHandoffStateSchema,
  AgentRoleSchema,
  AgentTurnOutputSchema,
  IntensityRegimeSchema,
  LatentAxisSchema,
  LatentVector6Schema,
} from "./contracts";

export const AdventureTelemetryStateSchema = z.object({
  cosineSimilarity: z.number(),
  fieldMagnitude: z.number(),
  impulseMagnitude: z.number(),
  intensity: z.number(),
  regime: IntensityRegimeSchema,
  dominantAxis: LatentAxisSchema,
});

/**
 * Shared LangGraph StateSchema for the parent Agent Vector Adventure graph
 * and all compiled subgraphs (deterministic, semantic steering, persona narrator).
 */
export const AdventureGraphState = new StateSchema({
  handoff: AgentHandoffStateSchema,
  zNext: LatentVector6Schema.optional(),
  effectiveImpulse: LatentVector6Schema.optional(),
  targetNodeId: z.string().optional(),
  targetRole: AgentRoleSchema.optional(),
  telemetry: AdventureTelemetryStateSchema.optional(),
  stateFingerprint: z.string().optional(),
  semanticMotif: z.string().optional(),
  turnOutput: AgentTurnOutputSchema.optional(),
  executionSource: z.enum(["deterministic", "llm"]).optional(),
  fallbackReason: z.string().optional(),
});

export type AdventureGraphStateType = typeof AdventureGraphState.State;
