import { useEffect, useMemo, useRef, useState } from "react";
import { useLens } from "../context/LensContext";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import {
  HARMONOGRAPH_PRESETS,
  continuedFraction,
  harmonographInkRgb,
  harmonographPosition,
  nearestSimpleRatio,
  type HarmonographParams,
  type HarmonographPresetKey,
} from "../mathematics/harmonograph";
import { FormulaMorph, type FormulaTranslation } from "./FormulaMorph";

const HARMONOGRAPH_TRANSLATION: FormulaTranslation = {
  formula: "x(t) = e^(−δt)·sin(t),   y(t) = e^(−δt)·sin(ρt + φ)",
  tokens: [
    { symbol: "e^(−δt)", words: "energy gently fading over time" },
    { symbol: "sin(t)", words: "first pendulum swinging steadily" },
    { symbol: "sin(ρt + φ)", words: "second stream swinging at ratio ρ" },
    { symbol: "2π / |q·ρ − p|", words: "how slowly the figure turns" },
  ],
  plainMeaning:
    "Two damped rhythms swing at right angles; wherever their frequency ratio nears a simple fraction p : q, a crisp geometric rosette locks in and slowly turns.",
  tangibleExample:
    "Read Stream A as a sensor sweep and Stream B as a rhythmic beacon—even hidden inside noise, a steady cadence draws an unmistakable figure.",
};

