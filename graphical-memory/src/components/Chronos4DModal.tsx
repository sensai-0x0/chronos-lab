import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { TESSERACT_EDGES, projectTesseract4D } from "../mathematics/tesseract4d";

const SPRING = { type: "spring", stiffness: 280, damping: 28 } as const;

interface Chronos4DModalProps {
  readonly open: boolean;
  readonly onStartJourney: () => void;
  readonly onViewVision: () => void;
  readonly onClose: () => void;
  readonly soundOn: boolean;
  readonly onToggleSound: () => void;
}

/**
 * Borderless, atmospheric 4D threshold appearing after the arrival montage.
 * Suspends a live 4D space-time tesseract alongside floating editorial typography
 * celebrating the convergence of Science, Technology, and Art.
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

      time += 0.014;
      const verts = projectTesseract4D(time);
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.31;

      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.45);
      glow.addColorStop(0, "rgba(255, 212, 59, 0.14)");
      glow.addColorStop(0.55, "rgba(56, 189, 248, 0.06)");
      glow.addColorStop(1, "rgba(5, 6, 10, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (const [aIdx, bIdx] of TESSERACT_EDGES) {
        const a = verts[aIdx]!;
        const b = verts[bIdx]!;
        const isTimeEdge = (aIdx ^ bIdx) === 8;
        const wMix = (a.wTime + b.wTime) * 0.5;
        ctx.strokeStyle = isTimeEdge
          ? `rgba(255, 212, 59, ${(0.38 + wMix * 0.6).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.22 + ((a.depth + b.depth) * 0.5) * 0.58).toFixed(2)})`;
        ctx.lineWidth = isTimeEdge ? 1.9 : 1.15;
        ctx.beginPath();
        ctx.moveTo(cx + a.x * scale, cy + a.y * scale);
        ctx.lineTo(cx + b.x * scale, cy + b.y * scale);
        ctx.stroke();
      }

      for (const v of verts) {
        ctx.fillStyle = `rgba(255, 212, 59, ${(0.45 + v.wTime * 0.55).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx + v.x * scale, cy + v.y * scale, 2.3 + v.wTime * 2.1, 0, Math.PI * 2);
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
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[radial-gradient(circle_at_50%_45%,rgba(10,14,26,0.25),rgba(5,6,10,0.62))] p-6 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gm-chronos-def"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chronos modal"
            className="fixed top-5 right-6 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-void/40 text-base text-starlight/80 backdrop-blur-md hover:border-[#ffd43b] hover:text-[#ffd43b]"
          >
            ×
          </button>

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={SPRING}
            className="grid w-full max-w-4xl items-center gap-8 md:grid-cols-[minmax(260px,340px)_1fr]"
          >
            <div className="flex flex-col items-center gap-2">
              <canvas
                ref={canvasRef}
                className="block h-64 w-full md:h-72"
                aria-label="4D tesseract projection where time is the fourth axis"
              />
              <span className="font-mono text-[10px] tracking-widest text-[#ffd43b]/75 uppercase">
                4D Space-Time Projection · w = time
              </span>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[10px] tracking-[0.18em] text-sky-300 uppercase">
                Technology · Creative Arts · Science
              </p>
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }}
                className="text-base text-starlight/85"
              >
                Before any line of code, before any equation…
              </p>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-starlight sm:text-3xl">
                A Testament to the Beautiful Things in the World
              </h2>
              <p
                id="gm-chronos-def"
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }}
                className="pt-1 text-2xl font-semibold text-[#ffd43b]"
              >
                chronos{" "}
                <span className="font-mono text-xs not-italic opacity-75">/ˈkrɒnɒs/</span>{" "}
                <span className="text-lg opacity-85">n.</span>
              </p>
              <p
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }}
                className="text-xl leading-snug text-[#ffe066]"
              >
                measured, sequential time—felt in music, held in nature, and lived in the first-person experience of
                Life.
              </p>
              <p className="pt-1 text-xs leading-relaxed text-starlight/75">
                Chronos Lab lives at the intersection of technology and the creative arts: a lens, an instrument, and a
                paintbrush built to serve human presence, never replace it.
              </p>

              <div className="flex flex-wrap gap-2 pt-3">
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-pressed={soundOn}
                  className="rounded-full border border-[#ffd43b]/30 bg-void/40 px-4 py-2 text-xs text-[#ffd43b] backdrop-blur-sm hover:border-[#ffd43b]"
                >
                  {soundOn ? "Sound: An Ending (On)" : "Listen: An Ending"}
                </button>
                <button
                  type="button"
                  onClick={onViewVision}
                  className="rounded-full border border-white/15 bg-void/40 px-4 py-2 text-xs text-starlight backdrop-blur-sm hover:border-[#ffd43b]"
                >
                  View Vision
                </button>
                <button
                  type="button"
                  onClick={onStartJourney}
                  className="rounded-full bg-[#ffd43b] px-4 py-2 text-xs font-semibold text-void shadow-lg hover:bg-[#ffe066]"
                >
                  Begin Fixed Journey
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-white/15 bg-void/40 px-4 py-2 text-xs text-starlight/80 backdrop-blur-sm hover:text-starlight"
                >
                  Free Explore
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
