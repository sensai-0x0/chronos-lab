import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { LensToggle } from "../components/LensToggle";
import { Tooltip } from "../components/Tooltip";
import { useLens } from "../context/LensContext";
import { MotifInspector } from "../controls/MotifInspector";
import { TransformationLegend } from "../controls/TransformationLegend";
import { useElementSize } from "../hooks/use-element-size";
import { useMotifJourney } from "../hooks/use-motif-journey";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { buildJourneyGraph, lineageEmphasis, visibleNodeIds } from "../journey/graph";
import type { MotifJourney } from "../journey/types";
import type { TransformationKey } from "../mathematics/transformations";
import { MotifGraph3D } from "../visualisation/journey/MotifGraph3D";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

export const journeyPath = (id: string | null): string => (id ? `/journey/${encodeURIComponent(id)}` : "/journey");

/** Route `/journey/:nodeId?`: Music over 300 years (1738–2022) evolutionary timeline. */
export function MotifJourneyPage() {
  const state = useMotifJourney();
  if (state.status === "ready") return <JourneyStage journey={state.journey} />;
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-void px-6 text-center">
      <p className={`font-mono text-sm ${state.status === "error" ? "text-resonance" : "text-muted"}`}>
        {state.status === "error" ? state.message : "Tuning the 300-year timeline…"}
      </p>
    </div>
  );
}

function JourneyStage({ journey }: { readonly journey: MotifJourney }) {
  const graph = useMemo(() => buildJourneyGraph(journey), [journey]);
  const params = useParams<{ nodeId?: string }>();
  const [, navigate] = useLocation();
  const reducedMotion = useReducedMotion();
  const { lens } = useLens();
  const [stageRef, size] = useElementSize<HTMLDivElement>();

  const requested = params.nodeId ? decodeURIComponent(params.nodeId) : null;
  const focusId = requested !== null && graph.hasNode(requested) ? requested : null;

  const [hoverId, setHoverId] = useState<string | null>(null);
  const [filter, setFilter] = useState<TransformationKey | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [evolutionOpen, setEvolutionOpen] = useState(false);
  const [coherence, setCoherence] = useState<number | null>(null);

  const select = useCallback((id: string | null) => navigate(journeyPath(id)), [navigate]);
  const activeId = hoverId ?? focusId;
  const lineage = useMemo(() => lineageEmphasis(graph, activeId), [graph, activeId]);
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
            emphasised={lineage.all}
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

      {/* Left header: Music over 300 years + Evolutionary Pressure toggle */}
      <motion.header
        drag
        dragMomentum={false}
        dragElastic={0.08}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING}
        className="fixed top-4 left-4 z-40 max-w-sm cursor-grab space-y-2 active:cursor-grabbing"
      >
        <div className="rounded-xl border border-hairline bg-elevated/82 p-3.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] text-resonance">1738 – 2022 · 284 years</p>
            <LensToggle compact />
          </div>
          <h1 className="mt-1 font-display text-lg font-semibold tracking-tight text-starlight sm:text-xl">
            Music over 300 years
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Select any node along the linear timeline to illuminate its{" "}
            <strong className="text-starlight">ancestors</strong> and{" "}
            <strong className="text-neural">descendants</strong>.
          </p>

          <button
            type="button"
            onClick={() => setEvolutionOpen((v) => !v)}
            aria-expanded={evolutionOpen}
            className="mt-2 rounded-full border border-hairline bg-void/70 px-3 py-1 text-[11px] font-medium text-neural transition-colors hover:border-neural"
          >
            {evolutionOpen ? "Hide evolutionary note" : "Why music evolves like life"}
          </button>

          <AnimatePresence initial={false}>
            {evolutionOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <p className="mt-2.5 border-t border-hairline pt-2.5 text-xs leading-relaxed text-starlight/85">
                  {lens === "real-life"
                    ? "Music evolves under the same pressures as living organisms and every human invention: artists borrow fragments from what came before, mutate them with new instruments and rooms, and pass forward whatever moves people."
                    : "Cultural innovation follows descent with modification: directed edges encode variation, recombination, and selection pressure across 30 era-shifters—from mechanical automata (1738) to neural synthesis (2022)."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Lineage quote banner (Newton / In real life) */}
        <AnimatePresence mode="wait">
          {activeId && (
            <motion.div
              key={`${activeId}-${lens}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={SPRING}
              className="rounded-xl border border-hairline bg-elevated/88 px-3.5 py-2.5 backdrop-blur-md"
            >
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-resonance">{lineage.ancestors.size} ancestors</span>
                <span className="text-neural">{lineage.descendants.size} descendants</span>
              </div>
              <p className="mt-1.5 text-xs italic leading-relaxed text-starlight/90">
                {lens === "mathematics"
                  ? "“If I have seen further, it is by standing on the shoulders of giants.” — Isaac Newton"
                  : "“We can do amazing things because everyone but our parents did amazing things.”"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.08}
        className="fixed bottom-3 left-4 z-40 flex cursor-grab flex-wrap items-center gap-2 active:cursor-grabbing"
      >
        <div className="rounded-full border border-hairline bg-elevated/85 px-3.5 py-1.5 font-mono text-[11px] text-muted backdrop-blur-md">
          <span className="text-starlight">{visibleCount}</span> of {graph.order} nodes ·{" "}
          <span className="text-neural">{journey.links.filter((link) => link.kind === "transformation").length}</span>{" "}
          links
          {reducedMotion && <span className="text-resonance"> · motion paused</span>}
        </div>
        <Tooltip content={dockOpen ? "Collapse the reading panel" : "Expand the reading panel"} hint="Esc steps back a layer">
          <button
            type="button"
            onClick={() => setDockOpen((open) => !open)}
            className="rounded-full border border-hairline bg-elevated/90 px-3.5 py-1.5 text-xs font-medium text-starlight backdrop-blur-md transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
          >
            {dockOpen ? "Hide panel" : "Show panel"}
          </button>
        </Tooltip>
      </motion.div>

      <AnimatePresence>
        {dockOpen && (
          <motion.aside
            drag
            dragMomentum={false}
            dragElastic={0.08}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={SPRING}
            aria-label="Music over 300 years reading panel"
            className="fixed top-14 right-3 bottom-3 z-20 flex w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-3 overflow-y-auto pr-0.5"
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
