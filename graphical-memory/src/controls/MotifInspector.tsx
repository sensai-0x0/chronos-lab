import { motion } from "framer-motion";
import { useMemo } from "react";
import { eraUnit } from "../mathematics/journey-layout";
import { ancestry, childrenOf, crossLinksOf, eraIds } from "../journey/graph";
import type { JourneyGraph, MotifJourney } from "../journey/types";
import { nodeColour, transformationColour } from "../visualisation/journey/journey-palette";

interface MotifInspectorProps {
  readonly journey: MotifJourney;
  readonly graph: JourneyGraph;
  readonly focusId: string | null;
  readonly onSelect: (id: string | null) => void;
  readonly onHover: (id: string | null) => void;
}

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;
const ROW =
  "flex w-full items-center gap-2.5 rounded-xl border border-hairline bg-void/50 px-3 py-2 text-left text-xs text-starlight transition-colors hover:border-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural";
const CHIP =
  "rounded-full border border-hairline px-2.5 py-0.5 text-[11px] text-muted transition-colors hover:border-neural hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural";

/** Keyboard-reachable reading of the journey: the arc, a node's path, children and transformations. */
export function MotifInspector({ journey, graph, focusId, onSelect, onHover }: MotifInspectorProps) {
  const eras = useMemo(() => eraIds(graph), [graph]);
  const colourOf = (id: string) => {
    const a = graph.getNodeAttributes(id);
    return nodeColour(eraUnit(a.eraIndex, eras.length), a.layer);
  };
  const hoverProps = (id: string) => ({
    onMouseEnter: () => onHover(id),
    onMouseLeave: () => onHover(null),
    onFocus: () => onHover(id),
    onBlur: () => onHover(null),
  });

  if (focusId === null || !graph.hasNode(focusId)) {
    return (
      <section className="rounded-xl border border-hairline bg-elevated/90 p-4 backdrop-blur-md" aria-labelledby="inspector-title">
        <h2 id="inspector-title" className="font-display text-sm font-semibold text-starlight">
          {journey.meta.title}
        </h2>
        <p className="mt-1 text-xs text-resonance">{journey.meta.subtitle}</p>
        <p className="mt-3 text-xs leading-relaxed text-starlight/85">{journey.meta.description}</p>
        <h3 className="mt-4 mb-2 font-mono text-xs text-muted">The arc · select to unfold</h3>
        <ol className="grid gap-1.5">
          {eras.map((id) => {
            const a = graph.getNodeAttributes(id);
            return (
              <li key={id}>
                <button type="button" onClick={() => onSelect(id)} className={ROW} {...hoverProps(id)}>
                  <span className="swatch" style={{ background: colourOf(id), color: colourOf(id) }} aria-hidden />
                  <span className="w-9 flex-none font-mono text-[11px] text-muted">{a.year}</span>
                  <span className="truncate">{a.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  const node = graph.getNodeAttributes(focusId);
  const path = ancestry(graph, focusId).slice(0, -1);
  const children = childrenOf(graph, focusId);
  const cross = crossLinksOf(graph, focusId);
  const layer = journey.layers.find((entry) => entry.depth === node.layer);
  const childLayer = journey.layers.find((entry) => entry.depth === node.layer + 1);
  const label = (key: string) => journey.transformations.find((t) => t.id === key)?.label ?? key;

  return (
    <motion.section
      key={focusId}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING}
      className="rounded-xl border border-hairline bg-elevated/90 p-4 backdrop-blur-md"
      aria-labelledby="inspector-title"
    >
      <nav aria-label="Path" className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => onSelect(null)} className={CHIP}>
          Arc
        </button>
        {path.map((id) => (
          <button key={id} type="button" onClick={() => onSelect(id)} className={`${CHIP} max-w-[11rem] truncate`} {...hoverProps(id)}>
            {graph.getNodeAttribute(id, "title")}
          </button>
        ))}
      </nav>

      <p className="mt-3 font-mono text-[11px] text-muted">
        <span style={{ color: colourOf(focusId) }}>{layer?.label}</span>
        {node.year !== undefined && ` · ${node.year}`}
        {node.place && ` · ${node.place}`}
        {node.kind && ` · ${node.kind}`}
      </p>
      <h2 id="inspector-title" className="mt-1 font-display text-lg leading-snug font-semibold text-starlight">
        {node.title}
      </h2>
      {node.role && <p className="mt-1 text-xs text-resonance">{node.role}</p>}
      <p className="mt-3 text-sm leading-relaxed text-starlight/90">{node.summary}</p>

      {node.image && (
        <figure className="mt-4 overflow-hidden rounded-xl border border-hairline bg-void/60">
          <img
            src={node.image.url}
            alt={node.image.caption}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="max-h-56 w-full object-contain"
          />
          <figcaption className="space-y-1 px-3 py-2 text-[11px] leading-relaxed text-muted">
            <span className="block text-starlight/85">{node.image.caption}</span>
            <span className="block">
              {node.image.author} · {node.image.licence} ·{" "}
              <a href={node.image.page} target="_blank" rel="noreferrer" className="text-neural underline-offset-2 hover:underline">
                Wikimedia Commons
              </a>
            </span>
          </figcaption>
        </figure>
      )}

      {children.length > 0 && (
        <>
          <h3 className="mt-5 mb-2 font-mono text-xs text-muted">
            Unfolds into {childLayer ? `· ${childLayer.label.toLowerCase()}s` : ""}
          </h3>
          <ul className="grid gap-1.5">
            {children.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => onSelect(id)} className={ROW} {...hoverProps(id)}>
                  <span className="swatch" style={{ background: colourOf(id), color: colourOf(id) }} aria-hidden />
                  <span className="truncate">{graph.getNodeAttribute(id, "title")}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {cross.length > 0 && (
        <>
          <h3 className="mt-5 mb-2 font-mono text-xs text-muted">Transformations ({cross.length})</h3>
          <ul className="grid gap-2.5">
            {cross.map(({ link, otherId, direction }) => {
              const colour = transformationColour(link.transformation);
              return (
                <li key={link.id} className="rounded-xl border border-hairline bg-void/50 p-3">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="swatch" style={{ background: colour, color: colour }} aria-hidden />
                    <span style={{ color: colour }}>{label(link.transformation ?? "")}</span>
                    <span className="text-muted">{direction === "out" ? "→" : "←"}</span>
                    <button
                      type="button"
                      onClick={() => onSelect(otherId)}
                      className="truncate text-left text-starlight underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
                      {...hoverProps(otherId)}
                    >
                      {graph.getNodeAttribute(otherId, "title")}
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-starlight/85">{link.relationship}</p>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </motion.section>
  );
}
