import { AnimatePresence, motion } from "framer-motion";
import { useNavigationDepth } from "../context/NavigationContext";
import { Tooltip } from "./Tooltip";

const SPRING = { type: "spring", stiffness: 340, damping: 28 } as const;

/**
 * Persistent left-edge breadcrumb depth rail.
 * Shows the numeric navigation depth (0..N) and current state label; clicking any ancestor moves up the tree.
 */
export function BreadcrumbRail() {
  const { trail } = useNavigationDepth();
  if (trail.length === 0) return null;

  const current = trail[trail.length - 1]!;

  return (
    <motion.nav
      drag
      dragMomentum={false}
      dragElastic={0.08}
      aria-label="Navigation depth breadcrumb"
      className="fixed top-16 left-3 z-50 flex cursor-grab flex-col items-start gap-1.5 active:cursor-grabbing sm:top-1/2 sm:-translate-y-1/2"
    >
      <div className="rounded-2xl border border-hairline bg-elevated/90 p-1.5 shadow-[0_16px_48px_rgba(0,0,0,0.6)] backdrop-blur-md">
        <div className="mb-1 flex items-center justify-between gap-2 px-1.5 font-mono text-[10px] text-muted">
          <span>Depth</span>
          <span className="text-resonance">{current.depth}</span>
        </div>

        <ol className="flex flex-col gap-1">
          <AnimatePresence initial={false}>
            {trail.map((node, index) => {
              const isCurrent = index === trail.length - 1;
              return (
                <motion.li
                  key={`${node.depth}-${node.id}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={SPRING}
                >
                  <Tooltip
                    content={isCurrent ? `Current state (depth ${node.depth})` : `Return up to ${node.label}`}
                    hint={isCurrent ? "Active view" : `Depth ${node.depth}`}
                  >
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => node.onActivate?.()}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`group flex w-full max-w-[168px] items-center gap-2 rounded-xl px-2 py-1 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                        isCurrent
                          ? "cursor-default bg-resonance/15 text-starlight"
                          : "text-muted hover:bg-void/60 hover:text-starlight"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] ${
                          isCurrent
                            ? "bg-resonance text-void font-semibold"
                            : "border border-hairline bg-void text-muted group-hover:border-neural group-hover:text-neural"
                        }`}
                      >
                        {node.depth}
                      </span>
                      <span className="truncate text-[11px] font-medium">{node.label}</span>
                    </button>
                  </Tooltip>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      </div>
    </motion.nav>
  );
}
