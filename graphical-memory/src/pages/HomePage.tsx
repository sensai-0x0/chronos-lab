import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Chronos4DModal } from "../components/Chronos4DModal";
import { HomeAttractorStage, type AttractorKind } from "../components/HomeAttractorStage";
import { HomeLensModal } from "../components/HomeLensModal";
import { Tooltip } from "../components/Tooltip";
import { useLens } from "../context/LensContext";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;
const HOME_MODAL_KEY = "chronos-home-lens-intro-seen";

interface ObservatoryRoute {
  readonly href: string;
  readonly wing: string;
  readonly title: string;
  readonly realLife: string;
  readonly mathematics: string;
}

const OBSERVATORY_ROUTES: readonly ObservatoryRoute[] = [
  {
    href: "/lab",
    wing: "Space & Memory",
    title: "Memory Lab",
    realLife: "Explore a 2D/3D neural memory graph and light up anatomical brain regions.",
    mathematics: "Force-directed 3D manifold with Louvain communities and depth projection.",
  },
  {
    href: "/journey",
    wing: "Space & Memory",
    title: "300 Years",
    realLife: "Walk through three centuries of musical evolution (1738–2022).",
    mathematics: "Three-layer evolutionary DAG with golden-angle blooms.",
  },
  {
    href: "/visual-math",
    wing: "Instruments",
    title: "Visual Math",
    realLife: "Steer seven living canvases—including the Cadence Harmonograph.",
    mathematics: "Kuramoto coupling, FFT orbits, Lorenz chaos, and Betti-0 topology.",
  },
  {
    href: "/music",
    wing: "Instruments",
    title: "Music",
    realLife: "Play a pure sine wave and discover human cognitive convergence.",
    mathematics: "Logarithmic 12-TET frequency synthesis paired with Web Audio.",
  },
  {
    href: "/cyber",
    wing: "Instruments",
    title: "Cyber",
    realLife: "Watch 1-bit SHA-256 avalanche, Flatlands flares, and Defender Islands.",
    mathematics: "FIPS 180-4 diffusion, rank-3 SVD residual, and velocity-gradient tensors.",
  },
  {
    href: "/philosophy",
    wing: "Inquiry & Ethos",
    title: "Philosophy",
    realLife: "See how memory becomes a world model, Wonder Gallery & 7 rules.",
    mathematics: "Variational free energy, reconsolidation plasticity & phyllotaxis.",
  },
];

const ATTRACTOR_ENTRIES: Readonly<
  Record<AttractorKind, { readonly label: string; readonly phonetic: string; readonly math: string; readonly realLife: string }>
> = {
  lorenz: {
    label: "Lorenz attractor",
    phonetic: "/ləˈrɛnts/",
    math: "a twin-winged deterministic flow whose nearby trajectories diverge exponentially yet remain bound within one luminous form.",
    realLife: "like weather or a fluttering butterfly: exact nature that stays wildly unpredictable yet always traces the same familiar shape.",
  },
  rossler: {
    label: "Rössler attractor",
    phonetic: "/ˈrœslɐ/",
    math: "a continuous spiral manifold that folds gently upon itself, revealing chaos in its simplest three-dimensional ribbon.",
    realLife: "like cream folded endlessly into coffee—one smooth spiral that never quite repeats the same swirl twice.",
  },
  aizawa: {
    label: "Aizawa attractor",
    phonetic: "/aɪˈzɑːwə/",
    math: "a toroidal dynamical system weaving polar filaments around a spherical core before sweeping back through its axis.",
    realLife: "like smoke rings breathing around a glowing lantern, looping outward and returning through the centre.",
  },
};

