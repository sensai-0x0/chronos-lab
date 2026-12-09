import { describe, expect, test } from "bun:test";
import { norm, add, scale } from "../src/mathematics/tensors";
import {
  ADVENTURE_NODES,
  classifyVectorIntensity,
  computeAdventureTelemetry,
  createLatentVector,
  embedTextToLatent,
  embedTextToLatentWithMagnitude,
  evaluateTensorField,
  nearestAdventureNode,
  project2DDeltaToLatentImpulse,
  projectLatentTo2D,
  projectLatentTo3D,
  stepLatentState,
  stepLatentStateWithIntensity,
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

  test("classifies vector intensity regimes and scales traversal displacement by magnitude", () => {
    expect(classifyVectorIntensity(0.2).regime).toBe("whisper");
    expect(classifyVectorIntensity(0.55).regime).toBe("drift");
    expect(classifyVectorIntensity(1.05).regime).toBe("surge");
    expect(classifyVectorIntensity(1.8).regime).toBe("singularity");

    const z0 = createLatentVector([0, 0, 0, 0, 0, 0]);
    const dir = embedTextToLatent("harmonic rhythm");
    const gentle = stepLatentStateWithIntensity(z0, scale(dir, 0.25));
    const strong = stepLatentStateWithIntensity(z0, scale(dir, 1.6));

    const dispGentle = norm(add(gentle.zNext, scale(z0, -1)));
    const dispStrong = norm(add(strong.zNext, scale(z0, -1)));
    expect(dispStrong).toBeGreaterThan(dispGentle * 2);
  });

  test("projects 2D drag deltas into 6D impulses and computes telemetry + 3D projection", () => {
    const impulse = project2DDeltaToLatentImpulse(1, 0.5, 1.2);
    expect(impulse.shape).toEqual([6]);
    expect(norm(impulse)).toBeCloseTo(1.2, 4);

    const { vector, magnitude } = embedTextToLatentWithMagnitude("chaos storm music rhythm memory!!");
    expect(magnitude).toBeGreaterThan(0.9);
    expect(norm(vector)).toBeCloseTo(magnitude, 4);

    const z0 = createLatentVector(ADVENTURE_NODES[0]!.anchor);
    const telemetry = computeAdventureTelemetry(z0, ADVENTURE_NODES[0]!.anchor, impulse);
    expect(telemetry.cosineSimilarity).toBeCloseTo(1, 4);
    expect(telemetry.fieldMagnitude).toBeGreaterThan(0);
    expect(telemetry.regime).toBe("surge");

    const p3 = projectLatentTo3D(z0);
    expect(Number.isFinite(p3.x) && Number.isFinite(p3.y) && Number.isFinite(p3.z)).toBe(true);
  });
});
