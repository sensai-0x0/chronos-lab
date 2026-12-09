import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { LensToggle } from "../components/LensToggle";
import { WorldModelCanvas } from "../components/WorldModelCanvas";
import { useLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
import { MEMORY_DIMENSIONS } from "../data/chronos-content";
import { SEVEN_PRINCIPLES, WONDER_REFLECTIONS } from "../data/founding-content";
import { useReducedMotion } from "../hooks/use-reduced-motion";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;
const GOLDEN_ANGLE = 2 * Math.PI * (1 - 1 / ((1 + Math.sqrt(5)) / 2));

function PhyllotaxisSketch({ varyOffset }: { readonly varyOffset: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(10, Math.floor(rect.width));
    const h = Math.max(10, Math.floor(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#05060A";
    ctx.fillRect(0, 0, w, h);

    const N = 480;
    const angle = GOLDEN_ANGLE + varyOffset;
    const c = (Math.min(w, h) * 0.43) / Math.sqrt(N);
    let i = 0;
    let rafId = 0;

    const drawDot = (n: number) => {
      const r = c * Math.sqrt(n);
      const t = n * angle;
      const x = w / 2 + r * Math.cos(t);
      const y = h / 2 + r * Math.sin(t);
      ctx.fillStyle = n % 5 === 0 ? "#E6A84C" : "rgba(56, 189, 248, 0.72)";
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    };

    if (reducedMotion) {
      for (let k = 0; k < N; k++) drawDot(k);
      return;
    }

    const tick = () => {
      const end = Math.min(N, i + 8);
      for (; i < end; i++) drawDot(i);
      if (i < N) rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [varyOffset, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-52 w-full rounded-xl border border-hairline bg-void"
      aria-label="Phyllotaxis golden angle contemplative drawing"
    />
  );
}

export function PhilosophyPage() {
  const { lens } = useLens();
  const { setSubTrail } = useNavigationDepth();
  const [activeTab, setActiveTab] = useState<"world-model" | "contemplative" | "rules">("world-model");
  const [varyIndex, setVaryIndex] = useState(0);
  const [selectedDimId, setSelectedDimId] = useState("systems-of-memory");
  const selectedDim = MEMORY_DIMENSIONS.find((d) => d.id === selectedDimId) ?? MEMORY_DIMENSIONS[0]!;

  const offsets = [0, 0.004, -0.02, 0.08] as const;

  useEffect(() => {
    const labelMap = {
      "world-model": "World Models",
      contemplative: "Contemplative Math",
      rules: "Honest Instruments",
    } as const;
    setSubTrail([{ id: `phil-${activeTab}`, label: labelMap[activeTab] }]);
    return () => setSubTrail([]);
  }, [activeTab, setSubTrail]);

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full space-y-8">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-resonance">Philosophy · Information, World Models & Wonder</p>
            <LensToggle compact />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Contemplative Mathematics & World Models
          </h1>
          <p className="max-w-[68ch] text-sm leading-relaxed text-muted sm:text-base">
            {lens === "real-life"
              ? "At the intersection of information theory, cognitive neuroscience, and lived wonder—how patient repetition, memory, and honest instruments shape our understanding of the world."
              : "Connecting predictive-processing free energy, hippocampal-neocortical consolidation, and deterministic dynamical systems under seven invariant design rules."}
          </p>
        </motion.header>

        {/* Section tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Philosophy sections">
          {(
            [
              { id: "world-model", label: "World Models & Memory" },
              { id: "contemplative", label: "Contemplative Mathematics" },
              { id: "rules", label: "Seven Rules for Honest Instruments" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural sm:text-sm ${
                  active ? "text-void" : "border border-hairline text-muted hover:text-starlight"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="philosophy-tab-pill"
                    transition={SPRING}
                    className="absolute inset-0 rounded-full bg-resonance"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "world-model" && (
          <div className="space-y-6">
            <WorldModelCanvas />

            <section className="space-y-4 rounded-xl border border-hairline bg-elevated p-5">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold">The Memory Atlas (12 Research Dimensions)</h2>
                <p className="text-xs text-muted">
                  From Bartlett&apos;s reconstructive memory to place cells, Hopfield networks, and non-human cognition.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MEMORY_DIMENSIONS.map((dim) => {
                  const active = dim.id === selectedDim.id;
                  return (
                    <button
                      key={dim.id}
                      type="button"
                      onClick={() => setSelectedDimId(dim.id)}
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        active
                          ? "border-neural bg-neural/15 text-neural"
                          : "border-hairline bg-void text-muted hover:text-starlight"
                      }`}
                    >
                      {dim.title}
                    </button>
                  );
                })}
              </div>
              <div className="rounded-xl border border-hairline bg-void/70 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-starlight">{selectedDim.title}</h3>
                  <span className="font-mono text-xs text-resonance">{selectedDim.sources} sources</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">{selectedDim.focus}</p>
              </div>
            </section>
          </div>
        )}

        {activeTab === "contemplative" && (
          <section className="space-y-6">
            <div className="rounded-xl border border-hairline bg-elevated p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-resonance">Wonder Gallery · Breathe in for four, out for six</p>
                  <h2 className="font-display text-xl font-semibold">Phyllotaxis: The Golden Angle (137.5°)</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setVaryIndex((v) => (v + 1) % offsets.length)}
                  className="rounded-full border border-hairline bg-void px-3.5 py-1.5 text-xs text-neural transition-colors hover:border-neural"
                >
                  Vary angle ({(offsets[varyIndex]! >= 0 ? "+" : "") + offsets[varyIndex]!.toFixed(3)} rad)
                </button>
              </div>
              <PhyllotaxisSketch varyOffset={offsets[varyIndex]!} />
              <p className="text-xs text-muted">
                Vogel&apos;s model (1979). Nudging the angle away from 137.5° dissolves the opposing Fibonacci spirals—showing how sensitive order is to patient repetition.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {WONDER_REFLECTIONS.map((w) => (
                <div key={w.title} className="flex flex-col justify-between rounded-xl border border-hairline bg-elevated p-4">
                  <div>
                    <h3 className="font-display text-sm font-medium text-starlight">{w.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{w.phenomenon}</p>
                  </div>
                  <p className="mt-3 border-t border-hairline pt-2.5 text-xs italic text-resonance">
                    &ldquo;{w.question}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "rules" && (
          <section className="space-y-4">
            <div className="space-y-1">
              <p className="font-mono text-xs text-neural">Chronos Lab Founding Charter</p>
              <h2 className="font-display text-xl font-semibold">Seven rules for honest instruments</h2>
            </div>
            <div className="grid gap-3">
              {SEVEN_PRINCIPLES.map((p) => (
                <div key={p.number} className="flex gap-3.5 rounded-xl border border-hairline bg-elevated p-4">
                  <span className="font-mono text-xs text-resonance">{p.number}</span>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-starlight">{p.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{p.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
