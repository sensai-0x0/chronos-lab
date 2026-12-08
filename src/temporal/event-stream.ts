// Append-only, time-ordered event log. Appends return a new stream; subscribers are shared
// across versions of the same stream so live views see every event.
import { labEventSchema, type LabEvent } from '../schemas/events';

type Listener = (event: LabEvent) => void;

export interface EventStream {
  readonly events: readonly LabEvent[];
  readonly listeners: Set<Listener>;
}

export const createEventStream = (): EventStream => ({ events: [], listeners: new Set() });

export function append(stream: EventStream, event: LabEvent): EventStream {
  const parsed = labEventSchema.parse(event);
  const last = stream.events.at(-1);
  if (last && parsed.time < last.time) throw new RangeError(`Event at ${parsed.time} is earlier than the last event at ${last.time}`);
  const next: EventStream = { events: [...stream.events, parsed], listeners: stream.listeners };
  for (const listener of stream.listeners) listener(parsed);
  return next;
}

export function subscribe(stream: EventStream, listener: Listener): () => void {
  stream.listeners.add(listener);
  return () => stream.listeners.delete(listener);
}

/** Events with from < time ≤ to. */
export const between = (stream: EventStream, from: number, to: number): LabEvent[] =>
  stream.events.filter((event) => event.time > from && event.time <= to);
