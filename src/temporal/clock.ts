// Deterministic simulation clock: simulation time advances by the real delta times the time scale.
// The render loop clamps frame deltas (MAX_FRAME_DELTA) so a stalled tab does not make it jump.
export interface Clock {
  readonly time: number;
  readonly frame: number;
  readonly timeScale: number;
  readonly running: boolean;
}

export const MAX_FRAME_DELTA = 0.1;

export const createClock = (): Clock => ({ time: 0, frame: 0, timeScale: 1, running: true });

export function tick(clock: Clock, realDelta: number): Clock {
  if (!clock.running || !(realDelta > 0)) return clock;
  return { ...clock, time: clock.time + realDelta * clock.timeScale, frame: clock.frame + 1 };
}

export const pause = (clock: Clock): Clock => ({ ...clock, running: false });
export const resume = (clock: Clock): Clock => ({ ...clock, running: true });

export function setTimeScale(clock: Clock, timeScale: number): Clock {
  if (!Number.isFinite(timeScale) || timeScale < 0) throw new RangeError('timeScale must be a finite, non-negative number');
  return { ...clock, timeScale };
}
