import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { LensToggle } from "../components/LensToggle";
import { useLens } from "../context/LensContext";
import { MEMORY_DIMENSIONS, VISION_TESTAMENT } from "../data/chronos-content";
import { SEVEN_PRINCIPLES, WONDER_REFLECTIONS } from "../data/founding-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function VisionPage() {
  const { lens } = useLens();
  const [selectedDimId, setSelectedDimId] = useState("systems-of-memory");
  const selectedDim = MEMORY_DIMENSIONS.find((d) => d.id === selectedDimId) ?? MEMORY_DIMENSIONS[0]!;

  return (
    <div className="min-h-screen bg-void px-6 pt-20 pb-16 text-starlight">
      <article className="mx-auto max-w-[70ch] space-y-8">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-resonance">vision/VISION.md</p>
            <LensToggle compact />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Vision — Chronos Lab
          </h1>
          <img
            src="/chronos-vision.png"
            alt="Father and daughter standing beneath luminous golden attractors and harmonic wave ribbons"
            className="w-full rounded-xl border border-hairline object-cover"
          />
        </motion.header>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold sm:text-2xl">
            A Testament to the Beautiful Things in the World
          </h2>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {VISION_TESTAMENT.map((item) => (
              <div key={item.name} className="rounded-xl border border-hairline bg-elevated p-4">
                <h3 className="font-display text-base font-medium text-resonance">{item.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-hairline pt-7 text-sm leading-relaxed text-starlight/90 sm:text-base">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-starlight sm:text-2xl">Vision Statement</h2>
            <LensToggle compact />
          </div>

          <AnimatePresence mode="wait">
            {lens === "real-life" ? (
              <motion.div
                key="vision-real"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRING}
                className="space-y-4"
              >
                <p>
                  <strong>Chronos Lab</strong> exists at the juncture of technology and the creative arts. Creativity is a
                  human extension of our world—an act of presence, curiosity, and care.
                </p>
                <p>
                  I am not an advocate for transhumanism. I believe the <strong>first-person experience of Life</strong> is
                  unique, irreducibly special, and not something to be engineered away or outsourced. Technology should serve
                  lived human experience, never diminish it.
                </p>
                <p>
                  We have a responsibility to <strong>protect our Earth</strong> and to{" "}
                  <strong>free ourselves from the burden of out-of-control capitalism</strong>—a system that has concentrated
                  power and created new Kings at the expense of people and planet. And if we can&apos;t steer the ship onto
                  course, then we may as well go down dancing in the streets: together, with open hearts and active souls.
                </p>
                <p>
                  My focus in my work is technology-based, and it is also where I feel most creative. Chronos Lab is an
                  expression of that belief—that rigorous engineering, mathematics, neuroscience, music, and real-time systems
                  can be instruments of beauty, exploration, and human connection.
                </p>
                <p className="font-display text-lg font-medium text-resonance">Peace and Love, World.</p>
              </motion.div>
            ) : (
              <motion.div
                key="vision-math-gag"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRING}
                className="space-y-4 rounded-xl border border-hairline bg-elevated/70 p-5 font-mono text-xs leading-relaxed text-muted sm:text-sm"
              >
                <p className="text-neural">
                  Blah blah blah blah blah blah blah blah. Blah blah blah blah blah blah blah blah.
                </p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et
                  dolore magna aliqua. Blah blah blah blah blah blah blah blah—ut enim ad minim veniam, quis nostrud
                  exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>
                <p>
                  Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                  Blah blah blah blah blah blah blah blah. Excepteur sint occaecat cupidatat non proident, sunt in culpa
                  qui officia deserunt mollit anim id est laborum.
                </p>
                <p className="text-resonance">
                  (Switch back to &ldquo;In real life&rdquo;—some things aren&apos;t meant to be reduced to equations.)
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <section className="space-y-4 border-t border-hairline pt-7">
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-neural">Chronos Lab founding principles</p>
            <h2 className="font-display text-xl font-semibold sm:text-2xl">Seven rules for honest instruments</h2>
          </div>
          <div className="grid gap-3">
            {SEVEN_PRINCIPLES.map((p) => (
              <div key={p.number} className="flex gap-3.5 rounded-xl border border-hairline bg-elevated p-4">
                <span className="font-mono text-xs text-resonance">{p.number}</span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-starlight">{p.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{p.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-hairline pt-7">
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-resonance">Wonder Gallery · Breathe in for four, out for six</p>
            <h2 className="font-display text-xl font-semibold sm:text-2xl">Contemplative mathematics</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {WONDER_REFLECTIONS.map((w) => (
              <div key={w.title} className="flex flex-col justify-between rounded-xl border border-hairline bg-elevated p-4">
                <div>
                  <h3 className="font-display text-sm font-medium text-starlight">{w.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{w.phenomenon}</p>
                </div>
                <p className="mt-3 border-t border-hairline pt-2.5 text-xs italic text-resonance">
                  &ldquo;{w.question}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-hairline pt-7">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold sm:text-2xl">The Memory Atlas (12 Dimensions)</h2>
            <p className="text-sm leading-relaxed text-muted">
              Through the passage of time, memory is never static. Explore the twelve research dimensions connecting
              neuroscience, culture, and non-human systems.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {MEMORY_DIMENSIONS.map((dim) => {
              const active = dim.id === selectedDim.id;
              return (
                <button
                  key={dim.id}
                  type="button"
                  onClick={() => setSelectedDimId(dim.id)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                    active
                      ? "border-neural bg-neural/15 text-neural"
                      : "border-hairline bg-elevated text-muted hover:text-starlight"
                  }`}
                >
                  {dim.title}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-hairline bg-elevated p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-medium text-starlight">{selectedDim.title}</h3>
              <span className="font-mono text-xs text-resonance">{selectedDim.sources} sources</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{selectedDim.focus}</p>
          </div>
        </section>
      </article>
    </div>
  );
}
