import type { SimulationSettings } from '../schemas/simulation';

export type ArrivalPhase = 'montage' | 'fade-to-black' | 'modal' | 'journey' | 'free';

export interface MontageFrame {
  readonly id: string;
  readonly label: string;
  readonly caption: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly settings: Partial<SimulationSettings>;
}

export interface FixedJourneyStep {
  readonly id: string;
  readonly step: number;
  readonly title: string;
  readonly prompt: string;
  readonly actionLabel: string;
  readonly settings?: Partial<SimulationSettings>;
  readonly kind: 'simulation' | 'vision' | 'external-lab';
}

export const MONTAGE_FRAMES: readonly MontageFrame[] = [
  {
    id: 'lorenz',
    label: 'Lorenz Butterfly',
    caption: 'Where deterministic chaos takes wing…',
    startSec: 0,
    endSec: 3.5,
    settings: { visualisation: 'orbit', attractor: 'lorenz', timeScale: 0.75, coupling: 1.5 },
  },
  {
    id: 'rossler',
    label: 'Rössler Ribbon',
    caption: 'Folding time into luminous spirals…',
    startSec: 3.5,
    endSec: 7.0,
    settings: { visualisation: 'orbit', attractor: 'rossler', timeScale: 0.85, coupling: 1.2 },
  },
  {
    id: 'weave',
    label: 'Kuramoto Fireflies',
    caption: 'Independent rhythms locking into one pulse…',
    startSec: 7.0,
    endSec: 10.5,
    settings: { visualisation: 'weave', coupling: 3.8, timeScale: 0.7, oscillators: 96 },
  },
  {
    id: 'aizawa',
    label: 'Aizawa Torus',
    caption: 'Currents weaving through four-dimensional space…',
    startSec: 10.5,
    endSec: 14.0,
    settings: { visualisation: 'flow', attractor: 'aizawa', timeScale: 0.8, coupling: 2.0 },
  },
];

export const MONTAGE_END_SEC = 14.0;
export const FADE_TO_BLACK_END_SEC = 16.0;

export const FIXED_JOURNEY_STEPS: readonly FixedJourneyStep[] = [
  {
    id: 'stage-chaos',
    step: 1,
    title: '1. Witness Deterministic Chaos',
    prompt: 'Two nearly identical points drift apart yet trace one twin-winged butterfly.',
    actionLabel: 'Focus Lorenz',
    kind: 'simulation',
    settings: { visualisation: 'orbit', attractor: 'lorenz', timeScale: 1.35, coupling: 1.5 },
  },
  {
    id: 'stage-synchrony',
    step: 2,
    title: '2. Feel Collective Synchrony',
    prompt: 'Raise Coupling K to pull 96 independent oscillators into a shared groove.',
    actionLabel: 'Couple Oscillators',
    kind: 'simulation',
    settings: { visualisation: 'weave', coupling: 4.0, timeScale: 1.2, oscillators: 96 },
  },
  {
    id: 'stage-memory',
    step: 3,
    title: '3. Enter Living Memory',
    prompt: 'Step into the 3D Memory Lab to illuminate anatomical brain regions and memory clusters.',
    actionLabel: 'Open Memory Lab',
    kind: 'external-lab',
  },
  {
    id: 'stage-vision',
    step: 4,
    title: '4. Step Into the Vision',
    prompt: 'Return to the human story beneath the golden particle rain.',
    actionLabel: 'Reveal Vision',
    kind: 'vision',
  },
];

/** Deterministically resolves the arrival phase and active montage frame from elapsed seconds. */
export function resolveArrivalState(elapsedSec: number): {
  readonly phase: 'montage' | 'fade-to-black' | 'modal';
  readonly frame: MontageFrame;
  readonly blackoutOpacity: number;
} {
  if (elapsedSec < MONTAGE_END_SEC) {
    const frame =
      MONTAGE_FRAMES.find((f) => elapsedSec >= f.startSec && elapsedSec < f.endSec) ?? MONTAGE_FRAMES[0]!;
    return { phase: 'montage', frame, blackoutOpacity: 0 };
  }
  if (elapsedSec < FADE_TO_BLACK_END_SEC) {
    const t = (elapsedSec - MONTAGE_END_SEC) / (FADE_TO_BLACK_END_SEC - MONTAGE_END_SEC);
    // Smooth bell curve: 0 -> 1 -> 0
    const opacity = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
    return { phase: 'fade-to-black', frame: MONTAGE_FRAMES[MONTAGE_FRAMES.length - 1]!, blackoutOpacity: opacity };
  }
  return { phase: 'modal', frame: MONTAGE_FRAMES[0]!, blackoutOpacity: 0 };
}

/** Deterministic step clamp/advance for the Fixed Journey. */
export function clampJourneyIndex(index: number): number {
  return Math.max(0, Math.min(FIXED_JOURNEY_STEPS.length - 1, Math.floor(index)));
}