export function HomePage() {
  const { lens, setLens } = useLens();
  const [attractor, setAttractor] = useState<AttractorKind>("lorenz");
  const [speed, setSpeed] = useState(1.2);
  const [wingsOpen, setWingsOpen] = useState(false);
  const [phase, setPhase] = useState<"montage" | "fade-to-black" | "modal" | "journey" | "free">("montage");
  const [montageCaption, setMontageCaption] = useState("Lorenz Butterfly · Where chaos takes wing…");
  const [blackoutOpacity, setBlackoutOpacity] = useState(0);
  const [journeyStep, setJourneyStep] = useState(0);
  const [visionStageOpen, setVisionStageOpen] = useState(false);
  const [interactions, setInteractions] = useState(0);
  const [ambientOn, setAmbientOn] = useState(false);

  useEffect(() => {
    const onAmbient = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      if (typeof custom.detail === "boolean") setAmbientOn(custom.detail);
    };
    window.addEventListener("chronos-ambient-state", onAmbient);
    return () => window.removeEventListener("chronos-ambient-state", onAmbient);
  }, []);

  const toggleAmbient = useCallback(() => {
    window.dispatchEvent(new CustomEvent("chronos-toggle-ambient"));
  }, []);

  // Deterministic arrival montage (Lorenz -> Rössler -> Aizawa) -> fade to black -> Chronos 4D modal
  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const s = (now - start) / 1000;
      if (s < 3.5) {
        setAttractor("lorenz");
        setMontageCaption("Lorenz Butterfly · Where Science and Art take wing…");
      } else if (s < 7.0) {
        setAttractor("rossler");
        setMontageCaption("Rössler Ribbon · Folding time into luminous spirals…");
      } else if (s < 10.5) {
        setAttractor("aizawa");
        setMontageCaption("Aizawa Torus · Currents weaving through four-dimensional space…");
      } else if (s < 12.5) {
        setPhase("fade-to-black");
        const t = (s - 10.5) / 2.0;
        setBlackoutOpacity(Math.sin(t * Math.PI));
      } else {
        setAttractor("lorenz");
        setBlackoutOpacity(0);
        setPhase("modal");
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);
  const [dictVisible, setDictVisible] = useState(false);
  const [dictHovered, setDictHovered] = useState(false);
  const dictShownRef = useRef(0);

  const [introOpen, setIntroOpen] = useState(() => {
    try {
      return window.localStorage.getItem(HOME_MODAL_KEY) !== "1";
    } catch {
      return false;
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

  useEffect(() => {
    if (interactions === 0 || dictShownRef.current >= 2) return;
    dictShownRef.current += 1;
    setDictVisible(true);
    const t = window.setTimeout(() => setDictVisible(false), 5000);
    return () => window.clearTimeout(t);
  }, [interactions]);

  const entry = ATTRACTOR_ENTRIES[attractor];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-void text-starlight">
      <HomeLensModal open={introOpen} onClose={closeIntro} />

      {/* Full-screen 3D Attractor Canvas */}
      <HomeAttractorStage
        attractor={attractor}
        speed={speed}
        rainActive={visionStageOpen}
        onInteract={() => setInteractions((c) => c + 1)}
      />

      <Chronos4DModal
        open={phase === "modal"}
        onClose={() => setPhase("free")}
        onStartJourney={() => {
          setPhase("journey");
          setJourneyStep(0);
          setAttractor("lorenz");
        }}
        onViewVision={() => {
          setPhase("free");
          setVisionStageOpen(true);
        }}
        soundOn={ambientOn}
        onToggleSound={toggleAmbient}
      />

      {/* Arrival montage caption + ambient sound + skip */}
      {(phase === "montage" || phase === "fade-to-black") && (
        <div
          className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#ffd43b]/30 bg-elevated/65 px-4 py-1.5 text-sm text-[#ffd43b] backdrop-blur-md"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }}
        >
          <span>{montageCaption}</span>
          <button
            type="button"
            onClick={toggleAmbient}
            aria-pressed={ambientOn}
            style={{ fontStyle: "normal" }}
            className="rounded-full border border-[#ffd43b]/30 bg-void/60 px-2.5 py-0.5 font-mono text-[10px] text-[#ffd43b] hover:border-[#ffd43b]"
          >
            {ambientOn ? "Sound: On" : "Listen: An Ending"}
          </button>
          <button
            type="button"
            onClick={() => {
              setBlackoutOpacity(0);
              setAttractor("lorenz");
              setPhase("modal");
            }}
            style={{ fontStyle: "normal" }}
            className="rounded-full border border-hairline bg-void/60 px-2.5 py-0.5 font-mono text-[10px] text-muted hover:text-starlight"
          >
            Skip
          </button>
        </div>
      )}

      {/* Fade-to-black veil */}
      {blackoutOpacity > 0.01 && (
        <div
          className="pointer-events-none fixed inset-0 z-50 bg-void"
          style={{ opacity: blackoutOpacity }}
          aria-hidden="true"
        />
      )}

      {/* Deterministic Fixed Journey bar after modal */}
      {phase === "journey" && (
        <aside className="fixed bottom-16 left-16 z-40 w-80 rounded-xl border border-[#ffd43b]/40 bg-elevated/92 p-3.5 text-xs shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between font-mono text-[10px] text-[#ffd43b]">
            <span>Fixed Journey · Step {journeyStep + 1} / 4</span>
            <button type="button" onClick={() => setPhase("free")} className="text-muted hover:text-starlight">
              Exit
            </button>
          </div>
          {journeyStep === 0 && (
            <>
              <h3 className="mt-1 font-display text-sm font-semibold">1. Lorenz Chaos</h3>
              <p className="mt-1 text-muted">Drag to orbit the twin-winged Lorenz attractor.</p>
            </>
          )}
          {journeyStep === 1 && (
            <>
              <h3 className="mt-1 font-display text-sm font-semibold">2. Rössler Spiral</h3>
              <p className="mt-1 text-muted">Watch time fold into a smooth three-dimensional ribbon.</p>
            </>
          )}
          {journeyStep === 2 && (
            <>
              <h3 className="mt-1 font-display text-sm font-semibold">3. Enter Memory Lab</h3>
              <p className="mt-1 text-muted">Explore the 3D neural memory graph and brain regions.</p>
              <Link href="/lab" className="mt-2 inline-block rounded-full bg-neural px-3 py-1 text-[11px] font-medium text-void">
                Open Memory Lab
              </Link>
            </>
          )}
          {journeyStep === 3 && (
            <>
              <h3 className="mt-1 font-display text-sm font-semibold">4. Step Into Vision</h3>
              <p className="mt-1 text-muted">Reveal the Vision artwork beneath the golden rain.</p>
              <button
                type="button"
                onClick={() => setVisionStageOpen(true)}
                className="mt-2 inline-block rounded-full bg-[#ffd43b] px-3 py-1 text-[11px] font-semibold text-void"
              >
                View Vision
              </button>
            </>
          )}
          <div className="mt-3 flex justify-end gap-2">
            {journeyStep > 0 && (
              <button
                type="button"
                onClick={() => {
                  const prev = journeyStep - 1;
                  setJourneyStep(prev);
                  setAttractor(prev === 0 ? "lorenz" : prev === 1 ? "rossler" : "aizawa");
                }}
                className="rounded-full border border-hairline px-3 py-1 text-[11px] text-muted hover:text-starlight"
              >
                Prev
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (journeyStep >= 3) {
                  setPhase("free");
                } else {
                  const next = journeyStep + 1;
                  setJourneyStep(next);
                  setAttractor(next === 1 ? "rossler" : "aizawa");
                }
              }}
              className="rounded-full bg-[#ffd43b] px-3 py-1 text-[11px] font-semibold text-void"
            >
              {journeyStep >= 3 ? "Finish" : "Next"}
            </button>
          </div>
        </aside>
      )}

      {/* Full-screen Vision with broken-down floating boxes over raining particles */}
      <AnimatePresence>
        {visionStageOpen && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none"
            aria-label="Chronos Lab Vision"
          >
            <div className="pointer-events-auto fixed top-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#ffd43b]/35 bg-elevated/85 px-4 py-1.5 backdrop-blur-md">
              <span className="font-mono text-[11px] text-[#ffd43b]">Chronos Lab · Vision</span>
              <button
                type="button"
                onClick={() => setVisionStageOpen(false)}
                className="rounded-full bg-[#ffd43b] px-3 py-1 text-[11px] font-semibold text-void"
              >
                Return to Attractor
              </button>
            </div>

            <div className="pointer-events-auto w-[min(54vw,500px)] overflow-hidden rounded-2xl border border-[#ffd43b]/35 shadow-2xl">
              <img
                src="/chronos-vision.png"
                alt="Father and daughter standing beneath luminous golden attractors"
                className="block w-full"
              />
            </div>

            {[
              { cls: "top-20 left-16", title: "First-Person Life", text: "Technology must serve lived human experience, never replace it." },
              { cls: "top-20 right-8", title: "Creativity & Presence", text: "Mathematics, neuroscience, music, and systems as instruments of beauty." },
              { cls: "bottom-24 left-16", title: "Protect Our Earth", text: "Build honest tools worthy of the living planet we share." },
              { cls: "bottom-24 right-8", title: "Peace and Love, World.", text: "Dance in the streets with open hearts and active souls." },
            ].map((b) => (
              <div
                key={b.title}
                className={`pointer-events-auto fixed hidden w-64 rounded-xl border border-hairline bg-elevated/85 p-3.5 backdrop-blur-md lg:block ${b.cls}`}
              >
                <h3 className="font-display text-xs font-semibold text-[#ffd43b]">{b.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-starlight/90">{b.text}</p>
              </div>
            ))}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Top-left compact Art Controller */}
      <motion.aside
        drag
        dragMomentum={false}
        dragElastic={0.08}
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={SPRING}
        className="fixed top-4 left-16 z-30 w-60 cursor-grab space-y-2.5 rounded-xl border border-hairline bg-elevated/82 p-3.5 text-xs shadow-2xl backdrop-blur-md active:cursor-grabbing"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-starlight uppercase">
            Chronos Lab
          </span>
          <span className="font-mono text-[10px] text-[#ffd43b]">3D Attractor</span>
        </div>

        <div className="flex flex-wrap gap-1">
          {(["lorenz", "rossler", "aizawa"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => {
                setAttractor(kind);
                setInteractions((c) => c + 1);
              }}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] capitalize transition-colors ${
                attractor === kind
                  ? "border-[#ffd43b] bg-[#ffd43b] font-semibold text-void"
                  : "border-hairline bg-void/60 text-muted hover:text-starlight"
              }`}
            >
              {kind}
            </button>
          ))}
        </div>

        <div>
          <div className="flex justify-between font-mono text-[10px] text-muted">
            <label htmlFor="home-attractor-speed">Time scale</label>
            <output htmlFor="home-attractor-speed" className="text-[#ffd43b]">
              {speed.toFixed(2)}×
            </output>
          </div>
          <input
            id="home-attractor-speed"
            type="range"
            min={0.2}
            max={3.0}
            step={0.1}
            value={speed}
            onChange={(e) => setSpeed(e.currentTarget.valueAsNumber)}
            className="mt-1 w-full accent-[#ffd43b]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          <Tooltip content="Open the full Observatory Wings drawer">
            <button
              type="button"
              onClick={() => setWingsOpen((v) => !v)}
              className="flex-1 rounded-full bg-[#ffd43b] px-3 py-1.5 text-[11px] font-semibold text-void transition-transform hover:scale-[1.02]"
            >
              {wingsOpen ? "Hide Wings" : "Explore the Art"}
            </button>
          </Tooltip>
          <Link
            href="/lab"
            className="rounded-full border border-neural/60 bg-void/70 px-3 py-1.5 text-[11px] font-medium text-neural transition-colors hover:border-neural"
          >
            3D Lab
          </Link>
        </div>
      </motion.aside>

      {/* Bottom-right Scripted Dictionary Definition in Attractor Gold (#ffd43b) */}
      <div
        onMouseEnter={() => setDictHovered(true)}
        onMouseLeave={() => setDictHovered(false)}
        className="fixed right-4 bottom-16 z-30 max-w-sm"
      >
        {dictVisible || dictHovered ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-[#ffd43b]/30 bg-elevated/80 px-4 py-3 text-[#ffd43b] shadow-xl backdrop-blur-md"
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2 text-lg font-semibold">
                <span>{entry.label}</span>
                <span className="font-mono text-[10px] not-italic opacity-75">{entry.phonetic}</span>
                <span className="text-sm opacity-85">n.</span>
              </div>
              <button
                type="button"
                onClick={() => setLens(lens === "real-life" ? "mathematics" : "real-life")}
                style={{ fontStyle: "normal" }}
                className="rounded-full border border-[#ffd43b]/35 bg-void/70 px-2.5 py-0.5 font-mono text-[10px] text-[#ffd43b] hover:border-[#ffd43b]"
              >
                {lens === "real-life" ? "In real life" : "In mathematics"}
              </button>
            </div>
            <p className="mt-1 text-base leading-snug text-[#ffe066]">
              {lens === "real-life" ? entry.realLife : entry.math}
            </p>
          </motion.div>
        ) : (
          <div
            className="rounded-full border border-[#ffd43b]/20 bg-elevated/65 px-3 py-1 text-xs text-[#ffd43b]/75 backdrop-blur-md"
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontStyle: "italic" }}
          >
            {entry.label} · hover for definition
          </div>
        )}
      </div>

      {/* Progressive Observatory Wings Drawer */}
      <AnimatePresence>
        {wingsOpen && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={SPRING}
            aria-label="Observatory Wings"
            className="fixed right-4 bottom-20 left-16 z-40 mx-auto max-w-4xl rounded-2xl border border-hairline bg-elevated/92 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.8)] backdrop-blur-md"
          >
            <div className="mb-3 flex items-center justify-between border-b border-hairline pb-2.5">
              <div>
                <p className="font-mono text-[10px] text-resonance">Observatory Wings</p>
                <h2 className="font-display text-base font-semibold text-starlight">
                  Step deeper into Chronos Lab
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWingsOpen(false)}
                aria-label="Close Observatory Wings"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-hairline text-xs text-muted hover:border-resonance hover:text-starlight"
              >
                ×
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {OBSERVATORY_ROUTES.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className="group rounded-xl border border-hairline bg-void/70 p-3.5 transition-colors hover:border-neural"
                >
                  <span className="font-mono text-[10px] text-neural">{route.wing}</span>
                  <h3 className="mt-0.5 font-display text-sm font-semibold text-starlight group-hover:text-resonance">
                    {route.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {lens === "real-life" ? route.realLife : route.mathematics}
                  </p>
                </Link>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
