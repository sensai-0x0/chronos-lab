/**
 * Pure acoustics & pitch mathematics for the Music oscilloscope view.
 * Zero DOM or Web Audio dependencies — deterministic and unit-testable.
 */

export const MIN_FREQ_HZ = 110; // A2
export const MAX_FREQ_HZ = 1760; // A6
export const DEFAULT_FREQ_HZ = 440; // A4

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const A4_HZ = 440;
const A4_MIDI = 69;

export interface MusicalNote {
  readonly name: string;
  readonly octave: number;
  readonly label: string;
  readonly midi: number;
  readonly cents: number;
  readonly exactHz: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Maps a normalized [0, 1] slider position logarithmically onto [MIN_FREQ_HZ, MAX_FREQ_HZ]. */
export function sliderToFrequency(t: number): number {
  const clamped = clamp(t, 0, 1);
  return MIN_FREQ_HZ * Math.pow(MAX_FREQ_HZ / MIN_FREQ_HZ, clamped);
}

/** Inverse of sliderToFrequency: maps frequency in Hz onto [0, 1]. */
export function frequencyToSlider(hz: number): number {
  const clamped = clamp(hz, MIN_FREQ_HZ, MAX_FREQ_HZ);
  return Math.log(clamped / MIN_FREQ_HZ) / Math.log(MAX_FREQ_HZ / MIN_FREQ_HZ);
}

/** Converts a frequency in Hz to the nearest 12-TET musical note and cents offset. */
export function frequencyToNote(hz: number): MusicalNote {
  const safeHz = Math.max(1, Number.isFinite(hz) ? hz : A4_HZ);
  const exactMidi = A4_MIDI + 12 * Math.log2(safeHz / A4_HZ);
  const midi = Math.round(exactMidi);
  const cents = Math.round((exactMidi - midi) * 100);
  const noteIndex = ((midi % 12) + 12) % 12;
  const name = NOTE_NAMES[noteIndex] ?? "A";
  const octave = Math.floor(midi / 12) - 1;
  const exactHz = A4_HZ * Math.pow(2, (midi - A4_MIDI) / 12);

  return {
    name,
    octave,
    label: `${name}${octave}`,
    midi,
    cents,
    exactHz,
  };
}

/** Samples a pure sine wave over a time window for oscilloscope rendering. */
export function sampleSineWave(
  freqHz: number,
  phaseRad: number,
  sampleCount: number,
  windowSeconds = 0.014,
  amplitude = 0.82,
): Float32Array {
  const n = Math.max(2, Math.floor(sampleCount));
  const out = new Float32Array(n);
  const twoPiF = 2 * Math.PI * clamp(freqHz, 1, 20_000);
  const amp = clamp(amplitude, 0, 1);

  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * windowSeconds;
    out[i] = amp * Math.sin(twoPiF * t + phaseRad);
  }
  return out;
}
