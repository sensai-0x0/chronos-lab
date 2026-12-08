// A slowly turning parametric manifold (torus or Klein bottle) with a wireframe overlay.
import { useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, type Group } from 'three';
import { kleinBottle, sampleManifold, torus } from '../mathematics/manifold';
import { useSimulationFrame } from './useSimulationFrame';

export function Manifold({ kind = 'torus' }: { readonly kind?: 'torus' | 'klein' }) {
  const group = useRef<Group>(null);
  const geometry = useMemo(() => {
    const mesh = sampleManifold(kind === 'torus' ? torus(1.4, 0.5) : kleinBottle(1.2), 96, 48);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(mesh.positions, 3));
    g.setIndex(new BufferAttribute(mesh.indices, 1));
    g.computeVertexNormals();
    return g;
  }, [kind]);

  useSimulationFrame((dt) => {
    if (!group.current) return;
    group.current.rotation.y += dt * 0.3;
    group.current.rotation.x += dt * 0.1;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#3b5bdb" metalness={0.3} roughness={0.4} side={2} />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#a5d8ff" wireframe transparent opacity={0.15} />
      </mesh>
    </group>
  );
}
