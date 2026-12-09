import { END, START, StateGraph } from "@langchain/langgraph";
import * as z from "zod";
import { ADVENTURE_NODES, type AdventureNode } from "../../mathematics/vector-adventure";
import { clampLatentTuple, type AgentRole, type AgentTurnOutput } from "../contracts";
import { buildPersonaSystemPrompt, buildPersonaUserPrompt } from "../personas";
import { AdventureGraphState, type AdventureGraphStateType } from "../state";
import type { StructuredLlmRunner } from "./semantic-steering";

export const LlmNarrativeOutputSchema = z.object({
  title: z.string().min(1).max(80).describe("Evocative chapter title for this step."),
  narrative: z.object({
    realLife: z.string().min(1).describe("2-3 sentences of grounded, human-accessible narrative."),
    mathematics: z.string().min(1).describe("1-2 sentences of rigorous mathematical / complex systems insight."),
  }),
  choices: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1).max(72),
        targetNodeId: z.string().min(1),
        impulse: z.array(z.number()).length(6),
      }),
    )
    .min(2)
    .max(3),
});

export type LlmNarrativeOutput = z.infer<typeof LlmNarrativeOutputSchema>;

const VALID_NODE_IDS = new Set(ADVENTURE_NODES.map((n) => n.id));

function resolvePersonaNodeName(role: AgentRole | undefined): string {
  switch (role) {
    case "Cartographer":
      return "cartographer_agent";
    case "Harmonist":
      return "harmonist_agent";
    case "Archivist":
      return "archivist_agent";
    case "Oracle":
      return "oracle_agent";
    case "Observer":
    default:
      return "observer_agent";
  }
}

function makePersonaNode(role: AgentRole, runner: StructuredLlmRunner) {
  return async (state: AdventureGraphStateType) => {
    const zNext = state.zNext ?? state.handoff.zCurrent;
    const telemetry = state.telemetry;
    const targetNode: AdventureNode =
      ADVENTURE_NODES.find((n) => n.id === state.targetNodeId) ?? ADVENTURE_NODES[0]!;

    if (!telemetry) {
      return { fallbackReason: "missing_telemetry_before_persona" };
    }

    try {
      const systemPrompt = buildPersonaSystemPrompt(role, telemetry.dominantAxis, telemetry.regime);
      const userPrompt = buildPersonaUserPrompt({
        handoff: state.handoff,
        targetNode,
        zNext,
        cosineSimilarity: telemetry.cosineSimilarity,
        fieldMagnitude: telemetry.fieldMagnitude,
        intensity: telemetry.intensity,
        regime: telemetry.regime,
        dominantAxis: telemetry.dominantAxis,
        semanticMotif: state.semanticMotif,
      });

      const generated = await runner.invokeStructured(LlmNarrativeOutputSchema, [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ]);

      const normalizedChoices = generated.choices.slice(0, 3).map((choice, idx) => {
        const safeTargetId = VALID_NODE_IDS.has(choice.targetNodeId)
          ? choice.targetNodeId
          : (targetNode.choices[idx]?.targetNodeId ?? ADVENTURE_NODES[0]!.id);
        return {
          id: choice.id || `${targetNode.id}-choice-${idx + 1}`,
          label: choice.label,
          targetNodeId: safeTargetId,
          impulse: clampLatentTuple(choice.impulse, 1.0),
        };
      });

      const output: AgentTurnOutput = {
        agentRole: role,
        nodeId: targetNode.id,
        title: generated.title,
        narrative: {
          realLife: generated.narrative.realLife,
          mathematics: generated.narrative.mathematics,
        },
        zNext,
        telemetry,
        choices: normalizedChoices,
      };

      return {
        turnOutput: output,
        executionSource: "llm" as const,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Persona narrator failed";
      return {
        fallbackReason: `persona_${role.toLowerCase()}_error: ${message}`,
      };
    }
  };
}

/**
 * Compiled LangGraph subgraph routing dynamically across the 5 Chronos Lab personas
 * (Observer, Cartographer, Harmonist, Archivist, Oracle) powered by Anthropic Sonnet.
 */
export function createPersonaNarratorSubgraph(runner: StructuredLlmRunner) {
  return new StateGraph(AdventureGraphState)
    .addNode("observer_agent", makePersonaNode("Observer", runner))
    .addNode("cartographer_agent", makePersonaNode("Cartographer", runner))
    .addNode("harmonist_agent", makePersonaNode("Harmonist", runner))
    .addNode("archivist_agent", makePersonaNode("Archivist", runner))
    .addNode("oracle_agent", makePersonaNode("Oracle", runner))
    .addConditionalEdges(
      START,
      (state) => resolvePersonaNodeName(state.targetRole),
      {
        observer_agent: "observer_agent",
        cartographer_agent: "cartographer_agent",
        harmonist_agent: "harmonist_agent",
        archivist_agent: "archivist_agent",
        oracle_agent: "oracle_agent",
      },
    )
    .addEdge("observer_agent", END)
    .addEdge("cartographer_agent", END)
    .addEdge("harmonist_agent", END)
    .addEdge("archivist_agent", END)
    .addEdge("oracle_agent", END)
    .compile();
}
