import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { tensor, type Tensor } from "../mathematics/tensors";
import {
  ADVENTURE_NODES,
  createLatentVector,
  evaluateTensorField,
  projectLatentTo2D,
} from "../mathematics/vector-adventure";

interface VectorAdventureCanvasProps {
  readonly currentZ: Tensor;
  readonly trajectory: readonly Tensor[];
  readonly activeNodeId: string;
}

/**
 * Renders the 6D -> 2D projected tensor vector field, Agent Graph nodes,
 * and the visitor's luminous golden trajectory through latent space.
 */
export function VectorAdventureCanvas({
  currentZ,
  trajectory,
  activeNodeId,
}: VectorAdventureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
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
      ctx.fillStyle = "#05060A";
      ctx.fillRect(0, 0, w, h);

      time += reducedMotion ? 0 : 0.02;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.42;

      // 1. Swirling Tensor Vector Field arrows
      for (let gx = -4; gx <= 4; gx++) {
        for (let gy = -3; gy <= 3; gy++) {
          const sx = gx / 4;
          const sy = gy / 3;
          const sampleZ = tensor([6], [sx, -sx * 0.4, sy * 0.5, sy * 0.3, sy, sx * 0.2]);
          const f = evaluateTensorField(sampleZ);
          const p = projectLatentTo2D(f);
          const len = Math.hypot(p.x, p.y) || 1;
          const arrow = 14;
          const px = cx + sx * scale * 1.15;
          const py = cy - sy * scale * 0.95;
          const dx = (p.x / len) * arrow;
          const dy = -(p.y / len) * arrow;

          const alpha = 0.16 + 0.12 * Math.sin(time + gx + gy);
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + dx, py + dy);
          ctx.stroke();
        }
      }

      // 2. Agent Graph Nodes
      for (const node of ADVENTURE_NODES) {
        const p = projectLatentTo2D(createLatentVector(node.anchor));
        const nx = cx + p.x * scale;
        const ny = cy - p.y * scale;
        const active = node.id === activeNodeId;

        ctx.fillStyle = active ? "rgba(255, 212, 59, 0.2)" : "rgba(56, 189, 248, 0.1)";
        ctx.beginPath();
        ctx.arc(nx, ny, active ? 18 + Math.sin(time * 3) * 2.5 : 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = active ? "#FFD43B" : "#38BDF8";
        ctx.beginPath();
        ctx.arc(nx, ny, active ? 5.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = active ? "#FFD43B" : "#8E95A8";
        ctx.font = "11px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(node.title, nx, ny + 22);
      }

      // 3. Visitor's Luminous Golden Trajectory through Latent Space
      if (trajectory.length > 0) {
        ctx.strokeStyle = "rgba(255, 212, 59, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        trajectory.forEach((z, idx) => {
          const p = projectLatentTo2D(z);
          const tx = cx + p.x * scale;
          const ty = cy - p.y * scale;
          if (idx === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        });
        ctx.stroke();

        const head = projectLatentTo2D(currentZ);
        ctx.fillStyle = "#FFD43B";
        ctx.beginPath();
        ctx.arc(cx + head.x * scale, cy - head.y * scale, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) rafId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [currentZ, trajectory, activeNodeId, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-72 w-full rounded-xl border border-hairline bg-void sm:h-80"
      aria-label="6D latent vector field and agent adventure trajectory"
    />
  );
}
