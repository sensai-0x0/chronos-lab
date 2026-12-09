import { describe, expect, test } from "bun:test";
import { LAB_STATES, nextLabState } from "../src/mathematics/lab-states";

describe("memory lab 4-state guided evolution", () => {
  test("cycles deterministically through awaken → bind → unfold → resonate → awaken", () => {
    expect(nextLabState("awaken").id).toBe("bind");
    expect(nextLabState("bind").id).toBe("unfold");
    expect(nextLabState("unfold").id).toBe("resonate");
    expect(nextLabState("resonate").id).toBe("awaken");
  });

  test("every state has valid depth in [0, 1] and step numbering", () => {
    expect(LAB_STATES).toHaveLength(4);
    LAB_STATES.forEach((state, idx) => {
      expect(state.step).toBe(idx + 1);
      expect(state.targetDepth).toBeGreaterThanOrEqual(0);
      expect(state.targetDepth).toBeLessThanOrEqual(1);
      expect(state.nextHint.length).toBeGreaterThan(0);
    });
  });
});
