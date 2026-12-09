import type { FormulaTranslation } from "../components/FormulaMorph";
import type { RecallStageId } from "../mathematics/temporal-recall";
import type { VisualMathKey } from "../mathematics/visual-math-engines";

export interface Discipline {
  readonly id: string;
  readonly label: string;
  readonly realLife: string;
  readonly mathematics: string;
  readonly timeLens: string;
  readonly anchor: string;
}

export type VisualMathIndexKey = VisualMathKey | "harmonograph";

export interface VisualMathMode {
  readonly id: VisualMathIndexKey;
  readonly name: string;
  readonly essence: string;
  readonly realLife: string;
  readonly mathematics: string;
  readonly translation: FormulaTranslation;
  readonly status: "Active in Lab" | "Core ODE" | "Combinatorial + Planned";
}

export interface MemoryDimension {
  readonly id: string;
  readonly title: string;
  readonly focus: string;
  readonly sources: number;
}

export interface RecallStageContent {
  readonly id: RecallStageId;
  readonly label: string;
  readonly realLife: string;
  readonly mathematics: string;
  readonly example: string;
}

export const CONFLUENCE_DISCIPLINES: readonly Discipline[] = [
  {
    id: "mathematics",
    label: "Mathematics",
    realLife: "The hidden choreography behind ripples on water, planetary orbits, and the resonance of a guitar string.",
    mathematics: "Parametric manifolds, RK4 strange attractors, Kuramoto phase coherence, and combinatorial topology.",
    timeLens: "Continuous trajectories unfolding across phase space.",
    anchor: "Tensors, ODEs, Euler characteristic",
  },
  {
    id: "computer-science",
    label: "Computer Science",
    realLife: "A patient instrument that remembers every beat and lets us rewind, pause, or step through a living pattern.",
    mathematics: "Deterministic clocks, append-only event streams, validated schemas, and 2D/3D spatial bridges.",
    timeLens: "Replayable state reductions that preserve every transition.",
    anchor: "Graphology, Force-3D, WebGL",
  },
  {
    id: "complex-systems",
    label: "Complex Systems",
    realLife: "How flocks of birds turn together and crowds clap in unison without anyone conducting from the front.",
    mathematics: "Emergent communities, Louvain modularity, coupled oscillators, and non-linear convergence.",
    timeLens: "Local interactions coalescing into global rhythm.",
    anchor: "Louvain communities, coupling K",
  },
  {
    id: "neuroscience",
    label: "Neuroscience",
    realLife: "Why a single familiar melody or scent can carry you back twenty years in half a second.",
    mathematics: "Engrams, place and grid cells, reconsolidation dynamics, emotional modulation, and associative graphs.",
    timeLens: "Memory reconstructed anew each time it is recalled.",
    anchor: "12-dimension Memory Atlas",
  },
  {
    id: "music",
    label: "Music",
    realLife: "Time made audible—cadence, resonance, tension, and the shared pulse that moves a room.",
    mathematics: "Harmonic oscillation, 12-TET logarithmic pitch intervals, radix-2 FFT spectral cadence, and phase alignment.",
    timeLens: "Mathematics felt in the chest before it is ever written.",
    anchor: "Sine synthesis & FFT cadence",
  },
];

