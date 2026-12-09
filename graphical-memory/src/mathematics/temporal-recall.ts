/**
 * Pure mathematics for the Temporal Recall Arc representation of memory:
 * models encoding, spaced consolidation, Ebbinghaus decay R(t) = e^(-t/S),
 * reconsolidation shifts, and involuntary sensory recall flares.
 */

export type RecallStageId = "encoding" | "consolidation" | "forgetting" | "reconsolidation" | "involuntary";

export interface RecallPoint {
  readonly t: number; // normalized [0, 1] across lifespan/window
  readonly strength: number; // retention/vividity in [0, 1]
}

export function sampleRecallCurve(stage: RecallStageId, samples = 96): readonly RecallPoint[] {
  const n = Math.max(8, Math.floor(samples));
  const out: RecallPoint[] = [];

  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    let strength = 0;

    switch (stage) {
      case "encoding": {
        // Sharp sensory rise followed by initial working-memory settling
        const rise = 1 - Math.exp(-t * 14);
        const settle = 0.62 + 0.38 * Math.exp(-Math.max(0, t - 0.18) * 2.5);
        strength = rise * settle;
        break;
      }
      case "consolidation": {
        // Spaced rehearsal boosts extending stability S
        const base = Math.exp(-t * 2.6);
        const boost1 = t > 0.25 ? 0.42 * Math.exp(-(t - 0.25) * 1.4) : 0;
        const boost2 = t > 0.58 ? 0.36 * Math.exp(-(t - 0.58) * 0.85) : 0;
        strength = Math.min(1, 0.35 + base * 0.55 + boost1 + boost2);
        break;
      }
      case "forgetting": {
        // Classical Ebbinghaus exponential decay R(t) = e^(-t/S)
        strength = 0.08 + 0.9 * Math.exp(-t * 4.2);
        break;
      }
      case "reconsolidation": {
        // Decay followed by retrieval window where trace becomes labile and re-stabilizes higher
        const initial = Math.exp(-t * 3.0) * 0.85;
        const lability = Math.exp(-Math.pow((t - 0.48) / 0.08, 2)) * 0.32;
        const rewritten = t > 0.48 ? 0.72 * Math.exp(-(t - 0.48) * 0.7) : 0;
        strength = Math.min(1, Math.max(initial, rewritten) + lability * 0.4);
        break;
      }
      case "involuntary": {
        // Dormant baseline suddenly lit up by a Proustian sensory cue (odour / melody)
        const dormant = 0.14 + 0.04 * Math.sin(t * 10);
        const flare = 0.84 * Math.exp(-Math.pow((t - 0.68) / 0.065, 2));
        strength = Math.min(1, dormant + flare);
        break;
      }
    }

    out.push({ t, strength: Math.max(0, Math.min(1, strength)) });
  }

  return out;
}
