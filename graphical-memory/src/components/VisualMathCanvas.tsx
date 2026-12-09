import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import {
  computeProximityTopology,
  flowVelocity,
  kuramotoCoherence,
  sampleOrbitCurve,
  sampleTorusManifold,
  stepKuramoto,
  stepLorenzRK4,
  type Point2D,
  type Vec3,
  type VisualMathKey,
} from "../mathematics/visual-math-engines";

interface VisualMathCanvasProps {
  readonly mode: VisualMathKey;
  readonly title: string;
}

function InteractiveCanvas({
  mode,
  heightClass,
  title,
}: {
  readonly mode: VisualMathKey;
  readonly heightClass: string;
  readonly title: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [readout, setReadout] = useState("");
  const [speed, setSpeed] = useState(0.55);
  const [paused, setPaused] = useState(false);
  const [positionX, setPositionX] = useState(0.5);
  const speedRef = useRef(0.55);
  const pausedRef = useRef(false);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    // Mode-specific persistent simulation state
    let phases = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2);
    const naturalFreqs = Array.from({ length: 28 }, (_, i) => 0.7 + ((i * 7) % 11) * 0.14);

    const flowParticles: { x: number; y: number }[] = Array.from({ length: 90 }, (_, i) => ({
      x: Math.cos(i * 2.399) * ((i % 10) / 10),
      y: Math.sin(i * 2.399) * ((i % 10) / 10),
    }));

    let lorenzState: Vec3 = [1, 1, 1];
    const lorenzTrail: Vec3[] = [];
    for (let i = 0; i < 420; i++) {
      lorenzState = stepLorenzRK4(lorenzState, 0.008);
      lorenzTrail.push(lorenzState);
    }

    const topoSeeds: Point2D[] = Array.from({ length: 22 }, (_, i) => ({
      x: Math.cos(i * 1.9) * (0.28 + (i % 5) * 0.12),
      y: Math.sin(i * 2.4) * (0.28 + ((i + 2) % 5) * 0.12),
    }));

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(10, Math.floor(rect.width));
      const h = Math.max(10, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#05060A";
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.39;
      const dt = reducedMotion || pausedRef.current ? 0 : 0.016 * speedRef.current;
      time += dt;

      if (mode === "weave") {
        const coupling = pointerRef.current.active ? pointerRef.current.x * 4.5 : 1.8 + Math.sin(time * 0.4) * 1.1;
        phases = stepKuramoto(phases, naturalFreqs, coupling, dt || 0.01);
        const r = kuramotoCoherence(phases);

        ctx.strokeStyle = "#1E2433";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, scale, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < phases.length; i++) {
          const theta = phases[i] ?? 0;
          const x = cx + Math.cos(theta) * scale;
          const y = cy + Math.sin(theta) * scale;
          const nextTheta = phases[(i + 1) % phases.length] ?? 0;
          const nx = cx + Math.cos(nextTheta) * scale;
          const ny = cy + Math.sin(nextTheta) * scale;

          ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(nx, ny);
          ctx.stroke();

          ctx.fillStyle = "#E6A84C";
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        setReadout(`K = ${coupling.toFixed(2)} · coherence r = ${r.toFixed(2)}`);
      } else if (mode === "orbit") {
        const ratio = pointerRef.current.active ? 1 + pointerRef.current.x * 2 : 1.5;
        const pts = sampleOrbitCurve(time, ratio, 200);
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          const px = cx + p.x * scale;
          const py = cy + p.y * scale;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        const head = pts[Math.floor((time * 35) % pts.length)] ?? pts[0];
        if (head) {
          ctx.fillStyle = "#E6A84C";
          ctx.beginPath();
          ctx.arc(cx + head.x * scale, cy + head.y * scale, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
        setReadout(`harmonic ratio ${ratio.toFixed(2)} : 1`);
      } else if (mode === "manifold") {
        const uSteps = 28;
        const vSteps = 14;
        const verts = sampleTorusManifold(uSteps, vSteps, time);
        for (const v of verts) {
          const depth = (v.z + 1) * 0.5;
          ctx.fillStyle = depth > 0.5 ? `rgba(230, 168, 76, ${0.3 + depth * 0.65})` : `rgba(56, 189, 248, ${0.25 + depth * 0.5})`;
          ctx.beginPath();
          ctx.arc(cx + v.x * scale * 1.15, cy + v.y * scale * 1.15, 1.4 + depth * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        setReadout(`${uSteps * vSteps} vertices · torus 2-manifold`);
      } else if (mode === "flow") {
        for (const p of flowParticles) {
          const v = flowVelocity(p.x, p.y, time);
          const nx = p.x + v.x * (dt || 0.008) * 0.55;
          const ny = p.y + v.y * (dt || 0.008) * 0.55;

          ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(cx + p.x * scale, cy + p.y * scale);
          ctx.lineTo(cx + nx * scale, cy + ny * scale);
          ctx.stroke();

          ctx.fillStyle = "#E6A84C";
          ctx.beginPath();
          ctx.arc(cx + nx * scale, cy + ny * scale, 2.2, 0, Math.PI * 2);
          ctx.fill();

          p.x = Math.abs(nx) > 1.15 ? -nx * 0.5 : nx;
          p.y = Math.abs(ny) > 1.15 ? -ny * 0.5 : ny;
        }
        setReadout(`90 trajectories · vector field advection`);
      } else if (mode === "attractor") {
        if (!reducedMotion && !pausedRef.current) {
          const stepDt = 0.007 * speedRef.current;
          for (let s = 0; s < 2; s++) {
            lorenzState = stepLorenzRK4(lorenzState, stepDt);
            lorenzTrail.push(lorenzState);
            if (lorenzTrail.length > 520) lorenzTrail.shift();
          }
        }
        const yaw = time * 0.3;
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        lorenzTrail.forEach((pt, idx) => {
          const rx = pt[0] * cosY - (pt[2] - 25) * sinY;
          const ry = pt[1];
          const px = cx + (rx / 24) * scale;
          const py = cy + (ry / 24) * scale;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = "rgba(230, 168, 76, 0.85)";
        ctx.stroke();
        setReadout(`Lorenz RK4 · σ=10 ρ=28 β=8/3`);
      } else if (mode === "topology") {
        const radius = pointerRef.current.active ? 0.14 + pointerRef.current.x * 0.5 : 0.34 + Math.sin(time * 0.7) * 0.14;
        const shifted = topoSeeds.map((p, i) => ({
          x: p.x + Math.sin(time * 0.5 + i) * 0.05,
          y: p.y + Math.cos(time * 0.4 + i) * 0.05,
        }));
        const topo = computeProximityTopology(shifted, radius);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 1.2;
        for (const [aIdx, bIdx] of topo.edges) {
          const a = shifted[aIdx];
          const b = shifted[bIdx];
          if (!a || !b) continue;
          ctx.beginPath();
          ctx.moveTo(cx + a.x * scale, cy + a.y * scale);
          ctx.lineTo(cx + b.x * scale, cy + b.y * scale);
          ctx.stroke();
        }
        for (const p of shifted) {
          ctx.fillStyle = "#E6A84C";
          ctx.beginPath();
          ctx.arc(cx + p.x * scale, cy + p.y * scale, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        setReadout(`r = ${radius.toFixed(2)} · β₀ = ${topo.betti0} · χ = ${topo.euler}`);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, reducedMotion]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const step = 0.05;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = Math.min(1, pointerRef.current.x + step);
      pointerRef.current = { ...pointerRef.current, x: next, active: true };
      setPositionX(next);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const next = Math.max(0, pointerRef.current.x - step);
      pointerRef.current = { ...pointerRef.current, x: next, active: true };
      setPositionX(next);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextY = Math.max(0, pointerRef.current.y - step);
      pointerRef.current = { ...pointerRef.current, y: nextY, active: true };
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextY = Math.min(1, pointerRef.current.y + step);
      pointerRef.current = { ...pointerRef.current, y: nextY, active: true };
    } else if (e.key === " ") {
      e.preventDefault();
      setPaused((p) => !p);
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      pointerRef.current = { x: 0.5, y: 0.5, active: false };
      setPositionX(0.5);
      setSpeed(0.55);
      setPaused(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-hairline bg-void">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-label={`${title} interactive canvas. Use arrow keys to steer, Space to pause, R to reset.`}
          onKeyDown={handleKeyDown}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
            pointerRef.current = { x, y, active: true };
            setPositionX(x);
          }}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          className={`block w-full cursor-crosshair focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${heightClass}`}
        />
        <div className="pointer-events-none absolute bottom-2.5 left-3 rounded-full border border-hairline bg-elevated/85 px-3 py-1 font-mono text-[11px] text-neural backdrop-blur-md">
          {readout || "Move pointer or use arrow keys to steer"}
        </div>
      </div>

      {/* Position-tuned speed & keyboard direction controls (styled like Music Tone) */}
      <div className="grid gap-3 rounded-xl border border-hairline bg-void/70 p-3.5 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
        <div>
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <label htmlFor={`vm-pos-${mode}`}>Position / parameter</label>
            <output htmlFor={`vm-pos-${mode}`} className="text-neural">
              {Math.round(positionX * 100)}%
            </output>
          </div>
          <input
            id={`vm-pos-${mode}`}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={positionX}
            onChange={(e) => {
              const v = e.currentTarget.valueAsNumber;
              setPositionX(v);
              pointerRef.current = { ...pointerRef.current, x: v, active: true };
            }}
            className="mt-1.5 w-full accent-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          />
        </div>

        <div>
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <label htmlFor={`vm-speed-${mode}`}>Simulation speed</label>
            <output htmlFor={`vm-speed-${mode}`} className="text-resonance">
              {speed.toFixed(2)}×
            </output>
          </div>
          <input
            id={`vm-speed-${mode}`}
            type="range"
            min={0.1}
            max={2.0}
            step={0.05}
            value={speed}
            onChange={(e) => setSpeed(e.currentTarget.valueAsNumber)}
            className="mt-1.5 w-full accent-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="rounded-full border border-hairline bg-elevated px-3 py-1.5 font-mono text-[11px] text-starlight transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            {paused ? "Play" : "Pause"}
          </button>
          <span className="hidden font-mono text-[10px] text-muted md:inline">← ↑ ↓ →</span>
        </div>
      </div>
    </div>
  );
}

export function VisualMathCanvas({ mode, title }: VisualMathCanvasProps) {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted">Live interactive visualisation · move pointer to steer</span>
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="rounded-full border border-hairline bg-void px-3 py-1 text-xs text-starlight transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
        >
          Full screen
        </button>
      </div>

      <InteractiveCanvas mode={mode} heightClass="h-60 sm:h-72" title={title} />

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-void/95 p-4 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${title} full-screen interactive visualisation`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-resonance">{title}</h3>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="rounded-full border border-hairline bg-elevated px-4 py-1.5 text-xs text-starlight transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                Close (Esc)
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <InteractiveCanvas mode={mode} heightClass="h-[calc(100vh-12rem)]" title={title} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
