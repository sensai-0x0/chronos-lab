import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLens } from "../context/LensContext";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { FormulaMorph, type FormulaTranslation } from "./FormulaMorph";

const FREE_ENERGY_TRANSLATION: FormulaTranslation = {
  formula: "F = D_KL[q(s) ‖ p(s | o)] − ln p(o)",
  tokens: [
    { symbol: "q(s)", words: "your brain's current belief about the world" },
    { symbol: "p(s | o)", words: "the true hidden cause behind what you sense" },
    { symbol: "D_KL[…]", words: "how far your belief sits from reality" },
    { symbol: "− ln p(o)", words: "surprise from unexpected sensations" },
  ],
  plainMeaning:
    "A living mind updates its internal world model whenever sensory surprise signals that its beliefs have drifted from reality.",
  tangibleExample:
    "Hearing a wrong note in a familiar song immediately pulls your attention—your predictive model flags the mismatch and updates.",
};

interface ModelStage {
  readonly id: string;
  readonly title: string;
  readonly region: string;
  readonly realLife: string;
  readonly mathematics: string;
  readonly x: number;
  readonly y: number;
}

const STAGES: readonly ModelStage[] = [
  {
    id: "sensory",
    title: "Sensory Stream",
    region: "Parietal / Cochlear",
    realLife: "Raw light, sound, and motion arriving before interpretation.",
    mathematics: "Observation vector o(t) ∈ ℝⁿ sampled continuously from the environment.",
    x: 0.16,
    y: 0.5,
  },
  {
    id: "episodic",
    title: "Episodic Trace",
    region: "Hippocampus",
    realLife: "A vivid, time-stamped episode—where you were and how it felt.",
    mathematics: "Sparse, high-plasticity associative index binding context and place-cell coordinates.",
    x: 0.4,
    y: 0.24,
  },
  {
    id: "semantic",
    title: "Semantic Structure",
    region: "Temporal Cortex",
    realLife: "Distilled concepts and invariants extracted across many experiences.",
    mathematics: "Low-rank manifold compression M(t) minimizing intra-cluster geodesic variance.",
    x: 0.4,
    y: 0.76,
  },
  {
    id: "world-model",
    title: "Predictive World Model",
    region: "Prefrontal / Default Mode",
    realLife: "Your inner simulation of what is likely to happen next—and why.",
    mathematics: "Generative belief state q(s) minimizing variational free energy F = D_KL[q(s) ‖ p(s|o)].",
    x: 0.72,
    y: 0.5,
  },
  {
    id: "reconsolidation",
    title: "Reconsolidation Loop",
    region: "Surprise & Plasticity",
    realLife: "Every surprise softens old memory like warm clay so the model stays honest.",
    mathematics: "Prediction error ε(t) = o(t) − ĝ(s) gating memory update ΔM = α · ε(t).",
    x: 0.88,
    y: 0.22,
  },
];

const EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
  [4, 1],
  [4, 2],
];

/**
 * Interactive visual-mathematical model of acquired knowledge and predictive world models
 * grounded in cognitive neuroscience (Bartlett, hippocampal-neocortical consolidation, free-energy).
 */
