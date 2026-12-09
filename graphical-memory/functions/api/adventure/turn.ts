import { AgentHandoffStateSchema } from "../../../src/agents/contracts";
import { loadAdventureServerEnv } from "../../../src/agents/env";
import { createAdventureGraph } from "../../../src/agents/graph";

interface AdventurePagesEnv {
  readonly ANTHROPIC_API_KEY?: string;
  readonly ANTHROPIC_MODEL?: string;
}

interface AdventurePagesContext {
  readonly request: Request;
  readonly env: AdventurePagesEnv;
}

/**
 * Cloudflare Pages Function for POST /api/adventure/turn (project: chronos-lab).
 * Reads ANTHROPIC_API_KEY from Wrangler secrets (context.env) and executes the
 * compiled LangGraph TypeScript parent + subgraph pipeline.
 */
export async function onRequestPost(context: AdventurePagesContext): Promise<Response> {
  try {
    const body = (await context.request.json()) as unknown;
    const parsed = AgentHandoffStateSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({
          error: "Invalid AgentHandoffState payload",
          issues: parsed.error.issues,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const serverEnv = loadAdventureServerEnv({
      ANTHROPIC_API_KEY: context.env.ANTHROPIC_API_KEY,
      ANTHROPIC_MODEL: context.env.ANTHROPIC_MODEL,
    });

    const graph = createAdventureGraph({
      apiKey: serverEnv.anthropicApiKey,
      model: serverEnv.anthropicModel,
    });

    const result = await graph.runTurn(parsed.data);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Adventure-Mode": result.source === "llm" ? "hybrid-llm" : "deterministic-fallback",
    };
    if (result.stateFingerprint) headers["X-State-Fingerprint"] = result.stateFingerprint;
    if (result.fallbackReason) headers["X-Fallback-Reason"] = result.fallbackReason;

    return new Response(JSON.stringify(result.output), { status: 200, headers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected adventure turn error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
