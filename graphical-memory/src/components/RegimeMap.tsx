import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useLens } from "../context/LensContext";
import { CHRONOS_GLOSSARY, MAKING_CYCLE, THREE_REGIMES } from "../data/founding-content";
import { LensToggle } from "./LensToggle";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function RegimeMap() {
  const { lens } = useLens();
  const [regimeId, setRegimeId] = useState<"order" | "edge" | "chaos">("edge");
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const active = THREE_REGIMES.find((r) => r.id === regimeId) ?? THREE_REGIMES[1]!;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[65ch] space-y-2">
          <p className="font-mono text-xs text-resonance">Founding direction · Three regimes</p>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            At the edge between order and chaos
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Chronos Lab makes the hidden order of the living world visible—and lets people play with it.
          </p>
        </div>
        <LensToggle compact />
      </div>

      {/* Three regimes selector */}
      <div className="grid gap-3 sm:grid-cols-3" role="tablist" aria-label="Three regimes of complex systems">
        {THREE_REGIMES.map((regime) => {
          const selected = regime.id === active.id;
          return (
            <button
              key={regime.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setRegimeId(regime.id)}
              className={`relative rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                selected ? "border-resonance/70 bg-elevated" : "border-hairline bg-void/60 hover:border-neural/60"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="regime-active-bar"
                  transition={SPRING}
                  className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-resonance"
                  aria-hidden="true"
                />
              )}
              <span className="block font-display text-base font-semibold text-starlight">{regime.label}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">{regime.inNature}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${active.id}-${lens}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={SPRING}
          className="grid gap-5 rounded-xl border border-hairline bg-elevated p-5 sm:grid-cols-[1.3fr_0.7fr]"
        >
          <div>
            <h3 className="font-display text-lg font-medium text-resonance">{active.label}</h3>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-starlight/90">
              {lens === "real-life" ? active.realLife : active.mathematics}
            </p>
          </div>
          <div className="border-t border-hairline pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
            <span className="block font-mono text-[11px] text-neural">Chronos instruments</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {active.instruments.map((inst) => (
                <span key={inst} className="rounded-full border border-hairline bg-void px-3 py-1 font-mono text-xs text-starlight">
                  {inst}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Five-stage making cycle */}
      <div className="rounded-xl border border-hairline bg-elevated/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-muted">The making cycle · every instrument sends people back to nature seeing more</span>
          <button
            type="button"
            onClick={() => setGlossaryOpen((v) => !v)}
            aria-expanded={glossaryOpen}
            className="rounded-full border border-hairline bg-void px-3 py-1 text-xs font-medium text-neural transition-colors hover:border-neural"
          >
            {glossaryOpen ? "Hide glossary" : `Plain-English glossary (${CHRONOS_GLOSSARY.length})`}
          </button>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-5">
          {MAKING_CYCLE.map((step, i) => (
            <div key={step.stage} className="rounded-xl border border-hairline bg-void/70 p-3">
              <span className="font-mono text-[10px] text-resonance">0{i + 1}</span>
              <h4 className="mt-0.5 font-display text-sm font-medium text-starlight">{step.stage}</h4>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">{step.note}</p>
            </div>
          ))}
        </div>

        <AnimatePresence initial={false}>
          {glossaryOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={SPRING}
              className="overflow-hidden"
            >
              <dl className="mt-4 grid gap-3 border-t border-hairline pt-4 sm:grid-cols-2">
                {CHRONOS_GLOSSARY.map((entry) => (
                  <div key={entry.term} className="rounded-xl border border-hairline bg-void/60 p-3">
                    <dt className="font-mono text-xs font-medium text-neural">{entry.term}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-muted">{entry.meaning}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
