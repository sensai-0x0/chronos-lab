/**
 * Structured content distilled from Chronos Lab founding documents & Wonder Gallery.
 * Strictly separated from rendering components.
 */

export interface RegimeItem {
  readonly id: "order" | "edge" | "chaos";
  readonly label: string;
  readonly inNature: string;
  readonly instruments: readonly string[];
  readonly realLife: string;
  readonly mathematics: string;
}

export interface GlossaryEntry {
  readonly term: string;
  readonly meaning: string;
}

export interface PrincipleItem {
  readonly number: string;
  readonly title: string;
  readonly detail: string;
}

export interface WonderPrompt {
  readonly title: string;
  readonly phenomenon: string;
  readonly question: string;
}

export const THREE_REGIMES: readonly RegimeItem[] = [
  {
    id: "order",
    label: "Order",
    inNature: "Crystals, planetary orbits, a pendulum's steady swing",
    instruments: ["Cadence"],
    realLife: "Too much order and nothing new appears—yet rhythm and ratio live cleanly here.",
    mathematics: "Periodic attractors, rational frequency ratios p : q, and zero Lyapunov divergence (λ ≤ 0).",
  },
  {
    id: "edge",
    label: "The edge of chaos",
    inNature: "Heartbeats, fireflies, flocks, zebra stripes, mycelium",
    instruments: ["Phase lock", "Emergence", "Morphogen", "Cascade"],
    realLife: "Where nature is most inventive—structured enough to hold together, free enough to surprise.",
    mathematics: "Critical coupling K_c = 2γ, phase transitions, reaction-diffusion morphogenesis, and percolation thresholds.",
  },
  {
    id: "chaos",
    label: "Chaos",
    inNature: "Weather, turbulence, a dripping tap",
    instruments: ["Memory flow", "Bifurcation"],
    realLife: "Too much chaos and nothing lasts—exact rules whose future slips beyond our horizon.",
    mathematics: "Deterministic nonperiodic flow, positive Lyapunov exponent (λ > 0), and finite memory horizon ln(1/ε)/λ.",
  },
];

export const MAKING_CYCLE = [
  { stage: "Nature", note: "A pattern in the living world" },
  { stage: "Model", note: "One rule in the maths engine" },
  { stage: "Instrument", note: "Live, measured, rewindable" },
  { stage: "Study", note: "A still that states a finding" },
  { stage: "Lesson", note: "A session that teaches by play" },
] as const;

export const SEVEN_PRINCIPLES: readonly PrincipleItem[] = [
  { number: "01", title: "Real equations only", detail: "Each instrument runs a published model—Kuramoto, Lorenz, damped pendulums, real SHA-256—never an effect made to look like one." },
  { number: "02", title: "Show the measure", detail: "Every piece puts on screen the one quantity that tells its story: order parameter r, Lyapunov exponent λ, ratio p : q, or Hamming avalanche." },
  { number: "03", title: "Nature first, technology second", detail: "Name the living phenomenon first (fireflies, heartbeats, weather), then the technical echo (sensors, beacons, agent memory)." },
  { number: "04", title: "One idea per instrument", detail: "A viewer should leave with a single honest sentence they did not know before." },
  { number: "05", title: "Every moment can be revisited", detail: "Runs are seeded and recorded so any moment can be rewound, forked, or verified by cryptographic fingerprint." },
  { number: "06", title: "Calm light", detail: "Dark ground for room to think; cool neural light for the system; gold reserved for the measured truth." },
  { number: "07", title: "Open parts", detail: "Maths, temporal memory, and rendering stay independent so any part can move into another project cleanly." },
];

export const CHRONOS_GLOSSARY: readonly GlossaryEntry[] = [
  { term: "Attractor", meaning: "The shape a system settles onto over time, whatever its starting point." },
  { term: "Bifurcation", meaning: "A point where a small change in a setting changes the system's whole behaviour." },
  { term: "Chaos", meaning: "Behaviour that follows exact rules yet cannot be predicted far ahead." },
  { term: "Complex system", meaning: "Many simple parts whose interactions produce patterns none of them contains." },
  { term: "Continued fraction", meaning: "A way of writing a number that lists its best simple-ratio approximations in order." },
  { term: "Coupling (K)", meaning: "How strongly the parts of a system pull on each other." },
  { term: "Emergence", meaning: "Order at the large scale that no single part plans or controls." },
  { term: "Fingerprint", meaning: "A short hash of a recorded state, used to prove a replay is exact." },
  { term: "Instrument", meaning: "A live Chronos work: a real model, sliders, one measure, and honest captions." },
  { term: "Lyapunov exponent (λ)", meaning: "The rate at which two nearly identical states drift apart." },
  { term: "Memory horizon", meaning: "How long a system remembers a small difference before chaos erases it." },
  { term: "Order parameter (r)", meaning: "A number from 0 to 1 saying how much a crowd of oscillators moves as one." },
  { term: "Phase transition", meaning: "A sudden change of collective state, like water freezing or clocks locking." },
  { term: "Persistent homology", meaning: "A method that finds which holes and loops in a cloud of data points are real." },
  { term: "Study", meaning: "A still image or print taken from an instrument, titled with what it shows." },
  { term: "Temporal memory", meaning: "The CHRONOS part that records keyframes so any moment can be rewound or forked." },
];

export const WONDER_REFLECTIONS: readonly WonderPrompt[] = [
  {
    title: "Phyllotaxis (Golden Angle)",
    phenomenon: "Each sunflower seed turns 137.5° from the last; spirals emerge from one patient repetition.",
    question: "What small turn, repeated patiently, could shape a life?",
  },
  {
    title: "Lorenz Attractor",
    phenomenon: "Two points a billionth apart drift into different futures, yet trace the exact same twin-winged shape.",
    question: "Can you know the shape of your restlessness without predicting every thought?",
  },
  {
    title: "Chladni Figures",
    phenomenon: "Sand on a vibrating plate drifts away from motion and gathers along the lines that stay still.",
    question: "Where are the still lines in you while everything else vibrates?",
  },
];
