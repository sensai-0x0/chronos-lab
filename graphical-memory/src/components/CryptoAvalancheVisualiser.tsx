import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useLens } from "../context/LensContext";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import {
  compareAvalanche,
  flipOneBitInText,
  sha256Trace,
  wordsToBits,
} from "../mathematics/crypto-avalanche";
import { FormulaMorph, type FormulaTranslation } from "./FormulaMorph";

const PRESETS = [
  "Peace and Love, World.",
  "Chronos Lab",
  "abc",
  "Edge of chaos",
] as const;

const SHA256_TRANSLATION: FormulaTranslation = {
  formula: "T₁ = h + Σ₁(e) + Ch(e,f,g) + Kᵢ + Wᵢ   |   T₂ = Σ₀(a) + Maj(a,b,c)",
  tokens: [
    { symbol: "Σ₀, Σ₁", words: "bitwise rotations scrambling every column" },
    { symbol: "Ch(e,f,g)", words: "choice gate routing bits non-linearly" },
    { symbol: "Maj(a,b,c)", words: "majority vote folding three lanes together" },
    { symbol: "+ Kᵢ + Wᵢ", words: "mixing prime cube-root constants and your message" },
  ],
  plainMeaning:
    "Each of the 64 rounds folds and rotates your message into an 8-word state so thoroughly that changing one single bit triggers a chain reaction flipping half of the entire fingerprint.",
  tangibleExample:
    "Like dropping a single grain of dye into a turbulent eddy: within ten turns, you can no longer tell where the drop landed—yet the exact same drop always paints the exact same swirling fingerprint.",
};

const CHECKPOINTS: Readonly<Record<number, { readonly title: string; readonly realLife: string; readonly mathematics: string }>> = {
  16: {
    title: "Round 16 · First quarter-mix",
    realLife: "The single flipped bit has now rippled across multiple 32-bit lanes—early structure is dissolving.",
    mathematics: "16 rounds of Ch/Maj/Σ₀/Σ₁ complete; message schedule words W₀..W₁₅ have entered the state.",
  },
  32: {
    title: "Round 32 · Halfway diffusion",
    realLife: "Halfway through compression: the twin messages already look nearly unrelated.",
    mathematics: "Expanded schedule W₁₆..W₃₁ active; Hamming distance approaches ~50% Strict Avalanche equilibrium.",
  },
  48: {
    title: "Round 48 · Avalanche saturation",
    realLife: "Any remaining trace of the original difference is thoroughly scrambled across all 256 bits.",
    mathematics: "Three-quarter compression complete; local bit-level correlations are statistically indistinguishable from noise.",
  },
  64: {
    title: "Round 64 · Final 256-bit digest",
    realLife: "Compression finishes by adding the starting fingerprint back in—locking a one-way seal.",
    mathematics: "Davies–Meyer feed-forward (H⁽ⁱ⁾ = H⁽ⁱ⁻¹⁾ + state) produces the final 256-bit FIPS 180-4 digest.",
  },
};

