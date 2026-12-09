import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { MEMORY_DIMENSIONS } from "../data/chronos-content";
import { useReducedMotion } from "../hooks/use-reduced-motion";

interface MiniConstellationProps {
  readonly activeId: string;
  readonly tempo: number;
  readonly onSelect: (id: string) => void;
}

export function MiniConstellation({ activeId, tempo, onSelect }: MiniConstellationProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [phase, setPhase] = useState(0);
  const reducedMotion = useReducedMotion();
  const focusId = hoveredId ?? activeId;

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => p + dt * 0.28 * tempo);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [tempo, reducedMotion]);

  const nodes = MEMORY_DIMENSIONS.map((dim, i) => {
    const baseAngle = (i / MEMORY_DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
    const angle = baseAngle + phase * (i % 2 === 0 ? 1 : -0.65);
    const breathe = Math.sin(phase * 2.1 + i * 0.9) * 7;
    const radius = (i % 2 === 0 ? 116 : 80) + breathe;
    return {
      ...dim,
      x: 160 + Math.cos(angle) * radius,
      y: 160 + Math.sin(angle) * radius,
    };
  });

  return (
    <div className="relative flex items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        className="h-72 w-72 sm:h-80 sm:w-80"
        role="img"
        aria-label="Interactive shifting twelve-dimension Systems of Memory constellation"
      >
        <circle cx="160" cy="160" r="80" fill="none" stroke="#1E2433" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="160" cy="160" r="116" fill="none" stroke="#1E2433" strokeWidth="1" />

        {nodes.map((node, idx) => {
          const next = nodes[(idx + 1) % nodes.length];
          const opp = nodes[(idx + 5) % nodes.length];
          if (!next || !opp) return null;
          const isFocusEdge = node.id === focusId || next.id === focusId;
          return (
            <g key={`edges-${node.id}`}>
              <line
                x1={node.x}
                y1={node.y}
                x2={next.x}
                y2={next.y}
                stroke={isFocusEdge ? "#38BDF8" : "#1E2433"}
                strokeOpacity={isFocusEdge ? 0.78 : 0.6}
                strokeWidth={isFocusEdge ? 1.5 : 1}
              />
              {idx % 2 === 0 && (
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={opp.x}
                  y2={opp.y}
                  stroke={node.id === focusId || opp.id === focusId ? "#E6A84C" : "#1E2433"}
                  strokeOpacity={node.id === focusId || opp.id === focusId ? 0.68 : 0.28}
                  strokeWidth={1}
                />
              )}
            </g>
          );
        })}

        <motion.circle
          cx="160"
          cy="160"
          r="10"
          fill="#E6A84C"
          animate={reducedMotion ? undefined : { scale: [1, 1.18, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: Math.max(1.2, 4.2 / tempo), repeat: Infinity, ease: "easeInOut" }}
        />

        {nodes.map((node) => {
          const selected = node.id === focusId;
          return (
            <g
              key={node.id}
              className="cursor-pointer"
              tabIndex={0}
              role="button"
              aria-label={`Inspect ${node.title}`}
              aria-pressed={node.id === activeId}
              onClick={() => onSelect(node.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(node.id);
                }
              }}
              onMouseEnter={() => setHoveredId(node.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(node.id)}
              onBlur={() => setHoveredId(null)}
            >
              <circle cx={node.x} cy={node.y} r="14" fill="transparent" />
              <circle
                cx={node.x}
                cy={node.y}
                r={selected ? 6.5 : 4}
                fill={selected ? "#E6A84C" : "#38BDF8"}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
