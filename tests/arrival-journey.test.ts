import { describe, expect, test } from 'bun:test';
import {
  FADE_TO_BLACK_END_SEC,
  FIXED_JOURNEY_STEPS,
  MONTAGE_END_SEC,
  clampJourneyIndex,
  resolveArrivalState,
} from '../src/temporal/arrival-journey';

describe('deterministic arrival montage and fixed journey', () => {
  test('walks slowly through montage frames, fades to black, then opens modal', () => {
    expect(resolveArrivalState(1.0).phase).toBe('montage');
    expect(resolveArrivalState(1.0).frame.id).toBe('lorenz');

    expect(resolveArrivalState(4.5).frame.id).toBe('rossler');
    expect(resolveArrivalState(8.0).frame.id).toBe('weave');
    expect(resolveArrivalState(11.5).frame.id).toBe('aizawa');

    const blackout = resolveArrivalState((MONTAGE_END_SEC + FADE_TO_BLACK_END_SEC) / 2);
    expect(blackout.phase).toBe('fade-to-black');
    expect(blackout.blackoutOpacity).toBeGreaterThan(0.9);

    expect(resolveArrivalState(FADE_TO_BLACK_END_SEC + 0.1).phase).toBe('modal');
  });

  test('fixed journey has 4 ordered steps and clamps indices deterministically', () => {
    expect(FIXED_JOURNEY_STEPS).toHaveLength(4);
    expect(clampJourneyIndex(-2)).toBe(0);
    expect(clampJourneyIndex(99)).toBe(3);
  });
});
