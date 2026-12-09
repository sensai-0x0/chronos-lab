import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { AmbientAscentPlayer } from "../audio/ambient-ascent";
import { useLens, type ExplanationLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
import { Tooltip } from "./Tooltip";

const SPRING = { type: "spring", stiffness: 340, damping: 28 } as const;

interface ViewInfo {
  readonly title: string;
  readonly realLife: string;
  readonly mathematics: string;
  readonly tip: string;
}

const VIEW_INFO: Readonly<Record<string, ViewInfo>> = {
  "/": {
    title: "Home · Observatory",
    realLife: "Living easel gateway—drag sheets across the canvas or pick a wing.",
    mathematics: "Multi-route dynamical observatory coupled to a shared lens state.",
    tip: "Use the left yellow dots or hover the top edge to switch views.",
  },
  "/lab": {
    title: "Memory Lab",
    realLife: "3D neural memory space—click a memory type to light up the brain.",
    mathematics: "Force-directed 3D manifold with Louvain clusters & depth projection.",
    tip: "Click any node for its neighbour summary, or Fit to frame all.",
  },
  "/journey": {
    title: "300 Years (1738–2022)",
    realLife: "Three centuries of musical evolution from era-shifters to motifs.",
    mathematics: "Three-layer evolutionary DAG with golden-angle blooms.",
    tip: "Click any era-shifter to unfold its descendants.",
  },
  "/visual-math": {
    title: "Visual Math",
    realLife: "Seven interactive mathematical canvases with keyboard & speed control.",
    mathematics: "Kuramoto, FFT, torus manifold, advection flow, RK4 Lorenz, topology & harmonograph.",
    tip: "Steer with arrow keys or open Equations by Level.",
  },
  "/mathematics/levels": {
    title: "Mathematics by Level",
    realLife: "Every Chronos equation explained from TMLI5 through Graduate level.",
    mathematics: "Four-tier formalization of all 12 Chronos Lab mathematical models.",
    tip: "Click any equation to evoke its symbol-by-symbol breakdown.",
  },
  "/music": {
    title: "Music & Resonance",
    realLife: "Pure sine-wave oscilloscope and human cognitive convergence.",
    mathematics: "Logarithmic 12-TET frequency synthesis paired with Web Audio.",
    tip: "Slide pitch or toggle sound to hear pure harmonic ratios.",
  },
  "/cyber": {
    title: "Cyber Observatory",
    realLife: "Watch 1-bit SHA-256 avalanche, Flatlands flares, and Defender Islands.",
    mathematics: "FIPS 180-4 diffusion, rank-3 SVD residual, and velocity-gradient tensors.",
    tip: "Use milestone halts in SHA-256 to inspect rounds 16, 32, 48, and 64.",
  },
  "/adventure": {
    title: "Agent Vector Adventure",
    realLife: "Choose a branch or speak to steer your trajectory through 6D latent space.",
    mathematics: "z_{t+1} = z_t + α(W·z_t + e(utterance)) over ℝ⁶ tensor fields.",
    tip: "Click left yellow depth dots to rewind up any branch.",
  },
  "/philosophy": {
    title: "Philosophy",
    realLife: "How memory becomes a predictive world model, Wonder Gallery & 7 rules.",
    mathematics: "Variational free energy, reconsolidation plasticity & Vogel phyllotaxis.",
    tip: "Adjust plasticity and prediction error to see the world model adapt.",
  },
  "/vision": {
    title: "Vision",
    realLife: "First-person human experience, Earth stewardship, and creative presence.",
    mathematics: "The human boundary: what is lived rather than reduced to equations.",
    tip: "Visit Philosophy for Contemplative Mathematics & the 7 rules.",
  },
};

const MEMORY_KINDS_SUMMARY = [
  {
    name: "Episodic",
    region: "Hippocampus",
    realLife: "Lived moments anchored in time and place—who was there and how it felt.",
    mathematics: "Sparse associative index binding high-salience temporal coordinates.",
  },
  {
    name: "Semantic",
    region: "Temporal Cortex",
    realLife: "Shared concepts, words, and general knowledge distilled from many experiences.",
    mathematics: "Cluster centroid minimizing intra-community geodesic distance.",
  },
  {
    name: "Procedural",
    region: "Cerebellum",
    realLife: "Embodied rhythm, musical timing, and skills that run effortlessly.",
    mathematics: "Low-jitter phase oscillator stabilizing cadence intervals.",
  },
  {
    name: "Working",
    region: "Prefrontal",
    realLife: "Active thoughts held in immediate attention while deciding what comes next.",
    mathematics: "High-centrality routing node modulating attention gain.",
  },
  {
    name: "Spatial",
    region: "Parietal",
    realLife: "Sight, sound, and geometry woven together into one felt scene.",
    mathematics: "Coordinate transform aligning 2D orthographic map and 3D depth.",
  },
] as const;

const LENS_META: Readonly<Record<ExplanationLens, { readonly label: string; readonly summary: string }>> = {
  "real-life": { label: "In real life", summary: "Plain-language intuition & lived analogies" },
  mathematics: { label: "In mathematics", summary: "Formal equations, operators & invariants" },
};

function infoForLocation(location: string): ViewInfo {
  if (VIEW_INFO[location]) return VIEW_INFO[location]!;
  if (location.startsWith("/journey/")) return VIEW_INFO["/journey"]!;
  return VIEW_INFO["/"]!;
}

/**
 * Unified, draggable bottom floating controller:
 * - Informative status & context for the current view/page (navigation lives in the yellow-dot breadcrumbs & hover TopNav)
 * - Expandable "Memory Types" primer clarifying the 5 distinct memory systems
 * - Lens toggle (`In real life` <-> `In mathematics`) bound to `L` / `M` keystrokes
 */
export function FloatingDashboardController() {
  const [location, navigate] = useLocation();
  const { lens, setLens } = useLens();
  const { focusMode } = useNavigationDepth();

  const [memoryDrawerOpen, setMemoryDrawerOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [toastLens, setToastLens] = useState<ExplanationLens | null>(null);
  const toastTimer = useRef<number | null>(null);
  const ambientRef = useRef<AmbientAscentPlayer | null>(null);

  const isOscilloscopePage = location === "/music";

  useEffect(() => {
    const player = new AmbientAscentPlayer();
    ambientRef.current = player;
    return () => {
      player.dispose();
      ambientRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onToggle = () => setSoundOn((v) => !v);
    window.addEventListener("chronos-toggle-ambient", onToggle);
    return () => window.removeEventListener("chronos-toggle-ambient", onToggle);
  }, []);

  // Play continuous 2-minute Brian Eno - An Ending (Ascent) ambient stream on any page EXCEPT /music (Oscilloscope)
  useEffect(() => {
    const player = ambientRef.current;
    if (!player) return;
    if (soundOn && !isOscilloscopePage) {
      player.start();
    } else {
      player.stop();
    }
    window.dispatchEvent(new CustomEvent("chronos-ambient-state", { detail: soundOn }));
  }, [soundOn, isOscilloscopePage]);

  const viewInfo = infoForLocation(location);

  const flipLens = useCallback(
    (explicit?: ExplanationLens) => {
      const next = explicit ?? (lens === "real-life" ? "mathematics" : "real-life");
      if (next === lens) return;
      setLens(next);
      setToastLens(next);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToastLens(null), 2400);
    },
    [lens, setLens],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "l" || e.key === "L" || e.key === "m" || e.key === "M") {
        flipLens();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipLens]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  if (focusMode) return null;

  return (
    <div className="pointer-events-none fixed right-3 bottom-3 left-3 z-50 flex flex-col items-center gap-2">
      {/* Lens confirmation toast */}
      <AnimatePresence>
        {toastLens && (
          <motion.div
            key={`dash-toast-${toastLens}`}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={SPRING}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center gap-3 rounded-xl border border-hairline bg-elevated/95 px-3.5 py-2 text-xs shadow-xl backdrop-blur-md"
          >
            <span
              className={`h-2 w-2 rounded-full ${toastLens === "real-life" ? "bg-resonance" : "bg-neural"}`}
              aria-hidden="true"
            />
            <span>
              <strong className={toastLens === "real-life" ? "text-resonance" : "text-neural"}>
                {LENS_META[toastLens].label}
              </strong>{" "}
              <span className="text-muted">· {LENS_META[toastLens].summary}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upward "Different Kinds of Memory" explainer drawer */}
      <AnimatePresence>
        {memoryDrawerOpen && !minimized && (
          <motion.section
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={SPRING}
            aria-label="Different kinds of memory"
            className="pointer-events-auto w-[min(94vw,52rem)] rounded-2xl border border-hairline bg-elevated/95 p-4 text-xs shadow-[0_20px_60px_rgba(0,0,0,0.7)] backdrop-blur-md"
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-hairline pb-2">
              <div>
                <span className="font-mono text-[10px] text-resonance">Memory is not one single store</span>
                <h2 className="font-display text-sm font-semibold text-starlight">
                  Five Distinct Memory Systems Across the Brain
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {location !== "/lab" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMemoryDrawerOpen(false);
                      navigate("/lab");
                    }}
                    className="rounded-full bg-resonance px-3 py-1 text-[11px] font-medium text-void transition-transform hover:scale-[1.02]"
                  >
                    See in 3D Lab
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMemoryDrawerOpen(false)}
                  aria-label="Close memory systems drawer"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-hairline text-muted hover:border-resonance hover:text-starlight"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-5">
              {MEMORY_KINDS_SUMMARY.map((m) => (
                <div key={m.name} className="rounded-xl border border-hairline bg-void/65 p-2.5">
                  <p className="font-display text-xs font-semibold text-starlight">{m.name}</p>
                  <p className="font-mono text-[10px] text-neural">{m.region}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                    {lens === "real-life" ? m.realLife : m.mathematics}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main unified floating bottom controller (informative about current view) */}
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.06}
        aria-label="Current view controller"
        className="pointer-events-auto flex max-w-[96vw] cursor-grab flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-hairline bg-elevated/92 px-3.5 py-2 shadow-[0_18px_50px_rgba(0,0,0,0.68)] backdrop-blur-md active:cursor-grabbing lg:rounded-full"
      >
        {minimized ? (
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="flex items-center gap-2 px-2 py-0.5 font-mono text-[11px] text-starlight"
          >
            <span className="h-2 w-2 rounded-full bg-resonance" aria-hidden="true" />
            <span>{viewInfo.title} · Expand</span>
          </button>
        ) : (
          <>
            {/* Current View Informative Summary */}
            <Tooltip content={viewInfo.tip} hint="Use left dots or hover top edge to navigate">
              <div className="flex items-center gap-2.5 pr-1">
                <span className="h-2 w-2 shrink-0 rounded-full bg-resonance shadow-[0_0_8px_#E6A84C]" aria-hidden="true" />
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-xs font-semibold text-starlight whitespace-nowrap">
                    {viewInfo.title}
                  </span>
                  <span className="hidden max-w-[34rem] truncate text-[11px] text-muted md:inline">
                    {lens === "real-life" ? viewInfo.realLife : viewInfo.mathematics}
                  </span>
                </div>
              </div>
            </Tooltip>

            <span className="hidden h-4 w-px bg-hairline sm:inline-block" aria-hidden="true" />

            {/* Different Memories explainer trigger */}
            <Tooltip content="Compare the 5 distinct kinds of memory">
              <button
                type="button"
                onClick={() => setMemoryDrawerOpen((v) => !v)}
                aria-expanded={memoryDrawerOpen}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  memoryDrawerOpen
                    ? "border-resonance bg-resonance/15 text-resonance"
                    : "border-hairline bg-void/60 text-starlight hover:border-neural"
                }`}
              >
                Memory Types
              </button>
            </Tooltip>

            {/* Ambient Sound Toggle (paused automatically on /music Oscilloscope page) */}
            <Tooltip
              content={
                isOscilloscopePage
                  ? "Ambient Ascent pauses on the Oscilloscope page"
                  : "Play continuous 2-minute An Ending (Ascent) ambient sound"
              }
            >
              <button
                type="button"
                onClick={() => setSoundOn((v) => !v)}
                aria-pressed={soundOn}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  soundOn && !isOscilloscopePage
                    ? "border-resonance bg-resonance text-void"
                    : "border-hairline bg-void/60 text-starlight hover:border-neural"
                }`}
              >
                {soundOn ? (isOscilloscopePage ? "Sound: Paused" : "Sound: On") : "Sound: Off"}
              </button>
            </Tooltip>

            {/* Keystroke-bound Lens Toggle (`L` / `M`) */}
            <Tooltip
              content="Switch between plain-language intuition and formal mathematics"
              hint="Shortcut: press L or M"
            >
              <div
                role="group"
                aria-label="Explanation lens"
                className="inline-flex items-center rounded-full border border-hairline bg-void/80 p-0.5 text-[11px]"
              >
                {(["real-life", "mathematics"] as const).map((id) => {
                  const active = lens === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => flipLens(id)}
                      className={`relative rounded-full px-2.5 py-0.5 font-medium transition-colors ${
                        active ? "text-void" : "text-muted hover:text-starlight"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="dash-lens-pill"
                          transition={SPRING}
                          className={`absolute inset-0 rounded-full ${
                            id === "real-life" ? "bg-resonance" : "bg-neural"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">{LENS_META[id].label}</span>
                    </button>
                  );
                })}
                <kbd className="mx-1 rounded bg-elevated px-1 font-mono text-[9px] text-muted">L</kbd>
              </div>
            </Tooltip>

            <Tooltip content="Minimize controller">
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimize view controller"
                className="rounded-full px-1.5 py-0.5 font-mono text-[10px] text-muted hover:text-starlight"
              >
                −
              </button>
            </Tooltip>
          </>
        )}
      </motion.div>
    </div>
  );
}
