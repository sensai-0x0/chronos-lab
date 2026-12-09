import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useState } from "react";
import { Link } from "wouter";
import { FormulaMorph } from "../components/FormulaMorph";
import { HomeLensModal } from "../components/HomeLensModal";
import { LensToggle } from "../components/LensToggle";
import { MiniConstellation } from "../components/MiniConstellation";
import { RegimeMap } from "../components/RegimeMap";
import { TemporalRecallArc } from "../components/TemporalRecallArc";
import { Tooltip } from "../components/Tooltip";
import { VisualMathCanvas } from "../components/VisualMathCanvas";
import { useLens } from "../context/LensContext";
import {
  CONFLUENCE_DISCIPLINES,
  MEMORY_DIMENSIONS,
  VISION_TESTAMENT,
  VISUAL_MATH_MODES,
} from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;
const HOME_MODAL_KEY = "chronos-home-lens-intro-seen";

export function HomePage() {
  const { lens } = useLens();
  const [activeDisciplineId, setActiveDisciplineId] = useState("mathematics");
  const [activeModeId, setActiveModeId] = useState(VISUAL_MATH_MODES[0]!.id);
  const [activeDimId, setActiveDimId] = useState("systems-of-memory");
  const [tempo, setTempo] = useState(1.0);
  const [introOpen, setIntroOpen] = useState(() => {
    try {
      return window.localStorage.getItem(HOME_MODAL_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const closeIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      window.localStorage.setItem(HOME_MODAL_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const activeDiscipline = CONFLUENCE_DISCIPLINES.find((d) => d.id === activeDisciplineId) ?? CONFLUENCE_DISCIPLINES[0]!;
  const activeMode = VISUAL_MATH_MODES.find((m) => m.id === activeModeId) ?? VISUAL_MATH_MODES[0]!;
  const activeDim = MEMORY_DIMENSIONS.find((d) => d.id === activeDimId) ?? MEMORY_DIMENSIONS[0]!;

  return (
    <div className="min-h-screen bg-void text-starlight">
      <HomeLensModal open={introOpen} onClose={closeIntro} />

      {/* HERO: Kinetic Blank Canvas (MacBook-proportioned) */}
      <section className="relative flex min-h-[82vh] items-center overflow-hidden pt-20 pb-12">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/chronos-vision.png')" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void/70 via-void/55 to-void"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-5xl gap-8 px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="space-y-4"
          >
            <p className="font-mono text-xs text-resonance">
              Chronos Lab · Graphical Memory
            </p>
            <h1 className="max-w-xl font-display text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-[42px]">
              Creativity at the juncture of Mathematics, Systems, Neuroscience, and Music.
            </h1>
            <p className="max-w-[60ch] text-sm leading-relaxed text-muted sm:text-base">
              Not code first—a living observatory for the passage of time, coupled rhythms, and human memory.
              Explore how equations, neural traces, and musical cadence converge in space.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Tooltip content="Launch the interactive 2D/3D neural memory graph" hint="Point-cloud brain · Camera bank">
                <Link
                  href="/lab"
                  className="inline-flex items-center rounded-full bg-resonance px-4 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural sm:text-sm"
                >
                  Open Memory Lab
                </Link>
              </Tooltip>
              <Tooltip content="Experience the interactive sine-wave oscilloscope" hint="110 Hz – 1760 Hz · Sound on/off">
                <Link
                  href="/music"
                  className="inline-flex items-center rounded-full border border-neural/60 bg-elevated/80 px-4 py-2 text-xs font-medium text-starlight backdrop-blur-md transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural sm:text-sm"
                >
                  Music🎶
                </Link>
              </Tooltip>
              <button
                type="button"
                onClick={() => setIntroOpen(true)}
                className="inline-flex items-center rounded-full border border-hairline bg-elevated/80 px-4 py-2 text-xs font-medium text-muted backdrop-blur-md transition-colors hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                How to read this site
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRING, delay: 0.08 }}
            className="flex flex-col items-center rounded-xl border border-hairline bg-elevated/70 p-5 backdrop-blur-md"
          >
            <MiniConstellation activeId={activeDimId} tempo={tempo} onSelect={setActiveDimId} />
            <p className="mt-1 text-center font-mono text-xs text-starlight">
              {activeDim.title} · <span className="text-muted">{activeDim.sources} sources</span>
            </p>
            <div className="mt-4 w-full max-w-xs border-t border-hairline pt-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                <label htmlFor="constellation-tempo">Systems of memory tempo</label>
                <output htmlFor="constellation-tempo" className="text-resonance">
                  {tempo.toFixed(1)}× ({Math.round(tempo * 60)} bpm)
                </output>
              </div>
              <input
                id="constellation-tempo"
                type="range"
                min={0.2}
                max={3.0}
                step={0.1}
                value={tempo}
                onChange={(e) => setTempo(e.currentTarget.valueAsNumber)}
                className="mt-1.5 w-full accent-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* CHAPTER 1: The Multidimensional Confluence */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[65ch] space-y-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              A multidimensional confluence of disparate worlds
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              Select a discipline to see how it meets the passage of time inside Chronos Lab.
            </p>
          </div>
          <LensToggle compact />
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
            key={`${activeDiscipline.id}-${lens}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING}
            className="mt-6 grid gap-6 rounded-xl border border-hairline bg-elevated p-6 sm:grid-cols-3"
          >
            <div className="sm:col-span-2">
              <h3 className="font-display text-lg font-medium text-starlight">{activeDiscipline.label}</h3>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-muted">
                {lens === "real-life" ? activeDiscipline.realLife : activeDiscipline.mathematics}
              </p>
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

      {/* CHAPTER 1B: Founding Direction — Order, Edge of Chaos, Chaos + Glossary */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-16">
        <RegimeMap />
      </section>

      {/* CHAPTER 2: Six Visual Math Lenses (Interactive Inline Canvas + FormulaMorph) */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[65ch] space-y-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Six representations of a living system
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              Click any representation to open its live interactive canvas—or translate the symbols below into plain words.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <LensToggle compact />
            <Link
              href="/visual-math"
              className="rounded-full border border-hairline px-4 py-1.5 text-xs font-medium text-neural transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
            >
              Visual Math view
            </Link>
          </div>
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
              className="space-y-5 rounded-xl border border-hairline bg-elevated p-6"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold">{activeMode.name}</h3>
                  <span className="rounded-full border border-hairline px-3 py-1 font-mono text-xs text-resonance">
                    {activeMode.status}
                  </span>
                </div>
                <p className="max-w-[65ch] text-sm leading-relaxed text-muted sm:text-base">
                  {lens === "real-life" ? activeMode.realLife : activeMode.mathematics}
                </p>
              </div>

              <VisualMathCanvas mode={activeMode.id} title={activeMode.name} />

              <FormulaMorph translation={activeMode.translation} />
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* CHAPTER 3: Additional Representation of Memory — Temporal Recall Arc */}
      <section className="mx-auto max-w-5xl border-t border-hairline px-6 py-20">
        <TemporalRecallArc />
      </section>

      {/* CHAPTER 4: Memory Atlas Digest */}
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

      {/* CHAPTER 5: Human First (Vision Digest) */}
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
            <Link href="/music" className="text-resonance hover:underline">
              Music🎶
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
