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
  /** Normalized traversal intensity in [0, 1] from pure math telemetry. */
  readonly intensity?: number;
  /** Emits a 2D steering vector (dx, dy) and magnitude in [0.25, 1.85] on canvas click/drag. */
  readonly onVectorImpulse?: (dx: number, dy: number, magnitude: number) => void;
}

interface DragVector {
  readonly startX: number;
  readonly startY: number;
  readonly curX: number;
  readonly curY: number;
}

/**
 * Renders the 6D -> 2D projected tensor vector field, Agent Graph nodes,
 * and the visitor's luminous golden trajectory through latent space.
 * Strictly decoupled from LangGraph and LLM layers.
 */
export function VectorAdventureCanvas({
  currentZ,
  trajectory,
  activeNodeId,
  intensity = 0.45,
  onVectorImpulse,
}: VectorAdventureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<DragVector | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;
    const clampedIntensity = Math.max(0, Math.min(1, intensity));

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

      time += reducedMotion ? 0 : 0.015 + clampedIntensity * 0.03;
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
          const arrow = 12 + clampedIntensity * 6;
          const px = cx + sx * scale * 1.15;
          const py = cy - sy * scale * 0.95;
          const dx = (p.x / len) * arrow;
          const dy = -(p.y / len) * arrow;

          const alpha = 0.14 + 0.14 * Math.sin(time + gx + gy) + clampedIntensity * 0.08;
          ctx.strokeStyle = `rgba(56, 189, 248, ${Math.min(0.55, alpha).toFixed(2)})`;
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
        ctx.arc(nx, ny, active ? 18 + Math.sin(time * 3) * (2 + clampedIntensity * 2.5) : 11, 0, Math.PI * 2);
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
        ctx.lineWidth = 1.8 + clampedIntensity * 1.4;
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
        const hx = cx + head.x * scale;
        const hy = cy - head.y * scale;
        ctx.fillStyle = `rgba(255, 212, 59, ${(0.18 + clampedIntensity * 0.22).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(hx, hy, 10 + clampedIntensity * 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFD43B";
        ctx.beginPath();
        ctx.arc(hx, hy, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Interactive pointer-drag impulse vector preview
      const drag = dragRef.current;
      if (drag) {
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(drag.startX, drag.startY);
        ctx.lineTo(drag.curX, drag.curY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.arc(drag.curX, drag.curY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) rafId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [currentZ, trajectory, activeNodeId, intensity, reducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!onVectorImpulse) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    dragRef.current = { startX: x, startY: y, curX: x, curY: y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      ...dragRef.current,
      curX: e.clientX - rect.left,
      curY: e.clientY - rect.top,
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || !onVectorImpulse) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    const rawDx = endX - drag.startX;
    const rawDy = -(endY - drag.startY); // Canvas Y is inverted relative to math Y
    const dist = Math.hypot(rawDx, rawDy);

    if (dist < 10) {
      // Short click: steer gently from current projected head toward clicked point
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const scale = Math.min(rect.width, rect.height) * 0.42;
      const head = projectLatentTo2D(currentZ);
      const hx = cx + head.x * scale;
      const hy = cy - head.y * scale;
      const clickDx = endX - hx;
      const clickDy = -(endY - hy);
      const clickDist = Math.hypot(clickDx, clickDy);
      if (clickDist > 4) {
        const mag = Math.max(0.3, Math.min(1.2, clickDist / (scale * 0.9)));
        onVectorImpulse(clickDx / clickDist, clickDy / clickDist, mag);
      }
      return;
    }

    // Drag gesture: longer drag = higher magnitude/intensity
    const normScale = Math.max(80, Math.min(rect.width, rect.height) * 0.45);
    const magnitude = Math.max(0.35, Math.min(1.85, (dist / normScale) * 1.35));
    onVectorImpulse(rawDx / dist, rawDy / dist, magnitude);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragRef.current = null;
      }}
      className="block h-72 w-full cursor-crosshair touch-none rounded-xl border border-hairline bg-void sm:h-80"
      aria-label="6D latent vector field and agent adventure trajectory — click or drag to steer"
    />
  );
}
