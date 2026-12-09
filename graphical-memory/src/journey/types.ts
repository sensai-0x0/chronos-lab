import type Graph from "graphology";
import type { TransformationKey } from "../mathematics/transformations";

/**
 * The Motif Journey content contract: the shape of public/data/motif-journey.json.
 * Content lives only in that file; this module describes it and nothing else.
 */
export type LayerDepth = 0 | 1 | 2 | 3;

export const TRACE_KINDS = ["work", "document", "instrument", "recording", "place", "technique", "idea", "legacy"] as const;
export type TraceKind = (typeof TRACE_KINDS)[number];

export interface JourneyImage {
  readonly source: "wikimedia-commons";
  readonly file: string;
  /** Direct image URL (Commons Special:FilePath, scaled). */
  readonly url: string;
  /** The Commons file page, which carries the full licence. */
  readonly page: string;
  readonly caption: string;
  readonly author: string;
  readonly licence: string;
  /** How the licence or public-domain status was established. */
  readonly licenceBasis: string;
}

export interface JourneyNode {
  readonly id: string;
  readonly layer: LayerDepth;
  readonly parent: string | null;
  /** Position among siblings (or along the arc for layer 0). */
  readonly order: number;
  readonly title: string;
  readonly summary: string;
  readonly year?: number;
  readonly place?: string;
  /** Layer 1: the motif's role within its era-shifter. */
  readonly role?: string;
  /** Layer 3: what kind of artefact the trace is. */
  readonly kind?: TraceKind;
  readonly image?: JourneyImage;
}

export type JourneyLinkKind = "unfolds" | "transformation";

export interface JourneyLink {
  readonly id: string;
  readonly kind: JourneyLinkKind;
  readonly source: string;
  readonly target: string;
  /** Plain-language explanation of how the two nodes are related. */
  readonly relationship: string;
  readonly transformation?: TransformationKey;
}

export interface JourneyLayer {
  readonly depth: LayerDepth;
  readonly key: string;
  readonly label: string;
  readonly description: string;
}

export interface TransformationInfo {
  readonly id: TransformationKey;
  readonly label: string;
  readonly summary: string;
  readonly description: string;
  readonly formula: string;
  readonly motion: string;
}

export interface JourneyMeta {
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly notes: readonly string[];
}

export interface MotifJourney {
  readonly format: "chronos.motif-journey";
  readonly version: 1;
  readonly meta: JourneyMeta;
  readonly layers: readonly JourneyLayer[];
  readonly transformations: readonly TransformationInfo[];
  readonly nodes: readonly JourneyNode[];
  readonly links: readonly JourneyLink[];
}

export type JourneyNodeAttributes = JourneyNode & {
  /** Id of the layer-0 ancestor. */
  readonly era: string;
  /** Order of that era along the arc. */
  readonly eraIndex: number;
};
export type JourneyLinkAttributes = JourneyLink;
export type JourneyGraph = Graph<JourneyNodeAttributes, JourneyLinkAttributes>;
