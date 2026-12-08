import { describe, expect, test } from 'bun:test';
import { createClock, pause, resume, setTimeScale, tick } from '../src/temporal/clock';
import { append, createEventStream, subscribe, between } from '../src/temporal/event-stream';
import { replay } from '../src/temporal/replay';
import { labEventSchema } from '../src/schemas/events';

describe('clock', () => {
  test('advances simulation time by real delta times time scale, never mutating', () => {
    const c0 = createClock();
    const c1 = tick(setTimeScale(c0, 2), 0.5);
    expect(c1.time).toBe(1);
    expect(c1.frame).toBe(1);
    expect(c0.time).toBe(0);
  });
  test('does not advance while paused and rejects invalid scales', () => {
    const paused = tick(pause(createClock()), 1);
    expect(paused.time).toBe(0);
    expect(tick(resume(paused), 1).time).toBe(1);
    expect(() => setTimeScale(createClock(), -1)).toThrow();
  });
});

describe('event stream', () => {
  test('appends in time order, notifies subscribers, and filters by window', () => {
    const seen: string[] = [];
    let stream = createEventStream();
    const unsubscribe = subscribe(stream, (e) => seen.push(e.kind));
    stream = append(stream, { kind: 'incident', time: 1, payload: { intensity: 0.5 } });
    stream = append(stream, { kind: 'phase', time: 2, payload: { phases: [0, 1] } });
    unsubscribe();
    stream = append(stream, { kind: 'incident', time: 3, payload: { intensity: 1 } });
    expect(seen).toEqual(['incident', 'phase']);
    expect(between(stream, 1.5, 3).map((e) => e.time)).toEqual([2, 3]);
  });
  test('rejects events that go back in time or fail the schema', () => {
    const stream = append(createEventStream(), { kind: 'incident', time: 5, payload: { intensity: 1 } });
    expect(() => append(stream, { kind: 'incident', time: 4, payload: { intensity: 1 } })).toThrow();
    expect(() => append(stream, { kind: 'incident', time: 6, payload: { intensity: 2 } } as never)).toThrow();
    expect(labEventSchema.safeParse({ kind: 'nope', time: 0, payload: {} }).success).toBe(false);
  });
});

describe('replay', () => {
  test('folds events up to a time through a reducer, deterministically', () => {
    let stream = createEventStream();
    for (const t of [1, 2, 3]) stream = append(stream, { kind: 'incident', time: t, payload: { intensity: t / 4 } });
    const total = (until: number) => replay(stream, until, 0, (acc, e) => (e.kind === 'incident' ? acc + e.payload.intensity : acc));
    expect(total(2)).toBe(0.75);
    expect(total(10)).toBe(1.5);
    expect(total(2)).toBe(0.75);
  });
});
