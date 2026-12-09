import { motion } from "framer-motion";
import { useId } from "react";
import { useLens, type ExplanationLens } from "../context/LensContext";

const OPTIONS: readonly { readonly id: ExplanationLens; readonly label: string }[] = [
  { id: "real-life", label: "In real life" },
  { id: "mathematics", label: "In mathematics" },
];

interface LensToggleProps {
  readonly compact?: boolean;
}

export function LensToggle({ compact = false }: LensToggleProps) {
  const { lens, setLens } = useLens();
  const groupId = useId();

  return (
    <div
      role="group"
      aria-label="Explanation lens"
      className={`inline-flex items-center rounded-full border border-hairline bg-void/80 p-0.5 ${
        compact ? "text-[11px]" : "text-xs"
      }`}
    >
      {OPTIONS.map((opt) => {
        const active = lens === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => setLens(opt.id)}
            className={`relative rounded-full font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
              compact ? "px-2.5 py-1" : "px-3 py-1"
            } ${active ? "text-void" : "text-muted hover:text-starlight"}`}
          >
            {active && (
              <motion.span
                layoutId={`lens-pill-${groupId}`}
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                className={`absolute inset-0 rounded-full ${
                  opt.id === "real-life" ? "bg-resonance" : "bg-neural"
                }`}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
