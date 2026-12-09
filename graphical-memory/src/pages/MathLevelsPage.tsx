import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { FormulaMorph } from "../components/FormulaMorph";
import { useNavigationDepth } from "../context/NavigationContext";
import {
  EDUCATION_LEVELS,
  MATH_LEVEL_EXAMPLES,
  MATH_RESOURCES,
  type EducationLevelId,
} from "../data/math-levels";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

/**
 * Indexed route `/mathematics/levels` — only navigable from Visual Math / Mathematics.
 * Presents all Chronos Lab examples and their mathematics across four toggleable education levels.
 */
export function MathLevelsPage() {
  const { setSubTrail } = useNavigationDepth();
  const [level, setLevel] = useState<EducationLevelId>("high-school");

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

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full space-y-8">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-neural">Mathematics · Four Education Levels</p>
            <Link
              href="/visual-math"
              className="rounded-full border border-hairline bg-elevated px-3.5 py-1 text-xs text-muted transition-colors hover:border-neural hover:text-starlight"
            >
              Back to Visual Math
            </Link>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Every Chronos Equation, At Your Depth
          </h1>
          <p className="max-w-[68ch] text-sm leading-relaxed text-muted sm:text-base">
            Switch between four education levels below. Click any mathematical equation to evoke its symbol-by-symbol
            meaning and a real-world example.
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
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-starlight">{ex.title}</h2>
                  <span className="font-mono text-[10px] text-muted">{ex.sourceView}</span>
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
    </div>
  );
}
