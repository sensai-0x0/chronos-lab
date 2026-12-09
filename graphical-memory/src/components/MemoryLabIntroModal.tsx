import { AnimatePresence, motion } from "framer-motion";
import { useLens } from "../context/LensContext";
import { LensToggle } from "./LensToggle";

interface MemoryLabIntroModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function MemoryLabIntroModal({ open, onClose }: MemoryLabIntroModalProps) {
  const { lens } = useLens();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-void/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lab-intro-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="w-full max-w-xl rounded-xl border border-hairline bg-elevated p-6 text-starlight"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
              <div>
                <p className="font-mono text-xs text-resonance">Welcome to the Memory Lab</p>
                <h2 id="lab-intro-title" className="mt-1 font-display text-xl font-semibold">
                  How to explore living memory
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

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              {lens === "real-life" ? (
                <>
                  <p className="text-starlight/90">
                    Every glowing point is a memory, and every curved thread is an association pulling related moments together.
                  </p>
                  <ul className="space-y-2 text-xs text-muted">
                    <li>
                      <strong className="text-resonance">Click any memory</strong> in 3D or the inspector to watch the point-cloud brain shift its root form and highlight connected memories.
                    </li>
                    <li>
                      <strong className="text-neural">Tap the floating chips</strong> along the canvas edge to run live guided animations—from folding 3D space flat to firing a recall pulse.
                    </li>
                    <li>
                      <strong className="text-starlight">Drag to orbit, scroll to zoom</strong>, and use the Depth slider to glide between flat map and full three-dimensional space.
                    </li>
                  </ul>
                </>
              ) : (
                <>
                  <p className="text-starlight/90">
                    This workspace couples a Louvain-clustered Graphology network to a dual 2D/3D force-directed layout via a shared position bridge.
                  </p>
                  <ul className="space-y-2 text-xs text-muted">
                    <li>
                      <strong className="text-resonance">Node selection</strong> computes the 1-hop neighbourhood set and projects a morphed 3D brain point cloud weighted to the node&apos;s kind.
                    </li>
                    <li>
                      <strong className="text-neural">Floating action chips</strong> interpolate bounded scalars (cadence, coherence, curvature, convergence, luminosity, depth ∈ [0, 1]) through <code className="font-mono text-neural">deriveVisuals</code>.
                    </li>
                    <li>
                      <strong className="text-starlight">Plane map (top-left)</strong> displays the overhead orthographic projection synchronized to camera orientation.
                    </li>
                  </ul>
                </>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-hairline pt-4">
              <span className="font-mono text-[11px] text-muted">You can reopen this guide anytime.</span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-resonance px-5 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                Enter Memory Lab
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
