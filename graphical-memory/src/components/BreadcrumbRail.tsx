import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useLocation } from "wouter";
import { useNavigationDepth } from "../context/NavigationContext";

const SPRING = { type: "spring", stiffness: 360, damping: 28 } as const;

const PAGE_DOTS = [
  { href: "/", label: "Home" },
  { href: "/lab", label: "Memory Lab" },
  { href: "/journey", label: "300 Years" },
  { href: "/visual-math", label: "Visual Math" },
  { href: "/music", label: "Music" },
  { href: "/cyber", label: "Cyber" },
  { href: "/adventure", label: "Adventure" },
  { href: "/philosophy", label: "Philosophy" },
  { href: "/vision", label: "Vision" },
] as const;

export interface BreadcrumbHoverDetail {
  readonly href: string;
  readonly label: string;
  readonly depth: number;
}

function emitBreadcrumbHover(detail: BreadcrumbHoverDetail | null): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("chronos:breadcrumb-hover", { detail }));
}

/**
 * Minimalist left-edge breadcrumb navigation rendered as simple yellow dots.
 * Hovering a dot emits `chronos:breadcrumb-hover` and reveals which route each dot represents.
 */
export function BreadcrumbRail() {
  const [location, navigate] = useLocation();
  const { trail, setSubTrail, setFocusMode } = useNavigationDepth();
  const [railHovered, setRailHovered] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  // Nested sub-states beyond the route root (depth 2+)
  const subStates = trail.slice(location === "/" ? 1 : 2);

  return (
    <motion.nav
      drag
      dragMomentum={false}
      dragElastic={0.08}
      onMouseEnter={() => setRailHovered(true)}
      onMouseLeave={() => {
        setRailHovered(false);
        setHoveredKey(null);
        emitBreadcrumbHover(null);
      }}
      aria-label="Page and depth breadcrumb dots"
      className="fixed top-1/2 left-3 z-50 flex -translate-y-1/2 cursor-grab flex-col items-start gap-2 rounded-2xl border border-hairline/70 bg-elevated/65 px-2 py-3 backdrop-blur-md active:cursor-grabbing"
    >
      {/* Primary page dots (Home + all observatory views) */}
      {PAGE_DOTS.map((page, idx) => {
        const active =
          location === page.href || (page.href !== "/" && location.startsWith(`${page.href}/`));
        const hasSub = active && subStates.length > 0;
        const lit = active && !hasSub;
        const isHovered = hoveredKey === page.href;

        return (
          <button
            key={page.href}
            type="button"
            onMouseEnter={() => {
              setHoveredKey(page.href);
              emitBreadcrumbHover({ href: page.href, label: page.label, depth: idx === 0 ? 0 : 1 });
            }}
            onFocus={() => {
              setRailHovered(true);
              setHoveredKey(page.href);
              emitBreadcrumbHover({ href: page.href, label: page.label, depth: idx === 0 ? 0 : 1 });
            }}
            onBlur={() => {
              setHoveredKey(null);
              emitBreadcrumbHover(null);
            }}
            onClick={() => {
              setSubTrail([]);
              setFocusMode(false);
              navigate(page.href);
            }}
            aria-label={page.label}
            aria-current={lit ? "page" : undefined}
            className="group relative flex items-center gap-2.5 rounded-full px-0.5 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-resonance"
          >
            <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
              <motion.span
                animate={{
                  scale: lit || isHovered ? 1.35 : active ? 1.1 : 1,
                }}
                transition={SPRING}
                className={`block rounded-full transition-all ${
                  lit || isHovered
                    ? "h-2.5 w-2.5 bg-resonance shadow-[0_0_12px_#E6A84C,0_0_4px_#E6A84C]"
                    : active
                      ? "h-2 w-2 bg-resonance/75"
                      : "h-2 w-2 bg-resonance/35 group-hover:bg-resonance/85"
                }`}
              />
            </span>

            <AnimatePresence>
              {(railHovered || isHovered) && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.14 }}
                  className={`whitespace-nowrap pr-1.5 font-mono text-[11px] ${
                    lit || isHovered ? "font-semibold text-resonance" : "text-muted"
                  }`}
                >
                  {page.label}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        );
      })}

      {/* Nested depth dots for the active page (depth 2+) */}
      {subStates.length > 0 && (
        <>
          <span className="ml-1 h-px w-2.5 bg-resonance/30" aria-hidden="true" />
          {subStates.map((node, index) => {
            const isCurrent = index === subStates.length - 1;
            const key = `${node.depth}-${node.id}`;
            const isHovered = hoveredKey === key;
            return (
              <button
                key={key}
                type="button"
                onMouseEnter={() => {
                  setHoveredKey(key);
                  emitBreadcrumbHover({ href: location, label: node.label, depth: node.depth });
                }}
                onFocus={() => {
                  setRailHovered(true);
                  setHoveredKey(key);
                  emitBreadcrumbHover({ href: location, label: node.label, depth: node.depth });
                }}
                onClick={() => node.onActivate?.()}
                aria-label={`${node.label} (depth ${node.depth})`}
                aria-current={isCurrent ? "step" : undefined}
                className="group relative flex items-center gap-2.5 rounded-full px-0.5 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-resonance"
              >
                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                  <motion.span
                    animate={{ scale: isCurrent || isHovered ? 1.35 : 1 }}
                    transition={SPRING}
                    className={`block rounded-full transition-all ${
                      isCurrent || isHovered
                        ? "h-2.5 w-2.5 bg-resonance shadow-[0_0_12px_#E6A84C,0_0_4px_#E6A84C]"
                        : "h-1.5 w-1.5 bg-resonance/45 group-hover:bg-resonance/85"
                    }`}
                  />
                </span>

                <AnimatePresence>
                  {(railHovered || isHovered) && (
                    <motion.span
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -4 }}
                      transition={{ duration: 0.14 }}
                      className={`whitespace-nowrap pr-1.5 font-mono text-[10px] ${
                        isCurrent || isHovered ? "font-semibold text-resonance" : "text-muted"
                      }`}
                    >
                      {node.depth}. {node.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </>
      )}
    </motion.nav>
  );
}
