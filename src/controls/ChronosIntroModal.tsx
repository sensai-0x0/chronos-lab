import { useEffect, useRef } from 'react';
import { TESSERACT_EDGES, projectTesseract4D } from '../mathematics/tesseract4d';

interface ChronosIntroModalProps {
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
export function ChronosIntroModal({
  open,
  onStartJourney,
  onViewVision,
  onClose,
  soundOn,
  onToggleSound,
}: ChronosIntroModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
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
      glow.addColorStop(0, 'rgba(255, 212, 59, 0.14)');
      glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
      glow.addColorStop(1, 'rgba(5, 6, 10, 0)');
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

  if (!open) return null;

  return (
    <div
      className="chronos-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chronos-def-title"
    >
      <button
        type="button"
        onClick={onClose}
        className="chronos-threshold-close"
        aria-label="Close chronos modal"
      >
        ×
      </button>

      <div className="chronos-threshold-stage">
        <div className="chronos-threshold-sculpture">
          <canvas
            ref={canvasRef}
            className="chronos-4d-canvas-free"
            aria-label="4D tesseract projection where time is the fourth axis"
          />
          <span className="chronos-4d-caption">4D Space-Time Projection · w = time</span>
        </div>

        <div className="chronos-threshold-prose">
          <p className="chronos-triad-eyebrow">Technology · Creative Arts · Science</p>
          <p className="chronos-announcement">Before any line of code, before any equation…</p>
          <h2 id="chronos-def-title" className="chronos-threshold-headline">
            A Testament to the Beautiful Things in the World
          </h2>
          <p className="chronos-script-word-line">
            chronos <span className="chronos-script-phonetic">/ˈkrɒnɒs/</span>{' '}
            <span className="chronos-script-pos">n.</span>
          </p>
          <p className="chronos-script-def">
            measured, sequential time—felt in music, held in nature, and lived in the first-person experience of Life.
          </p>
          <p className="chronos-vision-bridge">
            Chronos Lab lives at the intersection of technology and the creative arts: a lens, an instrument, and a
            paintbrush built to serve human presence, never replace it.
          </p>

          <div className="chronos-threshold-actions">
            <button
              type="button"
              onClick={onToggleSound}
              className="walkthrough-btn"
              aria-pressed={soundOn}
            >
              {soundOn ? 'Sound: An Ending (On)' : 'Listen: An Ending'}
            </button>
            <button type="button" onClick={onViewVision} className="walkthrough-btn">
              View Vision
            </button>
            <button type="button" onClick={onStartJourney} className="walkthrough-btn primary">
              Begin Fixed Journey
            </button>
            <button type="button" onClick={onClose} className="walkthrough-btn">
              Free Explore
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
