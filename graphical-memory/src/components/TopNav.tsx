import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useNavigationDepth } from "../context/NavigationContext";
import { Tooltip } from "./Tooltip";

const NAV_ITEMS = [
  { href: "/", label: "Home", tip: "Chronos Lab overview & three regimes" },
  { href: "/lab", label: "Memory Lab", tip: "Interactive 2D/3D neural memory graph", hint: "BlendedView · Point-cloud brain" },
  { href: "/journey", label: "300 Years", tip: "Music over 300 years (1738–2022)", hint: "Linear evolution · Ancestors & descendants" },
  { href: "/visual-math", label: "Visual Math", tip: "Seven lenses & Cadence Harmonograph", hint: "Live interactive canvases" },
  { href: "/music", label: "Music", tip: "Ode to music & interactive sine-wave oscilloscope", hint: "110 Hz – 1760 Hz" },
  { href: "/cyber", label: "Cyber", tip: "SHA-256 Avalanche, Adversarial Flatlands & Defender Islands", hint: "Timing & complex systems" },
  { href: "/philosophy", label: "Philosophy", tip: "Contemplative mathematics, world models & honest instruments" },
  { href: "/vision", label: "Vision", tip: "Chronos Lab vision & testament" },
] as const;

export function TopNav() {
  const [location] = useLocation();
  const { focusMode } = useNavigationDepth();
  const isCanvasRoute = location === "/lab" || location === "/journey" || location.startsWith("/journey/");

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [initialPeek, setInitialPeek] = useState(true);
  const peekTimer = useRef<number | null>(null);

  useEffect(() => {
    setInitialPeek(true);
    if (peekTimer.current) window.clearTimeout(peekTimer.current);
    if (isCanvasRoute) {
      peekTimer.current = window.setTimeout(() => setInitialPeek(false), 2600);
    }
    return () => {
      if (peekTimer.current) window.clearTimeout(peekTimer.current);
    };
  }, [isCanvasRoute, location]);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (e.clientY <= 28) setHovered(true);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const visible = !focusMode && (hovered || focused || (isCanvasRoute ? initialPeek : atTop));

  return (
    <>
      <div
        onMouseEnter={() => setHovered(true)}
        className="fixed top-0 right-0 left-0 z-40 flex h-5 justify-center"
        aria-hidden="true"
      >
        {!visible && (
          <span className="mt-1.5 h-1 w-14 rounded-full bg-hairline/90 transition-colors hover:bg-neural" />
        )}
      </div>

      <motion.header
        initial={false}
        animate={visible ? { y: 0, opacity: 1 } : { y: -76, opacity: 0 }}
        transition={{ type: "spring", stiffness: 360, damping: 32 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
        className={`fixed top-3 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-6xl -translate-x-1/2 ${
          visible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-hairline bg-elevated/92 px-3 py-1.5 backdrop-blur-md lg:rounded-full"
        >
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full px-2 py-1 font-display text-sm font-semibold tracking-tight text-starlight transition-colors hover:text-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            <span className="h-2 w-2 rounded-full bg-resonance shadow-[0_0_10px_#E6A84C]" aria-hidden="true" />
            <span>Chronos Lab</span>
          </Link>

          <div className="flex flex-wrap items-center gap-0.5 sm:gap-1" role="list">
            {NAV_ITEMS.map((item) => {
              const active = location === item.href || (item.href !== "/" && location.startsWith(`${item.href}/`));
              return (
                <Tooltip key={item.href} content={item.tip} hint={"hint" in item ? item.hint : undefined}>
                  <Link
                    href={item.href}
                    className={`relative rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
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
                    <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                  </Link>
                </Tooltip>
              );
            })}
          </div>
        </nav>
      </motion.header>
    </>
  );
}
