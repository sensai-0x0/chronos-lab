import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useLens, type ExplanationLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
import { Tooltip } from "./Tooltip";

const SPRING = { type: "spring", stiffness: 340, damping: 28 } as const;

const NAV_ITEMS = [
  { href: "/", label: "Home", tip: "Observatory overview" },
  { href: "/lab", label: "Memory Lab", tip: "2D/3D neural memory graph" },
  { href: "/journey", label: "300 Years", tip: "Musical evolution (1738–2022)" },
  { href: "/visual-math", label: "Visual Math", tip: "Seven interactive math canvases" },
  { href: "/music", label: "Music", tip: "Sine oscilloscope & cognition" },
  { href: "/cyber", label: "Cyber", tip: "SHA-256, Flatlands & Islands" },
  { href: "/philosophy", label: "Philosophy", tip: "World models & honest rules" },
  { href: "/vision", label: "Vision", tip: "Human-first ethos" },
] as const;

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

/**
 * Unified, draggable bottom floating dashboard controller:
 * - Natural, non-imposing route navigation
 * - Expandable "Different Memories" primer clarifying how memory systems differ
 * - Lens toggle (`In real life` <-> `In mathematics`) bound to `L` / `M` keystrokes with toast feedback
 */
export function FloatingDashboardController() {
  const [location, navigate] = useLocation();
  const { lens, setLens } = useLens();
  const { focusMode } = useNavigationDepth();

  const [memoryDrawerOpen, setMemoryDrawerOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [toastLens, setToastLens] = useState<ExplanationLens | null>(null);
  const toastTimer = useRef<number | null>(null);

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

  // Keystroke shortcut (`L` or `M`) to toggle In real life <-> In mathematics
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

      {/* Main unified floating bottom controller */}
      <motion.nav
        drag
        dragMomentum={false}
        dragElastic={0.06}
        aria-label="Unified observatory dashboard"
        className="pointer-events-auto flex max-w-[96vw] cursor-grab flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-hairline bg-elevated/92 px-2.5 py-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.68)] backdrop-blur-md active:cursor-grabbing lg:rounded-full"
      >
        {minimized ? (
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="flex items-center gap-2 px-2 py-0.5 font-mono text-[11px] text-starlight"
          >
            <span className="h-2 w-2 rounded-full bg-resonance" aria-hidden="true" />
            <span>Chronos Dash · Expand</span>
          </button>
        ) : (
          <>
            {/* Natural route pills */}
            <div className="flex flex-wrap items-center justify-center gap-0.5">
              {NAV_ITEMS.map((item) => {
                const active =
                  location === item.href || (item.href !== "/" && location.startsWith(`${item.href}/`));
                return (
                  <Tooltip key={item.href} content={item.tip}>
                    <Link
                      href={item.href}
                      className={`relative rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                        active ? "text-void" : "text-muted hover:text-starlight"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="bottom-dash-active"
                          transition={SPRING}
                          className="absolute inset-0 rounded-full bg-starlight"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                    </Link>
                  </Tooltip>
                );
              })}
            </div>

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
                      <span className="relative z-10 flex items-center gap-1 whitespace-nowrap">
                        <span>{LENS_META[id].label}</span>
                      </span>
                    </button>
                  );
                })}
                <kbd className="mx-1 rounded bg-elevated px-1 font-mono text-[9px] text-muted">L</kbd>
              </div>
            </Tooltip>

            <Tooltip content="Minimize dashboard bar">
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimize dashboard controller"
                className="rounded-full px-1.5 py-0.5 font-mono text-[10px] text-muted hover:text-starlight"
              >
                −
              </button>
            </Tooltip>
          </>
        )}
      </motion.nav>
    </div>
  );
}
