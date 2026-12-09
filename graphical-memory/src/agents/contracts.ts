import * as z from "zod";
import { unitHash } from "../mathematics/hash";
import type { IntensityRegime, LatentAxis, LatentTuple6 } from "../mathematics/vector-adventure";

export const AGENT_ROLES = ["Observer", "Cartographer", "Harmonist", "Archivist", "Oracle"] as const;
export type AgentRole = (typeof AGENT_ROLES)[number];

export const LATENT_AXIS_VALUES = ["Curiosity", "Order", "Chaos", "Memory", "Resonance", "Agency"] as const;
export const INTENSITY_REGIME_VALUES = ["whisper", "drift", "surge", "singularity"] as const;

export const LatentVector6Schema = z
  .tuple([
    z.number().finite(),
    z.number().finite(),
    z.number().finite(),
    z.number().finite(),
    z.number().finite(),
    z.number().finite(),
  ])
  .readonly();

export const AgentRoleSchema = z.enum(AGENT_ROLES);
export const LatentAxisSchema = z.enum(LATENT_AXIS_VALUES);
export const IntensityRegimeSchema = z.enum(INTENSITY_REGIME_VALUES);

export const AgentChoiceSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  targetNodeId: z.string().min(1),
  impulse: LatentVector6Schema,
});

export const AgentTurnOutputSchema = z.object({
  agentRole: AgentRoleSchema,
  nodeId: z.string().min(1),
  title: z.string().min(1),
  narrative: z.object({
    realLife: z.string().min(1),
    mathematics: z.string().min(1),
  }),
  zNext: LatentVector6Schema,
  telemetry: z.object({
    cosineSimilarity: z.number().min(-1).max(1),
    fieldMagnitude: z.number().nonnegative(),
    dominantAxis: LatentAxisSchema,
    impulseMagnitude: z.number().nonnegative().optional(),
    intensity: z.number().min(0).max(1).optional(),
    regime: IntensityRegimeSchema.optional(),
  }),
  choices: z.array(AgentChoiceSchema).min(1).max(3).readonly(),
});

export interface AgentTurnOutput {
  readonly agentRole: AgentRole;
  readonly nodeId: string;
  readonly title: string;
  readonly narrative: {
    readonly realLife: string;
    readonly mathematics: string;
  };
  readonly zNext: LatentTuple6;
  readonly telemetry: {
    readonly cosineSimilarity: number;
    readonly fieldMagnitude: number;
    readonly dominantAxis: LatentAxis;
    readonly impulseMagnitude?: number;
    readonly intensity?: number;
    readonly regime?: IntensityRegime;
  };
  readonly choices: readonly {
    readonly id: string;
    readonly label: string;
    readonly targetNodeId: string;
    readonly impulse: LatentTuple6;
  }[];
}

export const VisitedNodeSchema = z.object({
  nodeId: z.string().min(1),
  title: z.string().min(1),
  agentRole: z.string().min(1),
});

export const LastInputSchema = z.object({
  kind: z.enum(["choice", "utterance"]),
  text: z.string(),
  impulse: LatentVector6Schema,
  targetNodeId: z.string().optional(),
  inputSource: z.enum(["button", "keyboard", "canvas", "utterance"]).optional(),
});

export const AgentHandoffStateSchema = z.object({
  sessionId: z.string().min(1),
  stepIndex: z.number().int().nonnegative(),
  mode: z.enum(["deterministic", "hybrid-llm"]),
  zCurrent: LatentVector6Schema,
  trajectory: z.array(LatentVector6Schema).min(1).readonly(),
  lastInput: LastInputSchema,
  visitedNodes: z.array(VisitedNodeSchema).min(1).readonly(),
  stateFingerprint: z.string().optional(),
});

export interface AgentHandoffState {
  readonly sessionId: string;
  readonly stepIndex: number;
  readonly mode: "deterministic" | "hybrid-llm";
  readonly zCurrent: LatentTuple6;
  readonly trajectory: readonly LatentTuple6[];
  readonly lastInput: {
    readonly kind: "choice" | "utterance";
    readonly text: string;
    readonly impulse: LatentTuple6;
    readonly targetNodeId?: string;
    readonly inputSource?: "button" | "keyboard" | "canvas" | "utterance";
  };
  readonly visitedNodes: readonly {
    readonly nodeId: string;
    readonly title: string;
    readonly agentRole: string;
  }[];
  readonly stateFingerprint?: string;
}

/** Clamps any 6 numbers safely into [-1.5, 1.5]^6. */
export function clampLatentTuple(values: readonly number[], bound = 1.5): LatentTuple6 {
  const clamp = (v: number | undefined) => {
    const n = typeof v === "number" && Number.isFinite(v) ? v : 0;
    return Math.max(-bound, Math.min(bound, n));
  };
  return [clamp(values[0]), clamp(values[1]), clamp(values[2]), clamp(values[3]), clamp(values[4]), clamp(values[5])];
}

/**
 * Computes a deterministic SHA-256 fingerprint of (zCurrent + stepIndex) for verifiable replay.
 * Uses Web Crypto in browsers/Bun/Cloudflare Workers with a deterministic hash fallback.
 */
export async function computeStateFingerprint(zCurrent: LatentTuple6, stepIndex: number): Promise<string> {
  const canonical = `${stepIndex}:${zCurrent.map((v) => v.toFixed(6)).join(",")}`;
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.subtle) {
    const bytes = new TextEncoder().encode(canonical);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  const h1 = Math.floor(unitHash(`fp1-${canonical}`) * 0xffffffff)
    .toString(16)
    .padStart(8, "0");
  const h2 = Math.floor(unitHash(`fp2-${canonical}`) * 0xffffffff)
    .toString(16)
    .padStart(8, "0");
  return `fnv-${h1}${h2}`;
}
