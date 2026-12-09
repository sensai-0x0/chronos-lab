import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { CadenceHarmonograph } from "../components/CadenceHarmonograph";
import { CryptoAvalancheVisualiser } from "../components/CryptoAvalancheVisualiser";
import { CyberMetricsLab } from "../components/CyberMetricsLab";
import { FormulaMorph } from "../components/FormulaMorph";
import { Oscilloscope } from "../components/Oscilloscope";
import { VisualMathCanvas } from "../components/VisualMathCanvas";
import { WorldModelCanvas } from "../components/WorldModelCanvas";
import { useNavigationDepth } from "../context/NavigationContext";
import {
  EDUCATION_LEVELS,
  MATH_LEVEL_EXAMPLES,
  MATH_RESOURCES,
  type EducationLevelId,
  type MathLevelExample,
} from "../data/math-levels";
import type { VisualMathKey } from "../mathematics/visual-math-engines";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

const VISUAL_MATH_KEYS: ReadonlySet<string> = new Set([
  "weave",
  "orbit",
  "manifold",
  "flow",
  "attractor",
  "topology",
]);

function SystemArtPreview({ exampleId, title }: { readonly exampleId: string; readonly title: string }) {
  if (VISUAL_MATH_KEYS.has(exampleId)) {
    return <VisualMathCanvas mode={exampleId as VisualMathKey} title={title} />;
  }
  if (exampleId === "harmonograph") return <CadenceHarmonograph />;
  if (exampleId === "acoustics") return <Oscilloscope />;
  if (exampleId === "sha256") return <CryptoAvalancheVisualiser />;
  if (exampleId === "flatlands") return <CyberMetricsLab mode="flatlands" />;
  if (exampleId === "islands") return <CyberMetricsLab mode="islands" />;
  if (exampleId === "world-model") return <WorldModelCanvas />;
  return null;
}

/**
 * Indexed route `/mathematics/levels` — only navigable from Visual Math / Mathematics.
 * Features:
 * - 4 toggleable education levels (TMLI5, High School, University, Graduate)
 * - Centered higher-zoom "See system" modal reusing the live Chronos art/component
 * - Exit modal with curated external Mathematics links when leaving or pressing Esc
 */