export function WorldModelCanvas() {
  const { lens } = useLens();
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>("world-model");
  const [plasticity, setPlasticity] = useState(0.45);
  const [surprise, setSurprise] = useState(0.32);

  const activeStage = STAGES.find((s) => s.id === selectedId) ?? STAGES[3]!;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const draw = () => {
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

      time += reducedMotion ? 0 : 0.018 * (0.6 + plasticity);

      // Subtle background grid
      ctx.strokeStyle = "#1E2433";
      ctx.lineWidth = 0.7;
      for (let gx = 1; gx < 8; gx++) {
        ctx.beginPath();
        ctx.moveTo((w / 8) * gx, 0);
        ctx.lineTo((w / 8) * gx, h);
        ctx.stroke();
      }

      // Draw edges and flowing prediction / error pulses
      EDGES.forEach(([aIdx, bIdx], edgeIdx) => {
        const a = STAGES[aIdx]!;
        const b = STAGES[bIdx]!;
        const ax = a.x * w;
        const ay = a.y * h;
        const bx = b.x * w;
        const by = b.y * h;
        const isFeedback = aIdx >= 3 && bIdx < 3;

        ctx.strokeStyle = isFeedback
          ? `rgba(230, 168, 76, ${(0.22 + surprise * 0.45).toFixed(2)})`
          : "rgba(56, 189, 248, 0.28)";
        ctx.lineWidth = isFeedback ? 1.5 : 1.2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        const phase = (time * (0.45 + edgeIdx * 0.07)) % 1;
        const px = ax + (bx - ax) * phase;
        const py = ay + (by - ay) * phase;
        ctx.fillStyle = isFeedback ? "#E6A84C" : "#38BDF8";
        ctx.beginPath();
        ctx.arc(px, py, isFeedback ? 3.2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw stage nodes
      STAGES.forEach((stage) => {
        const sx = stage.x * w;
        const sy = stage.y * h;
        const active = stage.id === selectedId;
        const pulse = active ? Math.sin(time * 3) * 2.5 : 0;

        ctx.fillStyle = active ? "rgba(230, 168, 76, 0.22)" : "rgba(56, 189, 248, 0.12)";
        ctx.beginPath();
        ctx.arc(sx, sy, (active ? 22 : 15) + pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = active ? "#E6A84C" : "#38BDF8";
        ctx.beginPath();
        ctx.arc(sx, sy, active ? 6.5 : 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#F3F4F8";
        ctx.font = "11px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(stage.title, sx, sy + 30);
      });

      if (!reducedMotion) rafId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedId, plasticity, surprise, reducedMotion]);

  const freeEnergy = (surprise * (1.2 - plasticity * 0.65)).toFixed(2);

  return (
    <div className="space-y-4 rounded-xl border border-hairline bg-elevated p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-neural">Cognitive Neuroscience · Acquired Knowledge</p>
          <h2 className="font-display text-xl font-semibold sm:text-2xl">
            How Memory Becomes a World Model
          </h2>
        </div>
        <span className="rounded-full border border-hairline bg-void px-3 py-1 font-mono text-xs text-resonance">
          Free energy F ≈ {freeEnergy}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-hairline bg-void">
        <canvas
          ref={canvasRef}
          className="block h-64 w-full"
          aria-label="Interactive world-model consolidation diagram"
        />
      </div>

      {/* Stage selector pills */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="World model stages">
        {STAGES.map((stage) => {
          const active = stage.id === selectedId;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(stage.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                active
                  ? "border-resonance bg-resonance/15 text-resonance"
                  : "border-hairline bg-void text-muted hover:text-starlight"
              }`}
            >
              {stage.title}
            </button>
          );
        })}
      </div>

      <motion.div
        key={`${activeStage.id}-${lens}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-hairline bg-void/70 p-4"
      >
        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
          <span className="text-resonance">{activeStage.title}</span>
          <span className="text-muted">{activeStage.region}</span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-starlight/90">
          {lens === "real-life" ? activeStage.realLife : activeStage.mathematics}
        </p>
      </motion.div>

      {/* Plasticity & Surprise sliders */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <label htmlFor="wm-plasticity">Reconsolidation plasticity (α)</label>
            <output htmlFor="wm-plasticity" className="text-neural">{plasticity.toFixed(2)}</output>
          </div>
          <input
            id="wm-plasticity"
            type="range"
            min={0.05}
            max={1.0}
            step={0.05}
            value={plasticity}
            onChange={(e) => setPlasticity(e.currentTarget.valueAsNumber)}
            className="mt-1.5 w-full accent-neural"
          />
        </div>
        <div>
          <div className="flex items-center justify-between font-mono text-[11px] text-muted">
            <label htmlFor="wm-surprise">Prediction error / surprise (ε)</label>
            <output htmlFor="wm-surprise" className="text-resonance">{surprise.toFixed(2)}</output>
          </div>
          <input
            id="wm-surprise"
            type="range"
            min={0.05}
            max={1.0}
            step={0.05}
            value={surprise}
            onChange={(e) => setSurprise(e.currentTarget.valueAsNumber)}
            className="mt-1.5 w-full accent-resonance"
          />
        </div>
      </div>

      <FormulaMorph
        translation={FREE_ENERGY_TRANSLATION}
        label="World-model free energy (click equation to explain)"
      />
    </div>
  );
}
