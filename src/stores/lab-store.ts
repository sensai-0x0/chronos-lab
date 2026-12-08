// The lab's single state container: validated settings, the simulation clock and the event stream.
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { defaultSettings, simulationSettingsSchema, type SimulationSettings } from '../schemas/simulation';
import { MAX_FRAME_DELTA, createClock, pause, resume, setTimeScale, tick, type Clock } from '../temporal/clock';
import { append, createEventStream, type EventStream } from '../temporal/event-stream';

export interface LabState {
  readonly settings: SimulationSettings;
  readonly clock: Clock;
  readonly stream: EventStream;
  update(patch: Partial<SimulationSettings>): void;
  advance(realDelta: number): void;
  toggleRunning(): void;
  recordIncident(intensity: number, label?: string): void;
}

export const createLabStore = () =>
  createStore<LabState>()((set, get) => ({
    settings: defaultSettings,
    clock: createClock(),
    stream: createEventStream(),
    update(patch) {
      const settings = simulationSettingsSchema.parse({ ...get().settings, ...patch });
      set({ settings, clock: setTimeScale(get().clock, settings.timeScale) });
    },
    advance(realDelta) {
      set({ clock: tick(get().clock, Math.min(realDelta, MAX_FRAME_DELTA)) });
    },
    toggleRunning() {
      const { clock } = get();
      set({ clock: clock.running ? pause(clock) : resume(clock) });
    },
    recordIncident(intensity, label) {
      const { stream, clock } = get();
      set({ stream: append(stream, { kind: 'incident', time: clock.time, payload: { intensity, ...(label ? { label } : {}) } }) });
    },
  }));

export const labStore = createLabStore();
export const useLab = <T>(selector: (state: LabState) => T): T => useStore(labStore, selector);
