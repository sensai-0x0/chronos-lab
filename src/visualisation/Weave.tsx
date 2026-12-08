// Kuramoto oscillators woven onto concentric rings; the centre arrow is the order parameter (r, ψ).
import { useEffect, useMemo, useRef } from 'react';
import { Object3D, type InstancedMesh, type Mesh } from 'three';
import { kuramotoStep, orderParameter } from '../mathematics/synchronisation';
import { useSimulationFrame } from './useSimulationFrame';

const dummy = new Object3D();
// Deterministic pseudo-random initial phases and natural frequencies.
const seeded = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

export function Weave({ count, coupling }: { readonly count: number; readonly coupling: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const arrow = useRef<Mesh>(null);
  const omegas = useMemo(() => Array.from({ length: count }, (_, i) => 1 + (seeded(i + 1) - 0.5) * 1.2), [count]);
  const phases = useRef<number[]>([]);
  useEffect(() => {
    phases.current = Array.from({ length: count }, (_, i) => seeded(i + 100) * Math.PI * 2);
  }, [count]);

  useSimulationFrame((dt) => {
    if (!mesh.current || phases.current.length !== count) return;
    if (dt > 0) phases.current = kuramotoStep(phases.current, omegas, coupling, dt);
    phases.current.forEach((theta, i) => {
      const radius = 0.8 + (i % 8) * 0.22;
      dummy.position.set(Math.cos(theta) * radius, Math.sin(theta * 2) * 0.15, Math.sin(theta) * radius);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    const { r, psi } = orderParameter(phases.current);
    if (arrow.current) {
      arrow.current.scale.set(1, Math.max(r, 0.01) * 2, 1);
      arrow.current.rotation.set(0, -psi, Math.PI / 2);
    }
  });

  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color="#63e6be" emissive="#0ca678" emissiveIntensity={0.6} />
      </instancedMesh>
      <mesh ref={arrow}>
        <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
        <meshBasicMaterial color="#ff8787" />
      </mesh>
    </group>
  );
}
