import type { MemoryAxes } from "./axes";

export type LabStateId = "awaken" | "bind" | "unfold" | "resonate";

export interface LabStateSpec {
  readonly id: LabStateId;
  readonly step: number;
  readonly label: string;
  readonly memoryKind: string;
  readonly targetAxes: MemoryAxes;
  readonly targetDepth: number;
  readonly realLife: string;
  readonly mathematics: string;
  readonly nextHint: string;
}

export const LAB_STATES: readonly LabStateSpec[] = [
  {
    id: "awaken",
    step: 1,
    label: "Awaken",
    memoryKind: "episodic",
    targetAxes: { cadence: 4.5, coherence: 0.48, curvature: 2.2, convergence: 0.35, luminosity: 1.45 },
    targetDepth: 0.82,
    realLife: "Fresh episodic memories spark in the hippocampus, linking place and lived moment.",
    mathematics: "Moderate cadence (4.5) and balanced repulsion illuminate sparse hippocampal roots.",
    nextHint: "Click any glowing node, or let the observatory glide to Bind.",
  },
  {
    id: "bind",
    step: 2,
    label: "Bind",
    memoryKind: "semantic",
    targetAxes: { cadence: 5.2, coherence: 0.94, curvature: 2.6, convergence: 0.25, luminosity: 1.75 },
    targetDepth: 0.72,
    realLife: "Related memories gather into tight semantic neighbourhoods in the temporal cortex.",
    mathematics: "High coherence (0.94) strengthens intra-community springs while relaxing cross-links.",
    nextHint: "Watch clusters tighten—next, the flat map unfolds into 3D depth.",
  },
  {
    id: "unfold",
    step: 3,
    label: "Unfold",
    memoryKind: "sensory",
    targetAxes: { cadence: 6.0, coherence: 0.65, curvature: 4.8, convergence: 0.42, luminosity: 1.9 },
    targetDepth: 1.0,
    realLife: "Memory opens into full three-dimensional space with sweeping curved threads.",
    mathematics: "Depth = 1.00 restores full z-extent with elevated link curvature (4.80).",
    nextHint: "Drag to orbit 3D space, or watch recall pulse in Resonate.",
  },
  {
    id: "resonate",
    step: 4,
    label: "Resonate",
    memoryKind: "procedural",
    targetAxes: { cadence: 8.5, coherence: 0.55, curvature: 3.4, convergence: 0.82, luminosity: 2.25 },
    targetDepth: 0.9,
    realLife: "Rhythmic recall pulses rapidly toward a shared emotional centre of gravity.",
    mathematics: "Elevated cadence (8.50) and central pull (0.82) accelerate link particle transmission.",
    nextHint: "Click any memory type on the left or open Inspector to explore.",
  },
];

/** Returns the next state in the automated Memory Lab cycle. */
export function nextLabState(currentId: LabStateId): LabStateSpec {
  const idx = LAB_STATES.findIndex((s) => s.id === currentId);
  if (idx === -1) return LAB_STATES[0]!;
  return LAB_STATES[(idx + 1) % LAB_STATES.length]!;
}

export interface FeatureDepthNotice {
  readonly id: string;
  readonly depthOfInterest: 1 | 2 | 3 | 4;
  readonly feature: string;
  readonly summary: string;
  readonly metric: string;
}

/**
 * Structured feature notifications ordered by depth of interest (1 = broad overview → 4 = fine math).
 * Only one notice is surfaced at a time to keep visual density low.
 */
export function sortNoticesByDepth(notices: readonly FeatureDepthNotice[]): readonly FeatureDepthNotice[] {
  return [...notices].sort((a, b) => a.depthOfInterest - b.depthOfInterest);
}

