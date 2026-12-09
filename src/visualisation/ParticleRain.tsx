import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three';
import { useSimulationFrame } from './useSimulationFrame';

const RAIN_COUNT = 2200;

/**
 * Full-screen 3D particle field raining across, down, and through the scene during Vision mode.
 */
export function ParticleRain() {
  const { points, velocities } = useMemo(() => {
    const positions = new Float32Array(RAIN_COUNT * 3);
    const colors = new Float32Array(RAIN_COUNT * 3);
    const vels = new Float32Array(RAIN_COUNT * 3);

    for (let i = 0; i < RAIN_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;

      // Raining across (+x), down (-y), and through (+z toward camera)
      vels[i * 3] = 0.65 + Math.random() * 0.6;
      vels[i * 3 + 1] = -(1.4 + Math.random() * 1.8);
      vels[i * 3 + 2] = 0.9 + Math.random() * 1.1;

      const isGold = i % 3 !== 0;
      colors[i * 3] = isGold ? 1.0 : 0.22;
      colors[i * 3 + 1] = isGold ? 0.83 : 0.74;
      colors[i * 3 + 2] = isGold ? 0.23 : 0.97;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    const material = new PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
    });
    return { points: new Points(geometry, material), velocities: vels };
  }, []);

  const velRef = useRef(velocities);

  useEffect(() => {
    return () => {
      points.geometry.dispose();
      (points.material as PointsMaterial).dispose();
    };
  }, [points]);

  useSimulationFrame((dt) => {
    const attr = points.geometry.getAttribute('position') as BufferAttribute;
    const arr = attr.array as Float32Array;
    const v = velRef.current;

    for (let i = 0; i < RAIN_COUNT; i++) {
      const ix = i * 3;
      arr[ix]! += v[ix]! * dt;
      arr[ix + 1]! += v[ix + 1]! * dt;
      arr[ix + 2]! += v[ix + 2]! * dt;

      if (arr[ix + 1]! < -5) arr[ix + 1] = 5;
      if (arr[ix]! > 7) arr[ix] = -7;
      if (arr[ix + 2]! > 6) arr[ix + 2] = -6;
    }
    attr.needsUpdate = true;
  });

  return <primitive object={points} />;
}
