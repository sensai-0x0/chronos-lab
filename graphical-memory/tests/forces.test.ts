import { describe, expect, test } from "bun:test";
import { createCentralPull, createFlattenForce, type SimulationNode } from "../src/mathematics/forces";
import { unitHash } from "../src/mathematics/hash";

const nodesAt = (): SimulationNode[] => [
  { x: 10, y: -20, z: 30, vx: 0, vy: 0, vz: 0 },
  { x: -5, y: 5, z: -40, vx: 0, vy: 0, vz: 0 },
];

describe("flatten force", () => {
  test("does nothing at full depth", () => {
    const nodes = nodesAt();
    const force = createFlattenForce(1);
    force.initialize?.(nodes);
    force(1);
    expect(nodes.map((n) => n.vz)).toEqual([0, 0]);
  });

  test("pulls z towards the plane, harder as depth falls", () => {
    const half = nodesAt();
    const flat = nodesAt();
    const halfForce = createFlattenForce(0.5);
    const flatForce = createFlattenForce(0);
    halfForce.initialize?.(half);
    flatForce.initialize?.(flat);
    halfForce(1);
    flatForce(1);
    expect(flat[0]?.vz).toBeLessThan(0);
    expect(flat[1]?.vz).toBeGreaterThan(0);
    expect(Math.abs(flat[0]?.vz ?? 0)).toBeGreaterThan(Math.abs(half[0]?.vz ?? 0));
    expect(flat[0]?.vx).toBe(0);
  });

  test("tolerates nodes without a position yet", () => {
    const nodes: SimulationNode[] = [{}];
    const force = createFlattenForce(0);
    force.initialize?.(nodes);
    expect(() => force(1)).not.toThrow();
  });
});

describe("central pull", () => {
  test("accelerates every node towards the origin", () => {
    const nodes = nodesAt();
    const force = createCentralPull(0.1);
    force.initialize?.(nodes);
    force(1);
    expect(nodes[0]?.vx).toBeLessThan(0);
    expect(nodes[0]?.vy).toBeGreaterThan(0);
    expect(nodes[0]?.vz).toBeLessThan(0);
  });

  test("zero strength is inert", () => {
    const nodes = nodesAt();
    const force = createCentralPull(0);
    force.initialize?.(nodes);
    force(1);
    expect(nodes[0]?.vx).toBe(0);
  });
});

describe("unitHash", () => {
  test("is deterministic and in [0, 1)", () => {
    expect(unitHash("memory")).toBe(unitHash("memory"));
    expect(unitHash("memory")).not.toBe(unitHash("memorx"));
    for (const key of ["", "a", "edge-42", "ünïcode"]) {
      expect(unitHash(key)).toBeGreaterThanOrEqual(0);
      expect(unitHash(key)).toBeLessThan(1);
    }
  });
});
