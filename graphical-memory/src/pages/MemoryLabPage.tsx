import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CameraControlBank } from "../components/CameraControlBank";
import { MemoryLabIntroModal } from "../components/MemoryLabIntroModal";
import { Tooltip } from "../components/Tooltip";
import { useLens } from "../context/LensContext";
import { AxisConsole } from "../controls/AxisConsole";
import { MemoryInspector } from "../controls/MemoryInspector";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { DEFAULT_AXES, withAxis, type AxisKey, type MemoryAxes } from "../mathematics/axes";
import {
  DEFAULT_LAB_CAMERA,
  TOP_DOWN_CAMERA,
  panCamera,
  zoomCamera,
  type CameraPose,
} from "../mathematics/camera-control";
import { deriveVisuals } from "../mathematics/derive";
import { DEFAULT_DEPTH, clampDepth } from "../mathematics/dimension";
import { analyseMemory } from "../memory/analyse";
import { generateSampleMemory } from "../memory/sample";
import { neighbourhood } from "../memory/view-model";
import { BlendedView } from "../visualisation/BlendedView";
import type { CameraCommand } from "../visualisation/MemoryGraph3D";
import { createPositionBridge } from "../visualisation/position-bridge";

const INTRO_STORAGE_KEY = "chronos-memory-lab-intro-seen";

interface ActionChip {
  readonly id: string;
  readonly label: string;
  readonly targetAxes?: Partial<MemoryAxes>;
  readonly targetDepth?: number;
  readonly realLife: string;
  readonly mathematics: string;
}

const ACTION_CHIPS: readonly ActionChip[] = [
  {
    id: "pulse",
    label: "Pulse recall",
    targetAxes: { cadence: 8.5, luminosity: 2.2 },
    realLife: "Accelerating recall rhythm—memories fire rapidly along their strongest associative pathways.",
    mathematics: "Cadence → 8.50, Luminosity → 2.20: shortening pulseIntervalMs and raising bloomStrength.",
  },
  {
    id: "bind",
    label: "Bind communities",
    targetAxes: { coherence: 0.94, convergence: 0.25 },
    realLife: "Related memories gather into tight neighbourhoods while distant themes drift gently apart.",
    mathematics: "Coherence → 0.94: maximizing intraLinkStrength while relaxing inter-community springs.",
  },
  {
    id: "fold",
    label: "Fold to 2D",
    targetDepth: 0.02,
    realLife: "Folding three-dimensional memory space flat onto a single archival map.",
    mathematics: "Depth → 0.02: flatten force collapses z-coordinates onto the orthographic plane.",
  },
  {
    id: "unfold",
    label: "Unfold 3D",
    targetDepth: 1.0,
    targetAxes: { curvature: 4.8 },
    realLife: "Restoring full three-dimensional depth with sweeping curved threads between moments.",
    mathematics: "Depth → 1.00, Curvature → 4.80: full z-extent restored with elevated link arc curvatureScale.",
  },
  {
    id: "converge",
    label: "Converge core",
    targetAxes: { convergence: 0.85, coherence: 0.45 },
    realLife: "Drawing every memory inward toward a shared emotional centre of gravity.",
    mathematics: "Convergence → 0.85: increasing centralPull and attenuating charge repulsion.",
  },
];

type DockTab = "brain" | "axes";

