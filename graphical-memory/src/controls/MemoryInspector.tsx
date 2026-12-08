import { useMemo } from "react";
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
      <section className="panel" aria-labelledby="inspector-title">
        <h2 id="inspector-title">Most important memories</h2>
        <ul className="memory-list">
          {top.map((node) => (
            <li key={node.id}>
              <button type="button" onClick={() => onSelect(node.id)}>
                <span className="swatch" style={{ background: communityColour(node.community) }} aria-hidden />
                {node.label}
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
    <section className="panel" aria-labelledby="inspector-title">
      <h2 id="inspector-title">{memory.label}</h2>
      <dl className="facts">
        <dt>Kind</dt>
        <dd>{memory.kind}</dd>
        <dt>Importance</dt>
        <dd>{(memory.importance ?? 0).toFixed(2)}</dd>
        <dt>Salience</dt>
        <dd>{memory.salience.toFixed(2)}</dd>
        <dt>Encoded</dt>
        <dd>{DATE_FORMAT.format(memory.createdAt)}</dd>
      </dl>
      <h3>Connected memories ({neighbours.length})</h3>
      <ul className="memory-list">
        {neighbours.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => onSelect(id)}>
              <span
                className="swatch"
                style={{ background: communityColour(graph.getNodeAttribute(id, "community") ?? 0) }}
                aria-hidden
              />
              {graph.getNodeAttribute(id, "label")}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="reset" onClick={() => onSelect(null)}>
        Clear selection
      </button>
    </section>
  );
}
