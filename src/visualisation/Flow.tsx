// The attractor's vector field on a 3D lattice, drawn as short normalised segments.
import { useMemo } from 'react';
import { BufferAttribute, BufferGeometry } from 'three';
import type { AttractorName } from '../schemas/simulation';
import { attractorViews } from './fields';

const N = 9;
const SEGMENT = 0.12;

export function Flow({ attractor }: { readonly attractor: AttractorName }) {
  const geometry = useMemo(() => {
    const { field, scale, centre } = attractorViews[attractor];
    const positions: number[] = [];
    const extent = 1.5 / scale;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      const p = [centre[0] + extent * (i / (N - 1) - 0.5) * 2, centre[1] + extent * (j / (N - 1) - 0.5) * 2, centre[2] + extent * (k / (N - 1) - 0.5) * 2];
      const v = field(p);
      const length = Math.hypot(v[0], v[1], v[2]) || 1;
      const a = [(p[0] - centre[0]) * scale, (p[2] - centre[2]) * scale, (p[1] - centre[1]) * scale];
      positions.push(...a, a[0] + (v[0] / length) * SEGMENT, a[1] + (v[2] / length) * SEGMENT, a[2] + (v[1] / length) * SEGMENT);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    return g;
  }, [attractor]);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#91a7ff" transparent opacity={0.7} />
    </lineSegments>
  );
}
