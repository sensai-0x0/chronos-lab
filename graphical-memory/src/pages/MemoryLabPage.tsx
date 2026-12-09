import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Tooltip } from "../components/Tooltip";
import { AxisConsole } from "../controls/AxisConsole";
import { MemoryInspector } from "../controls/MemoryInspector";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { DEFAULT_AXES, withAxis, type AxisKey, type MemoryAxes } from "../mathematics/axes";
import { deriveVisuals } from "../mathematics/derive";
import { DEFAULT_DEPTH, clampDepth } from "../mathematics/dimension";
import { analyseMemory } from "../memory/analyse";
import { generateSampleMemory } from "../memory/sample";
import { neighbourhood } from "../memory/view-model";
import { BlendedView } from "../visualisation/BlendedView";
import { createPositionBridge } from "../visualisation/position-bridge";

export function MemoryLabPage() {
  const analysis = useMemo(() => analyseMemory(generateSampleMemory()), []);
  const bridge = useMemo(() => createPositionBridge(), []);
  const reducedMotion = useReducedMotion();

  const [axes, setAxes] = useState<MemoryAxes>(DEFAULT_AXES);
  const [depth, setDepth] = useState(DEFAULT_DEPTH);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(true);

  const visuals = useMemo(() => deriveVisuals(axes), [axes]);
  const highlighted = useMemo(
    () => neighbourhood(analysis.graph, hoveredId ?? selectedId),
    [analysis.graph, hoveredId, selectedId],
  );

  const changeAxis = useCallback((key: AxisKey, value: number) => setAxes((current) => withAxis(current, key, value)), []);
  const reset = useCallback(() => {
    setAxes(DEFAULT_AXES);
    setDepth(DEFAULT_DEPTH);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-void">
      {/* Full-bleed BlendedView stage */}
      <div className="h-full w-full">
        <BlendedView
          graph={analysis.graph}
          visuals={visuals}
          depth={depth}
          highlighted={highlighted}
          selectedId={selectedId}
          motion={!reducedMotion}
          bridge={bridge}
          onHover={setHoveredId}
          onSelect={setSelectedId}
        />
      </div>

      {/* Floating telemetry + dock toggle */}
      <div className="fixed bottom-4 left-4 z-30 flex flex-wrap items-center gap-2">
        <div className="rounded-full border border-hairline bg-elevated/85 px-4 py-1.5 font-mono text-xs text-muted backdrop-blur-md">
          <span className="text-starlight">{analysis.graph.order}</span> memories ·{" "}
          <span className="text-starlight">{analysis.graph.size}</span> links ·{" "}
          <span className="text-neural">{analysis.communityCount}</span> communities · modularity{" "}
          <span className="text-resonance">{analysis.modularity.toFixed(2)}</span>
        </div>

        <Tooltip content={dockOpen ? "Collapse control dock" : "Expand control dock"} hint="ESC clears selection">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="rounded-full border border-hairline bg-elevated/90 px-4 py-1.5 text-xs font-medium text-starlight backdrop-blur-md transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            {dockOpen ? "Hide controls" : "Show controls"}
          </button>
        </Tooltip>
      </div>

      {/* Floating Kinetic Blank Canvas dock */}
      <AnimatePresence>
        {dockOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            aria-label="Simulation and memory inspector"
            className="fixed top-20 right-4 bottom-4 z-20 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 overflow-y-auto pr-1"
          >
            <AxisConsole
              axes={axes}
              depth={depth}
              onAxisChange={changeAxis}
              onDepthChange={(value) => setDepth(clampDepth(value))}
              onReset={reset}
            />
            <MemoryInspector graph={analysis.graph} selectedId={selectedId} onSelect={setSelectedId} />
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
