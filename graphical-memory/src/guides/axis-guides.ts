import type { AxisKey } from "../mathematics/axes";

/**
 * Two voices explain every control. The Professor states the exact mapping the code applies
 * (keep these formulae in step with `mathematics/derive.ts` and `mathematics/forces.ts`); the
 * father figure says what it means, plainly and kindly.
 */
export interface AxisGuide {
  readonly professor: {
    readonly formulae: readonly string[];
    readonly note: string;
  };
  readonly fatherFigure: string;
}

export const AXIS_GUIDES: Readonly<Record<AxisKey, AxisGuide>> = {
  cadence: {
    professor: {
      formulae: ["v = 0.002 · c   (fraction of link length per frame)", "T = 1000 / c ms between recall pulses;  c = 0 ⇒ no pulses"],
      note: "Cadence sets a temporal frequency. Pulse rate is linear in c and the interval is its reciprocal, so doubling c halves the wait between recalls.",
    },
    fatherFigure:
      "Think of cadence as the mind's heartbeat. Turn it up and memories light up quickly, one after another. Turn it down and they come slowly, like remembering on a quiet evening.",
  },
  coherence: {
    professor: {
      formulae: [
        "s_in = (0.1 + 0.9κ) · (½ + ½w),   d_in = 70 − 52κ",
        "s_out = (0.3 − 0.28κ) · (½ + ½w),   d_out = 90 + 70κ",
      ],
      note: "Each link acts as a spring with stiffness s and rest length d; w is the association weight. Raising κ stiffens and shortens springs inside a Louvain community while slackening and lengthening those between communities, so clusters condense and separate.",
    },
    fatherFigure:
      "Coherence is how well related memories stick together. Turn it up and each family of ideas huddles close and stands apart from the rest. Turn it down and everything mingles.",
  },
  curvature: {
    professor: {
      formulae: ["k = 0.1 · χ · (1 + ½ · h(id)),   h = FNV-1a(id) ∈ [0, 1)", "θ = 2π · h(id + \":rotation\")"],
      note: "k is the Bézier curvature of each link (k = 1 approximates a semicircle); θ rotates the arc about the chord. The per-link hash gives stable variety, so parallel arcs fan out instead of overlapping. Curvature is purely visual; it does not alter the forces.",
    },
    fatherFigure:
      "Curvature decides whether the threads between memories run straight or sweep in arcs. A little curve turns a tangle into a weave you can actually follow.",
  },
  convergence: {
    professor: {
      formulae: ["q = −140 + 115γ   (many-body charge, Barnes–Hut)", "Δv = −0.12 · γ · α · r   (central pull; r is the position vector, α the simulation heat)"],
      note: "Convergence trades repulsion for attraction: as γ → 1 the repulsive charge weakens while a linear restoring force pulls every node towards the origin, contracting the whole system.",
    },
    fatherFigure:
      "Convergence is how much everything is drawn towards the centre, like a family gathering round the table. Low convergence lets memories drift out; high convergence brings them home.",
  },
  luminosity: {
    professor: {
      formulae: ["bloom strength = λ,   radius = 0.55,   threshold = 0.2", "link opacity = min(0.6, 0.08 + 0.12λ),   2D halo blur = 8λ px"],
      note: "Luminosity drives the post-processing bloom in 3D and the canvas shadow blur in 2D, so both views glow in proportion. At λ = 0 the bloom pass is disabled entirely.",
    },
    fatherFigure:
      "Luminosity is simply how brightly memories glow. Keep it gentle when you want to read the details, and raise it when you want to step back and see the whole picture shine.",
  },
};

export const DEPTH_GUIDE: AxisGuide = {
  professor: {
    formulae: ["Δv_z = −0.6 · (1 − δ) · α · z", "2D radius r = (1.6 + 4.5I) · (0.65 + 0.6ζ),   ζ = normalised depth"],
    note: "δ = 1 leaves the 3D layout free; as δ → 0 a restoring force in z flattens the layout onto the plane continuously, without reseeding positions. The plane map projects onto x–y and encodes the lost dimension as size.",
  },
  fatherFigure:
    "Depth lets you fold the 3D world flat and open it out again. Flat is easier to read; deep shows how much room your memories really have. The small map always shows the view from above.",
};
