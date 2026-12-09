import { motion } from "framer-motion";
import { useCallback, useState } from "react";
import { Link } from "wouter";
import { HomeLensModal } from "../components/HomeLensModal";
import { MiniConstellation } from "../components/MiniConstellation";
import { Tooltip } from "../components/Tooltip";
import { useLens } from "../context/LensContext";
import { MEMORY_DIMENSIONS } from "../data/chronos-content";
import { THREE_REGIMES } from "../data/founding-content";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;
const HOME_MODAL_KEY = "chronos-home-lens-intro-seen";

interface ObservatoryRoute {
  readonly href: string;
  readonly wing: string;
  readonly title: string;
  readonly realLife: string;
  readonly mathematics: string;
  readonly accent: "resonance" | "neural";
}

const OBSERVATORY_ROUTES: readonly ObservatoryRoute[] = [
  {
    href: "/lab",
    wing: "Space & Memory",
    title: "Memory Lab",
    realLife: "Explore a 2D/3D neural memory graph and light up anatomical brain regions by memory type.",
    mathematics: "Force-directed 3D manifold with Louvain communities, depth projection, and point-cloud morphing.",
    accent: "resonance",
  },
  {
    href: "/journey",
    wing: "Space & Memory",
    title: "300 Years",
    realLife: "Walk through three centuries of musical evolution (1738–2022) from era-shifters to motifs.",
    mathematics: "Three-layer evolutionary DAG with golden-angle blooms and transformation lineage.",
    accent: "neural",
  },
  {
    href: "/visual-math",
    wing: "Instruments",
    title: "Visual Math",
    realLife: "Steer seven living canvases—waves, orbits, flows, attractors, and the Cadence Harmonograph.",
    mathematics: "Kuramoto coupling, FFT orbits, torus manifolds, RK4 Lorenz chaos, and Betti-0 topology.",
    accent: "neural",
  },
  {
    href: "/music",
    wing: "Instruments",
    title: "Music",
    realLife: "Play a pure luminous sine wave and discover why humans experience music across every cognitive faculty.",
    mathematics: "Logarithmic 12-TET frequency synthesis paired with real-time Web Audio oscillation.",
    accent: "resonance",
  },
  {
    href: "/cyber",
    wing: "Instruments",
    title: "Cyber",
    realLife: "Watch one flipped bit scramble SHA-256 across 64 rounds, or steer currents in Defender Islands.",
    mathematics: "FIPS 180-4 avalanche diffusion, rank-3 SVD traffic baselines, and fluid velocity gradients.",
    accent: "neural",
  },
  {
    href: "/philosophy",
    wing: "Inquiry & Ethos",
    title: "Philosophy",
    realLife: "See how memory becomes a predictive world model, explore Wonder Gallery drawings, and read the 7 rules.",
    mathematics: "Variational free energy, reconsolidation plasticity, Vogel phyllotaxis, and invariant design rules.",
    accent: "resonance",
  },
  {
    href: "/vision",
    wing: "Inquiry & Ethos",
    title: "Vision",
    realLife: "Why Chronos Lab puts first-person human experience, Earth, and creative presence first.",
    mathematics: "The human boundary: some things are meant to be lived, not reduced to equations.",
    accent: "neural",
  },
];

