import type { ViewLink, ViewNode } from "../memory/view-model";
import { endpointId } from "./geometry";
import { INTER_LINK_COLOUR, communityColour } from "./palette";

/** Community lookup so link colours work before and after force-graph resolves endpoints. */
export function communityIndex(nodes: readonly ViewNode[]): ReadonlyMap<string, number> {
  return new Map(nodes.map((node) => [node.id, node.community]));
}

export function linkBaseColour(link: ViewLink, communities: ReadonlyMap<string, number>): string {
  if (!link.intraCommunity) return INTER_LINK_COLOUR;
  return communityColour(communities.get(endpointId(link.source)) ?? 0);
}
