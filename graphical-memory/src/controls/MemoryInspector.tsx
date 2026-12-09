import { motion } from "framer-motion";
import { useMemo } from "react";
import { PointCloudBrain } from "../components/PointCloudBrain";
import type { MemoryGraph } from "../memory/types";
import { rankByImportance, toViewModel } from "../memory/view-model";
import { communityColour } from "../visualisation/palette";

interface MemoryInspectorProps {
  readonly graph: MemoryGraph;
  readonly selectedId: string | null;
  readonly onSelect: (id: string | null) => void;
}

const TOP_COUNT = 8;
const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

/** Keyboard-reachable navigation for everything the canvases show. */
export function MemoryInspector({ graph, selectedId, onSelect }: MemoryInspectorProps) {
  const top = useMemo(() => rankByImportance(toViewModel(graph).nodes, TOP_COUNT), [graph]);

  if (selectedId === null || !graph.hasNode(selectedId)) {
    return (
      <section className="rounded-xl border border-hairline bg-elevated/90 p-4 backdrop-blur-md" aria-labelledby="inspector-title">
        <PointCloudBrain memoryKind={null} label={null} />
        <h2 id="inspector-title" className="mb-3 font-display text-sm font-semibold text-starlight">
          Most important memories
        </h2>
        <ul className="grid gap-1.5">
          {top.map((node) => (
            <li key={node.id}>
              <button
                type="button"
                onClick={() => onSelect(node.id)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-hairline bg-void/50 px-3 py-2 text-left text-xs text-starlight transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
              >
                <span className="swatch" style={{ background: communityColour(node.community) }} aria-hidden />
                <span className="truncate">{node.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const memory = graph.getNodeAttributes(selectedId);
  const neighbours = graph.neighbors(selectedId);
  return (
    <motion.section
      key={selectedId}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="rounded-xl border border-hairline bg-elevated/90 p-4 backdrop-blur-md"
      aria-labelledby="inspector-title"
    >
      <PointCloudBrain memoryKind={memory.kind} community={memory.community ?? 0} label={memory.label} />
      <div className="flex items-start justify-between gap-2">
        <h2 id="inspector-title" className="font-display text-sm font-semibold text-resonance">
          {memory.label}
        </h2>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="rounded-full border border-hairline px-2.5 py-0.5 text-[11px] text-muted transition-colors hover:border-neural hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
        >
          Clear
        </button>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
        <dt className="text-muted">Kind</dt>
        <dd className="text-starlight">{memory.kind}</dd>
        <dt className="text-muted">Importance</dt>
        <dd className="font-mono text-neural">{(memory.importance ?? 0).toFixed(2)}</dd>
        <dt className="text-muted">Salience</dt>
        <dd className="font-mono text-starlight">{memory.salience.toFixed(2)}</dd>
        <dt className="text-muted">Encoded</dt>
        <dd className="text-starlight">{DATE_FORMAT.format(memory.createdAt)}</dd>
      </dl>
      <h3 className="mt-4 mb-2 font-mono text-xs text-muted">Connected memories ({neighbours.length})</h3>
      <ul className="grid gap-1.5">
        {neighbours.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onSelect(id)}
              className="flex w-full items-center gap-2.5 rounded-xl border border-hairline bg-void/50 px-3 py-1.5 text-left text-xs text-starlight transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
            >
              <span
                className="swatch"
                style={{ background: communityColour(graph.getNodeAttribute(id, "community") ?? 0) }}
                aria-hidden
              />
              <span className="truncate">{graph.getNodeAttribute(id, "label")}</span>
            </button>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
