import { AnimatePresence, motion } from "framer-motion";
import { Link } from "wouter";
import { LensToggle } from "../components/LensToggle";
import { useLens } from "../context/LensContext";
import { VISION_TESTAMENT } from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function VisionPage() {
  const { lens } = useLens();

  return (
    <div className="px-6 py-8 text-starlight sm:px-8 sm:py-10">
      <article className="mx-auto max-w-4xl space-y-8">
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

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-sm text-muted">
          <span>Contemplative mathematics and the seven instrument rules live in Philosophy.</span>
          <Link
            href="/philosophy"
            className="rounded-full border border-hairline bg-elevated px-4 py-2 text-xs font-medium text-starlight transition-colors hover:border-resonance"
          >
            Open Philosophy
          </Link>
        </div>
      </article>
    </div>
  );
}
