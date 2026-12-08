// A GPU-displaced wave surface driven by simulation time.
import { useMemo } from 'react';
import { surfaceFragmentShader, surfaceVertexShader } from '../shaders/surface';
import { useSimulationFrame } from './useSimulationFrame';

export function Surface() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useSimulationFrame((_, time) => {
    uniforms.uTime.value = time;
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[6, 6, 160, 160]} />
      <shaderMaterial vertexShader={surfaceVertexShader} fragmentShader={surfaceFragmentShader} uniforms={uniforms} wireframe />
    </mesh>
  );
}
