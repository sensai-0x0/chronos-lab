import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, type Plugin } from "vite";
import { AgentHandoffStateSchema } from "./src/agents/contracts";
import { loadAdventureServerEnv } from "./src/agents/env";
import { createAdventureGraph } from "./src/agents/graph";

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown, extraHeaders: Record<string, string> = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(payload));
}

/**
 * Server-only Vite dev middleware that loads `.env` via `dotenv` and serves
 * `POST /api/adventure/turn` locally without ever bundling ANTHROPIC_API_KEY into the SPA.
 */
function adventureApiDevPlugin(): Plugin {
  return {
    name: "chronos-adventure-api-dev",
    configureServer(server) {
      const serverEnv = loadAdventureServerEnv();
      const graph = createAdventureGraph({
        apiKey: serverEnv.anthropicApiKey,
        model: serverEnv.anthropicModel,
      });

      server.middlewares.use(async (req, res, next) => {
        if (req.url !== "/api/adventure/turn" || req.method !== "POST") {
          next();
          return;
        }
        try {
          const raw = await readRequestBody(req);
          const parsed = AgentHandoffStateSchema.safeParse(JSON.parse(raw));
          if (!parsed.success) {
            sendJson(res, 400, { error: "Invalid AgentHandoffState", issues: parsed.error.issues });
            return;
          }
          const result = await graph.runTurn(parsed.data);
          const headers: Record<string, string> = {
            "X-Adventure-Mode": result.source === "llm" ? "hybrid-llm" : "deterministic-fallback",
          };
          if (result.stateFingerprint) headers["X-State-Fingerprint"] = result.stateFingerprint;
          if (result.fallbackReason) headers["X-Fallback-Reason"] = result.fallbackReason;
          sendJson(res, 200, result.output, headers);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Adventure dev endpoint error";
          sendJson(res, 500, { error: message });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), adventureApiDevPlugin()],
  server: { host: "127.0.0.1", port: 5174 },
});
