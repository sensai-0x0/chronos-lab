import { describe, expect, test } from 'bun:test';
import { TESSERACT_EDGES, TESSERACT_VERTICES, projectTesseract4D } from '../src/mathematics/tesseract4d';

describe('4D space-time tesseract mathematics', () => {
  test('has 16 vertices and 32 edges', () => {
    expect(TESSERACT_VERTICES).toHaveLength(16);
    expect(TESSERACT_EDGES).toHaveLength(32);
  });

  test('projects all 16 vertices to finite 2D coordinates with normalized depth and wTime', () => {
    const projected = projectTesseract4D(3.14);
    expect(projected).toHaveLength(16);
    for (const p of projected) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
      expect(p.depth).toBeGreaterThanOrEqual(0);
      expect(p.depth).toBeLessThanOrEqual(1);
      expect(p.wTime).toBeGreaterThanOrEqual(0);
      expect(p.wTime).toBeLessThanOrEqual(1);
    }
  });
});
