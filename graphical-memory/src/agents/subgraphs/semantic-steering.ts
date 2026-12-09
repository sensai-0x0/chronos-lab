import { END, START, StateGraph } from "@langchain/langgraph";
import * as z from "zod";
import {
  computeAdventureTelemetry,
  createLatentVector,
  nearestAdventureNode,
  stepLatentStateWithIntensity,
  toLatentTuple,
} from "../../mathematics/vector-adventure";
import { clampLatentTuple } from "../contracts";
import { AdventureGraphState } from "../state";

export const SemanticSteeringOutputSchema = z.object({
  bias: z
    .array(z.number())
    .length(6)
    .describe("6D semantic bias [Curiosity, Order, Chaos, Memory, Resonance, Agency], each in [-1, 1]."),
  intensityMultiplier: z
    .number()
    .min(0.7)
    .max(1.4)
    .describe("Traversal intensity multiplier reflecting urgency, energy, or calm in the user's comment."),
  motif: z
    .string()
    .min(1)
    .max(120)
    .describe("Concise thematic motif linking the user's comment to complex systems, science, CS, or music."),
});

export type SemanticSteeringOutput = z.infer<typeof SemanticSteeringOutputSchema>;

export interface StructuredLlmRunner {
  invokeStructured<T>(
    schema: z.ZodType<T>,
    messages: readonly { readonly role: "system" | "user"; readonly content: string }[],
  ): Promise<T>;
}

const SEMANTIC_SYSTEM_PROMPT = [
  "You are the Semantic Vector Estimator for Chronos Lab's 6D Agent Vector Adventure.",
  "Map the visitor's comment into a 6D semantic vector [Curiosity, Order, Chaos, Memory, Resonance, Agency] where each coordinate is in [-1.0, 1.0].",
  "- Curiosity: exploration, questions, novelty, wonder.",
  "- Order: structure, lattices, algorithms, proof, calm.",
  "- Chaos: turbulence, bifurcations, surprise, Lorenz storms.",
  "- Memory: history, engrams, archives, recall, identity.",
  "- Resonance: music, rhythm, Kuramoto synchronization, harmony, acoustics.",
  "- Agency: human choice, ethics, intentional steering, authorship.",
  "Set intensityMultiplier between 0.7 (whisper/gentle) and 1.4 (emphatic/high-energy), and provide a concise thematic motif.",
].join("\n");

/**
 * Compiled LangGraph subgraph for Sonnet-powered semantic vector refinement.
 * analyze_utterance_semantics -> blend_semantic_impulse
 */
export function createSemanticSteeringSubgraph(runner: StructuredLlmRunner) {
  return new StateGraph(AdventureGraphState)
    .addNode("analyze_utterance_semantics", async (state) => {
      try {
        const result = await runner.invokeStructured(SemanticSteeringOutputSchema, [
          { role: "system", content: SEMANTIC_SYSTEM_PROMPT },
          {
            role: "user",
            content: `Current 6D state: [${state.handoff.zCurrent.map((v) => v.toFixed(2)).join(", ")}]\nVisitor comment: "${state.handoff.lastInput.text}"`,
          },
        ]);

        const llmBias = clampLatentTuple(result.bias, 1.0);
        const detImpulse = state.effectiveImpulse ?? state.handoff.lastInput.impulse;
        // Blend 65% deterministic physics + 35% Sonnet semantic vector scaled by intensityMultiplier
        const blended = clampLatentTuple(
          detImpulse.map((d, i) => (d * 0.65 + (llmBias[i] ?? 0) * 0.35) * result.intensityMultiplier),
          2.0,
        );

        return {
          effectiveImpulse: blended,
          semanticMotif: result.motif,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Semantic steering failed";
        return {
          fallbackReason: `semantic_steering_error: ${message}`,
        };
      }
    })
    .addNode("blend_semantic_impulse", (state) => {
      if (state.fallbackReason || !state.effectiveImpulse) {
        return {};
      }
      const zCurrent = createLatentVector(state.handoff.zCurrent);
      const impulseVec = createLatentVector(state.effectiveImpulse);
      const { zNext } = stepLatentStateWithIntensity(zCurrent, impulseVec, 0.62);
      const currentNodeId = state.handoff.visitedNodes[state.handoff.visitedNodes.length - 1]?.nodeId;
      const targetNode = nearestAdventureNode(zNext, currentNodeId);
      const telemetry = computeAdventureTelemetry(zNext, targetNode.anchor, impulseVec);

      return {
        zNext: toLatentTuple(zNext),
        targetNodeId: targetNode.id,
        targetRole: targetNode.agentRole,
        telemetry,
      };
    })
    .addEdge(START, "analyze_utterance_semantics")
    .addEdge("analyze_utterance_semantics", "blend_semantic_impulse")
    .addEdge("blend_semantic_impulse", END)
    .compile();
}
