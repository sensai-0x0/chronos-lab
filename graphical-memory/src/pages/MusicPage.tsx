import { motion } from "framer-motion";
import { Link } from "wouter";
import { FormulaMorph } from "../components/FormulaMorph";
import { LensToggle } from "../components/LensToggle";
import { Oscilloscope } from "../components/Oscilloscope";
import { useLens } from "../context/LensContext";
import { HARMONIC_WAVE_TRANSLATION } from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function MusicPage() {
  const { lens } = useLens();

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full space-y-10">
        <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-resonance">Music · Resonance & Bliss</p>
            <LensToggle compact />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            An Ode to the Human Mind in Music
          </h1>
          <div className="max-w-[68ch] space-y-3 text-base leading-relaxed text-muted">
            <p className="text-starlight/90">
              Before we ever named a frequency or drew a sine curve, music was already moving through our bones.
              A single sustained note can quiet a racing mind; a familiar harmony can unlock a decade of memory in a breath.
            </p>
            <p>
              {lens === "real-life"
                ? "When you hear a pure tone rise, air is simply breathing in smooth circles against your eardrum—and your brain translates that invisible geometry into warmth, longing, and bliss."
                : "Auditory perception maps logarithmic frequency ratios (2ⁿ) onto linear octaves via cochlear tonotopy; every point on the slider below pairs pure trigonometry in acoustics.ts with a live Web Audio sine oscillator."}
            </p>
          </div>
        </motion.header>

        <Oscilloscope />

        <FormulaMorph
          translation={HARMONIC_WAVE_TRANSLATION}
          label="Pure sine wave mathematics (src/mathematics/acoustics.ts)"
        />

        {/* Cognitive convergence fun fact + 300 Years reference */}
        <div className="grid gap-4 sm:grid-cols-2">
          <aside className="rounded-xl border border-resonance/35 bg-elevated p-5 space-y-2">
            <p className="font-mono text-[11px] text-resonance">Cognitive convergence</p>
            <h2 className="font-display text-lg font-semibold text-starlight">
              Uniquely human across every cognitive element
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Humans are the only known creatures to experience music so fully across our distinct cognitive elements—binding
              auditory pitch, cerebellar motor timing, hippocampal episodic memory, prefrontal prediction, and emotional reward
              into one unified phenomenon.
            </p>
          </aside>

          <div className="flex flex-col justify-between rounded-xl border border-hairline bg-elevated p-5 space-y-4">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] text-neural">Evolutionary timeline · 1738–2022</p>
              <h2 className="font-display text-lg font-semibold text-starlight">
                Music over 300 Years
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Trace how musical motifs, harmonic idioms, and rhythmic transformations evolved across three centuries in an
                interactive 3D lineage graph.
              </p>
            </div>
            <div>
              <Link
                href="/journey"
                className="inline-flex items-center rounded-full bg-neural px-4 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                Explore 300 Years view
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