export function HomePage() {
  const { lens } = useLens();
  const [activeDimId, setActiveDimId] = useState("systems-of-memory");
  const [tempo, setTempo] = useState(1.0);
  const [introOpen, setIntroOpen] = useState(() => {
    try {
      return window.localStorage.getItem(HOME_MODAL_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const closeIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      window.localStorage.setItem(HOME_MODAL_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const activeDim = MEMORY_DIMENSIONS.find((d) => d.id === activeDimId) ?? MEMORY_DIMENSIONS[0]!;

  return (
    <div className="px-6 py-8 text-starlight sm:px-8 sm:py-10">
      <HomeLensModal open={introOpen} onClose={closeIntro} />

      {/* HERO: Focused Observatory Gateway */}
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING}
          className="space-y-4"
        >
          <p className="font-mono text-xs text-resonance">Chronos Lab · Living Easel Observatory</p>
          <h1 className="max-w-2xl font-display text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl">
            Creativity at the juncture of Mathematics, Systems, Neuroscience, and Music.
          </h1>
          <p className="max-w-[60ch] text-sm leading-relaxed text-muted sm:text-base">
            Every view below opens as a living artwork on the easel—drag sheets across the canvas, dismiss them to
            admire the generative space, or step directly into the 3D observatories.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Tooltip content="Launch the interactive 2D/3D neural memory graph" hint="Point-cloud brain · Camera bank">
              <Link
                href="/lab"
                className="inline-flex items-center rounded-full bg-resonance px-4 py-2 text-xs font-medium text-void transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural sm:text-sm"
              >
                Open Memory Lab
              </Link>
            </Tooltip>
            <Link
              href="/visual-math"
              className="inline-flex items-center rounded-full border border-neural/60 bg-elevated/80 px-4 py-2 text-xs font-medium text-starlight transition-colors hover:border-neural sm:text-sm"
            >
              Visual Math
            </Link>
            <button
              type="button"
              onClick={() => setIntroOpen(true)}
              className="inline-flex items-center rounded-full border border-hairline bg-elevated/80 px-4 py-2 text-xs font-medium text-muted transition-colors hover:text-starlight"
            >
              How to read this site
            </button>
          </div>

          {/* Compact Three Regimes strip */}
          <div className="flex flex-wrap gap-2 pt-2">
            {THREE_REGIMES.map((regime) => (
              <Tooltip
                key={regime.id}
                content={lens === "real-life" ? regime.realLife : regime.mathematics}
                hint={regime.inNature}
              >
                <span className="rounded-full border border-hairline bg-elevated/70 px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:border-neural hover:text-starlight">
                  {regime.label}
                </span>
              </Tooltip>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...SPRING, delay: 0.06 }}
          className="flex flex-col items-center rounded-xl border border-hairline bg-elevated/75 p-4 backdrop-blur-md"
        >
          <MiniConstellation activeId={activeDimId} tempo={tempo} onSelect={setActiveDimId} />
          <p className="mt-1 text-center font-mono text-xs text-starlight">
            {activeDim.title} · <span className="text-muted">{activeDim.sources} sources</span>
          </p>
          <div className="mt-3 w-full max-w-xs border-t border-hairline pt-2.5">
            <div className="flex items-center justify-between font-mono text-[11px] text-muted">
              <label htmlFor="constellation-tempo">Memory tempo</label>
              <output htmlFor="constellation-tempo" className="text-resonance">
                {tempo.toFixed(1)}× ({Math.round(tempo * 60)} bpm)
              </output>
            </div>
            <input
              id="constellation-tempo"
              type="range"
              min={0.2}
              max={3.0}
              step={0.1}
              value={tempo}
              onChange={(e) => setTempo(e.currentTarget.valueAsNumber)}
              className="mt-1 w-full accent-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
            />
          </div>
        </motion.div>
      </section>

      {/* FLUID ROUTE HIERARCHY MAP */}
      <section className="mt-8 border-t border-hairline pt-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-starlight">Observatory Wings</h2>
          <span className="font-mono text-[11px] text-muted">Select any wing to place it on the easel</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OBSERVATORY_ROUTES.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className="group flex flex-col justify-between rounded-xl border border-hairline bg-elevated/70 p-4 transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] ${
                      route.accent === "resonance" ? "text-resonance" : "text-neural"
                    }`}
                  >
                    {route.wing}
                  </span>
                  <span className="font-mono text-[10px] text-muted transition-colors group-hover:text-starlight">
                    Open
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-starlight group-hover:text-resonance">
                  {route.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted">
                  {lens === "real-life" ? route.realLife : route.mathematics}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
