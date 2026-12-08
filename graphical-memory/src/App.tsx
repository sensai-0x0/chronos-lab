import { useCallback, useEffect, useMemo, useState } from "react";
import { AxisConsole } from "./controls/AxisConsole";
import { MemoryInspector } from "./controls/MemoryInspector";
import { useReducedMotion } from "./hooks/use-reduced-motion";
import { DEFAULT_AXES, withAxis, type AxisKey, type MemoryAxes } from "./mathematics/axes";
import { deriveVisuals } from "./mathematics/derive";
import { DEFAULT_DEPTH, clampDepth } from "./mathematics/dimension";
import { analyseMemory } from "./memory/analyse";
import { generateSampleMemory } from "./memory/sample";
import { neighbourhood } from "./memory/view-model";
import { BlendedView } from "./visualisation/BlendedView";
import { createPositionBridge } from "./visualisation/position-bridge";

export function App() {
  const analysis = useMemo(() => analyseMemory(generateSampleMemory()), []);
  const bridge = useMemo(() => createPositionBridge(), []);
  const reducedMotion = useReducedMotion();

  const [axes, setAxes] = useState<MemoryAxes>(DEFAULT_AXES);
  const [depth, setDepth] = useState(DEFAULT_DEPTH);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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
    <div className="app">
      <header className="masthead">
        <h1>Graphical Memory</h1>
        <p>
          {analysis.graph.order} memories · {analysis.graph.size} links · {analysis.communityCount} communities ·
          modularity {analysis.modularity.toFixed(2)} <span className="badge">sample data</span>
        </p>
      </header>
      <main className="workspace">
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
        <aside className="sidebar">
          <AxisConsole
            axes={axes}
            depth={depth}
            onAxisChange={changeAxis}
            onDepthChange={(value) => setDepth(clampDepth(value))}
            onReset={reset}
          />
          <MemoryInspector graph={analysis.graph} selectedId={selectedId} onSelect={setSelectedId} />
        </aside>
      </main>
    </div>
  );
}
