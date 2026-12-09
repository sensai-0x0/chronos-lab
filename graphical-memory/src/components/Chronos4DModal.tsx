import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { TESSERACT_EDGES, projectTesseract4D } from "../mathematics/tesseract4d";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

interface Chronos4DModalProps {
  readonly open: boolean;
  readonly onStartJourney: () => void;
  readonly onViewVision: () => void;
  readonly onClose: () => void;
  readonly soundOn: boolean;
  readonly onToggleSound: () => void;
}

/**
 * Appears after the arrival montage & fade-to-black with an evocative title,
 * scripted `chronos` definition, 4D space-time tesseract, and exploration options.
 */
export function Chronos4DModal({
  open,
  onStartJourney,
  onViewVision,
  onClose,
  soundOn,
  onToggleSound,
}: Chronos4DModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(10, Math.floor(rect.width));
      const h = Math.max(10, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      time += 0.016;
      const verts = projectTesseract4D(time);
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.28;

      for (const [aIdx, bIdx] of TESSERACT_EDGES) {
        const a = verts[aIdx]!;
        const b = verts[bIdx]!;
        const isTimeEdge = (aIdx ^ bIdx) === 8;
        const wMix = (a.wTime + b.wTime) * 0.5;
        ctx.strokeStyle = isTimeEdge
          ? `rgba(255, 212, 59, ${(0.35 + wMix * 0.6).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.22 + ((a.depth + b.depth) * 0.5) * 0.55).toFixed(2)})`;
        ctx.lineWidth = isTimeEdge ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + a.x * scale, cy + a.y * scale);
        ctx.lineTo(cx + b.x * scale, cy + b.y * scale);
        ctx.stroke();
      }

      for (const v of verts) {
        ctx.fillStyle = `rgba(255, 212, 59, ${(0.45 + v.wTime * 0.55).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx + v.x * scale, cy + v.y * scale, 2.2 + v.wTime * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-void/30 p-4 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gm-chronos-def"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={SPRING}
            className="relative w-full max-w-lg rounded-2xl border border-[#ffd43b]/20 bg-elevated/30 p-6 backdrop-blur-md shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chronos modal"
              className="absolute top-3.5 right-3.5 flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-void text-xs text-muted hover:border-[#ffd43b] hover:text-[#ffd43b]"
            >
              ×
            </button>

            <div style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }} className="text-[#ffd43b]">
              <p className="mb-1 text-sm tracking-wide text-starlight/85">
                Bringing the magic back…
              </p>
              <h2 className="mb-2 font-display text-xl font-semibold not-italic text-starlight">
                Where Science, Technology &amp; Art Converge
              </h2>
              <p id="gm-chronos-def" className="text-2xl font-semibold">
                chronos{" "}
                <span className="font-mono text-xs not-italic opacity-75">/ˈkrɒnɒs/</span>{" "}
                <span className="text-lg opacity-85">n.</span>
              </p>
              <p className="mt-1 text-lg leading-snug text-[#ffe066]">
                measured, sequential time; the fourth axis along which mathematics, living systems, and art unfold in
                motion.
              </p>
              <p className="mt-2 font-sans text-xs not-italic leading-relaxed text-starlight/75">
                Built for the wonder of seeing equations breathe as light and sound—where the rigor of Science and
                Technology becomes the beauty of Art.
              </p>
            </div>

            <div className="relative mt-4 overflow-hidden rounded-xl border border-[#ffd43b]/20 bg-void/15">
              <canvas
                ref={canvasRef}
                className="block h-52 w-full"
                aria-label="4D tesseract projection where time is the fourth axis"
              />
              <span className="absolute bottom-2.5 left-3 rounded-full border border-[#ffd43b]/30 bg-elevated/85 px-2.5 py-0.5 font-mono text-[10px] text-[#ffd43b]">
                4D Space-Time Projection · w = time
              </span>
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundOn}
                className="rounded-full border border-[#ffd43b]/30 bg-void/40 px-4 py-2 text-xs text-[#ffd43b] hover:border-[#ffd43b]"
              >
                {soundOn ? "Sound: An Ending (On)" : "Listen: An Ending"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-hairline bg-void/45 px-4 py-2 text-xs text-starlight/80 hover:text-starlight"
              >
                Free Explore
              </button>
              <button
                type="button"
                onClick={onViewVision}
                className="rounded-full border border-hairline bg-void px-4 py-2 text-xs text-starlight hover:border-[#ffd43b]"
              >
                View Vision
              </button>
              <button
                type="button"
                onClick={onStartJourney}
                className="rounded-full bg-[#ffd43b] px-5 py-2 text-xs font-semibold text-void transition-transform hover:scale-[1.02]"
              >
                Begin Fixed Journey
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
