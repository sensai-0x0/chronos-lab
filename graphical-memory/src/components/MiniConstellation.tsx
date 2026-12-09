import { motion } from "framer-motion";
import { useState } from "react";
import { MEMORY_DIMENSIONS } from "../data/chronos-content";

const NODES = MEMORY_DIMENSIONS.map((dim, i) => {
  const angle = (i / MEMORY_DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
  const radius = i % 2 === 0 ? 118 : 82;
  return {
    ...dim,
    x: 160 + Math.cos(angle) * radius,
    y: 160 + Math.sin(angle) * radius,
  };
});

interface MiniConstellationProps {
  readonly activeId: string;
  readonly onSelect: (id: string) => void;
}

export function MiniConstellation({ activeId, onSelect }: MiniConstellationProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const focusId = hoveredId ?? activeId;

  return (
    <div className="relative flex items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        className="h-72 w-72 sm:h-80 sm:w-80"
        role="img"
        aria-label="Interactive twelve-dimension Memory Atlas constellation"
      >
        {/* Subtle orbital guides */}
        <circle cx="160" cy="160" r="82" fill="none" stroke="#1E2433" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="160" cy="160" r="118" fill="none" stroke="#1E2433" strokeWidth="1" />

        {/* Relational edges */}
        {NODES.map((node, idx) => {
          const next = NODES[(idx + 1) % NODES.length];
          const opp = NODES[(idx + 5) % NODES.length];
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
                strokeOpacity={isFocusEdge ? 0.75 : 0.65}
                strokeWidth={isFocusEdge ? 1.5 : 1}
              />
              {idx % 2 === 0 && (
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={opp.x}
                  y2={opp.y}
                  stroke={node.id === focusId || opp.id === focusId ? "#E6A84C" : "#1E2433"}
                  strokeOpacity={node.id === focusId || opp.id === focusId ? 0.65 : 0.3}
                  strokeWidth={1}
                />
              )}
            </g>
          );
        })}

        {/* Central resonance core */}
        <motion.circle
          cx="160"
          cy="160"
          r="10"
          fill="#E6A84C"
          animate={{ scale: [1, 1.18, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Interactive memory dimension nodes */}
        {NODES.map((node) => {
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
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={selected ? 6.5 : 4}
                fill={selected ? "#E6A84C" : "#38BDF8"}
                animate={{ scale: selected ? 1.15 : 1 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
