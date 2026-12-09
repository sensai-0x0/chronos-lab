import { describe, expect, test } from "bun:test";
import type * as z from "zod";
import {
  AgentTurnOutputSchema,
  computeStateFingerprint,
  type AgentHandoffState,
} from "../src/agents/contracts";
import { DEFAULT_ANTHROPIC_MODEL, loadAdventureServerEnv } from "../src/agents/env";
import { createAdventureGraph } from "../src/agents/graph";
import type { StructuredLlmRunner } from "../src/agents/subgraphs/semantic-steering";
import { ADVENTURE_NODES } from "../src/mathematics/vector-adventure";

function makeBaseHandoff(overrides: Partial<AgentHandoffState> = {}): AgentHandoffState {
  const start = ADVENTURE_NODES[0]!;
  return {
    sessionId: "test-session-1",
    stepIndex: 0,
    mode: "deterministic",
    zCurrent: start.anchor,
    trajectory: [start.anchor],
    lastInput: {
      kind: "choice",
      text: "Trace the crystal lattice",
      impulse: [-0.1, 0.85, -0.3, 0.55, 0.2, 0.25],
      targetNodeId: "crystal-archive",
      inputSource: "button",
    },
    visitedNodes: [{ nodeId: start.id, title: start.title, agentRole: start.agentRole }],
    ...overrides,
  };
}

describe("Agent Vector Adventure compiled LangGraph parent + subgraphs", () => {
  test("executes deterministic subgraph without calling any LLM", async () => {
    let llmCalls = 0;
    const spyRunner: StructuredLlmRunner = {
      async invokeStructured() {
        llmCalls += 1;
        throw new Error("Should not be called in deterministic mode");
      },
    };

    const graph = createAdventureGraph({ runner: spyRunner });
    const result = await graph.runTurn(makeBaseHandoff({ mode: "deterministic" }));

    expect(llmCalls).toBe(0);
    expect(result.source).toBe("deterministic");
    expect(result.output.nodeId).toBe("crystal-archive");
    expect(result.output.agentRole).toBe("Archivist");
    expect(result.output.choices.length).toBeGreaterThanOrEqual(2);
    expect(result.stateFingerprint).toBeTruthy();
    expect(AgentTurnOutputSchema.safeParse(result.output).success).toBe(true);
  });

  test("routes hybrid-llm utterances through semantic steering + persona narrator subgraphs", async () => {
    const calls: string[] = [];
    const mockRunner: StructuredLlmRunner = {
      async invokeStructured<T>(_schema: z.ZodType<T>, messages: readonly { role: string; content: string }[]) {
        const sys = messages[0]?.content ?? "";
        if (sys.includes("Semantic Vector Estimator")) {
          calls.push("semantic");
          return {
            bias: [0.3, 0.2, 0.1, 0.4, 0.95, 0.3],
            intensityMultiplier: 1.2,
            motif: "coupled Kuramoto polyrhythm",
          } as T;
        }
        calls.push("persona");
        return {
          title: "Resonant Phase Lock",
          narrative: {
            realLife: "Your voice bends the room into synchronized overtones, each pendulum finding the shared beat.",
            mathematics: "Kuramoto coupling K > K_c collapses phase spread along the Resonance axis of z ∈ ℝ⁶.",
          },
          choices: [
            {
              id: "anchor-memory",
              label: "Store the harmonic motif",
              targetNodeId: "living-engram",
              impulse: [0.3, 0.2, 0.0, 0.85, 0.7, 0.4],
            },
            {
              id: "enter-storm",
              label: "Perturb the phase lock",
              targetNodeId: "strange-horizon",
              impulse: [0.7, -0.3, 0.9, 0.1, 0.2, 0.5],
            },
          ],
        } as T;
      },
    };

    const graph = createAdventureGraph({ runner: mockRunner });
    const result = await graph.runTurn(
      makeBaseHandoff({
        mode: "hybrid-llm",
        lastInput: {
          kind: "utterance",
          text: "listen to the polyrhythmic music of fireflies!",
          impulse: [0.3, 0.3, 0.0, 0.4, 0.95, 0.3],
          inputSource: "utterance",
        },
      }),
    );

    expect(calls).toEqual(["semantic", "persona"]);
    expect(result.source).toBe("llm");
    expect(result.output.title).toBe("Resonant Phase Lock");
    expect(result.output.choices).toHaveLength(2);
    for (const v of result.output.zNext) {
      expect(v).toBeGreaterThanOrEqual(-1.5);
      expect(v).toBeLessThanOrEqual(1.5);
    }
  });

  test("falls back seamlessly to deterministic output when LLM fails", async () => {
    const failingRunner: StructuredLlmRunner = {
      async invokeStructured() {
        throw new Error("Simulated Anthropic 529 overloaded");
      },
    };

    const graph = createAdventureGraph({ runner: failingRunner });
    const result = await graph.runTurn(makeBaseHandoff({ mode: "hybrid-llm" }));

    expect(result.source).toBe("deterministic");
    expect(result.fallbackReason).toContain("Simulated Anthropic 529");
    expect(result.output.nodeId).toBe("crystal-archive");
    expect(AgentTurnOutputSchema.safeParse(result.output).success).toBe(true);
  });

  test("produces reproducible SHA-256 state fingerprints for rewind verification", async () => {
    const z: readonly [number, number, number, number, number, number] = [0.35, 0.2, 0.15, 0.25, 0.2, 0.3];
    const fp1 = await computeStateFingerprint(z, 2);
    const fp2 = await computeStateFingerprint(z, 2);
    const fp3 = await computeStateFingerprint(z, 3);

    expect(fp1).toBe(fp2);
    expect(fp1).not.toBe(fp3);
  });

  test("loadAdventureServerEnv honors explicit Cloudflare env overrides and Sonnet default", () => {
    const env = loadAdventureServerEnv({ ANTHROPIC_API_KEY: "test-key-override" });
    expect(env.anthropicApiKey).toBe("test-key-override");
    expect(env.anthropicModel).toBe(DEFAULT_ANTHROPIC_MODEL);
  });
});