export function CadenceHarmonograph() {
  const { lens } = useLens();
  const reducedMotion = useReducedMotion();

  const [params, setParams] = useState<HarmonographParams>(HARMONOGRAPH_PRESETS.beacon.params);
  const [presetKey, setPresetKey] = useState<HarmonographPresetKey | null>("beacon");
  const [running, setRunning] = useState(!reducedMotion);
  const [runSeed, setRunSeed] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveRef = useRef<HTMLCanvasElement | null>(null);

  const effectiveRho = params.rho + params.detune;
  const ratio = useMemo(() => nearestSimpleRatio(effectiveRho), [effectiveRho]);
  const cfrac = useMemo(() => continuedFraction(effectiveRho, 6), [effectiveRho]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const waveCanvas = waveRef.current;
    if (!canvas || !waveCanvas) return;
    const ctx = canvas.getContext("2d");
    const wctx = waveCanvas.getContext("2d");
    if (!ctx || !wctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(10, Math.floor(rect.width));
    const H = Math.max(10, Math.floor(rect.height));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#05060A";
    ctx.fillRect(0, 0, W, H);

    let t = 0;
    const dt = 0.02;
    const tEnd = Math.log(55) / Math.max(0.002, params.damping);
    let ph: [number, number, number] = [0, params.phi, 0.7];
    let last: { x: number; y: number } | null = null;
    const wa: number[] = [];
    const wb: number[] = [];
    let rng = 7 + runSeed * 31;
    const rnd = () => {
      rng = (rng * 16807) % 2147483647;
      return rng / 2147483647;
    };
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());

    const sc = Math.min(W, H) * 0.43;
    let rafId = 0;

    const paintWaves = () => {
      const wr = waveCanvas.getBoundingClientRect();
      const ww = Math.max(10, Math.floor(wr.width));
      const wh = Math.max(10, Math.floor(wr.height));
      if (waveCanvas.width !== ww * dpr || waveCanvas.height !== wh * dpr) {
        waveCanvas.width = ww * dpr;
        waveCanvas.height = wh * dpr;
      }
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wctx.fillStyle = "#05060A";
      wctx.fillRect(0, 0, ww, wh);

      const lanes: readonly [number[], string, number][] = [
        [wa, "#38BDF8", wh * 0.28],
        [wb, "#E6A84C", wh * 0.72],
      ];
      for (const [arr, color, y0] of lanes) {
        wctx.strokeStyle = "#1E2433";
        wctx.lineWidth = 1;
        wctx.beginPath();
        wctx.moveTo(0, y0);
        wctx.lineTo(ww, y0);
        wctx.stroke();

        wctx.strokeStyle = color;
        wctx.lineWidth = 1.5;
        wctx.beginPath();
        arr.forEach((v, i) => {
          const x = (i / Math.max(1, arr.length - 1)) * ww;
          const y = y0 - v * wh * 0.22;
          if (i === 0) wctx.moveTo(x, y);
          else wctx.lineTo(x, y);
        });
        wctx.stroke();
      }
    };

    const stepBatch = (steps: number) => {
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1;
      const js = params.jitter * Math.sqrt(dt);

      for (let s = 0; s < steps && t < tEnd; s++) {
        t += dt;
        if (js > 0) {
          ph = [ph[0] + js * gauss(), ph[1] + js * gauss(), ph[2]];
        }
        const sample = harmonographPosition(t, params, ph);
        const px = W / 2 + sample.x * sc;
        const py = H / 2 + sample.y * sc;
        if (last) {
          const [R, G, B] = harmonographInkRgb(t / tEnd);
          ctx.strokeStyle = `rgba(${R},${G},${B},0.48)`;
          ctx.beginPath();
          ctx.moveTo(last.x, last.y);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
        last = { x: px, y: py };
        wa.push(sample.streamA);
        wb.push(sample.streamB);
        if (wa.length > 260) {
          wa.shift();
          wb.shift();
        }
      }
      paintWaves();
    };

    if (reducedMotion || !running) {
      stepBatch(4500);
      return;
    }

    const loop = () => {
      stepBatch(56);
      if (t < tEnd) rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => window.cancelAnimationFrame(rafId);
  }, [params, running, runSeed, reducedMotion]);

  const applyPreset = (key: HarmonographPresetKey) => {
    setPresetKey(key);
    setParams(HARMONOGRAPH_PRESETS[key].params);
    setRunSeed((s) => s + 1);
    setRunning(true);
  };

  const updateParam = <K extends keyof HarmonographParams>(key: K, val: number) => {
    setPresetKey(null);
    setParams((cur) => ({ ...cur, [key]: val }));
  };

  return (
    <section className="space-y-5 rounded-xl border border-hairline bg-elevated p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-[62ch] space-y-1.5">
          <p className="font-mono text-xs text-resonance">Instrument · Cadence Harmonograph</p>
          <h2 className="font-display text-2xl font-semibold">Two rhythms drawing a hidden ratio</h2>
          <p className="text-sm leading-relaxed text-muted">
            {lens === "real-life"
              ? "Two damped pendulums swing against each other—where their rhythms share a simple ratio, a luminous figure draws itself before fading into stillness."
              : "Coupled damped sinusoids with rotary perturbation; rational proximity p : q governs closure and continued fraction [a₀; a₁, …] orders every resonance."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunSeed((s) => s + 1)}
            className="rounded-full border border-hairline bg-void px-3.5 py-1.5 text-xs text-starlight transition-colors hover:border-neural"
          >
            Redraw
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="rounded-full border border-hairline bg-void px-3.5 py-1.5 text-xs text-resonance transition-colors hover:border-resonance"
          >
            {running ? "Pause" : "Play"}
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(HARMONOGRAPH_PRESETS) as HarmonographPresetKey[]).map((key) => {
          const active = presetKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-resonance bg-resonance/15 text-resonance"
                  : "border-hairline bg-void/70 text-muted hover:text-starlight"
              }`}
            >
              {HARMONOGRAPH_PRESETS[key].label}
            </button>
          );
        })}
      </div>

      {/* Stage + Measured truth readout */}
      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="overflow-hidden rounded-xl border border-hairline bg-void">
          <canvas
            ref={canvasRef}
            className="block h-72 w-full sm:h-80"
            aria-label="Cadence harmonograph drawing"
          />
        </div>

        <div className="flex flex-col justify-between gap-3">
          <div className="rounded-xl border border-hairline bg-void/80 p-4">
            <span className="block font-mono text-[11px] text-muted">Nearest simple ratio</span>
            <div className="mt-1 font-display text-4xl font-semibold tracking-tight text-resonance">
              {ratio.p} : {ratio.q}
            </div>
            <p className="mt-1.5 font-mono text-xs text-neural">
              {ratio.precessionPeriod === null
                ? "Closed figure · exact repeat"
                : `Precesses every ${Math.round(ratio.precessionPeriod)} time units`}
            </p>
            <p className="mt-1 font-mono text-[11px] text-muted">
              ρ = {effectiveRho.toFixed(3)} = [{cfrac[0] ?? 1}; {cfrac.slice(1).join(", ")}]
            </p>
          </div>

          <div className="rounded-xl border border-hairline bg-void/80 p-3">
            <span className="mb-1.5 block font-mono text-[11px] text-muted">Two streams (A cyan · B gold)</span>
            <canvas ref={waveRef} className="block h-24 w-full rounded-lg" aria-label="Twin stream waveforms" />
          </div>
        </div>
      </div>

      {/* Parameter sliders */}
      <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-3">
        {(
          [
            { key: "rho", label: "Ratio", min: 1, max: 4, step: 0.01, digits: 2 },
            { key: "detune", label: "Detune", min: -0.05, max: 0.05, step: 0.001, digits: 3 },
            { key: "phi", label: "Phase", min: 0, max: 3.14, step: 0.01, digits: 2 },
            { key: "damping", label: "Damping", min: 0.002, max: 0.04, step: 0.001, digits: 3 },
            { key: "swirl", label: "Swirl", min: 0, max: 1, step: 0.01, digits: 2 },
            { key: "jitter", label: "Jitter", min: 0, max: 0.15, step: 0.01, digits: 2 },
          ] as const
        ).map((ctl) => (
          <div key={ctl.key} className="space-y-1">
            <div className="flex justify-between font-mono text-[11px]">
              <label htmlFor={`harm-${ctl.key}`} className="text-muted">
                {ctl.label}
              </label>
              <output htmlFor={`harm-${ctl.key}`} className="text-starlight">
                {params[ctl.key].toFixed(ctl.digits)}
              </output>
            </div>
            <input
              id={`harm-${ctl.key}`}
              type="range"
              min={ctl.min}
              max={ctl.max}
              step={ctl.step}
              value={params[ctl.key]}
              onChange={(e) => updateParam(ctl.key, e.currentTarget.valueAsNumber)}
              className="w-full accent-neural"
            />
          </div>
        ))}
      </div>

      <FormulaMorph translation={HARMONOGRAPH_TRANSLATION} label="Harmonograph mathematics (src/mathematics/harmonograph.ts)" />
    </section>
  );
}
