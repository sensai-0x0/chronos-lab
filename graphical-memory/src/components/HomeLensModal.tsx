import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useLens } from "../context/LensContext";
import { LensToggle } from "./LensToggle";

interface HomeLensModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function HomeLensModal({ open, onClose }: HomeLensModalProps) {
  const { lens } = useLens();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-void/82 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-lens-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="w-full max-w-lg rounded-xl border border-hairline bg-elevated p-5 text-starlight sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3.5">
              <div>
                <p className="font-mono text-[11px] text-resonance">Two ways to read Chronos Lab</p>
                <h2 id="home-lens-title" className="mt-0.5 font-display text-lg font-semibold">
                  Complex ideas, human results
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <LensToggle compact />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-void/70 text-sm text-muted transition-colors hover:border-resonance hover:text-starlight"
                >
                  ×
                </button>
              </div>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-muted sm:text-sm">
              Every technical section on this site can be read in two voices—flip the switch above to try it on a{" "}
              <strong className="text-starlight">Manifold</strong> right now:
            </p>

            <AnimatePresence mode="wait">
              <motion.div
                key={lens}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="mt-3.5 rounded-xl border border-hairline bg-void/85 p-4"
              >
                <span className={`block font-mono text-[11px] ${lens === "real-life" ? "text-resonance" : "text-neural"}`}>
                  {lens === "real-life" ? "In real life — Manifold" : "In mathematics — Manifold"}
                </span>
                {lens === "real-life" ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-starlight">
                    Imagine a flat sheet of paper folded smoothly into a living surface—flat when you stand on a tiny
                    patch of it, curved and luminous when you step back.
                  </p>
                ) : (
                  <div className="mt-1.5 space-y-1.5">
                    <code className="block font-mono text-xs text-neural">
                      f(u, v) = ((R + r cos v) cos u, r sin v, (R + r cos v) sin u)
                    </code>
                    <p className="text-xs leading-relaxed text-muted">
                      A parametric 2-manifold embedding [0, 1]² → ℝ³ sampled into an indexed triangle mesh.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <p className="mt-3 text-[11px] text-muted">
              Tip: Move your cursor to the top edge of any page to reveal the navigation bar and lens switch anytime.
            </p>

            <div className="mt-5 flex justify-end border-t border-hairline pt-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-resonance px-5 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                Explore Chronos Lab
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
