import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Tooltip } from "../components/Tooltip";
import { MotifInspector } from "../controls/MotifInspector";
import { TransformationLegend } from "../controls/TransformationLegend";
import { useElementSize } from "../hooks/use-element-size";
import { useMotifJourney } from "../hooks/use-motif-journey";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { buildJourneyGraph, emphasis, visibleNodeIds } from "../journey/graph";
import type { MotifJourney } from "../journey/types";
import type { TransformationKey } from "../mathematics/transformations";
import { MotifGraph3D } from "../visualisation/journey/MotifGraph3D";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export const journeyPath = (id: string | null): string => (id ? `/journey/${encodeURIComponent(id)}` : "/journey");

/** Route `/journey/:nodeId?`: the Motif Journey stage. The URL holds the focused node. */
export function MotifJourneyPage() {
  const state = useMotifJourney();
  if (state.status === "ready") return <JourneyStage journey={state.journey} />;
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-void px-6 text-center">
      <p className={`font-mono text-sm ${state.status === "error" ? "text-resonance" : "text-muted"}`}>
        {state.status === "error" ? state.message : "Tuning the arc…"}
      </p>
    </div>
  );
}

function JourneyStage({ journey }: { readonly journey: MotifJourney }) {
  const graph = useMemo(() => buildJourneyGraph(journey), [journey]);
  const params = useParams<{ nodeId?: string }>();
  const [, navigate] = useLocation();
  const reducedMotion = useReducedMotion();
  const [stageRef, size] = useElementSize<HTMLDivElement>();

  const requested = params.nodeId ? decodeURIComponent(params.nodeId) : null;
  const focusId = requested !== null && graph.hasNode(requested) ? requested : null;

  const [hoverId, setHoverId] = useState<string | null>(null);
  const [filter, setFilter] = useState<TransformationKey | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [coherence, setCoherence] = useState<number | null>(null);

  const select = useCallback((id: string | null) => navigate(journeyPath(id)), [navigate]);
  const emphasised = useMemo(() => emphasis(graph, hoverId ?? focusId), [graph, hoverId, focusId]);
  const visibleCount = useMemo(() => visibleNodeIds(graph, focusId).size, [graph, focusId]);
  const counts = useMemo(() => {
    const result: Partial<Record<TransformationKey, number>> = {};
    for (const link of journey.links) {
      if (link.transformation) result[link.transformation] = (result[link.transformation] ?? 0) + 1;
    }
    return result;
  }, [journey]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (filter) setFilter(null);
      else if (focusId) select(graph.getNodeAttribute(focusId, "parent"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filter, focusId, graph, select]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-void">
      <div ref={stageRef} className="stage h-full w-full">
        {size.width > 0 && size.height > 0 && (
          <MotifGraph3D
            graph={graph}
            focusId={focusId}
            emphasised={emphasised}
            filter={filter}
            width={size.width}
            height={size.height}
            motion={!reducedMotion}
            onHover={setHoverId}
            onSelect={select}
            onCoherence={setCoherence}
          />
        )}
      </div>

      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING}
        className="pointer-events-none fixed top-20 left-4 z-20 max-w-sm"
      >
        <p className="font-mono text-xs text-resonance">Chronos Lab · Motif Journey</p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-starlight">{journey.meta.subtitle}</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Select a node to unfold the next layer: era-shifter → motif → detail → trace. Click empty space or press Esc to
          step back up.
        </p>
      </motion.header>

      <div className="fixed bottom-4 left-4 z-30 flex flex-wrap items-center gap-2">
        <div className="rounded-full border border-hairline bg-elevated/85 px-4 py-1.5 font-mono text-xs text-muted backdrop-blur-md">
          <span className="text-starlight">{visibleCount}</span> of {graph.order} nodes ·{" "}
          <span className="text-neural">{journey.links.filter((link) => link.kind === "transformation").length}</span>{" "}
          transformations
          {reducedMotion && <span className="text-resonance"> · motion paused</span>}
        </div>
        <Tooltip content={dockOpen ? "Collapse the reading panel" : "Expand the reading panel"} hint="Esc steps back a layer">
          <button
            type="button"
            onClick={() => setDockOpen((open) => !open)}
            className="rounded-full border border-hairline bg-elevated/90 px-4 py-1.5 text-xs font-medium text-starlight backdrop-blur-md transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            {dockOpen ? "Hide panel" : "Show panel"}
          </button>
        </Tooltip>
      </div>

      <AnimatePresence>
        {dockOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={SPRING}
            aria-label="Journey reading panel"
            className="fixed top-20 right-4 bottom-4 z-20 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 overflow-y-auto pr-1"
          >
            <MotifInspector journey={journey} graph={graph} focusId={focusId} onSelect={select} onHover={setHoverId} />
            <TransformationLegend
              transformations={journey.transformations}
              filter={filter}
              counts={counts}
              coherence={coherence}
              note={journey.meta.notes[0]}
              onFilter={setFilter}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
