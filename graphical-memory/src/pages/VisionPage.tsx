import { motion } from "framer-motion";
import { useState } from "react";
import { MEMORY_DIMENSIONS, VISION_TESTAMENT } from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function VisionPage() {
  const [selectedDimId, setSelectedDimId] = useState("systems-of-memory");
  const selectedDim = MEMORY_DIMENSIONS.find((d) => d.id === selectedDimId) ?? MEMORY_DIMENSIONS[0]!;

  return (
    <div className="min-h-screen bg-void px-6 pt-28 pb-20 text-starlight">
      <article className="mx-auto max-w-[72ch] space-y-10">
        <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-5">
          <p className="font-mono text-xs text-resonance">vision/VISION.md</p>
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
          <h2 className="font-display text-2xl font-semibold">A Testament to the Beautiful Things in the World</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {VISION_TESTAMENT.map((item) => (
              <div key={item.name} className="rounded-xl border border-hairline bg-elevated p-5">
                <h3 className="font-display text-base font-medium text-resonance">{item.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-hairline pt-8 text-base leading-relaxed text-starlight/90">
          <h2 className="font-display text-2xl font-semibold text-starlight">Vision Statement</h2>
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
        </section>

        <section className="space-y-5 border-t border-hairline pt-8">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold">The Memory Atlas (12 Dimensions)</h2>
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
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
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

          <div className="rounded-xl border border-hairline bg-elevated p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-medium text-starlight">{selectedDim.title}</h3>
              <span className="font-mono text-xs text-resonance">{selectedDim.sources} sources</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{selectedDim.focus}</p>
          </div>
        </section>
      </article>
    </div>
  );
}
