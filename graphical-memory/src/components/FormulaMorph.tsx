import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Tooltip } from "./Tooltip";

export interface FormulaToken {
  readonly symbol: string;
  readonly words: string;
}

export interface FormulaTranslation {
  readonly formula: string;
  readonly tokens: readonly FormulaToken[];
  readonly plainMeaning: string;
  readonly tangibleExample: string;
}

interface FormulaMorphProps {
  readonly translation: FormulaTranslation;
  readonly label?: string;
}

export function FormulaMorph({ translation, label = "Mathematical foundation" }: FormulaMorphProps) {
  const [open, setOpen] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    if (!open) {
      setRevealedCount(0);
      return;
    }
    setRevealedCount(0);
    const interval = window.setInterval(() => {
      setRevealedCount((current) => {
        if (current >= translation.tokens.length) {
          window.clearInterval(interval);
          return current;
        }
        return current + 1;
      });
    }, 520);
    return () => window.clearInterval(interval);
  }, [open, translation.formula, translation.tokens.length]);

  return (
    <div
      className={`rounded-xl border bg-void/75 p-4 transition-colors ${
        open ? "border-resonance/60" : "border-hairline hover:border-neural/70"
      }`}
    >
      <Tooltip content={open ? "Click equation to collapse description" : "Click equation to evoke its plain-language description"}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="group w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-muted">{label}</span>
            <span className="rounded-full border border-hairline px-2.5 py-0.5 text-[11px] text-resonance transition-colors group-hover:border-resonance">
              {open ? "Hide description" : "Click equation to explain"}
            </span>
          </div>
          <code className="mt-2 block font-mono text-sm text-neural underline decoration-neural/30 decoration-dotted underline-offset-4 transition-colors group-hover:text-starlight group-hover:decoration-resonance">
            {translation.formula}
          </code>
        </button>
      </Tooltip>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-4 border-t border-hairline pt-4">
              <div className="flex flex-wrap gap-2">
                {translation.tokens.map((token, idx) => {
                  const transformed = idx < revealedCount;
                  return (
                    <motion.span
                      key={`${token.symbol}-${idx}`}
                      layout
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className={`inline-flex items-center rounded-xl border px-3 py-1.5 text-xs ${
                        transformed
                          ? "border-resonance/60 bg-resonance/10 text-starlight"
                          : "border-hairline bg-elevated font-mono text-neural"
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={transformed ? "words" : "sym"}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.3 }}
                        >
                          {transformed ? token.words : token.symbol}
                        </motion.span>
                      </AnimatePresence>
                    </motion.span>
                  );
                })}
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
                className="grid gap-3 sm:grid-cols-2"
              >
                <div className="rounded-xl border border-hairline bg-elevated/80 p-3.5">
                  <span className="block font-mono text-[11px] text-neural">What it means in the world</span>
                  <p className="mt-1.5 text-xs leading-relaxed text-starlight/90">{translation.plainMeaning}</p>
                </div>
                <div className="rounded-xl border border-hairline bg-elevated/80 p-3.5">
                  <span className="block font-mono text-[11px] text-resonance">Tangible example</span>
                  <p className="mt-1.5 text-xs leading-relaxed text-starlight/90">{translation.tangibleExample}</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
