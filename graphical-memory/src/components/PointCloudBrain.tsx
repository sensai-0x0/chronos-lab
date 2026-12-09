import { useEffect, useMemo, useRef } from "react";
import { useLens } from "../context/LensContext";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import {
  computeNeuralPulses,
  generateBrainCloud,
  projectMorphedBrain,
  regionForMemoryKind,
  type BrainRegion,
} from "../mathematics/brain-points";

const REGION_NOTES: Readonly<Record<BrainRegion, { readonly realLife: string; readonly mathematics: string }>> = {
  hippocampus: {
    realLife: "Hippocampal root: binding place, time, and lived story into an episodic trace.",
    mathematics: "Hippocampal centroid: sparse associative index linking high-salience neighbourhood vertices.",
  },
  temporal: {
    realLife: "Temporal cortex: distilling shared meaning, words, and melodies from repeated experience.",
    mathematics: "Temporal manifold: semantic cluster centroid minimizing intra-community geodesic distance.",
  },
  prefrontal: {
    realLife: "Prefrontal focus: holding active threads in working memory while choosing what comes next.",
    mathematics: "Prefrontal executive weight: high-centrality routing node modulating attention gain.",
  },
  parietal: {
    realLife: "Parietal weave: integrating sight, sound, and spatial orientation into one felt scene.",
    mathematics: "Parietal projection: multi-modal coordinate transform aligning 2D plane and 3D depth.",
  },
  cerebellum: {
    realLife: "Cerebellar rhythm: timing, motor grace, and musical muscle memory.",
    mathematics: "Cerebellar phase oscillator: low-jitter timing kernel stabilizing cadence intervals.",
  },
};

interface PointCloudBrainProps {
  readonly memoryKind: string | null;
  readonly community?: number;
  readonly label?: string | null;
}

export function PointCloudBrain({ memoryKind, community = 0, label }: PointCloudBrainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { lens } = useLens();
  const cloud = useMemo(() => generateBrainCloud(240), []);
  const region = regionForMemoryKind(memoryKind, community);
  const note = REGION_NOTES[region];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      const projected = projectMorphedBrain(cloud, region, time, memoryKind ? 0.28 : 0.14);
      const synapses = computeNeuralPulses(projected, time, 18);
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.44;

      // Glowing neural synaptic filaments between active neurons
      for (const s of synapses) {
        ctx.strokeStyle = `rgba(230, 168, 76, ${(0.16 + s.intensity * 0.42).toFixed(2)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + s.fromX * scale, cy + s.fromY * scale);
        ctx.lineTo(cx + s.toX * scale, cy + s.toY * scale);
        ctx.stroke();
      }

      for (const p of projected) {
        const px = cx + p.x * scale;
        const py = cy + p.y * scale;
        const radius = p.active ? 1.8 + p.depth * 1.4 : 1.0 + p.depth * 0.9;
        ctx.fillStyle = p.active
          ? `rgba(230, 168, 76, ${0.48 + p.depth * 0.52})`
          : `rgba(56, 189, 248, ${0.18 + p.depth * 0.4})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [cloud, region, memoryKind, reducedMotion]);

  return (
    <div className="mb-3 overflow-hidden rounded-xl border border-hairline bg-void">
      <canvas
        ref={canvasRef}
        className="block h-28 w-full"
        aria-label={`Point-cloud brain highlighting ${region} region`}
      />
      <div className="border-t border-hairline bg-elevated/70 px-3 py-2">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
          <span className="text-resonance">{region}</span>
          <span className="truncate text-muted">{label ?? "Select a memory to morph"}</span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-starlight/85">
          {lens === "real-life" ? note.realLife : note.mathematics}
        </p>
      </div>
    </div>
  );
}
