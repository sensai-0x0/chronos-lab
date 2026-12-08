import { expect, test } from 'bun:test';
import { createLabStore } from '../src/stores/lab-store';

test('settings updates are validated and the clock advances only while running', () => {
  const store = createLabStore();
  store.getState().update({ coupling: 4 });
  expect(store.getState().settings.coupling).toBe(4);
  expect(() => store.getState().update({ coupling: 99 })).toThrow();
  expect(store.getState().settings.coupling).toBe(4);

  store.getState().advance(0.05);
  expect(store.getState().clock.time).toBeCloseTo(0.05, 12);
  store.getState().toggleRunning();
  store.getState().advance(0.05);
  expect(store.getState().clock.time).toBeCloseTo(0.05, 12);
});

test('frame deltas are clamped so a stalled tab does not jump the simulation', () => {
  const store = createLabStore();
  store.getState().advance(5);
  expect(store.getState().clock.time).toBeCloseTo(0.1, 12);
});

test('incidents are recorded on the event stream at the current simulation time', () => {
  const store = createLabStore();
  store.getState().advance(0.05);
  store.getState().recordIncident(0.8, 'spike');
  const [event] = store.getState().stream.events;
  expect(event).toEqual({ kind: 'incident', time: 0.05, payload: { intensity: 0.8, label: 'spike' } });
});
