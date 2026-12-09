import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { Tooltip } from "./Tooltip";

const NAV_ITEMS = [
  { href: "/", label: "Home", tip: "Chronos Lab overview & living showcase" },
  { href: "/lab", label: "Memory Lab", tip: "Interactive 2D/3D memory graph", hint: "BlendedView" },
  { href: "/journey", label: "Journey", tip: "Music motif journey through fringe era-shifters, 1738 to now", hint: "4 layers · 9 transformations" },
  { href: "/visual-math", label: "Visual Math", tip: "Six representations of temporal tensors" },
  { href: "/vision", label: "Vision", tip: "Testament, philosophy & Memory Atlas" },
] as const;

export function TopNav() {
  const [location] = useLocation();

  return (
    <header className="fixed top-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2">
      <nav
        aria-label="Primary navigation"
        className="flex items-center justify-between gap-3 rounded-full border border-hairline bg-elevated/85 px-3 py-1.5 backdrop-blur-md"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full px-2.5 py-1 font-display text-sm font-semibold tracking-tight text-starlight transition-colors hover:text-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
        >
          <span className="h-2 w-2 rounded-full bg-resonance shadow-[0_0_10px_#E6A84C]" aria-hidden="true" />
          <span>Chronos Lab</span>
        </Link>

        <div className="flex items-center gap-1" role="list">
          {NAV_ITEMS.map((item) => {
            const active = location === item.href || (item.href !== "/" && location.startsWith(`${item.href}/`));
            return (
              <Tooltip key={item.href} content={item.tip} hint={"hint" in item ? item.hint : undefined}>
                <Link
                  href={item.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                    active ? "text-void" : "text-muted hover:text-starlight"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-starlight"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              </Tooltip>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
