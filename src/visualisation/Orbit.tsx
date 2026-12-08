// A strange-attractor trajectory, revealed progressively as simulation time advances.
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, Line, LineBasicMaterial } from 'three';
import { integrate } from '../mathematics/attractors';
import type { AttractorName } from '../schemas/simulation';
import { attractorViews } from './fields';
import { useSimulationFrame } from './useSimulationFrame';

const STEPS = 20_000;
const DT = 0.005;
const REVEAL_PER_SECOND = 1500;

export function Orbit({ attractor }: { readonly attractor: AttractorName }) {
  const shown = useRef(0);
  const line = useMemo(() => {
    const view = attractorViews[attractor];
    const path = integrate(view.field, view.seed, DT, STEPS);
    const positions = new Float32Array(path.length * 3);
    path.forEach(([x, y, z], i) => positions.set([(x - view.centre[0]) * view.scale, (z - view.centre[2]) * view.scale, (y - view.centre[1]) * view.scale], i * 3));
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setDrawRange(0, 0);
    return new Line(geometry, new LineBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.85 }));
  }, [attractor]);

  useEffect(() => {
    shown.current = 0;
    return () => {
      line.geometry.dispose();
      (line.material as LineBasicMaterial).dispose();
    };
  }, [line]);

  useSimulationFrame((dt) => {
    shown.current = Math.min(STEPS + 1, shown.current + dt * REVEAL_PER_SECOND);
    line.geometry.setDrawRange(0, Math.floor(shown.current));
    line.rotation.y += dt * 0.15;
  });

  return <primitive object={line} />;
}
