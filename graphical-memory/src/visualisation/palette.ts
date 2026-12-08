export const BACKGROUND = "#05060f";
export const INTER_LINK_COLOUR = "#8fa4ff";
export const PULSE_COLOUR = "#fff6d8";

/** Luminous hues chosen to stay distinct on a near-black background. */
const COMMUNITY_COLOURS = [
  "#5ee7ff",
  "#ff6bd6",
  "#ffd36b",
  "#7dff9b",
  "#a98bff",
  "#ff8a5c",
  "#5cb8ff",
  "#e6ff5c",
] as const;

export function communityColour(community: number): string {
  const size = COMMUNITY_COLOURS.length;
  const index = ((Math.trunc(community) % size) + size) % size;
  return COMMUNITY_COLOURS[index] as string;
}

type Rgb = readonly [number, number, number];

function toRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

const toHex = (rgb: Rgb): string => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;

/** Mixes `hex` towards `background` by `amount` in [0, 1]. */
export function dimColour(hex: string, amount: number, background: string = BACKGROUND): string {
  const from = toRgb(hex);
  const to = toRgb(background);
  const mix = (i: 0 | 1 | 2): number => from[i] + (to[i] - from[i]) * amount;
  return toHex([mix(0), mix(1), mix(2)]);
}

export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Force-graph tooltips render HTML, so every label must be escaped before display. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] as string);
}
