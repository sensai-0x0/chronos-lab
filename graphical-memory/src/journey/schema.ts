import { isTransformationKey } from "../mathematics/transformations";
import {
  TRACE_KINDS,
  type JourneyImage,
  type JourneyLayer,
  type JourneyLink,
  type JourneyMeta,
  type JourneyNode,
  type LayerDepth,
  type MotifJourney,
  type TraceKind,
  type TransformationInfo,
} from "./types";

/**
 * Validates untrusted JSON against the Motif Journey contract. Everything the renderer relies
 * on is checked here (ids, parents, layers, link endpoints, transformation keys, image URLs),
 * so the rest of the app can trust a `MotifJourney` value.
 */
export class JourneyFormatError extends Error {
  constructor(readonly path: string, message: string) {
    super(`${path}: ${message}`);
    this.name = "JourneyFormatError";
  }
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);

function object(value: unknown, path: string): Json {
  if (!isObject(value)) throw new JourneyFormatError(path, "expected an object");
  return value;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new JourneyFormatError(path, "expected an array");
  return value;
}

function text(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim().length === 0) throw new JourneyFormatError(path, "expected non-empty text");
  return value;
}

function optionalText(value: unknown, path: string): string | undefined {
  return value === undefined ? undefined : text(value, path);
}

function integer(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isInteger(value)) throw new JourneyFormatError(path, "expected an integer");
  return value;
}

function layerDepth(value: unknown, path: string): LayerDepth {
  if (value === 0 || value === 1 || value === 2 || value === 3) return value;
  throw new JourneyFormatError(path, "expected a layer depth 0–3");
}

function httpsUrl(value: unknown, path: string): string {
  const url = text(value, path);
  if (!url.startsWith("https://")) throw new JourneyFormatError(path, "expected an https URL");
  return url;
}

function image(value: unknown, path: string): JourneyImage {
  const raw = object(value, path);
  if (raw.source !== "wikimedia-commons") throw new JourneyFormatError(`${path}.source`, "expected wikimedia-commons");
  return {
    source: "wikimedia-commons",
    file: text(raw.file, `${path}.file`),
    url: httpsUrl(raw.url, `${path}.url`),
    page: httpsUrl(raw.page, `${path}.page`),
    caption: text(raw.caption, `${path}.caption`),
    author: text(raw.author, `${path}.author`),
    licence: text(raw.licence, `${path}.licence`),
    licenceBasis: text(raw.licenceBasis, `${path}.licenceBasis`),
  };
}

function traceKind(value: unknown, path: string): TraceKind | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "string" && (TRACE_KINDS as readonly string[]).includes(value)) return value as TraceKind;
  throw new JourneyFormatError(path, `expected one of ${TRACE_KINDS.join(", ")}`);
}

function node(value: unknown, path: string): JourneyNode {
  const raw = object(value, path);
  const layer = layerDepth(raw.layer, `${path}.layer`);
  const parent = raw.parent === null || raw.parent === undefined ? null : text(raw.parent, `${path}.parent`);
  if ((layer === 0) !== (parent === null)) throw new JourneyFormatError(`${path}.parent`, "only layer 0 has no parent");
  const year = raw.year === undefined ? undefined : integer(raw.year, `${path}.year`);
  return {
    id: text(raw.id, `${path}.id`),
    layer,
    parent,
    order: integer(raw.order, `${path}.order`),
    title: text(raw.title, `${path}.title`),
    summary: text(raw.summary, `${path}.summary`),
    ...(year === undefined ? {} : { year }),
    ...(raw.place === undefined ? {} : { place: optionalText(raw.place, `${path}.place`) as string }),
    ...(raw.role === undefined ? {} : { role: optionalText(raw.role, `${path}.role`) as string }),
    ...(raw.kind === undefined ? {} : { kind: traceKind(raw.kind, `${path}.kind`) as TraceKind }),
    ...(raw.image === undefined ? {} : { image: image(raw.image, `${path}.image`) }),
  };
}

function link(value: unknown, path: string): JourneyLink {
  const raw = object(value, path);
  const kind = raw.kind;
  if (kind !== "unfolds" && kind !== "transformation") throw new JourneyFormatError(`${path}.kind`, "expected unfolds or transformation");
  const base = {
    id: text(raw.id, `${path}.id`),
    kind,
    source: text(raw.source, `${path}.source`),
    target: text(raw.target, `${path}.target`),
    relationship: text(raw.relationship, `${path}.relationship`),
  } as const;
  if (kind === "unfolds") return base;
  if (!isTransformationKey(raw.transformation)) throw new JourneyFormatError(`${path}.transformation`, "unknown transformation");
  return { ...base, transformation: raw.transformation };
}

