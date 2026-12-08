// Particles advected through the attractor's flow, in attractor coordinates, displayed scaled.
import { useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry } from 'three';
import type { AttractorName } from '../schemas/simulation';
import { attractorViews } from './fields';
import { useSimulationFrame } from './useSimulationFrame';

const SUBSTEP = 0.004;

export function ParticleField({ attractor, count }: { readonly attractor: AttractorName; readonly count: number }) {
  const view = attractorViews[attractor];
  const state = useRef<Float64Array>(new Float64Array(0));
  const geometry = useMemo(() => {
    const s = new Float64Array(count * 3);
    // Start in a cloud around the attractor's centre, about a third of its displayed size.
    const spread = 1 / view.scale;
    for (let i = 0; i < s.length; i++) s[i] = view.centre[i % 3] + (Math.random() - 0.5) * spread;
    state.current = s;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [view, count]);

  useSimulationFrame((dt) => {
    const s = state.current;
    const out = geometry.getAttribute('position') as BufferAttribute;
    const steps = Math.min(8, Math.ceil(dt / SUBSTEP));
    const h = steps > 0 ? dt / steps : 0;
    for (let i = 0; i < count; i++) {
      let p = [s[i * 3], s[i * 3 + 1], s[i * 3 + 2]];
      for (let n = 0; n < steps; n++) {
        const v = view.field(p);
        p = [p[0] + h * v[0], p[1] + h * v[1], p[2] + h * v[2]];
      }
      if (!p.every(Number.isFinite)) p = [...view.seed];
      s.set(p, i * 3);
      out.setXYZ(i, (p[0] - view.centre[0]) * view.scale, (p[2] - view.centre[2]) * view.scale, (p[1] - view.centre[1]) * view.scale);
    }
    out.needsUpdate = true;
  });

  return (
    <points geometry={geometry}>
      <pointsMaterial size={0.02} color="#e599f7" transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}
