import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useNavigationDepth } from "../context/NavigationContext";
import { Tooltip } from "./Tooltip";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;
const STORAGE_KEY = "chronos-canvas-explainer-dismissed";

/**
 * Floating, draggable canvas explainer modal with top-right `×` button and `Escape` key dismissal.
 */
export function CanvasExplainerModal() {
  const [location] = useLocation();
  const { focusMode } = useNavigationDepth();
  const [open, setOpen] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const dismiss = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (focusMode || location !== "/") return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.aside
            drag
            dragMomentum={false}
            dragElastic={0.08}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={SPRING}
            role="dialog"
            aria-label="Canvas interaction guide"
            className="fixed top-16 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] cursor-grab rounded-2xl border border-hairline bg-elevated/95 p-4 text-starlight shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-md active:cursor-grabbing"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] text-resonance">Canvas Guide · Draggable</p>
                <h2 className="mt-0.5 font-display text-sm font-semibold text-starlight">
                  Exploring the Living Easel
                </h2>
              </div>
              <Tooltip content="Close guide (Esc)">
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Close canvas explainer"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-hairline bg-void/70 text-xs text-muted transition-colors hover:border-resonance hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
                >
                  ×
                </button>
              </Tooltip>
            </div>

            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-muted">
              <li>
                <strong className="text-starlight">Drag anything:</strong> Move easel sheets, widgets, or this card freely across the canvas.
              </li>
              <li>
                <strong className="text-neural">Click equations:</strong> Tap any formula to reveal its plain-world meaning and token breakdown.
              </li>
              <li>
                <strong className="text-resonance">Flip lens (<kbd className="font-mono text-[10px]">L</kbd>):</strong> Switch between <em>In real life</em> and <em>In mathematics</em> anytime.
              </li>
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2.5 font-mono text-[10px] text-muted">
              <span>Press Esc or × to dismiss</span>
              <button
                type="button"
                onClick={dismiss}
                className="text-neural hover:underline"
              >
                Got it
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {!open && (
        <div className="fixed right-4 bottom-4 z-50">
          <Tooltip content="Open canvas guide">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open canvas explainer"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-elevated/90 font-mono text-xs text-neural shadow-lg backdrop-blur-md transition-colors hover:border-neural hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
            >
              ?
            </button>
          </Tooltip>
        </div>
      )}
    </>
  );
}
