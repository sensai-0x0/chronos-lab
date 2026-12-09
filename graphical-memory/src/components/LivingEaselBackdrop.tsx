import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useReducedMotion } from "../hooks/use-reduced-motion";

/**
 * Full-bleed living & breathing generative canvas behind the Chronos Lab easel.
 * Gently responds to cursor position and the active route's cadence.
 */
export function LivingEaselBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const reducedMotion = useReducedMotion();
  const [location] = useLocation();

  // 3D WebGL routes (/lab, /journey) own their full-bleed canvas
  const isFullWebGL = location === "/lab" || location === "/journey" || location.startsWith("/journey/");

  useEffect(() => {
    if (isFullWebGL) return;
    const onMove = (e: PointerEvent) => {
      pointerRef.current = {
        x: e.clientX / Math.max(1, window.innerWidth),
        y: e.clientY / Math.max(1, window.innerHeight),
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [isFullWebGL]);

  useEffect(() => {
    if (isFullWebGL) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(10, window.innerWidth);
      const h = Math.max(10, window.innerHeight);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#05060A";
      ctx.fillRect(0, 0, w, h);

      time += reducedMotion ? 0 : 0.008;
      const px = (pointerRef.current.x - 0.5) * 70;
      const py = (pointerRef.current.y - 0.5) * 45;

      // Breathing harmonic ribbons across the full easel
      const ribbons = 5;
      for (let r = 0; r < ribbons; r++) {
        const isGold = r % 2 === 0;
        ctx.strokeStyle = isGold
          ? `rgba(230, 168, 76, ${(0.045 + r * 0.012).toFixed(3)})`
          : `rgba(56, 189, 248, ${(0.04 + r * 0.01).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();

        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * w;
          const phase = time * (0.7 + r * 0.14) + u * Math.PI * (2.2 + r * 0.35);
          const breath = Math.sin(time * 0.4 + r) * 28;
          const y =
            h * (0.24 + r * 0.14) +
            Math.sin(phase) * (52 + r * 14) +
            Math.cos(u * Math.PI * 1.5 - time * 0.5) * breath +
            py * (0.3 + r * 0.12) +
            Math.sin(u * Math.PI) * (px * 0.2);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Subtle breathing starlight nodes
      const nodes = 26;
      for (let n = 0; n < nodes; n++) {
        const nx = ((Math.sin(n * 12.9898 + time * 0.12) * 0.5 + 0.5) * w + px * 0.25 + w) % w;
        const ny = ((Math.cos(n * 78.233 + time * 0.09) * 0.5 + 0.5) * h + py * 0.25 + h) % h;
        const alpha = 0.16 + 0.18 * Math.sin(time * 1.4 + n);
        ctx.fillStyle = n % 3 === 0 ? `rgba(230, 168, 76, ${alpha.toFixed(2)})` : `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(nx, ny, n % 4 === 0 ? 1.8 : 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [isFullWebGL, reducedMotion]);

  if (isFullWebGL) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    />
  );
}
