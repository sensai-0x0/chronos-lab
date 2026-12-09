import { useEffect, useRef } from 'react';
import { TESSERACT_EDGES, projectTesseract4D } from '../mathematics/tesseract4d';

interface ChronosIntroModalProps {
  readonly open: boolean;
  readonly onViewVision: () => void;
  readonly onClose: () => void;
}

/**
 * Appears 3 seconds after first home page load with the scripted dictionary definition
 * of `chronos` and a live 4D space-time tesseract where time is the 4th axis.
 */
export function ChronosIntroModal({ open, onViewVision, onClose }: ChronosIntroModalProps) {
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
      ctx.fillStyle = '#05060a';
      ctx.fillRect(0, 0, w, h);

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

  if (!open) return null;

  return (
    <div className="chronos-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="chronos-def-title">
      <div className="chronos-modal-card">
        <button
          type="button"
          onClick={onClose}
          className="chronos-modal-close"
          aria-label="Close chronos modal"
        >
          ×
        </button>

        <div className="chronos-script-header">
          <p
            style={{
              margin: '0 0 8px',
              fontSize: '15px',
              letterSpacing: '0.01em',
              color: '#f3f4f8',
              opacity: 0.9,
            }}
          >
            Bringing the magic back…
          </p>
          <h2 id="chronos-def-title" className="chronos-script-word">
            chronos <span className="chronos-script-phonetic">/ˈkrɒnɒs/</span> <span className="chronos-script-pos">n.</span>
          </h2>
          <p className="chronos-script-def">
            measured, sequential time; the fourth axis along which every living pattern unfolds, remembers, and
            transforms.
          </p>
        </div>

        <div className="chronos-4d-frame">
          <canvas
            ref={canvasRef}
            className="chronos-4d-canvas"
            aria-label="4D tesseract projection where time is the fourth axis"
          />
          <span className="chronos-4d-badge">4D Space-Time Projection · w = time</span>
        </div>

        <div className="chronos-modal-footer">
          <button type="button" onClick={onClose} className="walkthrough-btn">
            Keep exploring
          </button>
          <button type="button" onClick={onViewVision} className="walkthrough-btn primary">
            View Vision
          </button>
        </div>
      </div>
    </div>
  );
}
