import { useCallback, useEffect, useMemo, useRef } from "react";
import ForceGraph3D, { type ForceGraphMethods, type LinkObject, type NodeObject } from "react-force-graph-3d";
import { BufferGeometry, CatmullRomCurve3, Line, LineBasicMaterial, Vector2, Vector3 } from "three";
import { unitHash } from "../../mathematics/hash";
import {
  LINK_DISTANCE_BY_LAYER,
  NODE_VALUE_BY_LAYER,
  bloomOffset,
  eraUnit,
  linearEraPositions,
} from "../../mathematics/journey-layout";
import { createPulseScheduler, type TransformationKey } from "../../mathematics/transformations";
import { eraIds, journeyView, type JourneyViewLink, type JourneyViewNode } from "../../journey/graph";
import type { JourneyGraph } from "../../journey/types";
import { attachBloom } from "../bloom";
import { endpointId } from "../geometry";
import { BACKGROUND, escapeHtml } from "../palette";
import { createLabelCache } from "./label-sprite";
import { dimmed, nodeColour, transformationColour } from "./journey-palette";

type Node3D = NodeObject<JourneyViewNode>;
type Link3D = LinkObject<JourneyViewNode, JourneyViewLink>;
type Methods = ForceGraphMethods<Node3D, Link3D>;

export interface MotifGraph3DProps {
  readonly graph: JourneyGraph;
  readonly focusId: string | null;
  /** Nodes to keep bright (focus path and neighbours); empty means everything is bright. */
  readonly emphasised: ReadonlySet<string>;
  /** When set, only links of this transformation stay bright and pulse. */
  readonly filter: TransformationKey | null;
  readonly width: number;
  readonly height: number;
  readonly motion: boolean;
  readonly onHover: (id: string | null) => void;
  readonly onSelect: (id: string | null) => void;
  readonly onCoherence?: (r: number) => void;
}

const PULSE_SEED = 20261209;
const OVERVIEW = { position: { x: 0, y: 110, z: 760 }, lookAt: { x: 0, y: 0, z: 0 } } as const;
const FOCUS_DISTANCE = [260, 190, 155, 130] as const;
const LABEL_HEIGHT = [7.5, 5.5, 4.2, 3.4] as const;
const FLY_MS = 1200;
const LAYER_NAMES = ["Era-shifter", "Motif", "Detail", "Trace"] as const;
const BLOOM = { bloomStrength: 0.32, bloomRadius: 0.42, bloomThreshold: 0.52 } as const;
const FOCUS_LABEL = "#dfe3ee";

function shortTitle(title: string, max = 38): string {
  return title.length > max ? `${title.slice(0, max - 1)}…` : title;
}

/**
 * The Motif Journey in 3D: era-shifters pinned along the time arc, deeper layers blooming from
 * their parents, and transformation links pulsing to the rhythm of their dynamics.
 */
