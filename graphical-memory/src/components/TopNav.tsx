import { motion } from "framer-motion";
import { useEffect, useState } from "react";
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
  { href: "/adventure", label: "Adventure", tip: "Agent Vector Adventure: Choose-your-own trajectory in 6D tensor space" },
  { href: "/philosophy", label: "Philosophy", tip: "Contemplative mathematics, world models & honest instruments" },
  { href: "/vision", label: "Vision", tip: "Chronos Lab vision & testament" },
] as const;

export function TopNav() {
  const [location] = useLocation();
  const { focusMode } = useNavigationDepth();

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (e.clientY <= 28) setHovered(true);
    };
    const onAmbient = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      if (typeof custom.detail === "boolean") setSoundOn(custom.detail);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("chronos-ambient-state", onAmbient);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("chronos-ambient-state", onAmbient);
    };
  }, []);

  const isOscilloscopePage = location === "/music";
  const toggleSound = () => window.dispatchEvent(new CustomEvent("chronos-toggle-ambient"));
  const visible = !focusMode && (hovered || focused);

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

      {/* Persistent Philosophy · Vision · Sound companion header following the user across every route */}
      {!focusMode && !visible && (
        <div className="fixed top-2.5 right-4 z-40 flex items-center gap-1.5 rounded-full border border-hairline bg-elevated/82 px-2.5 py-1 text-[11px] backdrop-blur-md">
          <Link
            href="/philosophy"
            className={`rounded-full px-2 py-0.5 font-medium transition-colors ${
              location === "/philosophy" ? "bg-[#ffd43b] text-void" : "text-starlight/85 hover:text-[#ffd43b]"
            }`}
          >
            Philosophy
          </Link>
          <Link
            href="/vision"
            className={`rounded-full px-2 py-0.5 font-medium transition-colors ${
              location === "/vision" ? "bg-[#ffd43b] text-void" : "text-starlight/85 hover:text-[#ffd43b]"
            }`}
          >
            Vision
          </Link>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] transition-colors ${
              soundOn && !isOscilloscopePage
                ? "bg-[#ffd43b] font-semibold text-void"
                : "text-[#ffd43b] hover:bg-white/5"
            }`}
          >
            {soundOn ? (isOscilloscopePage ? "Sound: Paused" : "Sound: On") : "Sound: Off"}
          </button>
        </div>
      )}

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
        className={`fixed top-3 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-7xl -translate-x-1/2 ${
          visible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-hairline bg-elevated/92 px-3 py-1.5 backdrop-blur-md lg:rounded-full"
        >
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-full px-2 py-1 font-display text-sm font-semibold tracking-tight text-starlight transition-colors hover:text-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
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
                    className={`relative shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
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
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              className={`ml-1 shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                soundOn && !isOscilloscopePage
                  ? "border-[#ffd43b] bg-[#ffd43b] font-semibold text-void"
                  : "border-[#ffd43b]/35 text-[#ffd43b] hover:border-[#ffd43b]"
              }`}
            >
              {soundOn ? (isOscilloscopePage ? "Sound: Paused" : "Sound: On") : "Sound: Off"}
            </button>
          </div>
        </nav>
      </motion.header>
    </>
  );
}
