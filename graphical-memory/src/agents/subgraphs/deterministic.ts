import { END, START, StateGraph } from "@langchain/langgraph";
import {
  ADVENTURE_NODES,
  computeAdventureTelemetry,
  createLatentVector,
  nearestAdventureNode,
  stepLatentStateWithIntensity,
  toLatentTuple,
  type AdventureNode,
} from "../../mathematics/vector-adventure";
import type { AgentHandoffState, AgentTurnOutput } from "../contracts";
import { AdventureGraphState } from "../state";

/**
 * Pure deterministic turn resolver usable both inside the compiled LangGraph
 * deterministic subgraph and directly in the browser SPA without LangGraph/LLM overhead.
 */
export function buildDeterministicTurnOutput(
  handoff: AgentHandoffState,
  precomputed?: {
    readonly zNext?: AgentTurnOutput["zNext"];
    readonly targetNodeId?: string;
    readonly telemetry?: AgentTurnOutput["telemetry"];
  },
): AgentTurnOutput {
  const zCurrent = createLatentVector(handoff.zCurrent);
  const impulse = createLatentVector(handoff.lastInput.impulse);
  const currentNodeId = handoff.visitedNodes[handoff.visitedNodes.length - 1]?.nodeId;

  const stepped = precomputed?.zNext
    ? createLatentVector(precomputed.zNext)
    : stepLatentStateWithIntensity(zCurrent, impulse, handoff.lastInput.kind === "utterance" ? 0.62 : 0.48).zNext;

  const explicitTargetId = precomputed?.targetNodeId ?? handoff.lastInput.targetNodeId;
  const targetNode: AdventureNode =
    (explicitTargetId ? ADVENTURE_NODES.find((n) => n.id === explicitTargetId) : undefined) ??
    nearestAdventureNode(stepped, currentNodeId);

  const telemetry = precomputed?.telemetry ?? computeAdventureTelemetry(stepped, targetNode.anchor, impulse);

  return {
    agentRole: targetNode.agentRole,
    nodeId: targetNode.id,
    title: targetNode.title,
    narrative: {
      realLife: targetNode.realLife,
      mathematics: targetNode.mathematics,
    },
    zNext: toLatentTuple(stepped),
    telemetry,
    choices: targetNode.choices.map((c) => ({
      id: c.id,
      label: c.label,
      targetNodeId: c.targetNodeId,
      impulse: c.impulse,
    })),
  };
}

/**
 * Compiled LangGraph deterministic subgraph:
 * resolve_canonical_node -> format_deterministic_output
 */
export function createDeterministicSubgraph() {
  return new StateGraph(AdventureGraphState)
    .addNode("resolve_canonical_node", (state) => {
      const zNext = state.zNext ?? state.handoff.zCurrent;
      const currentNodeId = state.handoff.visitedNodes[state.handoff.visitedNodes.length - 1]?.nodeId;
      const explicitId = state.targetNodeId ?? state.handoff.lastInput.targetNodeId;
      const node =
        (explicitId ? ADVENTURE_NODES.find((n) => n.id === explicitId) : undefined) ??
        nearestAdventureNode(createLatentVector(zNext), currentNodeId);
      return {
        targetNodeId: node.id,
        targetRole: node.agentRole,
      };
    })
    .addNode("format_deterministic_output", (state) => {
      const output = buildDeterministicTurnOutput(state.handoff, {
        zNext: state.zNext,
        targetNodeId: state.targetNodeId,
        telemetry: state.telemetry,
      });
      return {
        turnOutput: output,
        executionSource: "deterministic" as const,
      };
    })
    .addEdge(START, "resolve_canonical_node")
    .addEdge("resolve_canonical_node", "format_deterministic_output")
    .addEdge("format_deterministic_output", END)
    .compile();
}