export const VISUAL_MATH_MODES: readonly VisualMathMode[] = [
  {
    id: "weave",
    name: "Weave",
    essence: "Relational connectivity",
    realLife: "Independent voices listening to one another until their rhythms lock into a shared groove.",
    mathematics: "Kuramoto mean-field phase coupling across N oscillators with order parameter r ∈ [0, 1].",
    status: "Active in Lab",
    translation: {
      formula: "dθᵢ/dt = ωᵢ + (K/N) Σⱼ sin(θⱼ − θᵢ)",
      tokens: [
        { symbol: "dθᵢ/dt", words: "how fast each voice turns" },
        { symbol: "=", words: "equals" },
        { symbol: "ωᵢ", words: "its own natural rhythm" },
        { symbol: "+(K/N)", words: "plus shared listening strength" },
        { symbol: "Σⱼ sin(θⱼ − θᵢ)", words: "nudging toward everyone else's beat" },
      ],
      plainMeaning: "Every oscillator keeps its own tempo, yet gently pulls toward the average beat of its neighbours.",
      tangibleExample: "Fireflies blinking across a dark forest until the entire clearing flashes in unison—or a band locking into the pocket.",
    },
  },
  {
    id: "orbit",
    name: "Orbit",
    essence: "Periodicity and cadence",
    realLife: "Loops and returning echoes—the way seasons, melodies, and heartbeats circle back with subtle variation.",
    mathematics: "Coupled harmonic ratios and radix-2 discrete Fourier cadence decomposition.",
    status: "Active in Lab",
    translation: {
      formula: "X[k] = Σₙ x[n] · e^(−i 2π kn / N)",
      tokens: [
        { symbol: "X[k]", words: "strength of each hidden rhythm" },
        { symbol: "=", words: "found by" },
        { symbol: "Σₙ x[n]", words: "listening across every moment" },
        { symbol: "e^(−i 2π kn / N)", words: "wrapped around a spinning circle" },
      ],
      plainMeaning: "Any complex sound or signal can be unbraided into the pure circular rhythms hiding inside it.",
      tangibleExample: "Hearing a piano chord and distinguishing the individual low, middle, and high notes vibrating together.",
    },
  },
  {
    id: "manifold",
    name: "Manifold",
    essence: "Continuous relational geometry",
    realLife: "A smooth fabric that bends and ripples in space—flat up close, curved when you step back.",
    mathematics: "Parametric 2-manifold embeddings f: [0, 1]² → ℝ³ sampled into indexed meshes.",
    status: "Active in Lab",
    translation: {
      formula: "(u, v) ∈ [0, 1]² → ( (R + r cos v) cos u, r sin v, (R + r cos v) sin u )",
      tokens: [
        { symbol: "(u, v)", words: "two simple map coordinates" },
        { symbol: "→", words: "fold smoothly into" },
        { symbol: "R + r cos v", words: "a ring of radius R with tube r" },
        { symbol: "cos u, sin u", words: "swept around a full circle" },
      ],
      plainMeaning: "A flat two-dimensional grid can wrap seamlessly into a three-dimensional living surface without tearing.",
      tangibleExample: "Rolling a sheet of paper into a cylinder, or mapping Earth's curved ocean surface onto latitude and longitude.",
    },
  },
  {
    id: "flow",
    name: "Flow",
    essence: "Dynamic interaction trajectories",
    realLife: "Currents carrying leaves down a river—invisible forces made visible by what drifts through them.",
    mathematics: "Continuous vector field advection dx/dt = F(x, t) across particle ensembles.",
    status: "Active in Lab",
    translation: {
      formula: "v(x, y, t) = ( sin(2.8y + 0.6t) − 0.35y , cos(2.8x − 0.5t) + 0.35x )",
      tokens: [
        { symbol: "v(x, y, t)", words: "direction and speed at each point" },
        { symbol: "sin(2.8y + 0.6t)", words: "swirling horizontal currents" },
        { symbol: "cos(2.8x − 0.5t)", words: "swirling vertical currents" },
        { symbol: "± 0.35", words: "a gentle vortex pull" },
      ],
      plainMeaning: "Every point in space holds an arrow telling passing particles which way to curve next.",
      tangibleExample: "Cream swirling into warm coffee, or wind eddies dancing through autumn leaves.",
    },
  },
  {
    id: "attractor",
    name: "Attractor",
    essence: "Nonlinear convergence",
    realLife: "Wild motion that never repeats itself, yet stays drawn to an unmistakable twin-winged sculpture.",
    mathematics: "Autonomous chaotic ODEs integrated via fourth-order Runge–Kutta (Lorenz, Rössler, Aizawa).",
    status: "Core ODE",
    translation: {
      formula: "dx/dt = σ(y − x),  dy/dt = x(ρ − z) − y,  dz/dt = xy − βz",
      tokens: [
        { symbol: "σ(y − x)", words: "convection chasing temperature" },
        { symbol: "x(ρ − z) − y", words: "rising warmth folding back" },
        { symbol: "xy − βz", words: "energy settling into balance" },
      ],
      plainMeaning: "Three simple feedback rules produce endless, unrepeatable motion bound inside a delicate geometric form.",
      tangibleExample: "Warm air rising and cooling in a summer storm—deterministic physics that still surprises us.",
    },
  },
  {
    id: "topology",
    name: "Topology",
    essence: "Persistent latent structures",
    realLife: "What survives when you stretch or bend a shape—how many islands exist and how many loops stay open.",
    mathematics: "Combinatorial invariants: Betti-0 connected components (β₀) and Euler characteristic χ = V − E + F.",
    status: "Combinatorial + Planned",
    translation: {
      formula: "χ = V − E + F   &   β₀ = connected components",
      tokens: [
        { symbol: "V", words: "count of points" },
        { symbol: "− E", words: "minus bridges between them" },
        { symbol: "+ F", words: "plus closed surfaces" },
        { symbol: "β₀", words: "number of separate islands" },
      ],
      plainMeaning: "Even when distances warp, the deep connectivity—islands, bridges, and loops—tells the true shape of a network.",
      tangibleExample: "A coffee mug and a doughnut share the exact same single-hole topology, no matter how you sculpt the clay.",
    },
  },
  {
    id: "harmonograph",
    name: "Harmonograph",
    essence: "Coupled damped ratios",
    realLife: "Two swinging pendulums tracing luminous rosettes wherever their rhythms meet in simple whole-number ratios.",
    mathematics: "Damped orthogonal harmonic oscillators x(t) = e^(−δt)sin(t), y(t) = e^(−δt)sin(ρt + φ) with continued-fraction ratio locking.",
    status: "Active in Lab",
    translation: {
      formula: "x(t) = e^(−δt)·sin(t),   y(t) = e^(−δt)·sin(ρt + φ)",
      tokens: [
        { symbol: "e^(−δt)", words: "energy gently fading over time" },
        { symbol: "sin(t)", words: "first pendulum swinging steadily" },
        { symbol: "sin(ρt + φ)", words: "second stream swinging at ratio ρ" },
        { symbol: "2π / |q·ρ − p|", words: "how slowly the rosette precesses" },
      ],
      plainMeaning: "Two rhythms swing at right angles; wherever their ratio nears a simple fraction p : q, a crisp geometric rosette locks in.",
      tangibleExample: "Read Stream A as a sensor sweep and Stream B as a rhythmic beacon—steady cadence draws an unmistakable figure.",
    },
  },
];

