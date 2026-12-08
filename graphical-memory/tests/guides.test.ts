import { describe, expect, test } from "bun:test";
import { AXES } from "../src/mathematics/axes";
import { AXIS_GUIDES, DEPTH_GUIDE } from "../src/guides/axis-guides";

describe("axis guides", () => {
  test("every axis has a professor and a father-figure explanation", () => {
    for (const axis of AXES) {
      const guide = AXIS_GUIDES[axis.key];
      expect(guide.professor.formulae.length).toBeGreaterThan(0);
      expect(guide.professor.note.length).toBeGreaterThan(0);
      expect(guide.fatherFigure.length).toBeGreaterThan(0);
    }
  });

  test("the depth blend is explained too", () => {
    expect(DEPTH_GUIDE.professor.formulae.length).toBeGreaterThan(0);
    expect(DEPTH_GUIDE.fatherFigure.length).toBeGreaterThan(0);
  });
});
