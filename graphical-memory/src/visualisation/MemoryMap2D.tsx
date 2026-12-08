import { useEffect, useMemo, useRef } from "react";
import ForceGraph2D, { type ForceGraphMethods, type LinkObject, type NodeObject } from "react-force-graph-2d";
import { linkCurvatureFor } from "../mathematics/derive";
import { toViewModel, type ViewLink, type ViewNode } from "../memory/view-model";
import { isFocusLink, nodeRadius2D } from "./geometry";
import { communityIndex, linkBaseColour } from "./link-style";
import { PULSE_COLOUR, communityColour, dimColour, escapeHtml, withAlpha } from "./palette";
import type { MemoryViewProps } from "./view-props";

type Node2D = NodeObject<ViewNode>;
type Link2D = LinkObject<ViewNode, ViewLink>;
type Methods = ForceGraphMethods<Node2D, Link2D>;

const DIM_AMOUNT = 0.8;
const LABEL_SCALE = 2.4;
const LABEL_FONT_PX = 11;
const FIT_MS = 500;
const FIT_PADDING = 18;
const CENTRE_MS = 600;
const MARKER_PX = 7;

/**
 * The plane map: a top-down projection of the 3D layout. It runs no forces of its own; every
 * frame it pins its nodes to the positions the 3D view published, and node size encodes depth.
 */
export function MemoryMap2D(props: MemoryViewProps) {
  const { graph, visuals, width, height, highlighted, selectedId, motion, bridge, onHover, onSelect } = props;
  const ref = useRef<Methods | undefined>(undefined);
  const fitted = useRef(false);
  const view = useMemo(() => toViewModel(graph), [graph]);
  const communities = useMemo(() => communityIndex(view.nodes), [view]);

  useEffect(() => {
    const fg = ref.current;
    if (!fg) return;
    fg.d3Force("charge", null);
    fg.d3Force("link", null);
    fg.d3Force("center", null);
  }, [view]);

  useEffect(
    () =>
      bridge.onSettle(() => {
        fitted.current = true;
        ref.current?.zoomToFit(FIT_MS, FIT_PADDING);
      }),
    [bridge],
  );

  useEffect(() => {
    const point = selectedId ? bridge.position(selectedId) : undefined;
    if (point) ref.current?.centerAt(point.x, point.y, CENTRE_MS);
  }, [selectedId, bridge]);

  const pinToBridge = () => {
    for (const node of view.nodes as Node2D[]) {
      const point = bridge.position(node.id);
      if (!point) continue;
      node.fx = point.x;
      node.fy = point.y;
    }
    if (!fitted.current && bridge.size() > 0) {
      fitted.current = true;
      ref.current?.zoomToFit(FIT_MS, FIT_PADDING);
    }
  };

  const drawNode = (node: Node2D, ctx: CanvasRenderingContext2D, scale: number) => {
    const radius = nodeRadius2D(node.importance, bridge.depthUnit(node.id));
    const base = communityColour(node.community);
    const colour = highlighted.size > 0 && !highlighted.has(node.id) ? dimColour(base, DIM_AMOUNT) : base;
    ctx.save();
    ctx.shadowColor = colour;
    ctx.shadowBlur = visuals.glowBlur;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(node.x ?? 0, node.y ?? 0, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
    if (node.id === selectedId) {
      ctx.strokeStyle = PULSE_COLOUR;
      ctx.lineWidth = 1.5 / scale;
      ctx.beginPath();
      ctx.arc(node.x ?? 0, node.y ?? 0, radius + 3 / scale, 0, 2 * Math.PI);
      ctx.stroke();
    }
    if (scale >= LABEL_SCALE || node.id === selectedId) {
      ctx.font = `${LABEL_FONT_PX / scale}px system-ui, sans-serif`;
      ctx.fillStyle = withAlpha(PULSE_COLOUR, 0.85);
      ctx.textAlign = "center";
      ctx.fillText(node.label, node.x ?? 0, (node.y ?? 0) + radius + LABEL_FONT_PX / scale);
    }
  };

  const drawViewpoint = (ctx: CanvasRenderingContext2D, scale: number) => {
    const camera = bridge.camera();
    const reach = bridge.extent();
    const length = camera ? Math.hypot(camera.x, camera.y) : 0;
    if (!camera || reach === 0 || length < Number.EPSILON) return;
    const x = (camera.x / length) * reach;
    const y = (camera.y / length) * reach;
    ctx.strokeStyle = withAlpha(PULSE_COLOUR, 0.35);
    ctx.setLineDash([4 / scale, 4 / scale]);
    ctx.lineWidth = 1 / scale;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = PULSE_COLOUR;
    ctx.beginPath();
    ctx.arc(x, y, MARKER_PX / 2 / scale, 0, 2 * Math.PI);
    ctx.fill();
  };

  return (
    <ForceGraph2D<ViewNode, ViewLink>
      ref={ref}
      graphData={view}
      width={width}
      height={height}
      backgroundColor="rgba(0,0,0,0)"
      autoPauseRedraw={false}
      d3AlphaDecay={0}
      cooldownTicks={Number.POSITIVE_INFINITY}
      cooldownTime={Number.POSITIVE_INFINITY}
      enableNodeDrag={false}
      nodeLabel={(node) => `<div class="tooltip"><strong>${escapeHtml(node.label)}</strong></div>`}
      nodeCanvasObject={drawNode}
      nodePointerAreaPaint={(node, colour, ctx) => {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(node.x ?? 0, node.y ?? 0, nodeRadius2D(node.importance, bridge.depthUnit(node.id)) + 1, 0, 2 * Math.PI);
        ctx.fill();
      }}
      linkColor={(link) => {
        const focus = isFocusLink(link, highlighted);
        const colour = linkBaseColour(link, communities);
        return focus ? withAlpha(colour, 0.9) : withAlpha(colour, highlighted.size > 0 ? 0.05 : visuals.linkOpacity);
      }}
      linkWidth={(link) => (isFocusLink(link, highlighted) ? 1.4 : 0.4)}
      linkCurvature={(link) => linkCurvatureFor(link.id, visuals.curvatureScale)}
      linkDirectionalParticles={(link) => (motion && isFocusLink(link, highlighted) ? 2 : 0)}
      linkDirectionalParticleSpeed={visuals.particleSpeed}
      linkDirectionalParticleColor={() => PULSE_COLOUR}
      onRenderFramePre={pinToBridge}
      onRenderFramePost={drawViewpoint}
      onNodeHover={(node) => onHover(node ? String(node.id) : null)}
      onNodeClick={(node) => onSelect(String(node.id))}
      onBackgroundClick={() => onSelect(null)}
    />
  );
}