export const HARMONIC_WAVE_TRANSLATION: FormulaTranslation = {
  formula: "y(t) = A · sin(2π f t + φ)",
  tokens: [
    { symbol: "y(t)", words: "air pressure at this instant" },
    { symbol: "A", words: "loudness (height of the wave)" },
    { symbol: "sin(...)", words: "smooth, pure breathing motion" },
    { symbol: "2π f t", words: "cycles per second (pitch in Hz)" },
    { symbol: "+ φ", words: "where the wave begins" },
  ],
  plainMeaning: "A pure musical tone is simply air gently pushing and pulling in a smooth circular rhythm hundreds of times each second.",
  tangibleExample: "Plucking a tuning fork at 440 Hz sends 440 smooth pressure waves per second to your ear—perceived as the concert note A4.",
};

export const RECALL_STAGES: readonly RecallStageContent[] = [
  {
    id: "encoding",
    label: "Encoding",
    realLife: "Attention lights up a passing moment—a voice, a laugh, the slant of evening light—and sketches its first trace.",
    mathematics: "Rapid exponential rise 1 − e^(−14t) into working-memory buffer followed by short-term settling.",
    example: "Hearing a new chorus for the first time and humming the hook as you walk out the door.",
  },
  {
    id: "consolidation",
    label: "Consolidation",
    realLife: "Sleep and gentle repetition weave fragile impressions into lasting architecture across the cortex.",
    mathematics: "Spaced retrieval pulses expand stability constant S, lifting the asymptotic retention floor.",
    example: "Practising a piano passage over three mornings until your fingers remember it without effort.",
  },
  {
    id: "forgetting",
    label: "Forgetting",
    realLife: "Forgetting is not failure—it clears noise so what truly matters can stay luminous.",
    mathematics: "Ebbinghaus exponential decay curve R(t) = e^(−t/S) approaching a low baseline without rehearsal.",
    example: "Losing the exact wording of last Tuesday's email while keeping the warmth of a childhood holiday.",
  },
  {
    id: "reconsolidation",
    label: "Reconsolidation",
    realLife: "Every time you recall a memory, it softens like warm clay and absorbs a trace of who you are today.",
    mathematics: "Post-retrieval lability window re-indexes synaptic weights before stabilizing at an updated attractor.",
    example: "Retelling a family story years later and feeling new tenderness in a moment that once felt ordinary.",
  },
  {
    id: "involuntary",
    label: "Involuntary Recall",
    realLife: "A dormant memory sleeps for decades until a single scent or chord pulls the entire afternoon back whole.",
    mathematics: "High-salience sensory cue triggers an acute Gaussian resonance flare above baseline latency.",
    example: "Rain on hot asphalt or a song from 1998 instantly flooding you with colour, place, and emotion.",
  },
];

