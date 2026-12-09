import { ChatAnthropic } from "@langchain/anthropic";
import { END, START, StateGraph } from "@langchain/langgraph";
import type * as z from "zod";
import {
  ADVENTURE_NODES,
  computeAdventureTelemetry,
  createLatentVector,
  nearestAdventureNode,
  stepLatentStateWithIntensity,
  toLatentTuple,
} from "../mathematics/vector-adventure";
import {
  AgentTurnOutputSchema,
  computeStateFingerprint,
  type AgentHandoffState,
  type AgentTurnOutput,
} from "./contracts";
import { DEFAULT_ANTHROPIC_MODEL } from "./env";
import { AdventureGraphState } from "./state";
import { buildDeterministicTurnOutput, createDeterministicSubgraph } from "./subgraphs/deterministic";
import { createPersonaNarratorSubgraph } from "./subgraphs/persona-narrator";
import { createSemanticSteeringSubgraph, type StructuredLlmRunner } from "./subgraphs/semantic-steering";

export interface AdventureGraphOptions {
  readonly apiKey?: string;
  readonly model?: string;
  readonly runner?: StructuredLlmRunner;
}

export interface AdventureGraphResult {
  readonly output: AgentTurnOutput;
  readonly source: "deterministic" | "llm";
  readonly stateFingerprint?: string;
  readonly fallbackReason?: string;
}

/** Wraps ChatAnthropic (Sonnet class) into a Zod-validated StructuredLlmRunner. */
export function createAnthropicStructuredRunner(apiKey: string, model = DEFAULT_ANTHROPIC_MODEL): StructuredLlmRunner {
  const llm = new ChatAnthropic({
    apiKey,
    model,
    temperature: 0.55,
    maxTokens: 1024,
  });

  return {
    async invokeStructured<T>(
      schema: z.ZodType<T>,
      messages: readonly { readonly role: "system" | "user"; readonly content: string }[],
    ): Promise<T> {
      const structured = llm.withStructuredOutput(schema);
      const response = await structured.invoke(
        messages.map((m) => ({ role: m.role, content: m.content })),
      );
      return schema.parse(response);
    },
  };
}

/**
 * Compiles the parent LangGraph StateGraph composed of three compiled subgraphs:
 * - deterministicSubgraph (pure math + canonical nodes)
 * - semanticSteeringSubgraph (Anthropic Sonnet semantic vector refinement)
 * - personaNarratorSubgraph (5 Anthropic Sonnet persona agents)
 *
 * Enforces:
 * 1. Deterministic First, LLM Second (physics_step runs before any LLM node).
 * 2. Zod boundary validation + seamless deterministic fallback (validate_and_guard).
 * 3. Human Agency Invariant (every turn emits 1-3 concrete user branches).
 */
