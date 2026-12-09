import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useLens } from "../context/LensContext";
import { RECALL_STAGES } from "../data/chronos-content";
import { sampleRecallCurve, type RecallStageId } from "../mathematics/temporal-recall";
import { LensToggle } from "./LensToggle";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function TemporalRecallArc() {
  const [stageId, setStageId] = useState<RecallStageId>("encoding");
  const { lens } = useLens();
  const stage = RECALL_STAGES.find((s) => s.id === stageId) ?? RECALL_STAGES[0]!;

  const pathD = useMemo(() => {
    const pts = sampleRecallCurve(stage.id, 90);
    return pts
      .map((p, idx) => {
        const x = 20 + p.t * 440;
        const y = 148 - p.strength * 120;
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [stage.id]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[65ch] space-y-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Temporal Recall Arc
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            A second way to read memory—not as a static map of nodes, but as strength rising, fading, and flaring across time.
          </p>
        </div>
        <LensToggle compact />
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Temporal memory stages">
        {RECALL_STAGES.map((item) => {
          const active = item.id === stage.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStageId(item.id)}
              className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                active ? "text-void" : "border border-hairline text-muted hover:text-starlight"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="recall-stage-pill"
                  transition={SPRING}
                  className="absolute inset-0 rounded-full bg-resonance"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 rounded-xl border border-hairline bg-elevated p-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="rounded-xl border border-hairline bg-void p-3">
          <svg viewBox="0 0 480 170" className="h-44 w-full" role="img" aria-label={`${stage.label} temporal recall curve`}>
            <line x1="20" y1="148" x2="460" y2="148" stroke="#1E2433" strokeWidth="1" />
            <line x1="20" y1="28" x2="20" y2="148" stroke="#1E2433" strokeWidth="1" />
            <line x1="20" y1="88" x2="460" y2="88" stroke="#1E2433" strokeWidth="1" strokeDasharray="3 5" />

            <motion.path
              key={stage.id}
              d={pathD}
              fill="none"
              stroke={stage.id === "involuntary" ? "#E6A84C" : "#38BDF8"}
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.75, ease: "easeOut" }}
            />
            <text x="24" y="20" fill="#8E95A8" fontSize="10" fontFamily="JetBrains Mono, monospace">
              Vividity / retention
            </text>
            <text x="392" y="164" fill="#8E95A8" fontSize="10" fontFamily="JetBrains Mono, monospace">
              Passage of time
            </text>
          </svg>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${stage.id}-${lens}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING}
            className="space-y-3"
          >
            <h3 className="font-display text-xl font-semibold text-resonance">{stage.label}</h3>
            <p className="text-sm leading-relaxed text-starlight/90">
              {lens === "real-life" ? stage.realLife : stage.mathematics}
            </p>
            <p className="rounded-xl border border-hairline bg-void/60 p-3 text-xs leading-relaxed text-muted">
              <span className="font-mono text-neural">Example: </span>
              {stage.example}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
