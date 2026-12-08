// Per-frame hook driven by the lab clock: callbacks receive simulation delta and time, so pausing
// or changing the time scale affects every visualisation the same way.
import { useFrame } from '@react-three/fiber';
import { labStore } from '../stores/lab-store';
import { MAX_FRAME_DELTA } from '../temporal/clock';

export function useSimulationFrame(callback: (dt: number, time: number) => void): void {
  useFrame((_, delta) => {
    const { clock } = labStore.getState();
    const dt = clock.running ? Math.min(delta, MAX_FRAME_DELTA) * clock.timeScale : 0;
    callback(dt, clock.time);
  });
}
