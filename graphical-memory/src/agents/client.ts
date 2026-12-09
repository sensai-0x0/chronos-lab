import {
  ADVENTURE_NODES,
  classifyVectorIntensity,
  computeAdventureTelemetry,
  createLatentVector,
  nearestAdventureNode,
  stepLatentStateWithIntensity,
  toLatentTuple,
} from "../mathematics/vector-adventure";
import { norm } from "../mathematics/tensors";
import {
  AgentTurnOutputSchema,
  computeStateFingerprint,
  type AgentHandoffState,
  type AgentTurnOutput,
} from "./contracts";

export interface AdventureTurnExecution {
  readonly output: AgentTurnOutput;
  readonly source: "deterministic" | "llm";
  readonly stateFingerprint: string;
  readonly fallbackReason?: string;
}

/**
 * Browser-safe local deterministic turn resolver (zero LangGraph / LLM / Node imports).
 */
export async function executeDeterministicTurnLocally(
  handoff: AgentHandoffState,
  fallbackReason?: string,
): Promise<AdventureTurnExecution> {
  const zCurrent = createLatentVector(handoff.zCurrent);
  const impulse = createLatentVector(handoff.lastInput.impulse);
  const baseAlpha = handoff.lastInput.kind === "utterance" ? 0.62 : 0.48;
  const { zNext } = stepLatentStateWithIntensity(zCurrent, impulse, baseAlpha);
  const zNextTuple = toLatentTuple(zNext);

  const currentNodeId = handoff.visitedNodes[handoff.visitedNodes.length - 1]?.nodeId;
  const explicitTargetId = handoff.lastInput.targetNodeId;
  const targetNode =
    (explicitTargetId ? ADVENTURE_NODES.find((n) => n.id === explicitTargetId) : undefined) ??
    nearestAdventureNode(zNext, currentNodeId);

  const telemetry = computeAdventureTelemetry(zNext, targetNode.anchor, impulse);
  const stateFingerprint = await computeStateFingerprint(zNextTuple, handoff.stepIndex + 1);

  const output: AgentTurnOutput = {
    agentRole: targetNode.agentRole,
    nodeId: targetNode.id,
    title: targetNode.title,
    narrative: {
      realLife: targetNode.realLife,
      mathematics: targetNode.mathematics,
    },
    zNext: zNextTuple,
    telemetry,
    choices: targetNode.choices.map((c) => ({
      id: c.id,
      label: c.label,
      targetNodeId: c.targetNodeId,
      impulse: c.impulse,
    })),
  };

  return {
    output,
    source: "deterministic",
    stateFingerprint,
    fallbackReason,
  };
}

/**
 * Executes an adventure turn from the browser SPA:
 * - Deterministic mode or gentle keyboard micro-nudges run locally at 0ms latency.
 * - Hybrid Sonnet mode posts AgentHandoffState to `/api/adventure/turn` with timeout
 *   and seamless Zod-validated fallback to local deterministic physics.
 */
export async function executeAdventureTurn(
  handoff: AgentHandoffState,
  options: { readonly endpoint?: string; readonly timeoutMs?: number; readonly signal?: AbortSignal } = {},
): Promise<AdventureTurnExecution> {
  const impulseNorm = norm(createLatentVector(handoff.lastInput.impulse));
  const { regime } = classifyVectorIntensity(impulseNorm);

  if (
    handoff.mode === "deterministic" ||
    (handoff.lastInput.inputSource === "keyboard" && regime === "whisper")
  ) {
    return executeDeterministicTurnLocally(handoff);
  }

  const endpoint = options.endpoint ?? "/api/adventure/turn";
  const timeoutMs = options.timeoutMs ?? 15000;
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  options.signal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(handoff),
      signal: controller.signal,
    });

    if (!response.ok) {
      return executeDeterministicTurnLocally(handoff, `api_http_${response.status}`);
    }

    const raw = (await response.json()) as unknown;
    const parsed = AgentTurnOutputSchema.safeParse(raw);
    if (!parsed.success) {
      return executeDeterministicTurnLocally(handoff, "client_zod_validation_failed");
    }

    const modeHeader = response.headers.get("X-Adventure-Mode");
    const stateFingerprint =
      response.headers.get("X-State-Fingerprint") ??
      (await computeStateFingerprint(parsed.data.zNext, handoff.stepIndex + 1));

    return {
      output: parsed.data,
      source: modeHeader === "hybrid-llm" ? "llm" : "deterministic",
      stateFingerprint,
      fallbackReason: response.headers.get("X-Fallback-Reason") ?? undefined,
    };
  } catch (err) {
    const reason = err instanceof Error && err.name === "AbortError" ? "request_timeout" : "network_unavailable";
    return executeDeterministicTurnLocally(handoff, reason);
  } finally {
    globalThis.clearTimeout(timer);
    options.signal?.removeEventListener("abort", onExternalAbort);
  }
}
