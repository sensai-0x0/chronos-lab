import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CameraControlBank } from "../components/CameraControlBank";
import { MemoryLabIntroModal } from "../components/MemoryLabIntroModal";
import { NodeExplainerPopup } from "../components/NodeExplainerPopup";
import { PointCloudBrain } from "../components/PointCloudBrain";
import { Tooltip } from "../components/Tooltip";
import { useLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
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
import {
  LAB_STATES,
  nextLabState,
  sortNoticesByDepth,
  type FeatureDepthNotice,
  type LabStateId,
  type LabStateSpec,
} from "../mathematics/lab-states";
import { analyseMemory } from "../memory/analyse";
import { generateSampleMemory } from "../memory/sample";
import { neighbourhood } from "../memory/view-model";
import { BlendedView } from "../visualisation/BlendedView";
import type { CameraCommand } from "../visualisation/MemoryGraph3D";
import { createPositionBridge } from "../visualisation/position-bridge";

const INTRO_STORAGE_KEY = "chronos-memory-lab-intro-seen";
const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

interface MemoryTypeOption {
  readonly kind: string;
  readonly label: string;
  readonly regionLabel: string;
  readonly realLife: string;
  readonly mathematics: string;
}

const MEMORY_TYPES: readonly MemoryTypeOption[] = [
  {
    kind: "episodic",
    label: "Episodic",
    regionLabel: "Hippocampus",
    realLife: "Lived moments anchored in time and place.",
    mathematics: "Sparse associative index linking high-salience nodes.",
  },
  {
    kind: "semantic",
    label: "Semantic",
    regionLabel: "Temporal",
    realLife: "Shared concepts, language, and distilled meaning.",
    mathematics: "Cluster centroids minimizing intra-community distance.",
  },
  {
    kind: "procedural",
    label: "Procedural",
    regionLabel: "Cerebellum",
    realLife: "Rhythm, timing, and embodied skill.",
    mathematics: "Low-jitter phase oscillator stabilizing cadence.",
  },
  {
    kind: "working",
    label: "Working",
    regionLabel: "Prefrontal",
    realLife: "Active threads held in immediate attention.",
    mathematics: "High-centrality routing modulating attention gain.",
  },
  {
    kind: "sensory",
    label: "Spatial",
    regionLabel: "Parietal",
    realLife: "Sight, sound, and geometry woven into one scene.",
    mathematics: "Coordinate transform aligning 2D map and 3D depth.",
  },
];

type DockTab = "brain" | "axes";

export function MemoryLabPage() {
  const analysis = useMemo(() => analyseMemory(generateSampleMemory()), []);
  const bridge = useMemo(() => createPositionBridge(), []);
  const reducedMotion = useReducedMotion();
  const { lens } = useLens();
  const { setSubTrail, setFocusMode } = useNavigationDepth();

  const [axes, setAxes] = useState<MemoryAxes>(LAB_STATES[0]!.targetAxes);
  const [depth, setDepth] = useState(LAB_STATES[0]!.targetDepth);
  const [activeStateId, setActiveStateId] = useState<LabStateId>("awaken");
  const [autoDisplay, setAutoDisplay] = useState(!reducedMotion);
  const [selectedKind, setSelectedKind] = useState<string | null>(LAB_STATES[0]!.memoryKind);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [dockTab, setDockTab] = useState<DockTab>("brain");
  const [featureNotice, setFeatureNotice] = useState<FeatureDepthNotice | null>(null);

  const [cameraPose, setCameraPose] = useState<CameraPose>(DEFAULT_LAB_CAMERA);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const cmdCounter = useRef(0);
  const animRef = useRef<number | null>(null);
  const lastEngageRef = useRef<number>(Date.now());

  const [introOpen, setIntroOpen] = useState(() => {
    try {
      return window.localStorage.getItem(INTRO_STORAGE_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const activeState = LAB_STATES.find((s) => s.id === activeStateId) ?? LAB_STATES[0]!;

  const noteEngagement = useCallback((pauseAuto = true) => {
    lastEngageRef.current = Date.now();
    if (pauseAuto) setAutoDisplay(false);
  }, []);

  const issueCamera = useCallback((nextPose: CameraPose) => {
    cmdCounter.current += 1;
    setCameraPose(nextPose);
    setCameraCommand({ id: cmdCounter.current, pose: nextPose });
  }, []);

  const handleZoomIn = useCallback(() => {
    noteEngagement(false);
    issueCamera(zoomCamera(cameraPose, 0.78));
  }, [cameraPose, issueCamera, noteEngagement]);

  const handleZoomOut = useCallback(() => {
    noteEngagement(false);
    issueCamera(zoomCamera(cameraPose, 1.28));
  }, [cameraPose, issueCamera, noteEngagement]);

  const handlePan = useCallback(
    (dx: number, dy: number) => {
      noteEngagement(false);
      issueCamera(panCamera(cameraPose, dx, dy));
    },
    [cameraPose, issueCamera, noteEngagement],
  );

  const handleTopDown = useCallback(() => {
    noteEngagement(false);
    issueCamera(TOP_DOWN_CAMERA);
  }, [issueCamera, noteEngagement]);

  const handleCameraReset = useCallback(() => {
    noteEngagement(false);
    issueCamera(DEFAULT_LAB_CAMERA);
  }, [issueCamera, noteEngagement]);

  const handleFitScreen = useCallback(() => {
    noteEngagement(false);
    cmdCounter.current += 1;
    setSelectedId(null);
    setCameraCommand({ id: cmdCounter.current, fitToScreen: true });
    setFeatureNotice({
      id: "overview-fit",
      depthOfInterest: 1,
      feature: "Whole Memory Topology",
      summary: "Zoomed out to frame all memory communities and cross-cluster bridges.",
      metric: `${analysis.graph.order} nodes · Q ${analysis.modularity.toFixed(2)}`,
    });
  }, [analysis.graph.order, analysis.modularity, noteEngagement]);

  const zoomToMemoryKind = useCallback(
    (kind: string, meta: MemoryTypeOption) => {
      let bestId: string | null = null;
      let bestImportance = -1;
      analysis.graph.forEachNode((id, attrs) => {
        if (attrs.kind.toLowerCase().includes(kind.toLowerCase())) {
          const imp = attrs.importance ?? 0;
          if (imp > bestImportance) {
            bestImportance = imp;
            bestId = id;
          }
        }
      });
      if (bestId) setSelectedId(bestId);
      setFeatureNotice({
        id: `kind-${kind}`,
        depthOfInterest: 2,
        feature: `${meta.label} · ${meta.regionLabel}`,
        summary: lens === "real-life" ? meta.realLife : meta.mathematics,
        metric: `Zoomed to ${meta.label.toLowerCase()} hub`,
      });
    },
    [analysis.graph, lens],
  );

  const closeIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const visuals = useMemo(() => deriveVisuals(axes), [axes]);

  const kindHighlights = useMemo(() => {
    if (!selectedKind) return new Set<string>();
    const set = new Set<string>();
    analysis.graph.forEachNode((id, attrs) => {
      if (attrs.kind.toLowerCase().includes(selectedKind.toLowerCase())) set.add(id);
    });
    return set;
  }, [analysis.graph, selectedKind]);

  const highlighted = useMemo(() => {
    const focus = hoveredId ?? selectedId;
    if (focus) return neighbourhood(analysis.graph, focus);
    return kindHighlights;
  }, [analysis.graph, hoveredId, selectedId, kindHighlights]);

  const selectedMemoryAttrs = useMemo(
    () => (selectedId && analysis.graph.hasNode(selectedId) ? analysis.graph.getNodeAttributes(selectedId) : null),
    [analysis.graph, selectedId],
  );

  const isFocused = selectedId !== null || (!autoDisplay && selectedKind !== null);

  // Hide distracting elements across the canvas when focused on a node or pattern
  useEffect(() => {
    setFocusMode(isFocused);
    return () => setFocusMode(false);
  }, [isFocused, setFocusMode]);

  // Sync depth trail into left BreadcrumbRail
  useEffect(() => {
    const nodes: { id: string; label: string; onActivate?: () => void }[] = [
      {
        id: `state-${activeState.id}`,
        label: `${activeState.step}. ${activeState.label}`,
        onActivate: () => setSelectedId(null),
      },
    ];
    if (selectedMemoryAttrs && selectedId) {
      nodes.push({ id: `node-${selectedId}`, label: selectedMemoryAttrs.label });
    }
    setSubTrail(nodes);
    return () => setSubTrail([]);
  }, [activeState.id, activeState.label, activeState.step, selectedId, selectedMemoryAttrs, setSubTrail]);

  // Smoothly interpolate axes & depth when transitioning to a LabStateSpec
  const transitionToState = useCallback(
    (target: LabStateSpec) => {
      if (animRef.current) window.cancelAnimationFrame(animRef.current);
      setActiveStateId(target.id);
      setSelectedKind(target.memoryKind);

      if (reducedMotion) {
        setAxes(target.targetAxes);
        setDepth(clampDepth(target.targetDepth));
        return;
      }

      const startAxes = { ...axes };
      const startDepth = depth;
      const startTime = performance.now();
      const durationMs = 950;

      const step = (now: number) => {
        const raw = Math.min(1, (now - startTime) / durationMs);
        const ease = 1 - Math.pow(1 - raw, 3);
        setAxes({
          cadence: startAxes.cadence + (target.targetAxes.cadence - startAxes.cadence) * ease,
          coherence: startAxes.coherence + (target.targetAxes.coherence - startAxes.coherence) * ease,
          curvature: startAxes.curvature + (target.targetAxes.curvature - startAxes.curvature) * ease,
          convergence: startAxes.convergence + (target.targetAxes.convergence - startAxes.convergence) * ease,
          luminosity: startAxes.luminosity + (target.targetAxes.luminosity - startAxes.luminosity) * ease,
        });
        setDepth(clampDepth(startDepth + (target.targetDepth - startDepth) * ease));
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

  // Automated evolution cycle when no mouse clicks or engagement occur
  useEffect(() => {
    if (!autoDisplay || reducedMotion || introOpen || selectedId !== null) return;
    const timer = window.setInterval(() => {
      if (Date.now() - lastEngageRef.current < 4500) return;
      transitionToState(nextLabState(activeStateId));
    }, 5500);
    return () => window.clearInterval(timer);
  }, [autoDisplay, reducedMotion, introOpen, selectedId, activeStateId, transitionToState]);

  // Resume gentle auto-display automatically after 15s of complete idleness (when no node is pinned)
  useEffect(() => {
    if (autoDisplay || reducedMotion || selectedId !== null) return;
    const idleCheck = window.setInterval(() => {
      if (Date.now() - lastEngageRef.current > 15000) {
        setAutoDisplay(true);
      }
    }, 3000);
    return () => window.clearInterval(idleCheck);
  }, [autoDisplay, reducedMotion, selectedId]);

  useEffect(() => {
    return () => {
      if (animRef.current) window.cancelAnimationFrame(animRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (introOpen) closeIntro();
        else if (featureNotice) setFeatureNotice(null);
        else {
          setSelectedId(null);
          setSelectedKind(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [introOpen, closeIntro, featureNotice]);

  const changeAxis = useCallback(
    (key: AxisKey, value: number) => {
      noteEngagement(true);
      setAxes((current) => withAxis(current, key, value));
    },
    [noteEngagement],
  );

  const reset = useCallback(() => {
    noteEngagement(false);
    setAxes(DEFAULT_AXES);
    setDepth(DEFAULT_DEPTH);
    setSelectedId(null);
    setSelectedKind(null);
  }, [noteEngagement]);

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-void"
      onPointerDown={() => {
        lastEngageRef.current = Date.now();
      }}
    >
      <MemoryLabIntroModal open={introOpen} onClose={closeIntro} />

      {/* Node Pop-up Explainer (Name, Function, Neighbour Relationships) */}
      <NodeExplainerPopup
        graph={analysis.graph}
        nodeId={selectedId}
        onSelectNode={(id) => {
          noteEngagement(true);
          setSelectedId(id);
        }}
        onClose={() => setSelectedId(null)}
        onFitScreen={handleFitScreen}
      />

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
            noteEngagement(true);
            setSelectedId(id);
            if (id) setDockOpen(true);
          }}
        />
      </div>

      {/* Depth-of-interest ordered feature notification (1 at a time, low density, draggable) */}
      <AnimatePresence>
        {featureNotice && (
          <motion.div
            key={featureNotice.id}
            drag
            dragMomentum={false}
            dragElastic={0.08}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={SPRING}
            role="status"
            aria-live="polite"
            className="fixed top-14 left-1/2 z-40 w-[min(92vw,28rem)] -translate-x-1/2 cursor-grab rounded-2xl border border-hairline bg-elevated/95 p-3.5 text-xs shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-md active:cursor-grabbing"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-neural/15 px-2 py-0.5 font-mono text-[10px] text-neural">
                  Depth {featureNotice.depthOfInterest}
                </span>
                <span className="font-display text-sm font-semibold text-starlight">
                  {featureNotice.feature}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFeatureNotice(null)}
                aria-label="Close feature notification"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-hairline text-[11px] text-muted transition-colors hover:border-resonance hover:text-starlight"
              >
                ×
              </button>
            </div>
            <p className="mt-1.5 leading-relaxed text-muted">{featureNotice.summary}</p>
            <div className="mt-2.5 flex items-center justify-between border-t border-hairline pt-2 font-mono text-[10px]">
              <span className="text-resonance">{featureNotice.metric}</span>
              <button
                type="button"
                onClick={handleFitScreen}
                className="text-neural hover:underline"
              >
                Fit to screen
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left-side Point-Cloud Brain + Memory Types selector (hidden when focused on a node to remove distractions) */}
      <AnimatePresence>
        {selectedId === null && (
          <motion.aside
            drag
            dragMomentum={false}
            dragElastic={0.08}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={SPRING}
            aria-label="Memory types and brain regions"
            className="fixed top-4 left-16 z-40 hidden w-60 cursor-grab flex-col gap-1.5 rounded-xl border border-hairline bg-elevated/92 p-2.5 shadow-[0_16px_48px_rgba(0,0,0,0.6)] backdrop-blur-md active:cursor-grabbing lg:flex"
          >
        <PointCloudBrain
          memoryKind={selectedMemoryAttrs?.kind ?? selectedKind}
          community={selectedMemoryAttrs?.community ?? 0}
          label={selectedMemoryAttrs?.label ?? (selectedKind ? `${selectedKind} network` : null)}
        />
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[10px] text-muted">Memory types</span>
          {selectedKind && (
            <button
              type="button"
              onClick={() => {
                noteEngagement(true);
                setSelectedKind(null);
              }}
              className="font-mono text-[10px] text-neural hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="grid gap-1">
          {MEMORY_TYPES.map((item) => {
            const active = selectedKind === item.kind;
            return (
              <Tooltip
                key={item.kind}
                content={lens === "real-life" ? item.realLife : item.mathematics}
                hint={`Lights up ${item.regionLabel}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    noteEngagement(true);
                    if (active) {
                      setSelectedKind(null);
                      handleFitScreen();
                    } else {
                      setSelectedKind(item.kind);
                      zoomToMemoryKind(item.kind, item);
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                    active
                      ? "border-resonance bg-resonance/15 text-resonance"
                      : "border-hairline bg-void/50 text-starlight hover:border-neural"
                  }`}
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="font-mono text-[10px] text-muted">{item.regionLabel}</span>
                </button>
              </Tooltip>
            );
          })}
        </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Focused mode exit pill */}
      {isFocused && (
        <div className="fixed bottom-3 left-1/2 z-50 -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setSelectedKind(null);
              handleFitScreen();
            }}
            className="rounded-full border border-resonance/60 bg-elevated/92 px-4 py-1.5 font-mono text-xs text-resonance shadow-lg backdrop-blur-md transition-colors hover:bg-resonance hover:text-void"
          >
            Exit focus · Fit to screen (Esc)
          </button>
        </div>
      )}

      {/* Bottom-left unified 4-State Guided Evolution Bar + Camera Bank (offset right of yellow-dot breadcrumbs) */}
      {!isFocused && (
        <motion.div
          drag
          dragMomentum={false}
          dragElastic={0.08}
          className="fixed bottom-16 left-16 z-40 flex max-w-[calc(100vw-5rem)] cursor-grab flex-col items-start gap-2 active:cursor-grabbing"
        >
        {/* Active State Guided Caption */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeState.id}-${lens}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={SPRING}
            className="max-w-md rounded-xl border border-hairline bg-elevated/92 px-3.5 py-2.5 text-xs shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-3 font-mono text-[11px]">
              <span className="text-resonance">
                State {activeState.step} · {activeState.label}
              </span>
              <span className="text-muted">
                {autoDisplay ? "Auto-evolving" : "Manual"}
              </span>
            </div>
            <p className="mt-1 leading-relaxed text-starlight/90">
              {lens === "real-life" ? activeState.realLife : activeState.mathematics}
            </p>
            <p className="mt-1 font-mono text-[10px] text-neural">{activeState.nextHint}</p>
          </motion.div>
        </AnimatePresence>

        {/* Fluid 4-State Selector */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-hairline bg-elevated/90 p-1 shadow-lg backdrop-blur-md">
          {LAB_STATES.map((st) => {
            const active = st.id === activeState.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  noteEngagement(true);
                  transitionToState(st);
                }}
                className={`relative rounded-full px-3 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
                  active ? "text-void" : "text-muted hover:text-starlight"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="lab-state-pill"
                    transition={SPRING}
                    className="absolute inset-0 rounded-full bg-resonance"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  {st.step}. {st.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setAutoDisplay((v) => !v)}
            aria-pressed={autoDisplay}
            className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
              autoDisplay
                ? "border-neural bg-neural/15 text-neural"
                : "border-hairline bg-void/60 text-muted hover:text-starlight"
            }`}
          >
            {autoDisplay ? "Auto: On" : "Auto: Paused"}
          </button>
        </div>

        {/* Camera & Inspector Triggers */}
        <div className="flex flex-wrap items-end gap-2">
          <CameraControlBank
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onPan={handlePan}
            onTopDown={handleTopDown}
            onReset={handleCameraReset}
            onFitScreen={handleFitScreen}
          />

          <div className="flex flex-wrap items-center gap-1.5">
            <Tooltip content="Open the Memory Lab walkthrough guide">
              <button
                type="button"
                onClick={() => setIntroOpen(true)}
                className="rounded-full border border-hairline bg-elevated/90 px-3 py-1.5 text-[11px] font-medium text-resonance backdrop-blur-md transition-colors hover:border-resonance"
              >
                Guide
              </button>
            </Tooltip>

            <Tooltip content={dockOpen ? "Hide inspector & axes" : "Open inspector & math axes"} hint="ESC clears selection">
              <button
                type="button"
                onClick={() => setDockOpen((v) => !v)}
                className="rounded-full border border-hairline bg-elevated/90 px-3 py-1.5 text-[11px] font-medium text-starlight backdrop-blur-md transition-colors hover:border-neural"
              >
                {dockOpen ? "Hide inspector" : "Inspector & Axes"}
              </button>
            </Tooltip>
          </div>
        </div>
        </motion.div>
      )}

      {/* Right Dock (hidden when focused on a node/pattern) */}
      <AnimatePresence>
        {dockOpen && !isFocused && (
          <motion.aside
            drag
            dragMomentum={false}
            dragElastic={0.08}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={SPRING}
            aria-label="Neural brain and axis controls"
            className="fixed top-52 right-3 bottom-16 z-40 flex w-80 max-w-[calc(100vw-1.5rem)] cursor-grab flex-col gap-2 overflow-hidden active:cursor-grabbing"
          >
            <div className="grid grid-cols-2 rounded-full border border-hairline bg-elevated/90 p-0.5 backdrop-blur-md" role="tablist">
              {(
                [
                  { id: "brain", label: "Memories" },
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
                    onClick={() => {
                      setDockTab(tab.id);
                      if (tab.id === "axes") {
                        const ordered = sortNoticesByDepth([
                          {
                            id: "axes-depth-4",
                            depthOfInterest: 4,
                            feature: "Mathematical Axes",
                            summary: "Tune cadence, coherence, curvature, convergence, luminosity, and 2D/3D depth directly.",
                            metric: `depth ${depth.toFixed(2)} · cadence ${axes.cadence.toFixed(1)}`,
                          },
                        ]);
                        setFeatureNotice(ordered[0] ?? null);
                      }
                    }}
                    className={`relative rounded-full py-1.5 text-xs font-medium transition-colors ${
                      active ? "text-void" : "text-muted hover:text-starlight"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lab-dock-tab"
                        transition={SPRING}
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
                  onDepthChange={(value) => {
                    noteEngagement(true);
                    setDepth(clampDepth(value));
                  }}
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