export function MathLevelsPage() {
  const [, navigate] = useLocation();
  const { setSubTrail } = useNavigationDepth();
  const [level, setLevel] = useState<EducationLevelId>("high-school");
  const [inspected, setInspected] = useState<MathLevelExample | null>(null);
  const [exitLinksOpen, setExitLinksOpen] = useState(false);

  const activeLevelMeta = EDUCATION_LEVELS.find((l) => l.id === level) ?? EDUCATION_LEVELS[1]!;

  useEffect(() => {
    setSubTrail([
      {
        id: `math-level-${level}`,
        label: activeLevelMeta.shortLabel,
      },
    ]);
    return () => setSubTrail([]);
  }, [level, activeLevelMeta.shortLabel, setSubTrail]);

  const handleRequestLeave = useCallback(() => {
    setExitLinksOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (inspected) {
        setInspected(null);
      } else if (exitLinksOpen) {
        setExitLinksOpen(false);
      } else {
        setExitLinksOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspected, exitLinksOpen]);

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full space-y-8">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-neural">Mathematics · Four Education Levels</p>
            <button
              type="button"
              onClick={handleRequestLeave}
              className="rounded-full border border-hairline bg-elevated px-3.5 py-1 text-xs text-muted transition-colors hover:border-neural hover:text-starlight"
            >
              Leave to Visual Math (Esc)
            </button>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Every Chronos Equation, At Your Depth
          </h1>
          <p className="max-w-[68ch] text-sm leading-relaxed text-muted sm:text-base">
            Switch between four education levels below. Click any equation to evoke its explanation, or press{" "}
            <strong className="text-resonance">See system</strong> for a centered high-zoom inspection with the live
            Chronos visual component.
          </p>
        </motion.header>

        {/* 4-Level Education Toggle */}
        <div className="space-y-3 rounded-xl border border-hairline bg-elevated/85 p-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Education level">
            {EDUCATION_LEVELS.map((item) => {
              const active = item.id === level;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLevel(item.id)}
                  className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural sm:text-sm ${
                    active ? "text-void" : "border border-hairline text-muted hover:text-starlight"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="math-edu-level-pill"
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
          <p className="font-mono text-xs text-neural">{activeLevelMeta.expectation}</p>
        </div>

        {/* All 12 Chronos Lab Mathematical Examples */}
        <div className="grid gap-4 md:grid-cols-2">
          {MATH_LEVEL_EXAMPLES.map((ex) => (
            <article
              key={ex.id}
              className="flex flex-col justify-between space-y-4 rounded-xl border border-hairline bg-elevated/80 p-5"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-starlight">{ex.title}</h2>
                  <button
                    type="button"
                    onClick={() => setInspected(ex)}
                    className="rounded-full border border-neural/50 bg-neural/10 px-3 py-1 font-mono text-[11px] text-neural transition-colors hover:border-neural hover:bg-neural/20"
                  >
                    See system
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${ex.id}-${level}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-sm leading-relaxed text-starlight/90"
                  >
                    {ex.levels[level]}
                  </motion.p>
                </AnimatePresence>
              </div>

              <FormulaMorph translation={ex.equation} label="Click equation to explain" />
            </article>
          ))}
        </div>

        {/* External Math Resources for Enthusiastic Visitors */}
        <section className="space-y-4 border-t border-hairline pt-6">
          <div className="space-y-1">
            <p className="font-mono text-xs text-resonance">Further Exploration</p>
            <h2 className="font-display text-xl font-semibold">Learn More Mathematics</h2>
            <p className="text-xs text-muted">
              Curated external resources for curious visitors who want to go deeper into the foundations.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {MATH_RESOURCES.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-hairline bg-elevated p-4 transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-starlight group-hover:text-neural">
                    {res.name}
                  </h3>
                  <span className="font-mono text-[10px] text-resonance">External</span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-neural">{res.topic}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{res.note}</p>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* Centered High-Zoom "See system" Modal reusing live Chronos visual component */}
      <AnimatePresence>
        {inspected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-void/86 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={`Close inspection: ${inspected.title}`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={SPRING}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-resonance/50 bg-elevated p-6 text-starlight shadow-[0_28px_80px_rgba(0,0,0,0.8)]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-xs text-resonance">
                    {inspected.sourceView} · {activeLevelMeta.label}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold">{inspected.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setInspected(null)}
                  aria-label="Close system inspection"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-void text-sm text-muted transition-colors hover:border-resonance hover:text-starlight"
                >
                  ×
                </button>
              </div>

              <div className="mt-5 space-y-5">
                <p className="text-base leading-relaxed text-starlight/95">{inspected.levels[level]}</p>

                <FormulaMorph translation={inspected.equation} label="High-zoom equation (click to expand)" />

                <div className="rounded-xl border border-hairline bg-void/60 p-3">
                  <SystemArtPreview exampleId={inspected.id} title={inspected.title} />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exit Modal with Curated Mathematics Links */}
      <AnimatePresence>
        {exitLinksOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-void/86 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Mathematics resources before leaving"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={SPRING}
              className="w-full max-w-2xl rounded-2xl border border-neural/50 bg-elevated p-6 text-starlight shadow-[0_28px_80px_rgba(0,0,0,0.8)]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-xs text-neural">Before you leave</p>
                  <h2 className="mt-1 font-display text-xl font-semibold">
                    Continue Exploring Mathematics
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setExitLinksOpen(false)}
                  aria-label="Stay on page"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline bg-void text-xs text-muted hover:border-resonance hover:text-starlight"
                >
                  ×
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {MATH_RESOURCES.map((res) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl border border-hairline bg-void/70 p-3.5 transition-colors hover:border-neural"
                  >
                    <h3 className="font-display text-sm font-semibold text-starlight group-hover:text-neural">
                      {res.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-[10px] text-resonance">{res.topic}</p>
                    <p className="mt-1 text-xs text-muted">{res.note}</p>
                  </a>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-hairline pt-4">
                <button
                  type="button"
                  onClick={() => setExitLinksOpen(false)}
                  className="rounded-full border border-hairline bg-void px-4 py-2 text-xs text-muted hover:text-starlight"
                >
                  Stay on page
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/visual-math")}
                  className="rounded-full bg-resonance px-5 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02]"
                >
                  Return to Visual Math
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
