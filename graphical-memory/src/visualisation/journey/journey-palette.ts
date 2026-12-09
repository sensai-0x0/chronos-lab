import type { TransformationKey } from "../../mathematics/transformations";
import type { LayerDepth } from "../../journey/types";
import { dimColour } from "../palette";

/**
 * Colour for the Motif Journey. Era-shifters follow a time gradient from candle amber (1700s)
 * through magenta to electric cyan (now); deeper layers keep their era's hue and fade towards
 * starlight. Each transformation has its own luminous colour on the near-black stage.
 */
const TIME_STOPS = ["#e6a84c", "#ff6b8a", "#a98bff", "#38bdf8", "#5ee7ff"] as const;

export const UNFOLDS_COLOUR = "#4a5368";
export const STARLIGHT = "#f3f4f8";

export const TRANSFORMATION_COLOURS: Readonly<Record<TransformationKey, string>> = {
  "phase-transition": "#ffd36b",
  bifurcation: "#ff8a5c",
  emergence: "#7dff9b",
  feedback: "#ff6bd6",
  attractor: "#a98bff",
  synchronisation: "#5ee7ff",
  diffusion: "#8fa4ff",
  "symmetry-breaking": "#e6ff5c",
  criticality: "#ff5c6c",
};

type Rgb = readonly [number, number, number];
const toRgb = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
};
const toHex = (rgb: Rgb): string => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: string, b: string, t: number): string => {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
};

/** Colour along the time gradient for u ∈ [0, 1]. */
export function timeColour(u: number): string {
  const t = Math.min(1, Math.max(0, u)) * (TIME_STOPS.length - 1);
  const i = Math.min(TIME_STOPS.length - 2, Math.floor(t));
  return mix(TIME_STOPS[i] as string, TIME_STOPS[i + 1] as string, t - i);
}

const LAYER_TOWARDS_STARLIGHT = [0, 0.3, 0.55, 0.75] as const;

/** A node's colour: its era's hue, lightened by depth. */
export function nodeColour(eraUnit: number, layer: LayerDepth): string {
  return mix(timeColour(eraUnit), STARLIGHT, LAYER_TOWARDS_STARLIGHT[layer]);
}

export function transformationColour(key: TransformationKey | undefined): string {
  return key ? TRANSFORMATION_COLOURS[key] : UNFOLDS_COLOUR;
}

export function dimmed(hex: string, amount = 0.8): string {
  return dimColour(hex, amount);
}