export function MemoryLabPage() {
  const analysis = useMemo(() => analyseMemory(generateSampleMemory()), []);
  const bridge = useMemo(() => createPositionBridge(), []);
  const reducedMotion = useReducedMotion();
  const { lens } = useLens();

  const [axes, setAxes] = useState<MemoryAxes>(DEFAULT_AXES);
  const [depth, setDepth] = useState(DEFAULT_DEPTH);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [dockTab, setDockTab] = useState<DockTab>("brain");
  const [activeNote, setActiveNote] = useState<ActionChip | null>(null);

  const [cameraPose, setCameraPose] = useState<CameraPose>(DEFAULT_LAB_CAMERA);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const cmdCounter = useRef(0);

  const [introOpen, setIntroOpen] = useState(() => {
    try {
      return window.localStorage.getItem(INTRO_STORAGE_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const animRef = useRef<number | null>(null);

  const issueCamera = useCallback((nextPose: CameraPose) => {
    cmdCounter.current += 1;
    setCameraPose(nextPose);
    setCameraCommand({ id: cmdCounter.current, pose: nextPose });
  }, []);

  const handleZoomIn = useCallback(() => issueCamera(zoomCamera(cameraPose, 0.78)), [cameraPose, issueCamera]);
  const handleZoomOut = useCallback(() => issueCamera(zoomCamera(cameraPose, 1.28)), [cameraPose, issueCamera]);
  const handlePan = useCallback((dx: number, dy: number) => issueCamera(panCamera(cameraPose, dx, dy)), [cameraPose, issueCamera]);
  const handleTopDown = useCallback(() => issueCamera(TOP_DOWN_CAMERA), [issueCamera]);
  const handleCameraReset = useCallback(() => issueCamera(DEFAULT_LAB_CAMERA), [issueCamera]);

  const closeIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const visuals = useMemo(() => deriveVisuals(axes), [axes]);
  const highlighted = useMemo(
    () => neighbourhood(analysis.graph, hoveredId ?? selectedId),
    [analysis.graph, hoveredId, selectedId],
  );

  const changeAxis = useCallback((key: AxisKey, value: number) => setAxes((current) => withAxis(current, key, value)), []);
  const reset = useCallback(() => {
    setAxes(DEFAULT_AXES);
    setDepth(DEFAULT_DEPTH);
    setActiveNote(null);
  }, []);

  const runChipAnimation = useCallback(
    (chip: ActionChip) => {
      if (animRef.current) window.cancelAnimationFrame(animRef.current);
      setActiveNote(chip);

      const startAxes = { ...axes };
      const startDepth = depth;
      const goalAxes: MemoryAxes = { ...startAxes, ...chip.targetAxes };
      const goalDepth = chip.targetDepth ?? startDepth;

      if (reducedMotion) {
        setAxes(goalAxes);
        setDepth(clampDepth(goalDepth));
        return;
      }

      const startTime = performance.now();
      const durationMs = 780;

      const step = (now: number) => {
        const raw = Math.min(1, (now - startTime) / durationMs);
        const ease = 1 - Math.pow(1 - raw, 3);
        const nextAxes: MemoryAxes = {
          cadence: startAxes.cadence + (goalAxes.cadence - startAxes.cadence) * ease,
          coherence: startAxes.coherence + (goalAxes.coherence - startAxes.coherence) * ease,
          curvature: startAxes.curvature + (goalAxes.curvature - startAxes.curvature) * ease,
          convergence: startAxes.convergence + (goalAxes.convergence - startAxes.convergence) * ease,
          luminosity: startAxes.luminosity + (goalAxes.luminosity - startAxes.luminosity) * ease,
        };
        setAxes(nextAxes);
        setDepth(clampDepth(startDepth + (goalDepth - startDepth) * ease));
        if (raw < 1) {
          animRef.current = window.requestAnimationFrame(step);
        } else {
          animRef.current = null;
        }
      };

      animRef.current = window.requestAnimationFrame(step);
    },
    [axes, depth, reducedMotion],
  );

  useEffect(() => {
    return () => {
      if (animRef.current) window.cancelAnimationFrame(animRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (introOpen) closeIntro();
        else setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [introOpen, closeIntro]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-void">
      <MemoryLabIntroModal open={introOpen} onClose={closeIntro} />

      {/* Full-bleed BlendedView stage */}
      <div className="h-full w-full">
        <BlendedView
          graph={analysis.graph}
          visuals={visuals}
          depth={depth}
          cameraCommand={cameraCommand}
          highlighted={highlighted}
          selectedId={selectedId}
          motion={!reducedMotion}
          bridge={bridge}
          onHover={setHoveredId}
          onSelect={(id) => {
            setSelectedId(id);
            if (id) setDockTab("brain");
          }}
        />
      </div>

      {/* Bottom-left compact cluster: caption + action chips + camera bank + telemetry */}
      <div className="fixed bottom-3 left-3 z-30 flex max-w-[calc(100vw-22rem)] flex-col items-start gap-2">
        <AnimatePresence>
          {activeNote && (
            <motion.div
              key={`${activeNote.id}-${lens}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="max-w-sm rounded-xl border border-hairline bg-elevated/92 px-3 py-2 text-xs text-starlight backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-resonance">{activeNote.label}</span>
                <button
                  type="button"
                  onClick={() => setActiveNote(null)}
                  className="text-[11px] text-muted hover:text-starlight"
                >
                  Dismiss
                </button>
              </div>
              <p className="mt-0.5 leading-relaxed text-muted">
                {lens === "real-life" ? activeNote.realLife : activeNote.mathematics}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap gap-1.5">
          {ACTION_CHIPS.map((chip) => {
            const active = activeNote?.id === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => runChipAnimation(chip)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                  active
                    ? "border-resonance bg-resonance/20 text-resonance"
                    : "border-hairline bg-elevated/85 text-starlight hover:border-neural"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <CameraControlBank
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onPan={handlePan}
            onTopDown={handleTopDown}
            onReset={handleCameraReset}
          />

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="rounded-full border border-hairline bg-elevated/85 px-3 py-1.5 font-mono text-[11px] text-muted backdrop-blur-md">
              <span className="text-starlight">{analysis.graph.order}</span> nodes ·{" "}
              <span className="text-neural">{analysis.communityCount}</span> clusters ·{" "}
              <span className="text-resonance">Q {analysis.modularity.toFixed(2)}</span>
            </div>

            <Tooltip content="Open the Memory Lab walkthrough guide">
              <button
                type="button"
                onClick={() => setIntroOpen(true)}
                className="rounded-full border border-hairline bg-elevated/90 px-3 py-1.5 text-[11px] font-medium text-resonance backdrop-blur-md transition-colors hover:border-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                Guide
              </button>
            </Tooltip>

            <Tooltip content={dockOpen ? "Collapse control dock" : "Expand control dock"} hint="ESC clears selection">
              <button
                type="button"
                onClick={() => setDockOpen((v) => !v)}
                className="rounded-full border border-hairline bg-elevated/90 px-3 py-1.5 text-[11px] font-medium text-starlight backdrop-blur-md transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                {dockOpen ? "Hide dock" : "Show dock"}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Viewport-fitted tabbed right dock (zero off-screen overflow on MacBook) */}
      <AnimatePresence>
        {dockOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            aria-label="Neural brain and axis controls"
            className="fixed top-14 right-3 bottom-3 z-20 flex w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-2 overflow-hidden"
          >
            {/* Morphing dock tab bar */}
            <div className="grid grid-cols-2 rounded-full border border-hairline bg-elevated/90 p-0.5 backdrop-blur-md" role="tablist">
              {(
                [
                  { id: "brain", label: "Brain & Memories" },
                  { id: "axes", label: "Math Axes" },
                ] as const
              ).map((tab) => {
                const active = dockTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDockTab(tab.id)}
                    className={`relative rounded-full py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                      active ? "text-void" : "text-muted hover:text-starlight"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lab-dock-tab"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-starlight"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
              {dockTab === "brain" ? (
                <MemoryInspector graph={analysis.graph} selectedId={selectedId} onSelect={setSelectedId} />
              ) : (
                <AxisConsole
                  axes={axes}
                  depth={depth}
                  onAxisChange={changeAxis}
                  onDepthChange={(value) => setDepth(clampDepth(value))}
                  onReset={reset}
                />
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
