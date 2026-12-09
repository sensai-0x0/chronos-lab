import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";
import { useLens } from "../context/LensContext";
import type { MemoryGraph, MemoryKind, RelationKind } from "../memory/types";
import { communityColour } from "../visualisation/palette";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

const KIND_FUNCTION: Readonly<Record<MemoryKind, { readonly realLife: string; readonly mathematics: string }>> = {
  episodic: {
    realLife: "Anchors a lived moment in time and place, linking sensory context into an autobiographical thread.",
    mathematics: "Hippocampal sparse index node binding high-salience temporal and spatial co-occurrences.",
  },
  semantic: {
    realLife: "Distills recurring patterns, words, and concepts shared across many separate experiences.",
    mathematics: "Temporal manifold centroid minimizing intra-community geodesic distance across clusters.",
  },
  procedural: {
    realLife: "Holds embodied rhythm, motor timing, and practiced skill that run smoothly without conscious effort.",
    mathematics: "Cerebellar low-jitter phase oscillator stabilizing cadence and sequential transitions.",
  },
  working: {
    realLife: "Keeps active threads in immediate attention while deciding what to connect or recall next.",
    mathematics: "Prefrontal high-centrality routing node modulating attention gain across 1-hop neighbours.",
  },
};

const RELATION_LABEL: Readonly<Record<RelationKind, string>> = {
  association: "Co-occurs with",
  causal: "Drives / leads to",
  temporal: "Follows in time",
  semantic: "Shares meaning with",
};

interface NodeExplainerPopupProps {
  readonly graph: MemoryGraph;
  readonly nodeId: string | null;
  readonly onSelectNode: (id: string) => void;
  readonly onClose: () => void;
  readonly onFitScreen: () => void;
}

/**
 * Draggable, dismissible pop-up explainer summarizing a selected Memory Lab node's
 * name, cognitive/mathematical function, and typed relationships to its neighbours.
 */
export function NodeExplainerPopup({
  graph,
  nodeId,
  onSelectNode,
  onClose,
  onFitScreen,
}: NodeExplainerPopupProps) {
  const { lens } = useLens();

  const summary = useMemo(() => {
    if (!nodeId || !graph.hasNode(nodeId)) return null;
    const attrs = graph.getNodeAttributes(nodeId);
    const neighbours = graph.neighbors(nodeId).map((nbrId) => {
      const nbrAttrs = graph.getNodeAttributes(nbrId);
      const edgeKey = graph.edge(nodeId, nbrId);
      const edgeAttrs = edgeKey ? graph.getEdgeAttributes(edgeKey) : null;
      return {
        id: nbrId,
        label: nbrAttrs.label,
        kind: nbrAttrs.kind,
        community: nbrAttrs.community ?? 0,
        relation: edgeAttrs?.relation ?? "association",
        weight: edgeAttrs?.weight ?? 0.5,
      };
    });
    neighbours.sort((a, b) => b.weight - a.weight);
    return { attrs, neighbours };
  }, [graph, nodeId]);

  return (
    <AnimatePresence>
      {summary && (
        <motion.aside
          key={nodeId}
          drag
          dragMomentum={false}
          dragElastic={0.08}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={SPRING}
          role="dialog"
          aria-label={`Memory node summary: ${summary.attrs.label}`}
          className="fixed top-16 left-1/2 z-50 w-[min(92vw,26rem)] -translate-x-1/2 cursor-grab rounded-2xl border border-resonance/50 bg-elevated/95 p-4 text-xs text-starlight shadow-[0_24px_64px_rgba(0,0,0,0.7)] backdrop-blur-md active:cursor-grabbing"
        >
          {/* Header: Name + Kind + Close */}
          <div className="flex items-start justify-between gap-2 border-b border-hairline pb-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="swatch shrink-0"
                  style={{ background: communityColour(summary.attrs.community ?? 0) }}
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] uppercase tracking-wider text-resonance">
                  {summary.attrs.kind}
                </span>
                <span className="font-mono text-[10px] text-muted">
                  imp {(summary.attrs.importance ?? 0).toFixed(2)}
                </span>
              </div>
              <h2 className="mt-1 truncate font-display text-base font-semibold text-starlight">
                {summary.attrs.label}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close node explainer"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-hairline bg-void/70 text-xs text-muted transition-colors hover:border-resonance hover:text-starlight"
            >
              ×
            </button>
          </div>

          {/* Function */}
          <div className="mt-3 space-y-1">
            <span className="font-mono text-[10px] text-neural">Function</span>
            <p className="leading-relaxed text-starlight/90">
              {lens === "real-life"
                ? KIND_FUNCTION[summary.attrs.kind].realLife
                : KIND_FUNCTION[summary.attrs.kind].mathematics}
            </p>
          </div>

          {/* Relationships to Neighbours */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[10px] text-muted">
              <span>Relationships ({summary.neighbours.length} neighbours)</span>
              <span>Click to hop</span>
            </div>

            <ul className="max-h-40 space-y-1 overflow-y-auto pr-0.5">
              {summary.neighbours.slice(0, 6).map((nbr) => (
                <li key={nbr.id}>
                  <button
                    type="button"
                    onClick={() => onSelectNode(nbr.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-hairline bg-void/60 px-2.5 py-1.5 text-left transition-colors hover:border-neural"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="swatch shrink-0"
                        style={{ background: communityColour(nbr.community) }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-starlight">{nbr.label}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-muted">
                      {RELATION_LABEL[nbr.relation]} · {nbr.weight.toFixed(2)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2.5 font-mono text-[10px] text-muted">
            <span>Salience {summary.attrs.salience.toFixed(2)}</span>
            <button type="button" onClick={onFitScreen} className="text-neural hover:underline">
              Zoom out (Fit to screen)
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
