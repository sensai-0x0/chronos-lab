import { describe, expect, test } from "bun:test";
import {
  ADVENTURE_NODES,
  createLatentVector,
  embedTextToLatent,
  evaluateTensorField,
  nearestAdventureNode,
  projectLatentTo2D,
  stepLatentState,
} from "../src/mathematics/vector-adventure";

describe("agent vector adventure 6D tensor mathematics", () => {
  test("embeds text deterministically into unit-norm 6D latent vectors", () => {
    const a = embedTextToLatent("follow the crystal order");
    const b = embedTextToLatent("follow the crystal order");
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
    expect(a.shape).toEqual([6]);
  });

  test("evaluates tensor field and steps latent state within bounds", () => {
    const z0 = createLatentVector(ADVENTURE_NODES[0]!.anchor);
    const field = evaluateTensorField(z0);
    expect(field.shape).toEqual([6]);

    const impulse = embedTextToLatent("chaos and storm");
    const z1 = stepLatentState(z0, impulse);
    for (const v of z1.data) {
      expect(v).toBeGreaterThanOrEqual(-1.5);
      expect(v).toBeLessThanOrEqual(1.5);
    }
    const nearest = nearestAdventureNode(z1, "threshold");
    expect(nearest.id).toBeTruthy();

    const p = projectLatentTo2D(z1);
    expect(Number.isFinite(p.x)).toBe(true);
    expect(Number.isFinite(p.y)).toBe(true);
  });
});
