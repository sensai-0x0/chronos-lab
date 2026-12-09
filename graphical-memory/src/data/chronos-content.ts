export interface Discipline {
  readonly id: string;
  readonly label: string;
  readonly summary: string;
  readonly timeLens: string;
  readonly anchor: string;
}

export interface VisualMathMode {
  readonly id: string;
  readonly name: string;
  readonly essence: string;
  readonly mathematics: string;
  readonly description: string;
  readonly status: "Active in Lab" | "Core ODE" | "Combinatorial + Planned";
}

export interface MemoryDimension {
  readonly id: string;
  readonly title: string;
  readonly focus: string;
  readonly sources: number;
}

export const CONFLUENCE_DISCIPLINES: readonly Discipline[] = [
  {
    id: "mathematics",
    label: "Mathematics",
    summary: "Parametric manifolds, RK4 strange attractors, Kuramoto phase coherence, and combinatorial topology.",
    timeLens: "Continuous trajectories unfolding across phase space.",
    anchor: "Tensors, ODEs, Euler characteristic",
  },
  {
    id: "computer-science",
    label: "Computer Science",
    summary: "Deterministic clocks, append-only event streams, validated schemas, and 2D/3D spatial bridges.",
    timeLens: "Replayable state reductions that preserve every transition.",
    anchor: "Graphology, Force-3D, WebGL",
  },
  {
    id: "complex-systems",
    label: "Complex Systems",
    summary: "Emergent communities, modularity, coupled oscillators, and non-linear convergence.",
    timeLens: "Local interactions coalescing into global rhythm.",
    anchor: "Louvain communities, coupling K",
  },
  {
    id: "neuroscience",
    label: "Neuroscience",
    summary: "Engrams, place and grid cells, reconsolidation, emotional modulation, and the living continuity of self.",
    timeLens: "Memory reconstructed anew each time it is recalled.",
    anchor: "12-dimension Memory Atlas",
  },
  {
    id: "music",
    label: "Music",
    summary: "Time made audible—cadence, resonance, tension, harmonic overtones, and shared pulse.",
    timeLens: "Mathematics felt in the chest before it is ever written.",
    anchor: "FFT spectral cadence & pulse",
  },
];

export const VISUAL_MATH_MODES: readonly VisualMathMode[] = [
  {
    id: "weave",
    name: "Weave",
    essence: "Relational connectivity",
    mathematics: "dθᵢ/dt = ωᵢ + (K/N) Σⱼ sin(θⱼ − θᵢ)",
    description: "Coupled phase oscillators finding or losing synchrony, like an ensemble listening for a shared pulse.",
    status: "Active in Lab",
  },
  {
    id: "orbit",
    name: "Orbit",
    essence: "Periodicity and cadence",
    mathematics: "Radix-2 FFT & autonomous ODEs",
    description: "Frequency structure and recurring trajectories tracing how systems breathe across time.",
    status: "Active in Lab",
  },
  {
    id: "manifold",
    name: "Manifold",
    essence: "Continuous relational geometry",
    mathematics: "(u, v) ∈ [0, 1]² → ℝ³",
    description: "Parametric 2-manifolds sampled into indexed meshes and animated by custom GLSL wave surfaces.",
    status: "Active in Lab",
  },
  {
    id: "flow",
    name: "Flow",
    essence: "Dynamic interaction trajectories",
    mathematics: "Vector field advection",
    description: "Trajectories and particle ensembles carried through continuous vector fields by the lab clock.",
    status: "Active in Lab",
  },
  {
    id: "attractor",
    name: "Attractor",
    essence: "Nonlinear convergence",
    mathematics: "RK4 integration (Lorenz, Rössler, Aizawa)",
    description: "Hidden geometric order emerging from deterministic chaos without ever repeating identically.",
    status: "Core ODE",
  },
  {
    id: "topology",
    name: "Topology",
    essence: "Persistent latent structures",
    mathematics: "χ = V − E + F, Betti-0 (β₀)",
    description: "Connected components and topological invariants that endure even as coordinates bend and stretch.",
    status: "Combinatorial + Planned",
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