export function createAdventureGraph(options: AdventureGraphOptions = {}) {
  const runner: StructuredLlmRunner | undefined =
    options.runner ?? (options.apiKey ? createAnthropicStructuredRunner(options.apiKey, options.model) : undefined);

  const deterministicSubgraph = createDeterministicSubgraph();
  const semanticSubgraph = runner ? createSemanticSteeringSubgraph(runner) : null;
  const personaSubgraph = runner ? createPersonaNarratorSubgraph(runner) : null;

  const builder = new StateGraph(AdventureGraphState)
    .addNode("physics_step", async (state) => {
      const zCurrent = createLatentVector(state.handoff.zCurrent);
      const impulse = createLatentVector(state.handoff.lastInput.impulse);
      const baseAlpha = state.handoff.lastInput.kind === "utterance" ? 0.62 : 0.48;
      const { zNext } = stepLatentStateWithIntensity(zCurrent, impulse, baseAlpha);
      const zNextTuple = toLatentTuple(zNext);

      const currentNodeId = state.handoff.visitedNodes[state.handoff.visitedNodes.length - 1]?.nodeId;
      const explicitTargetId = state.handoff.lastInput.targetNodeId;
      const targetNode =
        (explicitTargetId ? ADVENTURE_NODES.find((n) => n.id === explicitTargetId) : undefined) ??
        nearestAdventureNode(zNext, currentNodeId);

      const telemetry = computeAdventureTelemetry(zNext, targetNode.anchor, impulse);
      const stateFingerprint = await computeStateFingerprint(zNextTuple, state.handoff.stepIndex + 1);

      return {
        zNext: zNextTuple,
        effectiveImpulse: state.handoff.lastInput.impulse,
        targetNodeId: targetNode.id,
        targetRole: targetNode.agentRole,
        telemetry,
        stateFingerprint,
      };
    })
    .addNode("deterministic_subgraph", deterministicSubgraph);

  if (semanticSubgraph && personaSubgraph) {
    builder
      .addNode("semantic_steering_subgraph", semanticSubgraph)
      .addNode("persona_narrator_subgraph", personaSubgraph)
      .addNode("validate_and_guard", (state) => {
        if (state.turnOutput && !state.fallbackReason) {
          const parsed = AgentTurnOutputSchema.safeParse(state.turnOutput);
          if (parsed.success) {
            return {
              turnOutput: parsed.data,
              executionSource: state.executionSource ?? ("llm" as const),
            };
          }
          const fallback = buildDeterministicTurnOutput(state.handoff, {
            zNext: state.zNext,
            targetNodeId: state.targetNodeId,
            telemetry: state.telemetry,
          });
          return {
            turnOutput: fallback,
            executionSource: "deterministic" as const,
            fallbackReason: `zod_validation_failed: ${parsed.error.issues[0]?.message ?? "invalid output"}`,
          };
        }

        const fallback = buildDeterministicTurnOutput(state.handoff, {
          zNext: state.zNext,
          targetNodeId: state.targetNodeId,
          telemetry: state.telemetry,
        });
        return {
          turnOutput: fallback,
          executionSource: "deterministic" as const,
        };
      })
      .addEdge(START, "physics_step")
      .addConditionalEdges(
        "physics_step",
        (state) => {
          if (state.handoff.mode === "deterministic") return "deterministic_subgraph";
          // Rapid gentle keyboard micro-nudges stay on the instant deterministic fast path
          if (state.handoff.lastInput.inputSource === "keyboard" && state.telemetry?.regime === "whisper") {
            return "deterministic_subgraph";
          }
          if (state.handoff.lastInput.kind === "utterance") return "semantic_steering_subgraph";
          return "persona_narrator_subgraph";
        },
        {
          deterministic_subgraph: "deterministic_subgraph",
          semantic_steering_subgraph: "semantic_steering_subgraph",
          persona_narrator_subgraph: "persona_narrator_subgraph",
        },
      )
      .addEdge("semantic_steering_subgraph", "persona_narrator_subgraph")
      .addEdge("persona_narrator_subgraph", "validate_and_guard")
      .addEdge("deterministic_subgraph", "validate_and_guard")
      .addEdge("validate_and_guard", END);
  } else {
    builder
      .addNode("validate_and_guard", (state) => {
        const parsed = state.turnOutput ? AgentTurnOutputSchema.safeParse(state.turnOutput) : null;
        if (parsed?.success) {
          return {
            turnOutput: parsed.data,
            executionSource: "deterministic" as const,
            fallbackReason: state.handoff.mode === "hybrid-llm" ? "missing_anthropic_api_key" : state.fallbackReason,
          };
        }
        const fallback = buildDeterministicTurnOutput(state.handoff, {
          zNext: state.zNext,
          targetNodeId: state.targetNodeId,
          telemetry: state.telemetry,
        });
        return {
          turnOutput: fallback,
          executionSource: "deterministic" as const,
          fallbackReason: state.handoff.mode === "hybrid-llm" ? "missing_anthropic_api_key" : state.fallbackReason,
        };
      })
      .addEdge(START, "physics_step")
      .addEdge("physics_step", "deterministic_subgraph")
      .addEdge("deterministic_subgraph", "validate_and_guard")
      .addEdge("validate_and_guard", END);
  }

  const compiled = builder.compile();

  return {
    compiled,
    async runTurn(handoff: AgentHandoffState): Promise<AdventureGraphResult> {
      const finalState = await compiled.invoke({ handoff });
      const output =
        finalState.turnOutput ??
        buildDeterministicTurnOutput(handoff, {
          zNext: finalState.zNext,
          targetNodeId: finalState.targetNodeId,
          telemetry: finalState.telemetry,
        });
      return {
        output: AgentTurnOutputSchema.parse(output),
        source: finalState.executionSource ?? "deterministic",
        stateFingerprint: finalState.stateFingerprint,
        fallbackReason: finalState.fallbackReason,
      };
    },
  };
}
