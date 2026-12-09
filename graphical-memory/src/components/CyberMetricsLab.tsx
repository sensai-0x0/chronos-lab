import { useEffect, useMemo, useRef, useState } from "react";
import { useLens } from "../context/LensContext";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { decomposeVelocityGradient, meaningGapResidual } from "../mathematics/cyber-metrics";

interface CyberMetricsLabProps {
  readonly mode: "flatlands" | "islands";
}

const DEFAULT_SIGNAL = [22, 28, 35, 78, 86, 40, 26, 20];
const DEFAULT_MEMORY = [24, 26, 32, 30, 28, 36, 25, 22];

/**
 * Interactive mathematical sandbox for Adversarial Flatlands (meaning-gap residual)
 * and Defender Islands (2D velocity-gradient shear vs. spin decomposition).
 */
export function CyberMetricsLab({ mode }: CyberMetricsLabProps) {
  const { lens } = useLens();
  const reducedMotion = useReducedMotion();

  // Flatlands state
  const [surge, setSurge] = useState(1.0);
  const [baselineScale, setBaselineScale] = useState(1.0);
  const [probeLane, setProbeLane] = useState(4);

  const signal = useMemo(
    () => DEFAULT_SIGNAL.map((v, idx) => (idx === probeLane ? Math.round(v * surge * 1.15) : Math.round(v * surge))),
    [surge, probeLane],
  );
  const memory = useMemo(() => DEFAULT_MEMORY.map((v) => Math.round(v * baselineScale)), [baselineScale]);
  const gap = useMemo(() => meaningGapResidual(signal, memory), [signal, memory]);

  // Islands tensor state
  const [shearInput, setShearInput] = useState(0.75);
  const [spinInput, setSpinInput] = useState(0.55);
  const flowCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const tensor = useMemo(
    () => decomposeVelocityGradient(shearInput, -spinInput, spinInput, -shearInput * 0.6),
    [shearInput, spinInput],
  );

  useEffect(() => {
    if (mode !== "islands") return;
    const canvas = flowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(10, Math.floor(rect.width));
      const h = Math.max(10, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#05060A";
      ctx.fillRect(0, 0, w, h);

      t += reducedMotion ? 0 : 0.025;
      const cx = w / 2;
      const cy = h / 2;

      for (let gx = 1; gx < 10; gx++) {
        for (let gy = 1; gy < 6; gy++) {
          const px = (w / 10) * gx;
          const py = (h / 6) * gy;
          const nx = (px - cx) / (w * 0.5);
          const ny = (py - cy) / (h * 0.5);

          const vx = shearInput * nx - spinInput * ny;
          const vy = spinInput * nx - shearInput * 0.6 * ny;
          const len = Math.hypot(vx, vy) || 1;
          const arrowLen = Math.min(18, 6 + len * 9);
          const dx = (vx / len) * arrowLen;
          const dy = (vy / len) * arrowLen;

          const pulse = 0.45 + 0.35 * Math.sin(t * 2 + gx + gy);
          ctx.strokeStyle =
            tensor.spinMagnitude > tensor.shearMagnitude * 0.65
              ? `rgba(230, 168, 76, ${pulse.toFixed(2)})`
              : `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + dx, py + dy);
          ctx.stroke();

          ctx.fillStyle = "#F3F4F8";
          ctx.beginPath();
          ctx.arc(px + dx, py + dy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) rafId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, shearInput, spinInput, tensor.spinMagnitude, tensor.shearMagnitude, reducedMotion]);

  if (mode === "flatlands") {
    return (
      <div className="space-y-4 rounded-xl border border-hairline bg-void/80 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] text-resonance">Interactive Meaning-Gap Sandbox</p>
            <p className="text-xs text-muted">
              {lens === "real-life"
                ? "Click any host lane to inject a stealth probe and tune traffic vs. remembered baseline."
                : "Live evaluation of R(t) = max(0, F(t) − M₃(t)) across 8 host channels."}
            </p>
          </div>
          <span className="rounded-full border border-resonance/50 bg-resonance/10 px-3 py-1 font-mono text-xs text-resonance">
            Unexplained gap: {(gap.gapShare * 100).toFixed(1)}%
          </span>
        </div>

        <div className="grid grid-cols-8 gap-2 pt-2">
          {signal.map((fVal, idx) => {
            const mVal = memory[idx] ?? 0;
            const rVal = gap.residual[idx] ?? 0;
            const isProbe = idx === probeLane;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setProbeLane(idx)}
                className={`flex flex-col items-center gap-1 rounded-lg border p-2 transition-colors ${
                  isProbe ? "border-resonance bg-resonance/10" : "border-hairline bg-elevated/60 hover:border-neural"
                }`}
              >
                <div className="relative flex h-24 w-full items-end justify-center gap-1 rounded bg-void/80 p-1">
                  <div
                    className="w-2 rounded-t bg-neural/60 transition-all"
                    style={{ height: `${Math.min(100, mVal)}%` }}
                    title={`Memory M₃: ${mVal}`}
                  />
                  <div
                    className="w-2 rounded-t bg-resonance transition-all"
                    style={{ height: `${Math.min(100, rVal)}%` }}
                    title={`Gap R: ${rVal}`}
                  />
                </div>
                <span className="font-mono text-[10px] text-muted">H{idx + 1}</span>
                <span className="font-mono text-[10px] text-starlight">{fVal}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-muted">
              <label htmlFor="cyber-surge">Traffic surge F(t)</label>
              <output htmlFor="cyber-surge" className="text-resonance">{surge.toFixed(2)}×</output>
            </div>
            <input
              id="cyber-surge"
              type="range"
              min={0.4}
              max={1.6}
              step={0.05}
              value={surge}
              onChange={(e) => setSurge(e.currentTarget.valueAsNumber)}
              className="mt-1 w-full accent-resonance"
            />
          </div>
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-muted">
              <label htmlFor="cyber-baseline">Memory baseline M₃(t)</label>
              <output htmlFor="cyber-baseline" className="text-neural">{baselineScale.toFixed(2)}×</output>
            </div>
            <input
              id="cyber-baseline"
              type="range"
              min={0.4}
              max={1.6}
              step={0.05}
              value={baselineScale}
              onChange={(e) => setBaselineScale(e.currentTarget.valueAsNumber)}
              className="mt-1 w-full accent-neural"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-hairline bg-void/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] text-neural">Interactive Shear vs. Spin Tensor Lab</p>
          <p className="text-xs text-muted">
            {lens === "real-life"
              ? "Steer defensive shear and swirling eddies to see where probes hide."
              : "Live Cauchy–Stokes decomposition of ∇u into symmetric shear S and spin Ω."}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "Pure Jet", shear: 1.2, spin: 0.15 },
            { label: "Eddy Trap", shear: 0.25, spin: 1.25 },
            { label: "Balanced", shear: 0.75, spin: 0.55 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setShearInput(preset.shear);
                setSpinInput(preset.spin);
              }}
              className="rounded-full border border-hairline bg-elevated px-2.5 py-1 font-mono text-[10px] text-starlight hover:border-neural"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
        <canvas
          ref={flowCanvasRef}
          className="block h-44 w-full rounded-xl border border-hairline bg-void"
          aria-label="Interactive velocity gradient vector field"
        />

        <div className="space-y-3 rounded-xl border border-hairline bg-elevated/70 p-3 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Shear ‖S‖</span>
            <span className="text-neural">{tensor.shearMagnitude.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Spin ‖Ω‖</span>
            <span className="text-resonance">{tensor.spinMagnitude.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Vorticity</span>
            <span className="text-starlight">{tensor.vorticity.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Divergence</span>
            <span className="text-starlight">{tensor.divergence.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <label htmlFor="cyber-shear">Defensive shear</label>
            <output htmlFor="cyber-shear" className="text-neural">{shearInput.toFixed(2)}</output>
          </div>
          <input
            id="cyber-shear"
            type="range"
            min={0.0}
            max={1.5}
            step={0.05}
            value={shearInput}
            onChange={(e) => setShearInput(e.currentTarget.valueAsNumber)}
            className="mt-1 w-full accent-neural"
          />
        </div>
        <div>
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <label htmlFor="cyber-spin">Vortex spin</label>
            <output htmlFor="cyber-spin" className="text-resonance">{spinInput.toFixed(2)}</output>
          </div>
          <input
            id="cyber-spin"
            type="range"
            min={0.0}
            max={1.5}
            step={0.05}
            value={spinInput}
            onChange={(e) => setSpinInput(e.currentTarget.valueAsNumber)}
            className="mt-1 w-full accent-resonance"
          />
        </div>
      </div>
    </div>
  );
}
