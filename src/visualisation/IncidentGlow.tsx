// A glowing halo that flares when an incident is recorded on the event stream and then decays.
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, Color } from 'three';
import { glowFragmentShader, glowVertexShader } from '../shaders/glow';
import { labStore } from '../stores/lab-store';
import { subscribe } from '../temporal/event-stream';
import { useSimulationFrame } from './useSimulationFrame';

const HALF_LIFE = 0.6;

export function IncidentGlow() {
  const uniforms = useMemo(() => ({ uColor: { value: new Color('#ff6b6b') }, uIntensity: { value: 0 }, uTime: { value: 0 } }), []);

  useEffect(() => subscribe(labStore.getState().stream, (event) => {
    if (event.kind === 'incident') uniforms.uIntensity.value = Math.min(1.5, uniforms.uIntensity.value + event.payload.intensity);
  }), [uniforms]);

  useSimulationFrame((dt, time) => {
    uniforms.uTime.value = time;
    uniforms.uIntensity.value *= Math.pow(0.5, dt / HALF_LIFE);
  });

  return (
    <mesh scale={2.6}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial vertexShader={glowVertexShader} fragmentShader={glowFragmentShader} uniforms={uniforms} transparent depthWrite={false} blending={AdditiveBlending} />
    </mesh>
  );
}
