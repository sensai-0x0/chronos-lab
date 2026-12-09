import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link } from "wouter";
import { MiniConstellation } from "../components/MiniConstellation";
import { Tooltip } from "../components/Tooltip";
import {
  CONFLUENCE_DISCIPLINES,
  MEMORY_DIMENSIONS,
  VISION_TESTAMENT,
  VISUAL_MATH_MODES,
} from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function HomePage() {
  const [activeDisciplineId, setActiveDisciplineId] = useState("mathematics");
  const [activeModeId, setActiveModeId] = useState("weave");
  const [activeDimId, setActiveDimId] = useState("systems-of-memory");

  const activeDiscipline = CONFLUENCE_DISCIPLINES.find((d) => d.id === activeDisciplineId) ?? CONFLUENCE_DISCIPLINES[0]!;
  const activeMode = VISUAL_MATH_MODES.find((m) => m.id === activeModeId) ?? VISUAL_MATH_MODES[0]!;
  const activeDim = MEMORY_DIMENSIONS.find((d) => d.id === activeDimId) ?? MEMORY_DIMENSIONS[0]!;

  return (
    <div className="min-h-screen bg-void text-starlight">
      {/* HERO: Kinetic Blank Canvas */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden pt-24 pb-16">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/chronos-vision.png')" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void/70 via-void/55 to-void"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-5xl gap-10 px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="space-y-6"
          >
            <p className="font-mono text-xs text-resonance">
              Chronos Lab · Graphical Memory
            </p>
            <h1 className="max-w-2xl font-display text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Creativity at the juncture of Mathematics, Systems, Neuroscience, and Music.
            </h1>
            <p className="max-w-[65ch] text-base leading-relaxed text-muted sm:text-lg">
              Not code first—a living observatory for the passage of time, coupled rhythms, and human memory.
              Explore how equations, neural traces, and musical cadence converge in space.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Tooltip content="Launch the interactive 2D/3D memory graph" hint="Louvain communities · Depth blend">
                <Link
                  href="/lab"
                  className="inline-flex items-center rounded-full bg-resonance px-5 py-2.5 text-sm font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
                >
                  Open Memory Lab
                </Link>
              </Tooltip>
              <Tooltip content="Read the personal testament and creative philosophy">
                <Link
                  href="/vision"
                  className="inline-flex items-center rounded-full border border-hairline bg-elevated/80 px-5 py-2.5 text-sm font-medium text-starlight backdrop-blur-md transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
                >
                  Read Vision
                </Link>
              </Tooltip>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRING, delay: 0.08 }}
            className="flex flex-col items-center rounded-xl border border-hairline bg-elevated/65 p-5 backdrop-blur-md"
          >
            <MiniConstellation activeId={activeDimId} onSelect={setActiveDimId} />
            <p className="mt-1 text-center font-mono text-xs text-muted">
              {activeDim.title} · {activeDim.sources} sources
            </p>
          </motion.div>
        </div>
      </section>

      {/* CHAPTER 1: The Multidimensional Confluence */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-20">
        <div className="max-w-[68ch] space-y-3">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            A multidimensional confluence of disparate worlds
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Select a discipline to see how it meets the passage of time inside Chronos Lab.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Disciplines">
          {CONFLUENCE_DISCIPLINES.map((item) => {
            const active = item.id === activeDiscipline.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveDisciplineId(item.id)}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                  active ? "text-void" : "border border-hairline text-muted hover:text-starlight"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="confluence-pill"
                    transition={SPRING}
                    className="absolute inset-0 rounded-full bg-neural"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeDiscipline.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING}
            className="mt-6 grid gap-6 rounded-xl border border-hairline bg-elevated p-6 sm:grid-cols-3"
          >
            <div className="sm:col-span-2">
              <h3 className="font-display text-lg font-medium text-starlight">{activeDiscipline.label}</h3>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-muted">{activeDiscipline.summary}</p>
            </div>
            <div className="space-y-3 border-t border-hairline pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
              <div>
                <span className="block font-mono text-xs text-resonance">Through time</span>
                <p className="mt-1 text-xs leading-relaxed text-starlight">{activeDiscipline.timeLens}</p>
              </div>
              <div>
                <span className="block font-mono text-xs text-neural">Grounded in</span>
                <p className="mt-1 font-mono text-xs text-muted">{activeDiscipline.anchor}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* CHAPTER 2: Six Visual Math Lenses */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[65ch] space-y-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Six representations of a living system
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              Mathematics becomes something you can orbit, slow down, and feel across interchangeable lenses.
            </p>
          </div>
          <Link
            href="/visual-math"
            className="rounded-full border border-hairline px-4 py-1.5 text-xs font-medium text-neural transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            Explore Visual Math
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
          <div className="flex flex-wrap gap-2 lg:flex-col" role="tablist" aria-label="Visual Math representations">
            {VISUAL_MATH_MODES.map((mode) => {
              const active = mode.id === activeMode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveModeId(mode.id)}
                  className={`relative flex items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                    active ? "text-starlight" : "border border-hairline text-muted hover:text-starlight"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="vmath-lens"
                      transition={SPRING}
                      className="absolute inset-0 rounded-xl border border-resonance/70 bg-elevated"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 font-display font-medium">{mode.name}</span>
                  <span className="relative z-10 hidden font-mono text-[11px] text-muted sm:inline">{mode.essence}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeMode.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={SPRING}
              className="flex flex-col justify-between rounded-xl border border-hairline bg-elevated p-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold">{activeMode.name}</h3>
                  <span className="rounded-full border border-hairline px-3 py-1 font-mono text-xs text-resonance">
                    {activeMode.status}
                  </span>
                </div>
                <p className="max-w-[65ch] text-base leading-relaxed text-muted">{activeMode.description}</p>
              </div>
              <div className="mt-8 rounded-xl border border-hairline bg-void/70 p-4">
                <span className="block font-mono text-xs text-muted">Mathematical core</span>
                <code className="mt-1 block font-mono text-sm text-neural">{activeMode.mathematics}</code>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* CHAPTER 3: Memory Atlas Digest */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Twelve dimensions of living memory
            </h2>
            <p className="max-w-[65ch] text-sm leading-relaxed text-muted sm:text-base">
              Drawn from the Memory Atlas corpus across neuroscience, oral tradition, sensory recall, and non-human systems.
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDim.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRING}
                className="rounded-xl border border-hairline bg-elevated p-5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-medium text-resonance">{activeDim.title}</h3>
                  <span className="font-mono text-xs text-muted">{activeDim.sources} sources</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-starlight">{activeDim.focus}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap gap-2">
            {MEMORY_DIMENSIONS.map((dim) => {
              const selected = dim.id === activeDim.id;
              return (
                <button
                  key={dim.id}
                  type="button"
                  onClick={() => setActiveDimId(dim.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                    selected
                      ? "border-resonance bg-resonance/15 text-resonance"
                      : "border-hairline bg-elevated text-muted hover:text-starlight"
                  }`}
                >
                  {dim.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CHAPTER 4: Human First (Vision Digest) */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-20">
        <div className="max-w-[70ch] space-y-4">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Creativity is a human extension of our world
          </h2>
          <p className="text-base leading-relaxed text-muted">
            Chronos Lab is built with respect for the irreplaceable first-person experience of Life—never transhumanism,
            always in service of protecting Earth, freeing ourselves from out-of-control capitalism and new Kings,
            and dancing in the streets with open hearts and active souls.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {VISION_TESTAMENT.map((item) => (
            <div key={item.name} className="rounded-xl border border-hairline bg-elevated p-5">
              <h3 className="font-display text-base font-medium text-resonance">{item.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.note}</p>
            </div>
          ))}
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-8 text-xs text-muted">
          <span>Peace and Love, World.</span>
          <div className="flex items-center gap-4">
            <Link href="/lab" className="text-neural hover:underline">
              Memory Lab
            </Link>
            <Link href="/vision" className="text-starlight hover:underline">
              Full Vision
            </Link>
          </div>
        </footer>
      </section>
    </div>
  );
}
