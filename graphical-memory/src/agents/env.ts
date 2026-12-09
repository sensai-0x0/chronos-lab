import dotenv from "dotenv";

export const DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-4-6";

export interface AdventureServerEnv {
  readonly anthropicApiKey?: string;
  readonly anthropicModel: string;
}

let dotenvLoaded = false;

/**
 * Loads server-side secrets from `.env` via `dotenv` in local Node/Bun environments,
 * while seamlessly accepting Cloudflare Pages `context.env` (Wrangler secrets) in production.
 * Never import this module into browser client bundles.
 */
export function loadAdventureServerEnv(
  explicitEnv?: Readonly<Record<string, string | undefined>>,
): AdventureServerEnv {
  if (!dotenvLoaded && typeof process !== "undefined" && typeof process.cwd === "function") {
    try {
      dotenv.config({ quiet: true });
    } catch {
      // Edge runtimes (Cloudflare Workers) provide secrets via explicitEnv (Wrangler secrets).
    }
    dotenvLoaded = true;
  }

  const processEnv = typeof process !== "undefined" ? process.env : undefined;
  const anthropicApiKey = explicitEnv?.ANTHROPIC_API_KEY ?? processEnv?.ANTHROPIC_API_KEY;
  const anthropicModel = explicitEnv?.ANTHROPIC_MODEL ?? processEnv?.ANTHROPIC_MODEL ?? DEFAULT_ANTHROPIC_MODEL;

  return {
    anthropicApiKey: anthropicApiKey?.trim() || undefined,
    anthropicModel: anthropicModel.trim() || DEFAULT_ANTHROPIC_MODEL,
  };
}
