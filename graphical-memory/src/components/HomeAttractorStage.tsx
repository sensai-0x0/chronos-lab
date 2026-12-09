import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "../hooks/use-reduced-motion";

export type AttractorKind = "lorenz" | "rossler" | "aizawa";

interface HomeAttractorStageProps {
  readonly attractor: AttractorKind;
  readonly speed: number;
  readonly onInteract?: () => void;
}

function stepField(kind: AttractorKind, x: number, y: number, z: number): [number, number, number] {
  if (kind === "rossler") {
    return [-y - z, x + 0.2 * y, 0.2 + z * (x - 5.7)];
  }
  if (kind === "aizawa") {
    const a = 0.95;
    const b = 0.7;
    const c = 0.6;
    const d = 3.5;
    const e = 0.25;
    const f = 0.1;
    return [
      (z - b) * x - d * y,
      d * x + (z - b) * y,
      c + a * z - (z * z * z) / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x,
    ];
  }
  // Lorenz
  return [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z];
}

function buildAttractorPoints(kind: AttractorKind, steps = 16000): Float32Array {
  const dt = kind === "rossler" ? 0.014 : kind === "aizawa" ? 0.01 : 0.005;
  let x = kind === "aizawa" ? 0.1 : kind === "rossler" ? 0.5 : 1;
  let y = kind === "aizawa" ? 0 : 1;
  let z = kind === "aizawa" ? 0 : 1;
  const scale = kind === "rossler" ? 0.14 : kind === "aizawa" ? 1.45 : 0.085;
  const cz = kind === "lorenz" ? 25 : 0;

  const positions = new Float32Array(steps * 3);
  for (let i = 0; i < steps; i++) {
    const [dx, dy, dz] = stepField(kind, x, y, z);
    x += dx * dt;
    y += dy * dt;
    z += dz * dt;
    positions[i * 3] = x * scale;
    positions[i * 3 + 1] = (z - cz) * scale;
    positions[i * 3 + 2] = y * scale;
  }
  return positions;
}

/**
 * Full-screen Three.js golden attractor canvas for the Home landing experience,
 * matching chronostime.art's expansive #05060a + #ffd43b visual signature.
 */
export function HomeAttractorStage({ attractor, speed, onInteract }: HomeAttractorStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const speedRef = useRef(speed);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, rotY: 0, rotX: 0.18, zoom: 4.8 });

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#05060a");

    const camera = new THREE.PerspectiveCamera(50, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);
    camera.position.set(0, 1.1, dragRef.current.zoom);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    const steps = 16000;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(buildAttractorPoints(attractor, steps), 3));
    geometry.setDrawRange(0, reducedMotion ? steps : 0);

    const material = new THREE.LineBasicMaterial({ color: "#ffd43b", transparent: true, opacity: 0.86 });
    const line = new THREE.Line(geometry, material);
    scene.add(line);

    let shown = reducedMotion ? steps : 0;
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!reducedMotion) {
        shown = Math.min(steps, shown + dt * 1500 * speedRef.current);
        geometry.setDrawRange(0, Math.floor(shown));
        if (!dragRef.current.active) {
          dragRef.current.rotY += dt * 0.14 * speedRef.current;
        }
      }

      line.rotation.y = dragRef.current.rotY;
      line.rotation.x = dragRef.current.rotX;
      camera.position.z += (dragRef.current.zoom - camera.position.z) * 0.1;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", onResize);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [attractor, reducedMotion]);

  return (
    <div
      ref={hostRef}
      onPointerDown={(e) => {
        dragRef.current.active = true;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        onInteract?.();
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        dragRef.current.rotY += dx * 0.007;
        dragRef.current.rotX = Math.max(-1.2, Math.min(1.2, dragRef.current.rotX + dy * 0.007));
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
      }}
      onWheel={(e) => {
        dragRef.current.zoom = Math.max(2.2, Math.min(9.5, dragRef.current.zoom + e.deltaY * 0.004));
        onInteract?.();
      }}
      className="fixed inset-0 z-0 h-screen w-screen cursor-grab active:cursor-grabbing"
      aria-label="Full-screen 3D strange attractor canvas. Drag to orbit, scroll to zoom."
    />
  );
}