export function MotifGraph3D(props: MotifGraph3DProps) {
  const { graph, focusId, emphasised, filter, width, height, motion, onHover, onSelect, onCoherence } = props;
  const ref = useRef<Methods | undefined>(undefined);
  const nodeCache = useRef(new Map<string, Node3D>());
  const labels = useMemo(() => createLabelCache(), []);

  const eraCount = useMemo(() => eraIds(graph).length, [graph]);
  const arc = useMemo(() => linearEraPositions(eraCount), [eraCount]);
  const view = useMemo(() => journeyView(graph, focusId), [graph, focusId]);

  // Reuse node objects so nodes already on screen keep their positions when the view changes.
  const data = useMemo(() => {
    const cache = nodeCache.current;
    const nodes = view.nodes.map((viewNode) => {
      const existing = cache.get(viewNode.id);
      if (existing) return existing;
      const node = { ...viewNode } as Node3D;
      if (viewNode.layer === 0) {
        const p = arc[viewNode.eraIndex] ?? { x: 0, y: 0, z: 0 };
        node.x = node.fx = p.x;
        node.y = node.fy = p.y;
        node.z = node.fz = p.z;
      } else {
        const parent = viewNode.parent ? cache.get(viewNode.parent) : undefined;
        const offset = bloomOffset(viewNode.order, viewNode.siblingCount, LINK_DISTANCE_BY_LAYER[viewNode.layer]);
        node.x = (parent?.x ?? 0) + offset.x;
        node.y = (parent?.y ?? 0) + offset.y;
        node.z = (parent?.z ?? 0) + offset.z;
      }
      cache.set(viewNode.id, node);
      return node;
    });
    return { nodes, links: view.links.map((link) => ({ ...link }) as Link3D) };
  }, [view, arc]);

  const linksById = useMemo(() => new Map(data.links.map((link) => [link.id, link])), [data]);

  // Forces: children hang from their parents; transformation links only gently attract.
  useEffect(() => {
    const fg = ref.current;
    if (!fg) return;
    fg.d3Force("link")
      ?.distance((link: Link3D) => {
        if (link.kind !== "unfolds") return 180;
        const layer = graph.getNodeAttribute(endpointId(link.target), "layer");
        return LINK_DISTANCE_BY_LAYER[layer];
      })
      .strength((link: Link3D) => (link.kind === "unfolds" ? 0.9 : 0.015));
    fg.d3Force("charge")?.strength(-38);
    fg.d3Force("center", null);
    fg.d3ReheatSimulation();
  }, [data, graph]);

  // The arc's spine: a faint line through every era-shifter.
  useEffect(() => {
    const fg = ref.current;
    if (!fg || arc.length < 2) return;
    const curve = new CatmullRomCurve3(arc.map((p) => new Vector3(p.x, p.y, p.z)));
    const geometry = new BufferGeometry().setFromPoints(curve.getPoints(480));
    const material = new LineBasicMaterial({ color: "#2d374e", transparent: true, opacity: 0.45 });
    const spine = new Line(geometry, material);
    fg.scene().add(spine);
    return () => {
      fg.scene().remove(spine);
      geometry.dispose();
      material.dispose();
    };
  }, [arc]);

  useEffect(() => {
    const fg = ref.current;
    if (!fg) return;
    const { detach } = attachBloom(fg.postProcessingComposer(), BLOOM, new Vector2(width, height));
    return detach;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- attach once per mount
  }, []);

  useEffect(() => () => labels.dispose(), [labels]);

  // Camera: overview when nothing is focused, otherwise fly towards the focus along the current view.
  useEffect(() => {
    const fg = ref.current;
    if (!fg) return;
    const ms = motion ? FLY_MS : 0;
    const timer = window.setTimeout(() => {
      const node = focusId ? nodeCache.current.get(focusId) : undefined;
      if (!node || node.x === undefined || node.y === undefined || node.z === undefined) {
        fg.cameraPosition(OVERVIEW.position, OVERVIEW.lookAt, ms);
        return;
      }
      const target = { x: node.x, y: node.y, z: node.z };
      const camera = fg.camera().position;
      const direction = { x: camera.x - target.x, y: camera.y - target.y, z: camera.z - target.z };
      const length = Math.hypot(direction.x, direction.y, direction.z) || 1;
      const scale = FOCUS_DISTANCE[node.layer] / length;
      fg.cameraPosition(
        { x: target.x + direction.x * scale, y: target.y + direction.y * scale, z: target.z + direction.z * scale },
        target,
        ms,
      );
    }, 60);
    return () => window.clearTimeout(timer);
  }, [focusId, motion]);

  // Pulses: one scheduler for the visible transformation links, advanced every animation frame.
  useEffect(() => {
    if (!motion) return;
    const pulsing = data.links
      .filter((link) => link.kind === "transformation" && link.transformation)
      .map((link) => ({ id: link.id, transformation: link.transformation as TransformationKey }));
    if (pulsing.length === 0) return;
    const scheduler = createPulseScheduler(pulsing, PULSE_SEED);
    let last = performance.now();
    let lastReport = 0;
    let frame = 0;
    const tick = (now: number) => {
      const events = scheduler.advance(now - last);
      last = now;
      for (const event of events) {
        const link = linksById.get(event.linkId);
        if (!link || (filter && link.transformation !== filter)) continue;
        ref.current?.emitParticle(link);
      }
      if (onCoherence && now - lastReport > 500) {
        lastReport = now;
        onCoherence(scheduler.coherence());
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [data, linksById, motion, filter, onCoherence]);

  const isBright = useCallback((id: string) => emphasised.size === 0 || emphasised.has(id), [emphasised]);

  const colourOf = useCallback(
    (node: Node3D) => {
      const base = nodeColour(eraUnit(node.eraIndex, eraCount), node.layer);
      return isBright(node.id) ? base : dimmed(base, 0.72);
    },
    [eraCount, isBright],
  );

  const linkIsBright = useCallback(
    (link: Link3D) => {
      if (filter) return link.transformation === filter;
      if (emphasised.size === 0) return true;
      const s = endpointId(link.source);
      const t = endpointId(link.target);
      return (focusId !== null && (s === focusId || t === focusId)) || (emphasised.has(s) && emphasised.has(t));
    },
    [filter, emphasised, focusId],
  );

  const nodeThreeObject = useCallback(
    (node: Node3D) => {
      const text = node.layer === 0 ? `${node.year ?? ""} · ${shortTitle(node.title)}` : shortTitle(node.title);
      const colour = isBright(node.id) ? (node.id === focusId ? FOCUS_LABEL : colourOf(node)) : dimmed(colourOf(node), 0.45);
      const sprite = labels.get(text, colour, LABEL_HEIGHT[node.layer]);
      const radius = Math.cbrt(NODE_VALUE_BY_LAYER[node.layer]) * 4;
      sprite.position.set(radius + 2, 0, 0);
      return sprite;
    },
    [labels, isBright, colourOf, focusId],
  );

  return (
    <ForceGraph3D<JourneyViewNode, JourneyViewLink>
      ref={ref}
      graphData={data}
      width={width}
      height={height}
      backgroundColor={BACKGROUND}
      showNavInfo={false}
      enableNodeDrag={false}
      nodeRelSize={4}
      nodeResolution={18}
      nodeOpacity={0.95}
      nodeVal={(node) => NODE_VALUE_BY_LAYER[node.layer]}
      nodeColor={colourOf}
      nodeThreeObject={nodeThreeObject}
      nodeThreeObjectExtend
      nodeLabel={(node) =>
        `<div style="padding:6px 10px;border:1px solid #1e2433;border-radius:10px;background:rgba(13,16,24,.94);font:12px Inter,system-ui,sans-serif;color:#f3f4f8;max-width:260px"><strong>${escapeHtml(node.title)}</strong><br/><span style="color:#8e95a8">${LAYER_NAMES[node.layer]}${node.year ? ` · ${node.year}` : ""}</span></div>`
      }
      linkColor={(link) => {
        const colour = transformationColour(link.transformation);
        return linkIsBright(link) ? colour : dimmed(colour, 0.85);
      }}
      linkOpacity={0.6}
      linkWidth={(link) => (link.kind === "unfolds" ? 0 : linkIsBright(link) && (emphasised.size > 0 || filter) ? 1.4 : 0.7)}
      linkCurvature={(link) => (link.kind === "unfolds" ? 0 : 0.2 + 0.2 * unitHash(link.id))}
      linkCurveRotation={(link) => unitHash(`${link.id}:r`) * 2 * Math.PI}
      linkDirectionalParticles={0}
      linkDirectionalParticleSpeed={0.007}
      linkDirectionalParticleWidth={2.4}
      linkDirectionalParticleColor={(link) => transformationColour(link.transformation)}
      warmupTicks={40}
      cooldownTime={6000}
      onNodeHover={(node) => onHover(node ? String(node.id) : null)}
      onNodeClick={(node) => onSelect(String(node.id))}
      onBackgroundClick={() => onSelect(focusId ? (graph.getNodeAttribute(focusId, "parent") ?? null) : null)}
    />
  );
}
