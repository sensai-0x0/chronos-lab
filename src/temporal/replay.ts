// Deterministic replay: fold the events up to a time through a pure reducer.
import type { LabEvent } from '../schemas/events';
import type { EventStream } from './event-stream';

export function replay<S>(stream: EventStream, until: number, initial: S, reducer: (state: S, event: LabEvent) => S): S {
  let state = initial;
  for (const event of stream.events) {
    if (event.time > until) break;
    state = reducer(state, event);
  }
  return state;
}