export function CryptoAvalancheVisualiser() {
  const { lens } = useLens();
  const reducedMotion = useReducedMotion();

  const [input, setInput] = useState("Peace and Love, World.");
  const [round, setRound] = useState(64);
  const [playing, setPlaying] = useState(!reducedMotion);
  const [speed, setSpeed] = useState(1.0);
  const [autoHalt, setAutoHalt] = useState(true);
  const [haltedAt, setHaltedAt] = useState<number | null>(null);

  const twin = useMemo(() => flipOneBitInText(input), [input]);
  const traceA = useMemo(() => sha256Trace(input), [input]);
  const traceB = useMemo(() => sha256Trace(twin), [twin]);
  const comparison = useMemo(() => compareAvalanche(traceA, traceB), [traceA, traceB]);

  // Animate rounds 0 → 64 when playing or when input changes
  useEffect(() => {
    if (reducedMotion) {
      setRound(64);
      setPlaying(false);
      setHaltedAt(null);
      return;
    }
    setRound(0);
    setHaltedAt(null);
    setPlaying(true);
  }, [input, reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    const intervalMs = Math.max(20, Math.round(72 / speed));
    const timer = window.setInterval(() => {
      setRound((r) => {
        const next = r + 1;
        if (next >= 64) {
          setPlaying(false);
          if (autoHalt) setHaltedAt(64);
          return 64;
        }
        if (autoHalt && CHECKPOINTS[next]) {
          setPlaying(false);
          setHaltedAt(next);
        }
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, speed, autoHalt]);

  const wordsA = round === 64 ? traceA.digestWords : (traceA.rounds[round] ?? traceA.digestWords);
  const wordsB = round === 64 ? traceB.digestWords : (traceB.rounds[round] ?? traceB.digestWords);
  const bitsA = useMemo(() => wordsToBits(wordsA), [wordsA]);
  const bitsB = useMemo(() => wordsToBits(wordsB), [wordsB]);

  const currentHamming =
    round === 64 ? comparison.finalHamming : (comparison.roundHamming[round] ?? 0);
  const currentPct = ((currentHamming / 256) * 100).toFixed(1);

  const curvePath = useMemo(() => {
    const pts = [...comparison.roundHamming.slice(0, 64), comparison.finalHamming];
    return pts
      .map((val, idx) => {
        const x = 10 + (idx / Math.max(1, pts.length - 1)) * 340;
        const y = 72 - (val / 256) * 62;
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [comparison]);

  return (
    <div className="space-y-5 rounded-xl border border-hairline bg-elevated p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-[64ch] space-y-1.5">
          <p className="font-mono text-xs text-resonance">Complex systems · Engineered discrete chaos</p>
          <h2 className="font-display text-2xl font-semibold">Live SHA-256 Avalanche Chamber</h2>
          <p className="text-sm leading-relaxed text-muted">
            {lens === "real-life"
              ? "Type any phrase and watch a real cryptographic hash fold it through 64 rounds. On the right, we flip just ONE bit—watch a microscopic change cascade until half of all 256 bits invert."
              : "FIPS 180-4 SHA-256 compression trace (64 rounds). Comparing H(m) against H(m ⊕ 1) illustrates Shannon's Confusion & Diffusion and the Strict Avalanche Criterion (~50% Hamming distance)—the discrete analogue of a positive Lyapunov exponent."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoHalt((v) => !v)}
            aria-pressed={autoHalt}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              autoHalt
                ? "border-neural bg-neural/15 text-neural"
                : "border-hairline bg-void text-muted hover:text-starlight"
            }`}
          >
            Milestone halts: {autoHalt ? "On" : "Off"}
          </button>
          <button
            type="button"
            onClick={() => {
              setHaltedAt(null);
              setRound(0);
              setPlaying(true);
            }}
            className="rounded-full border border-hairline bg-void px-3.5 py-1.5 text-xs text-resonance transition-colors hover:border-resonance"
          >
            Replay 64 rounds
          </button>
          <button
            type="button"
            onClick={() => {
              if (round >= 64) setRound(0);
              setHaltedAt(null);
              setPlaying((p) => !p);
            }}
            className="rounded-full border border-hairline bg-void px-3.5 py-1.5 text-xs text-starlight transition-colors hover:border-neural"
          >
            {playing ? "Pause" : haltedAt !== null && round < 64 ? "Continue" : "Play"}
          </button>
        </div>
      </div>

      {/* Clear 3-step directions */}
      <ol className="grid gap-2 rounded-xl border border-hairline bg-void/60 p-3 text-xs text-muted sm:grid-cols-3">
        <li className="flex items-start gap-2">
          <span className="font-mono text-resonance">1.</span>
          <span>Type a phrase or pick a preset below to hash it live.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="font-mono text-resonance">2.</span>
          <span>Adjust speed or pause at rounds 16, 32, 48, and 64 to read each stage.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="font-mono text-resonance">3.</span>
          <span>Compare the 1-bit twin on the right to watch ~50% of bits invert.</span>
        </li>
      </ol>

      {/* Checkpoint halt notification */}
      <AnimatePresence>
        {haltedAt !== null && CHECKPOINTS[haltedAt] && (
          <motion.div
            key={`halt-${haltedAt}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-resonance/50 bg-resonance/10 px-4 py-3 text-xs"
          >
            <div className="max-w-[66ch] space-y-0.5">
              <p className="font-mono font-semibold text-resonance">{CHECKPOINTS[haltedAt]!.title}</p>
              <p className="text-starlight/90">
                {lens === "real-life" ? CHECKPOINTS[haltedAt]!.realLife : CHECKPOINTS[haltedAt]!.mathematics}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {haltedAt < 64 ? (
                <button
                  type="button"
                  onClick={() => {
                    setHaltedAt(null);
                    setPlaying(true);
                  }}
                  className="rounded-full bg-resonance px-3.5 py-1.5 text-xs font-medium text-void transition-transform hover:scale-[1.02]"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setHaltedAt(null)}
                  className="rounded-full border border-hairline bg-void px-3 py-1 text-xs text-muted hover:text-starlight"
                >
                  Dismiss
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Input + Presets */}
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="space-y-1.5">
          <label htmlFor="crypto-input" className="block font-mono text-[11px] text-muted">
            Live message (twin flips 1 bit in the final character: &ldquo;{twin}&rdquo;)
          </label>
          <input
            id="crypto-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-hairline bg-void px-3.5 py-2 font-mono text-sm text-starlight focus:border-neural focus:outline-none"
            placeholder="Type anything to hash live..."
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setInput(p)}
              className="rounded-full border border-hairline bg-void/70 px-3 py-1.5 text-[11px] text-muted transition-colors hover:border-neural hover:text-starlight"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Round scrubber + Speed slider + Measured truth telemetry */}
      <div className="grid gap-4 rounded-xl border border-hairline bg-void/80 p-4 lg:grid-cols-[1fr_180px_auto] lg:items-center">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <label htmlFor="sha-round" className="text-muted">
              Compression round
            </label>
            <span className="text-neural">
              Round {round} / 64 {round === 64 ? "(Final digest)" : ""}
            </span>
          </div>
          <input
            id="sha-round"
            type="range"
            min={0}
            max={64}
            step={1}
            value={round}
            onChange={(e) => {
              setPlaying(false);
              setHaltedAt(null);
              setRound(e.currentTarget.valueAsNumber);
            }}
            className="w-full accent-resonance"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <label htmlFor="sha-speed" className="text-muted">
              Speed
            </label>
            <output htmlFor="sha-speed" className="text-resonance">
              {speed.toFixed(2)}×
            </output>
          </div>
          <input
            id="sha-speed"
            type="range"
            min={0.25}
            max={3.0}
            step={0.25}
            value={speed}
            onChange={(e) => setSpeed(e.currentTarget.valueAsNumber)}
            className="w-full accent-neural"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-hairline pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
          <div>
            <span className="block font-mono text-[10px] text-muted">Hamming distance</span>
            <span className="font-mono text-xl font-semibold tabular-nums text-resonance">
              {currentHamming} <span className="text-xs text-muted">/ 256 bits</span>
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] text-muted">Avalanche</span>
            <span className="font-mono text-xl font-semibold tabular-nums text-neural">{currentPct}%</span>
          </div>
        </div>
      </div>

      {/* Side-by-side 16x16 (256-bit) state grids + Diffusion curve */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-hairline bg-void p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
            <span className="text-neural">Original state (256 bits)</span>
            <span className="text-muted">16×16</span>
          </div>
          <div className="grid grid-cols-16 gap-0.5" role="img" aria-label="Original 256-bit SHA-256 state matrix">
            {Array.from(bitsA).map((bit, idx) => (
              <span
                key={`a-${idx}`}
                className={`aspect-square rounded-[2px] ${
                  bit ? "bg-neural/85" : "bg-elevated"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-void p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
            <span className="text-resonance">1-bit flipped diff (gold = flipped)</span>
            <span className="text-muted">{currentHamming} Δ</span>
          </div>
          <div className="grid grid-cols-16 gap-0.5" role="img" aria-label="1-bit flipped SHA-256 difference matrix">
            {Array.from(bitsB).map((bit, idx) => {
              const differs = bit !== bitsA[idx];
              return (
                <span
                  key={`b-${idx}`}
                  className={`aspect-square rounded-[2px] transition-colors ${
                    differs
                      ? "bg-resonance shadow-[0_0_6px_rgba(230,168,76,0.65)]"
                      : bit
                        ? "bg-neural/35"
                        : "bg-elevated"
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-hairline bg-void p-3.5">
          <div>
            <span className="block font-mono text-[11px] text-muted">Avalanche diffusion (Rounds 0 → 64)</span>
            <svg viewBox="0 0 360 82" className="mt-2 h-24 w-full" role="img" aria-label="Round-by-round Hamming distance">
              <line x1="10" y1="41" x2="350" y2="41" stroke="#1E2433" strokeDasharray="3 4" />
              <path d={curvePath} fill="none" stroke="#E6A84C" strokeWidth="2" />
              <circle
                cx={10 + (round / 64) * 340}
                cy={72 - (currentHamming / 256) * 62}
                r="4"
                fill="#38BDF8"
              />
            </svg>
            <p className="font-mono text-[10px] text-muted">Dashed line = 50% ideal chaos (128 bits)</p>
          </div>

          <div className="mt-3 space-y-1 border-t border-hairline pt-2.5 font-mono text-[10px]">
            <span className="block text-muted">Final SHA-256 fingerprint (original)</span>
            <code className="block break-all text-neural">{traceA.hex}</code>
            <span className="block pt-1 text-muted">Final SHA-256 fingerprint (1-bit twin)</span>
            <code className="block break-all text-resonance">{traceB.hex}</code>
          </div>
        </div>
      </div>

      <FormulaMorph translation={SHA256_TRANSLATION} label="SHA-256 round mathematics (src/mathematics/crypto-avalanche.ts)" />
    </div>
  );
}