export const MEMORY_DIMENSIONS: readonly MemoryDimension[] = [
  { id: "systems-of-memory", title: "Systems of Memory", focus: "Episodic/semantic taxonomy, working memory, engrams, place & grid cells, H.M.", sources: 12 },
  { id: "forgetting", title: "Forgetting", focus: "Forgetting as function: Ebbinghaus, motivated forgetting, infantile amnesia.", sources: 9 },
  { id: "reconstructive-memory", title: "Reconstructive Memory", focus: "Memory as reconstruction: Bartlett, Loftus, flashbulbs, reconsolidation.", sources: 10 },
  { id: "emotion-and-trauma", title: "Emotion & Trauma", focus: "Emotional modulation, PTSD, testimony, nostalgia.", sources: 9 },
  { id: "exceptional-memory", title: "Exceptional Memory", focus: "Shereshevsky, HSAM, Clive Wearing, SDAM, aphantasia.", sources: 10 },
  { id: "art-of-memory", title: "Art of Memory", focus: "Mnemonic traditions: Simonides, method of loci, Matteo Ricci, memory athletes.", sources: 8 },
  { id: "collective-memory", title: "Collective Memory", focus: "Groups and places: Halbwachs, Nora, postmemory, memorials.", sources: 9 },
  { id: "oral-tradition", title: "Oral Tradition", focus: "Memory without writing: songlines, Parry–Lord, griots, wayfinding.", sources: 9 },
  { id: "sensory-and-involuntary", title: "Sensory & Involuntary", focus: "Senses and body: Proust, odour, music in dementia, posture.", sources: 9 },
  { id: "time-and-self", title: "Time & Self", focus: "Lifespan and future: reminiscence bump, mental time travel, narrative identity.", sources: 10 },
  { id: "extended-and-machine-memory", title: "Extended & Machine", focus: "Writing, Memex, extended mind, transactive memory, Hopfield to modern networks.", sources: 10 },
  { id: "non-human-memory", title: "Non-Human Memory", focus: "Jays, elephants, bees, slime mould, plants, immunity, CRISPR, epigenetics.", sources: 10 },
];

export const VISION_TESTAMENT = [
  {
    name: "Music",
    note: "The invisible architecture of time, tension, resonance, and release—mathematics felt before it is written.",
  },
  {
    name: "Nature",
    note: "The living Earth that holds us, teaches us rhythm and balance, and asks for our protection.",
  },
  {
    name: "My Daughter",
    note: "Wonder made real—daily proof that the first-person experience of life is sacred and unrepeatable.",
  },
  {
    name: "Technology",
    note: "Not an escape from humanity, nor a replacement for it, but a craft: a lens, an instrument, and a paintbrush.",
  },
] as const;
