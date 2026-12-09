import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { CadenceHarmonograph } from "../components/CadenceHarmonograph";
import { FormulaMorph } from "../components/FormulaMorph";
import { LensToggle } from "../components/LensToggle";
import { VisualMathCanvas } from "../components/VisualMathCanvas";
import { useLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
import { VISUAL_MATH_MODES } from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function VisualMathPage() {
  const { lens } = useLens();
  const { setSubTrail } = useNavigationDepth();
  const [selectedId, setSelectedId] = useState(VISUAL_MATH_MODES[0]!.id);
  const selected = VISUAL_MATH_MODES.find((m) => m.id === selectedId) ?? VISUAL_MATH_MODES[0]!;

  useEffect(() => {
    setSubTrail([
      {
        id: `vm-${selected.id}`,
        label: selected.name,
      },
    ]);
    return () => setSubTrail([]);
  }, [selected.id, selected.name, setSubTrail]);

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-neural">docs/visual-math</p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/mathematics/levels"
                className="rounded-full border border-resonance/60 bg-elevated px-3.5 py-1 text-xs font-medium text-resonance transition-colors hover:border-resonance hover:bg-resonance/15"
              >
                Equations by Level (TMLI5 → Graduate)
              </Link>
              <LensToggle compact />
            </div>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Visual Math: Seven Representations
          </h1>
          <p className="max-w-[68ch] text-base leading-relaxed text-muted">
            Chronos Lab treats visualisations as interchangeable projections of the same underlying temporal tensor.
            Select any mode to interact with its live canvas and translate the symbols into plain language.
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
            className="mt-6 space-y-6 rounded-xl border border-hairline bg-elevated p-6 sm:p-8"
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

            <p className="max-w-[65ch] text-base leading-relaxed text-starlight/90">
              {lens === "real-life" ? selected.realLife : selected.mathematics}
            </p>

            {selected.id === "harmonograph" ? (
              <CadenceHarmonograph />
            ) : (
              <>
                <VisualMathCanvas mode={selected.id} title={selected.name} />
                <FormulaMorph translation={selected.translation} />
              </>
            )}
          </motion.article>
        </AnimatePresence>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-sm text-muted">
          <span>All seven lenses share one deterministic temporal clock.</span>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/philosophy"
              className="rounded-full border border-hairline px-4 py-2 text-xs font-medium text-starlight transition-colors hover:border-neural"
            >
              Instrument charter
            </Link>
            <Link
              href="/lab"
              className="rounded-full bg-neural px-4 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
            >
              Open Memory Lab
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
