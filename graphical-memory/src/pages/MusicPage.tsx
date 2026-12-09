import { motion } from "framer-motion";
import { FormulaMorph } from "../components/FormulaMorph";
import { LensToggle } from "../components/LensToggle";
import { Oscilloscope } from "../components/Oscilloscope";
import { useLens } from "../context/LensContext";
import { HARMONIC_WAVE_TRANSLATION } from "../data/chronos-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export function MusicPage() {
  const { lens } = useLens();

  return (
    <div className="min-h-screen bg-void px-6 pt-20 pb-16 text-starlight">
      <div className="mx-auto max-w-4xl space-y-10">
        <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-resonance">Music🎶 · Resonance & Bliss</p>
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
      </div>
    </div>
  );
}
