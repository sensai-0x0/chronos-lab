import { useCallback, useEffect, useMemo, useRef } from "react";
import ForceGraph3D, { type ForceGraphMethods, type LinkObject, type NodeObject } from "react-force-graph-3d";
import { Vector2 } from "three";
import type { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { DEFAULT_LAB_CAMERA, type CameraPose } from "../mathematics/camera-control";
import { linkCurvatureFor, linkRotationFor } from "../mathematics/derive";
import { createCentralPull, createFlattenForce } from "../mathematics/forces";
import { toViewModel, type ViewLink, type ViewNode } from "../memory/view-model";
import { applyBloom, attachBloom } from "./bloom";
import { isFocusLink } from "./geometry";
import { communityIndex, linkBaseColour } from "./link-style";
import { BACKGROUND, PULSE_COLOUR, communityColour, dimColour, escapeHtml } from "./palette";
import type { MemoryViewProps } from "./view-props";

type Node3D = NodeObject<ViewNode>;
type Link3D = LinkObject<ViewNode, ViewLink>;
type Methods = ForceGraphMethods<Node3D, Link3D>;

const NODE_VAL = { base: 1, perImportance: 14 } as const;
const DIM_AMOUNT = 0.78;
const FOCUS_DISTANCE = 170;
const FLY_MS = 1200;
const PUBLISH_INTERVAL_MS = 80;
const WEIGHT_FLOOR = 0.5;
const FOCUS_PARTICLES = 3;

export interface CameraCommand {
  readonly id: number;
  readonly pose?: CameraPose;
  readonly fitToScreen?: boolean;
}

export interface MemoryGraph3DProps extends MemoryViewProps {
  /** 0 = flat plane, 1 = full depth. */
  readonly depth: number;
  readonly cameraCommand?: CameraCommand | null;
}

export function MemoryGraph3D(props: MemoryGraph3DProps) {
  const { graph, visuals, depth, width, height, highlighted, selectedId, motion, bridge, onHover, onSelect, cameraCommand } = props;
  const ref = useRef<Methods | undefined>(undefined);
  const bloomRef = useRef<UnrealBloomPass | null>(null);
  const lastPublish = useRef(0);
  const view = useMemo(() => toViewModel(graph), [graph]);
  const communities = useMemo(() => communityIndex(view.nodes), [view]);

  // Forces: coherence, convergence and depth reshape the layout, then the simulation reheats.
  useEffect(() => {
    const fg = ref.current;
    if (!fg) return;
    const weighted = (link: Link3D, base: number) => base * (WEIGHT_FLOOR + (1 - WEIGHT_FLOOR) * link.weight);
    fg.d3Force("link")
      ?.strength((link: Link3D) =>
        weighted(link, link.intraCommunity ? visuals.intraLinkStrength : visuals.interLinkStrength),
      )
      .distance((link: Link3D) => (link.intraCommunity ? visuals.intraLinkDistance : visuals.interLinkDistance));
    fg.d3Force("charge")?.strength(visuals.chargeStrength);
    fg.d3Force("central", createCentralPull(visuals.centralPull));
    fg.d3Force("flatten", createFlattenForce(depth));
    fg.d3ReheatSimulation();
  }, [visuals, depth, view]);

  // Bloom is attached once; luminosity changes only reconfigure it.
  useEffect(() => {
    const fg = ref.current;
    if (!fg) return;
    const { pass, detach } = attachBloom(fg.postProcessingComposer(), visuals, new Vector2(width, height));
    bloomRef.current = pass;
    return () => {
      bloomRef.current = null;
      detach();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- attach once per mount
  }, []);

  useEffect(() => {
    if (bloomRef.current) applyBloom(bloomRef.current, visuals);
  }, [visuals]);

  // Apply calibrated mid-range camera framing on initial mount.
  useEffect(() => {
    const fg = ref.current;
    if (!fg) return;
    fg.cameraPosition(DEFAULT_LAB_CAMERA.position, DEFAULT_LAB_CAMERA.lookAt, 0);
  }, []);

  // External camera control bank commands (zoom, pan, top-down, reset, fit-to-screen).
  useEffect(() => {
    const fg = ref.current;
    if (!fg || !cameraCommand) return;
    if (cameraCommand.fitToScreen) {
      fg.zoomToFit(motion ? 480 : 0, 48);
      return;
    }
    if (cameraCommand.pose) {
      fg.cameraPosition(cameraCommand.pose.position, cameraCommand.pose.lookAt, motion ? 420 : 0);
    }
  }, [cameraCommand, motion]);

  // Camera position feeds the 2D map's viewpoint marker.
  useEffect(() => {
    bridge.setCameraReader(() => {
      const { x, y, z } = ref.current?.camera().position ?? { x: 0, y: 0, z: 0 };
      return { x, y, z };
    });
    return () => bridge.setCameraReader(null);
  }, [bridge]);

  // Cadence: recall pulses fire along random links at the derived rhythm.
  useEffect(() => {
    const interval = visuals.pulseIntervalMs;
    if (!motion || interval === null || view.links.length === 0) return;
    const timer = window.setInterval(() => {
      const link = view.links[Math.floor(Math.random() * view.links.length)];
      if (link) ref.current?.emitParticle(link as Link3D);
    }, interval);
    return () => window.clearInterval(timer);
  }, [visuals.pulseIntervalMs, motion, view]);

  // Selection: fly towards the chosen memory along the current viewing direction, so the view
  // keeps its angle (flying radially would look at a flattened layout edge-on).
  useEffect(() => {
    const node = view.nodes.find((candidate) => candidate.id === selectedId) as Node3D | undefined;
    const fg = ref.current;
    if (!fg || !node || node.x === undefined || node.y === undefined || node.z === undefined) return;
    const target = { x: node.x, y: node.y, z: node.z };
    const camera = fg.camera().position;
    const direction = { x: camera.x - target.x, y: camera.y - target.y, z: camera.z - target.z };
    const length = Math.hypot(direction.x, direction.y, direction.z) || 1;
    const scale = FOCUS_DISTANCE / length;
    fg.cameraPosition(
      { x: target.x + direction.x * scale, y: target.y + direction.y * scale, z: target.z + direction.z * scale },
      target,
      FLY_MS,
    );
  }, [selectedId, view]);

  const publish = useCallback(
    (force: boolean) => {
      const now = performance.now();
      if (!force && now - lastPublish.current < PUBLISH_INTERVAL_MS) return;
      lastPublish.current = now;
      bridge.publish(view.nodes as Node3D[] as { id: string; x?: number; y?: number; z?: number }[]);
    },
    [bridge, view],
  );

  const isDimmed = useCallback((id: string) => highlighted.size > 0 && !highlighted.has(id), [highlighted]);

  return (
    <ForceGraph3D<ViewNode, ViewLink>
      ref={ref}
      graphData={view}
      width={width}
      height={height}
      backgroundColor={BACKGROUND}
      showNavInfo={false}
      nodeRelSize={4}
      nodeResolution={16}
      nodeOpacity={0.92}
      nodeVal={(node) => NODE_VAL.base + NODE_VAL.perImportance * node.importance}
      nodeColor={(node) => {
        const colour = communityColour(node.community);
        return isDimmed(node.id) ? dimColour(colour, DIM_AMOUNT) : colour;
      }}
      nodeLabel={(node) =>
        `<div class="tooltip"><strong>${escapeHtml(node.label)}</strong><span>${escapeHtml(node.kind)} · importance ${node.importance.toFixed(2)}</span></div>`
      }
      linkColor={(link) => {
        const colour = linkBaseColour(link, communities);
        return highlighted.size > 0 && !isFocusLink(link, highlighted) ? dimColour(colour, DIM_AMOUNT) : colour;
      }}
      linkOpacity={visuals.linkOpacity}
      linkWidth={(link) => (isFocusLink(link, highlighted) ? 0.9 : 0)}
      linkCurvature={(link) => linkCurvatureFor(link.id, visuals.curvatureScale)}
      linkCurveRotation={(link) => linkRotationFor(link.id)}
      linkDirectionalParticles={(link) => (motion && isFocusLink(link, highlighted) ? FOCUS_PARTICLES : 0)}
      linkDirectionalParticleSpeed={visuals.particleSpeed}
      linkDirectionalParticleWidth={1.6}
      linkDirectionalParticleColor={() => PULSE_COLOUR}
      warmupTicks={60}
      cooldownTime={12000}
      onEngineTick={() => publish(false)}
      onEngineStop={() => {
        publish(true);
        bridge.settle();
      }}
      onNodeHover={(node) => onHover(node ? String(node.id) : null)}
      onNodeClick={(node) => onSelect(String(node.id))}
      onBackgroundClick={() => onSelect(null)}
    />
  );
}
