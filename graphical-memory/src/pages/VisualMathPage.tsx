import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link } from "wouter";
import { VISUAL_MATH_MODES } from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function VisualMathPage() {
  const [selectedId, setSelectedId] = useState("weave");
  const selected = VISUAL_MATH_MODES.find((m) => m.id === selectedId) ?? VISUAL_MATH_MODES[0]!;

  return (
    <div className="min-h-screen bg-void px-6 pt-28 pb-20 text-starlight">
      <div className="mx-auto max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-4">
          <p className="font-mono text-xs text-neural">docs/visual-math</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Visual Math: Six Representations
          </h1>
          <p className="max-w-[68ch] text-base leading-relaxed text-muted">
            Chronos Lab treats visualisations as interchangeable projections of the same underlying temporal tensor—every
            view advances with a single deterministic clock so cadence, synchronisation, and geometry stay coupled.
          </p>
        </motion.div>

        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Visual Math modes">
          {VISUAL_MATH_MODES.map((mode) => {
            const active = mode.id === selected.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(mode.id)}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                  active ? "text-void" : "border border-hairline text-muted hover:text-starlight"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="visual-math-tab"
                    transition={SPRING}
                    className="absolute inset-0 rounded-full bg-resonance"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{mode.name}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={selected.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING}
            className="mt-6 rounded-xl border border-hairline bg-elevated p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold">{selected.name}</h2>
                <p className="mt-1 text-sm text-resonance">{selected.essence}</p>
              </div>
              <span className="rounded-full border border-hairline px-3 py-1 font-mono text-xs text-muted">
                {selected.status}
              </span>
            </div>

            <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-starlight/90">{selected.description}</p>

            <div className="mt-6 rounded-xl border border-hairline bg-void/75 p-4">
              <span className="block font-mono text-xs text-muted">Mathematical foundation</span>
              <code className="mt-1.5 block font-mono text-sm text-neural">{selected.mathematics}</code>
            </div>
          </motion.article>
        </AnimatePresence>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-sm text-muted">
          <span>All six lenses share one deterministic temporal clock.</span>
          <Link
            href="/lab"
            className="rounded-full bg-neural px-4 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            Open Memory Lab
          </Link>
        </div>
      </div>
    </div>
  );
}