function layerInfo(value: unknown, path: string): JourneyLayer {
  const raw = object(value, path);
  return {
    depth: layerDepth(raw.depth, `${path}.depth`),
    key: text(raw.key, `${path}.key`),
    label: text(raw.label, `${path}.label`),
    description: text(raw.description, `${path}.description`),
  };
}

function transformationInfo(value: unknown, path: string): TransformationInfo {
  const raw = object(value, path);
  if (!isTransformationKey(raw.id)) throw new JourneyFormatError(`${path}.id`, "unknown transformation");
  return {
    id: raw.id,
    label: text(raw.label, `${path}.label`),
    summary: text(raw.summary, `${path}.summary`),
    description: text(raw.description, `${path}.description`),
    formula: text(raw.formula, `${path}.formula`),
    motion: text(raw.motion, `${path}.motion`),
  };
}

function meta(value: unknown, path: string): JourneyMeta {
  const raw = object(value, path);
  return {
    title: text(raw.title, `${path}.title`),
    subtitle: text(raw.subtitle, `${path}.subtitle`),
    description: text(raw.description, `${path}.description`),
    notes: array(raw.notes, `${path}.notes`).map((note, i) => text(note, `${path}.notes[${i}]`)),
  };
}

/** Parses and cross-checks a Motif Journey document. Throws `JourneyFormatError` on the first problem. */
export function parseJourney(value: unknown): MotifJourney {
  const raw = object(value, "$");
  if (raw.format !== "chronos.motif-journey") throw new JourneyFormatError("$.format", "expected chronos.motif-journey");
  if (raw.version !== 1) throw new JourneyFormatError("$.version", "unsupported version");

  const nodes = array(raw.nodes, "$.nodes").map((entry, i) => node(entry, `$.nodes[${i}]`));
  const links = array(raw.links, "$.links").map((entry, i) => link(entry, `$.links[${i}]`));
  const transformations = array(raw.transformations, "$.transformations").map((entry, i) =>
    transformationInfo(entry, `$.transformations[${i}]`),
  );

  const byId = new Map<string, JourneyNode>();
  nodes.forEach((entry, i) => {
    if (byId.has(entry.id)) throw new JourneyFormatError(`$.nodes[${i}].id`, `duplicate id ${entry.id}`);
    byId.set(entry.id, entry);
  });
  nodes.forEach((entry, i) => {
    if (entry.parent === null) return;
    const parent = byId.get(entry.parent);
    if (!parent) throw new JourneyFormatError(`$.nodes[${i}].parent`, `unknown parent ${entry.parent}`);
    if (parent.layer !== entry.layer - 1) throw new JourneyFormatError(`$.nodes[${i}].layer`, "must be one deeper than its parent");
  });

  const linkIds = new Set<string>();
  const described = new Set(transformations.map((t) => t.id));
  links.forEach((entry, i) => {
    if (linkIds.has(entry.id)) throw new JourneyFormatError(`$.links[${i}].id`, `duplicate id ${entry.id}`);
    linkIds.add(entry.id);
    if (!byId.has(entry.source)) throw new JourneyFormatError(`$.links[${i}].source`, `unknown node ${entry.source}`);
    if (!byId.has(entry.target)) throw new JourneyFormatError(`$.links[${i}].target`, `unknown node ${entry.target}`);
    if (entry.source === entry.target) throw new JourneyFormatError(`$.links[${i}]`, "self-links are not allowed");
    if (entry.kind === "unfolds" && byId.get(entry.target)?.parent !== entry.source) {
      throw new JourneyFormatError(`$.links[${i}]`, "an unfolds link must run from parent to child");
    }
    if (entry.transformation && !described.has(entry.transformation)) {
      throw new JourneyFormatError(`$.links[${i}].transformation`, "transformation has no description");
    }
  });

  return {
    format: "chronos.motif-journey",
    version: 1,
    meta: meta(raw.meta, "$.meta"),
    layers: array(raw.layers, "$.layers").map((entry, i) => layerInfo(entry, `$.layers[${i}]`)),
    transformations,
    nodes,
    links,
  };
}
