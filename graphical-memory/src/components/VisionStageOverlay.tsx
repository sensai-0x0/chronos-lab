import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

interface VisionStageOverlayProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const VISION_QUOTES = [
  {
    pos: "top-20 left-16",
    title: "First-Person Life",
    text: "The first-person experience of Life is irreducibly special—technology must serve human presence, never replace it.",
  },
  {
    pos: "top-20 right-10",
    title: "Science, Technology & Art",
    text: "Mathematics, neuroscience, music, and real-time systems converge here as instruments of beauty and wonder.",
  },
  {
    pos: "bottom-24 left-16",
    title: "Protect Our Earth",
    text: "We share a responsibility to protect our living planet and build honest tools worthy of the world we inhabit.",
  },
  {
    pos: "bottom-24 right-10",
    title: "Dance in the Streets United",
    text: "We strongly believe that we know enough biology to dance on the streets united… and just because we're alive!",
  },
] as const;

type CyclePhase = "constellation" | "focus";

/**
 * Full-screen Vision display: peripheral quote tags fade out while the active
 * quote disappears from its outer tag and fades in at the centre.
 */
export function VisionStageOverlay({ open, onClose }: VisionStageOverlayProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [cyclePhase, setCyclePhase] = useState<CyclePhase>("focus");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!open) return;
    setActiveIdx(0);
    setCyclePhase("focus");
  }, [open]);

  useEffect(() => {
    if (!open || paused) return;
    const delayMs = cyclePhase === "focus" ? 5200 : 1200;
    const timer = window.setTimeout(() => {
      if (cyclePhase === "focus") {
        setCyclePhase("constellation");
      } else {
        setActiveIdx((i) => (i + 1) % VISION_QUOTES.length);
        setCyclePhase("focus");
      }
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [open, paused, cyclePhase]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") {
        setActiveIdx((i) => (i + 1) % VISION_QUOTES.length);
        setCyclePhase("focus");
      } else if (e.key === "ArrowLeft") {
        setActiveIdx((i) => (i - 1 + VISION_QUOTES.length) % VISION_QUOTES.length);
        setCyclePhase("focus");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const focused = VISION_QUOTES[activeIdx]!;
  const isFocusing = cyclePhase === "focus";

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-6"
          aria-label="Chronos Lab Vision"
        >
          <div className="pointer-events-auto fixed top-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#ffd43b]/35 bg-elevated/80 px-4 py-1.5 backdrop-blur-md">
            <span className="font-mono text-[11px] text-[#ffd43b]">Chronos Lab · Vision</span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="rounded-full border border-hairline bg-void/60 px-2.5 py-0.5 text-[11px] text-starlight/80 hover:border-[#ffd43b]"
            >
              {paused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#ffd43b] px-3 py-1 text-[11px] font-semibold text-void"
            >
              Return to Attractor
            </button>
          </div>

          {/* Central artwork softly dims & blurs while a quote takes the centre */}
          <motion.div
            animate={{
              opacity: isFocusing ? 0.24 : 1,
              scale: isFocusing ? 0.97 : 1,
              filter: isFocusing ? "blur(5px) brightness(0.68)" : "blur(0px) brightness(1)",
            }}
            transition={{ duration: 0.7 }}
            className="pointer-events-auto w-[min(54vw,500px)] overflow-hidden rounded-2xl border border-[#ffd43b]/30 shadow-2xl"
          >
            <img
              src="/chronos-vision.png"
              alt="Father and daughter standing beneath luminous golden attractors"
              className="block w-full"
            />
          </motion.div>

          {/* Focused quote fading in at the centre */}
          <AnimatePresence mode="wait">
            {isFocusing && (
              <motion.article
                key={focused.title}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ duration: 0.65, ease: "easeOut" }}
                className="pointer-events-none fixed top-1/2 left-1/2 w-[min(86vw,600px)] -translate-x-1/2 -translate-y-1/2 text-center"
                aria-live="polite"
              >
                <p className="mb-2.5 font-mono text-[11px] tracking-[0.16em] text-[#ffd43b] uppercase">
                  {String(activeIdx + 1).padStart(2, "0")} / {String(VISION_QUOTES.length).padStart(2, "0")} ·{" "}
                  {focused.title}
                </p>
                <blockquote
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }}
                  className="text-2xl leading-snug text-starlight drop-shadow-[0_8px_28px_rgba(0,0,0,0.92)] sm:text-3xl"
                >
                  “{focused.text}”
                </blockquote>
              </motion.article>
            )}
          </AnimatePresence>

          {/* Peripheral tags: active quote disappears, all other tags fade out */}
          {VISION_QUOTES.map((q, idx) => {
            const isSelf = idx === activeIdx;
            const targetOpacity = isFocusing ? (isSelf ? 0 : 0.08) : 0.88;
            return (
              <motion.button
                key={q.title}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setCyclePhase("focus");
                }}
                animate={{ opacity: targetOpacity, scale: isFocusing && isSelf ? 0.88 : 1 }}
                transition={{ duration: 0.55 }}
                className={`fixed hidden rounded-full border border-[#ffd43b]/30 bg-elevated/60 px-3.5 py-1.5 font-mono text-[11px] text-[#ffe066] backdrop-blur-md hover:border-[#ffd43b] lg:block ${
                  isFocusing ? "pointer-events-none" : "pointer-events-auto"
                } ${q.pos}`}
              >
                {q.title}
              </motion.button>
            );
          })}

          {/* Bottom selector dots */}
          <div className="pointer-events-auto fixed bottom-6 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-elevated/45 px-3 py-1.5 backdrop-blur-md">
            {VISION_QUOTES.map((q, idx) => (
              <button
                key={q.title}
                type="button"
                aria-label={`Focus quote: ${q.title}`}
                onClick={() => {
                  setActiveIdx(idx);
                  setCyclePhase("focus");
                }}
                className={`h-2 w-2 rounded-full transition-all ${
                  idx === activeIdx ? "scale-125 bg-[#ffd43b]" : "bg-white/25 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
