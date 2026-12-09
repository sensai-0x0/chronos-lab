import { AnimatePresence, motion } from "framer-motion";
import type { TransformationKey } from "../mathematics/transformations";
import type { TransformationInfo } from "../journey/types";
import { transformationColour } from "../visualisation/journey/journey-palette";

interface TransformationLegendProps {
  readonly transformations: readonly TransformationInfo[];
  readonly filter: TransformationKey | null;
  readonly counts: Readonly<Partial<Record<TransformationKey, number>>>;
  readonly coherence: number | null;
  readonly note?: string;
  readonly onFilter: (key: TransformationKey | null) => void;
}

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

/** The nine transformations: what each means, its equation, and a toggle to isolate its links. */
export function TransformationLegend({ transformations, filter, counts, coherence, note, onFilter }: TransformationLegendProps) {
  return (
    <section className="rounded-xl border border-hairline bg-elevated/90 p-4 backdrop-blur-md" aria-labelledby="legend-title">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id="legend-title" className="font-display text-sm font-semibold text-starlight">
          Transformations
        </h2>
        {filter && (
          <button
            type="button"
            onClick={() => onFilter(null)}
            className="rounded-full border border-hairline px-2.5 py-0.5 text-[11px] text-muted transition-colors hover:border-neural hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            Show all
          </button>
        )}
      </div>
      <ul className="grid gap-1.5">
        {transformations.map((t) => {
          const active = filter === t.id;
          const colour = transformationColour(t.id);
          return (
            <li key={t.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onFilter(active ? null : t.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                  active ? "border-neural bg-void/80 text-starlight" : "border-hairline bg-void/50 text-starlight hover:border-neural"
                }`}
              >
                <span className="swatch" style={{ background: colour, color: colour }} aria-hidden />
                <span className="flex-1">{t.label}</span>
                <span className="font-mono text-[11px] text-muted">{counts[t.id] ?? 0}</span>
              </button>
              <AnimatePresence initial={false}>
                {active && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={SPRING}
                    className="overflow-hidden"
                  >
                    <div className="space-y-2 px-1 pt-2 pb-1 text-xs leading-relaxed">
                      <p className="text-starlight/90">{t.description}</p>
                      <code className="block rounded-lg border border-hairline bg-void/75 px-2.5 py-1.5 font-mono text-[11px] text-neural">
                        {t.formula}
                      </code>
                      <p className="text-muted">Motion: {t.motion}</p>
                      {t.id === "synchronisation" && coherence !== null && (
                        <p className="font-mono text-[11px] text-resonance">Kuramoto coherence r = {coherence.toFixed(2)}</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      {note && <p className="mt-3 text-[11px] leading-relaxed text-muted">{note}</p>}
    </section>
  );
}
