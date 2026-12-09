import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { CryptoAvalancheVisualiser } from "../components/CryptoAvalancheVisualiser";
import { CyberMetricsLab } from "../components/CyberMetricsLab";
import { FormulaMorph, type FormulaTranslation } from "../components/FormulaMorph";
import { LensToggle } from "../components/LensToggle";
import { useLens } from "../context/LensContext";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

type CyberInstrumentKey = "avalanche" | "flatlands" | "islands";

const FLATLANDS_TRANSLATION: FormulaTranslation = {
  formula: "R(t) = max(0, F(t) − M₃(t))",
  tokens: [
    { symbol: "F(t)", words: "live network traffic signal right now" },
    { symbol: "− M₃(t)", words: "minus rank-3 compressed memory of routine" },
    { symbol: "max(0, …)", words: "keeping only unexplained surprise" },
  ],
  plainMeaning:
    "What a network remembers becomes its calm seabed; traffic that does not fit stored routines rises off the flat chart as a glowing weather flare.",
  tangibleExample:
    "An attacker quietly working legacy servers triggers a positive meaning gap—and gated learning stops the baseline from being poisoned by the attack itself.",
};

const ISLANDS_TRANSLATION: FormulaTranslation = {
  formula: "∇u = ½(∇u + ∇uᵀ) [shear]  +  ½(∇u − ∇uᵀ) [spin]",
  tokens: [
    { symbol: "∇u", words: "how fast the defensive current bends" },
    { symbol: "½(∇u + ∇uᵀ)", words: "stretching and shearing traffic streams" },
    { symbol: "½(∇u − ∇uᵀ)", words: "eddies and wakes where slow probes hide" },
  ],
  plainMeaning:
    "Aiming defensive focus creates strong currents that pull threats through Sense, Triage, Reason, and Block—while eddies behind every jet reveal blind spots.",
  tangibleExample:
    "Every 300 ticks the simulation pauses at a human gate checkpoint, proving why an LLM must never set its own confidence threshold (the I18 invariant).",
};

const INSTRUMENTS: readonly {
  readonly id: CyberInstrumentKey;
  readonly label: string;
  readonly subtitle: string;
  readonly realLife: string;
  readonly mathematics: string;
  readonly embedUrl?: string;
}[] = [
  {
    id: "avalanche",
    label: "Cryptographic Avalanche",
    subtitle: "Live 64-round SHA-256 transformation",
    realLife: "Watch a real cryptographic hash scramble a message before your eyes—flipping one single bit turns the entire fingerprint upside down.",
    mathematics: "FIPS 180-4 SHA-256 compression trace quantifying Shannon diffusion and Strict Avalanche Criterion Hamming distance.",
  },
  {
    id: "flatlands",
    label: "Adversarial Flatlands",
    subtitle: "Rank-2 traffic tensors & meaning-gap flares",
    realLife: "A hydrographic chart of 40 hosts: remembered routine forms the seabed, while unexplained attacker currents rise off the page as flares.",
    mathematics: "Online rank-3 SVD memory baseline M with gated learning (α = 0.02) and positive residual tensor R = (F − M)_+.",
    embedUrl: "/instruments/adversarial-flatlands.html",
  },
  {
    id: "islands",
    label: "Defender Islands",
    subtitle: "Playable 2D fluid defence & human checkpoints",
    realLife: "Steer currents between defence stations (Sense, Triage, Reason, Block, Human Gate) to catch synthetic ATT&CK campaigns before they reach the core.",
    mathematics: "2D fluid velocity-gradient tensor ∇u (shear vs. spin) coupled to deterministic checkpoint hashing and interruptible agent gates.",
    embedUrl: "/instruments/defender-islands.html",
  },
];

export function CyberPage() {
  const { lens } = useLens();
  const [selectedId, setSelectedId] = useState<CyberInstrumentKey>("avalanche");
  const [fullscreen, setFullscreen] = useState(false);

  const selected = INSTRUMENTS.find((i) => i.id === selectedId) ?? INSTRUMENTS[0]!;

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full space-y-8">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-resonance">Cyber Observatory · Timing, Chaos & Defence</p>
            <LensToggle compact />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Complex Systems in Cyber Defence
          </h1>
          <p className="max-w-[68ch] text-sm leading-relaxed text-muted sm:text-base">
            Because modern cyber defence is won or lost in time, every Chronos instrument models timing, memory, and
            mixing—translating adversarial pressure into visual mathematics anyone can feel and test.
          </p>
        </motion.header>

        {/* Morphing instrument selector */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Cyber instruments">
          {INSTRUMENTS.map((inst) => {
            const active = inst.id === selected.id;
            return (
              <button
                key={inst.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(inst.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural sm:text-sm ${
                  active ? "text-void" : "border border-hairline text-muted hover:text-starlight"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cyber-instrument-pill"
                    transition={SPRING}
                    className="absolute inset-0 rounded-full bg-resonance"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{inst.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {selected.id === "avalanche" ? (
            <motion.div
              key="avalanche"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING}
            >
              <CryptoAvalancheVisualiser />
            </motion.div>
          ) : (
            <motion.section
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING}
              className="space-y-5 rounded-xl border border-hairline bg-elevated p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-[64ch] space-y-1">
                  <h2 className="font-display text-2xl font-semibold text-starlight">{selected.label}</h2>
                  <p className="text-xs font-mono text-resonance">{selected.subtitle}</p>
                  <p className="pt-1 text-sm leading-relaxed text-muted">
                    {lens === "real-life" ? selected.realLife : selected.mathematics}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFullscreen(true)}
                    className="rounded-full border border-hairline bg-void px-3.5 py-1.5 text-xs text-starlight transition-colors hover:border-neural"
                  >
                    Full screen
                  </button>
                  {selected.embedUrl && (
                    <a
                      href={selected.embedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-hairline bg-void px-3.5 py-1.5 text-xs text-neural transition-colors hover:border-neural"
                    >
                      Open standalone
                    </a>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-hairline bg-void">
                <iframe
                  src={selected.embedUrl}
                  title={selected.label}
                  className="h-[72vh] w-full border-0"
                  sandbox="allow-scripts allow-same-origin"
                />
              </div>

              <CyberMetricsLab mode={selected.id === "flatlands" ? "flatlands" : "islands"} />

              <FormulaMorph
                translation={selected.id === "flatlands" ? FLATLANDS_TRANSLATION : ISLANDS_TRANSLATION}
                label="Underlying mathematics (src/mathematics/cyber-metrics.ts)"
              />
            </motion.section>
          )}
        </AnimatePresence>

        {/* Full-screen modal for embedded instruments */}
        <AnimatePresence>
          {fullscreen && selected.embedUrl && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex flex-col bg-void/96 p-4 backdrop-blur-md"
              role="dialog"
              aria-modal="true"
              aria-label={`${selected.label} full-screen simulation`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-resonance">{selected.label}</h3>
                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  className="rounded-full border border-hairline bg-elevated px-4 py-1.5 text-xs text-starlight transition-colors hover:border-neural"
                >
                  Close (Esc)
                </button>
              </div>
              <iframe
                src={selected.embedUrl}
                title={`${selected.label} full screen`}
                className="min-h-0 w-full flex-1 rounded-xl border border-hairline bg-void"
                sandbox="allow-scripts allow-same-origin"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
