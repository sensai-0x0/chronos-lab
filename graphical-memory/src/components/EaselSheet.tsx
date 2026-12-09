import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { Tooltip } from "./Tooltip";

const SPRING = { type: "spring", stiffness: 280, damping: 28 } as const;

interface EaselSheetProps {
  readonly title: string;
  readonly children: ReactNode;
}

/**
 * Wraps a page as a living artwork placed on the Chronos Lab easel:
 * generously proportioned, draggable across the canvas via its top easel bar,
 * and dismissible with a drag/swipe or button to reveal the breathing canvas behind it.
 */
export function EaselSheet({ title, children }: EaselSheetProps) {
  const [location] = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const dragControls = useDragControls();

  // Bring the new page onto the easel smoothly whenever the route changes
  useEffect(() => {
    setDismissed(false);
    setResetKey((k) => k + 1);
  }, [location]);

  return (
    <>
      <AnimatePresence mode="wait">
        {!dismissed && (
          <motion.div
            key={`${location}-${resetKey}`}
            drag
            dragControls={dragControls}
            dragListener={false}
            dragElastic={0.14}
            dragMomentum={false}
            onDragEnd={(_event, info) => {
              // Dragging/flinging far off-center dismisses the sheet to the living canvas
              if (Math.abs(info.offset.x) > 340 || info.offset.y > 260) {
                setDismissed(true);
              }
            }}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.94 }}
            transition={SPRING}
            className={`relative z-10 mx-auto mt-8 mb-24 transition-[width,max-width] duration-300 ${
              expanded ? "w-[96vw] max-w-none" : "w-[92vw] max-w-[1480px]"
            }`}
          >
            {/* Easel Frame */}
            <div className="overflow-hidden rounded-2xl border border-hairline bg-void/78 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-md">
              {/* Draggable Easel Grab Bar */}
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="flex cursor-grab items-center justify-between gap-3 border-b border-hairline bg-elevated/80 px-4 py-2 select-none active:cursor-grabbing"
              >
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-resonance/80" aria-hidden="true" />
                  <span className="font-mono text-[11px] text-muted">
                    Easel · <span className="text-starlight">{title}</span>
                  </span>
                  <span className="hidden font-mono text-[10px] text-muted/70 sm:inline">
                    (drag bar to move · fling wide to dismiss)
                  </span>
                </div>

                <div className="flex items-center gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
                  <Tooltip content={expanded ? "Restore balanced easel width" : "Expand easel to full studio width"}>
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      className="rounded-full border border-hairline bg-void/60 px-2.5 py-0.5 font-mono text-[10px] text-muted transition-colors hover:border-neural hover:text-starlight"
                    >
                      {expanded ? "Compact" : "Expand"}
                    </button>
                  </Tooltip>
                  <Tooltip content="Dismiss sheet to admire the living canvas behind it">
                    <button
                      type="button"
                      onClick={() => setDismissed(true)}
                      className="rounded-full border border-hairline bg-void/60 px-2.5 py-0.5 font-mono text-[10px] text-resonance transition-colors hover:border-resonance"
                    >
                      Dismiss
                    </button>
                  </Tooltip>
                </div>
              </div>

              {/* Artboard Content */}
              <div className="relative">{children}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Restore onto Easel floating pill when dismissed */}
      <AnimatePresence>
        {dismissed && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={SPRING}
            className="fixed bottom-16 left-1/2 z-30 -translate-x-1/2"
          >
            <button
              type="button"
              onClick={() => {
                setDismissed(false);
                setResetKey((k) => k + 1);
              }}
              className="flex items-center gap-2.5 rounded-full border border-resonance/60 bg-elevated/92 px-5 py-2.5 text-xs font-medium text-starlight shadow-xl backdrop-blur-md transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
            >
              <span className="h-2 w-2 rounded-full bg-resonance" aria-hidden="true" />
              <span>Bring {title} back onto Easel</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
