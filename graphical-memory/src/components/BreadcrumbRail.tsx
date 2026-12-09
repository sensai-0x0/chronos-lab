import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useNavigationDepth } from "../context/NavigationContext";
import { Tooltip } from "./Tooltip";

const SPRING = { type: "spring", stiffness: 360, damping: 28 } as const;

const PAGE_DOTS = [
  { href: "/", label: "Home" },
  { href: "/lab", label: "Memory Lab" },
  { href: "/journey", label: "300 Years" },
  { href: "/visual-math", label: "Visual Math" },
  { href: "/music", label: "Music" },
  { href: "/cyber", label: "Cyber" },
  { href: "/philosophy", label: "Philosophy" },
  { href: "/vision", label: "Vision" },
] as const;

/**
 * Minimalist left-edge breadcrumb navigation rendered as simple yellow dots.
 * The active/pressed dot lights up with a warm gold glow; includes Home, all pages, and nested depth states.
 */
export function BreadcrumbRail() {
  const [location, navigate] = useLocation();
  const { trail, setSubTrail, setFocusMode } = useNavigationDepth();

  // Nested sub-states beyond the route root (depth 2+)
  const subStates = trail.slice(location === "/" ? 1 : 2);

  return (
    <motion.nav
      drag
      dragMomentum={false}
      dragElastic={0.08}
      aria-label="Page and depth breadcrumb dots"
      className="fixed top-1/2 left-3 z-50 flex -translate-y-1/2 cursor-grab flex-col items-center gap-2.5 rounded-full border border-hairline/70 bg-elevated/55 px-2 py-3 backdrop-blur-md active:cursor-grabbing"
    >
      {/* Primary page dots (Home + all observatory views) */}
      {PAGE_DOTS.map((page, idx) => {
        const active =
          location === page.href || (page.href !== "/" && location.startsWith(`${page.href}/`));
        const hasSub = active && subStates.length > 0;
        const lit = active && !hasSub;

        return (
          <Tooltip key={page.href} content={page.label} hint={idx === 0 ? "Root (Home)" : "Page"}>
            <button
              type="button"
              onClick={() => {
                setSubTrail([]);
                setFocusMode(false);
                navigate(page.href);
              }}
              aria-label={page.label}
              aria-current={lit ? "page" : undefined}
              className="group relative flex h-4 w-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-resonance"
            >
              <motion.span
                animate={{
                  scale: lit ? 1.35 : active ? 1.1 : 1,
                }}
                transition={SPRING}
                className={`block rounded-full transition-all ${
                  lit
                    ? "h-2.5 w-2.5 bg-resonance shadow-[0_0_12px_#E6A84C,0_0_4px_#E6A84C]"
                    : active
                      ? "h-2 w-2 bg-resonance/75"
                      : "h-2 w-2 bg-resonance/30 group-hover:scale-125 group-hover:bg-resonance/80"
                }`}
              />
            </button>
          </Tooltip>
        );
      })}

      {/* Nested depth dots for the active page (depth 2+) */}
      {subStates.length > 0 && (
        <>
          <span className="h-px w-2.5 bg-resonance/30" aria-hidden="true" />
          {subStates.map((node, index) => {
            const isCurrent = index === subStates.length - 1;
            return (
              <Tooltip
                key={`${node.depth}-${node.id}`}
                content={node.label}
                hint={`Depth ${node.depth}`}
              >
                <button
                  type="button"
                  onClick={() => node.onActivate?.()}
                  aria-label={`${node.label} (depth ${node.depth})`}
                  aria-current={isCurrent ? "step" : undefined}
                  className="group relative flex h-4 w-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-resonance"
                >
                  <motion.span
                    animate={{ scale: isCurrent ? 1.35 : 1 }}
                    transition={SPRING}
                    className={`block rounded-full transition-all ${
                      isCurrent
                        ? "h-2.5 w-2.5 bg-resonance shadow-[0_0_12px_#E6A84C,0_0_4px_#E6A84C]"
                        : "h-1.5 w-1.5 bg-resonance/45 group-hover:scale-125 group-hover:bg-resonance/85"
                    }`}
                  />
                </button>
              </Tooltip>
            );
          })}
        </>
      )}
    </motion.nav>
  );
}
