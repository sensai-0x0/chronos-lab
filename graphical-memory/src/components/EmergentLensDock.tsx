import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLens, type ExplanationLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
import { Tooltip } from "./Tooltip";

const SPRING = { type: "spring", stiffness: 360, damping: 30 } as const;

const LENS_META: Readonly<Record<ExplanationLens, { readonly label: string; readonly summary: string }>> = {
  "real-life": {
    label: "In real life",
    summary: "Plain-language intuition & lived analogies",
  },
  mathematics: {
    label: "In mathematics",
    summary: "Equations, operators & formal invariants",
  },
};

/**
 * Emergent floating lens switcher with contextual tooltip, `L` keyboard shortcut,
 * and a brief Framer Motion toast confirming each lens transition.
 */
export function EmergentLensDock() {
  const { lens, setLens } = useLens();
  const { focusMode } = useNavigationDepth();
  const [expanded, setExpanded] = useState(false);
  const [toastLens, setToastLens] = useState<ExplanationLens | null>(null);
  const toastTimer = useRef<number | null>(null);

  const triggerSwitch = useCallback(
    (next: ExplanationLens) => {
      if (next === lens) return;
      setLens(next);
      setToastLens(next);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToastLens(null), 2600);
    },
    [lens, setLens],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "l" || e.key === "L") {
        triggerSwitch(lens === "real-life" ? "mathematics" : "real-life");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lens, triggerSwitch]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const activeMeta = LENS_META[lens];
  const otherLens: ExplanationLens = lens === "real-life" ? "mathematics" : "real-life";

  if (focusMode) return null;

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0.08}
      className="fixed right-3 bottom-3 z-50 flex cursor-grab flex-col items-end gap-2 active:cursor-grabbing"
    >
      {/* Emergent confirmation toast */}
      <AnimatePresence>
        {toastLens && (
          <motion.div
            key={`toast-${toastLens}`}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={SPRING}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center gap-3 rounded-xl border border-hairline bg-elevated/95 px-3.5 py-2 text-xs shadow-lg backdrop-blur-md"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                toastLens === "real-life" ? "bg-resonance" : "bg-neural"
              }`}
              aria-hidden="true"
            />
            <div>
              <p className="font-medium text-starlight">
                Lens: <span className={toastLens === "real-life" ? "text-resonance" : "text-neural"}>{LENS_META[toastLens].label}</span>
              </p>
              <p className="text-[11px] text-muted">{LENS_META[toastLens].summary}</p>
            </div>
            <button
              type="button"
              onClick={() => triggerSwitch(toastLens === "real-life" ? "mathematics" : "real-life")}
              className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[10px] text-muted transition-colors hover:border-neural hover:text-starlight"
            >
              Flip
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating emergent lens pill */}
      <div
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
        }}
        className="pointer-events-auto"
      >
        <Tooltip
          content={`Currently reading ${activeMeta.label.toLowerCase()}. Switch to ${LENS_META[otherLens].label.toLowerCase()}.`}
          hint="Press L anywhere to flip"
        >
          <motion.div
            layout
            transition={SPRING}
            className="flex items-center gap-1 rounded-full border border-hairline bg-elevated/90 p-1 backdrop-blur-md"
          >
            {(["real-life", "mathematics"] as const).map((id) => {
              const active = lens === id;
              const meta = LENS_META[id];
              if (!expanded && !active) return null;
              if (focusMode) return null;

  return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => triggerSwitch(id)}
                  className={`relative rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                    active ? "text-void" : "text-muted hover:text-starlight"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="emergent-lens-pill"
                      transition={SPRING}
                      className={`absolute inset-0 rounded-full ${
                        id === "real-life" ? "bg-resonance" : "bg-neural"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                    <span>{meta.label}</span>
                    {!expanded && <kbd className="rounded bg-void/20 px-1 font-mono text-[9px]">L</kbd>}
                  </span>
                </button>
              );
            })}
          </motion.div>
        </Tooltip>
      </div>
    </motion.div>
  );
}
