import type { FormulaTranslation } from "../components/FormulaMorph";

export type EducationLevelId = "tmli5" | "high-school" | "university" | "graduate";

export interface EducationLevelMeta {
  readonly id: EducationLevelId;
  readonly shortLabel: string;
  readonly label: string;
  readonly expectation: string;
}

export interface MathLevelExample {
  readonly id: string;
  readonly title: string;
  readonly sourceView: string;
  readonly equation: FormulaTranslation;
  readonly levels: Readonly<Record<EducationLevelId, string>>;
}

export interface MathResourceLink {
  readonly name: string;
  readonly url: string;
  readonly topic: string;
  readonly note: string;
}

export const EDUCATION_LEVELS: readonly EducationLevelMeta[] = [
  {
    id: "tmli5",
    shortLabel: "TMLI5",
    label: "Tell Me Like I'm 5",
    expectation: "Playful pictures, everyday stories, and zero math jargon.",
  },
  {
    id: "high-school",
    shortLabel: "High School",
    label: "High School Student",
    expectation: "Algebra, trigonometry, waves, functions, and rates of change.",
  },
  {
    id: "university",
    shortLabel: "University",
    label: "University Student",
    expectation: "ODEs, linear algebra, Fourier transforms, probability, and information theory.",
  },
  {
    id: "graduate",
    shortLabel: "Graduate",
    label: "Graduate Student",
    expectation: "Manifolds, variational inference, Lyapunov stability, homology, and diffusion.",
  },
];

export const MATH_LEVEL_EXAMPLES: readonly MathLevelExample[] = [
  {
    id: "weave",
    title: "Weave — Coupled Oscillators",
    sourceView: "Visual Math · Weave",
    equation: {
      formula: "dθᵢ/dt = ωᵢ + (K/N) Σⱼ sin(θⱼ − θᵢ)",
      tokens: [
        { symbol: "dθᵢ/dt", words: "how fast each voice turns" },
        { symbol: "ωᵢ", words: "its own natural speed" },
        { symbol: "(K/N)", words: "shared listening strength" },
        { symbol: "Σⱼ sin(θⱼ − θᵢ)", words: "nudging toward neighbours' beats" },
      ],
      plainMeaning: "Independent rhythms listen to one another until they lock into a shared beat.",
      tangibleExample: "Fireflies in a forest flashing in unison without a conductor.",
    },
    levels: {
      tmli5: "Imagine 28 kids clapping at their own speeds. If everyone listens to their friends and nudges their claps a tiny bit earlier or later, soon the whole room claps together!",
      "high-school": "Each oscillator has an angle θᵢ moving around a circle at speed ωᵢ. The sine term pulls ahead if a neighbour is ahead and slows down if a neighbour is behind, scaled by coupling K.",
      university: "A system of N coupled first-order nonlinear ODEs on the N-torus T^N. Above critical coupling K_c, the order parameter r = |(1/N)Σe^{iθⱼ}| undergoes a pitchfork-like phase transition.",
      graduate: "Mean-field Kuramoto dynamics on S¹; Ott–Antonsen ansatz reduces the infinite-N continuity equation to a low-dimensional complex order-parameter ODE with exact bifurcation threshold K_c = 2/(π g(0)).",
    },
  },
  {
    id: "orbit",
    title: "Orbit — Fourier Cadence",
    sourceView: "Visual Math · Orbit",
    equation: {
      formula: "X[k] = Σₙ x[n] · e^(−i 2π kn / N)",
      tokens: [
        { symbol: "X[k]", words: "strength of frequency k" },
        { symbol: "x[n]", words: "signal sample at step n" },
        { symbol: "e^(−i 2π kn / N)", words: "wrapping around a spinning circle" },
      ],
      plainMeaning: "Unbraids any complex wave into the pure circular rhythms hiding inside it.",
      tangibleExample: "Picking out the individual low, middle, and high notes inside a piano chord.",
    },
    levels: {
      tmli5: "If you mix red, yellow, and blue paint, it looks like one colour. This math is like a magic prism that splits a mixed sound back into its pure notes.",
      "high-school": "Using Euler's formula e^(iθ) = cos θ + i sin θ, we wrap a wave around a circle at different speeds k. When the wrapping speed matches a hidden note, the average jumps out.",
      university: "The Discrete Fourier Transform projects an N-dimensional signal vector onto an orthogonal complex exponential basis, computed in O(N log N) via radix-2 Cooley–Tukey FFT.",
      graduate: "Pontryagin duality on the cyclic group ℤ/Nℤ: unitary change of basis from time-domain ℓ²(ℤ/Nℤ) to frequency-domain characters, preserving energy via Parseval's identity.",
    },
  },
  {
    id: "manifold",
    title: "Manifold — 3D Torus Surface",
    sourceView: "Visual Math · Manifold",
    equation: {
      formula: "r(u,v) = ((R + r cos v) cos u, (R + r cos v) sin u, r sin v)",
      tokens: [
        { symbol: "u, v", words: "two circular angles" },
        { symbol: "R", words: "big ring radius" },
        { symbol: "r", words: "tube thickness radius" },
      ],
      plainMeaning: "Traces a smooth doughnut surface from two independent circular angles.",
      tangibleExample: "Two clocks ticking at once—one for the hour hand, one for the minute hand.",
    },
    levels: {
      tmli5: "Take a flat sheet of paper, roll it into a tube, and bend the tube until the two ends kiss. That doughnut shape is a torus!",
      "high-school": "Two angles u and v between 0° and 360° sweep out every point on a 3D doughnut using sine and cosine coordinates.",
      university: "A compact, orientable 2-manifold embedded in ℝ³ as S¹ × S¹, parameterized by two periodic coordinates with Gaussian curvature ranging from positive (outer) to negative (inner).",
      graduate: "Smooth Riemannian product manifold T² = ℝ²/2πℤ² with zero intrinsic curvature (flat metric) in contrast to its non-isometric ambient embedding in ℝ³.",
    },
  },
  {
    id: "flow",
    title: "Flow — Vector Field Advection",
    sourceView: "Visual Math · Flow",
    equation: {
      formula: "dx/dt = vₓ(x, y, t),   dy/dt = vᵧ(x, y, t)",
      tokens: [
        { symbol: "dx/dt, dy/dt", words: "particle velocity" },
        { symbol: "v(x, y, t)", words: "arrow field at each spot and moment" },
      ],
      plainMeaning: "Particles drift along invisible currents that bend and swirl over time.",
      tangibleExample: "Leaves floating down a stream past rocks and eddies.",
    },
    levels: {
      tmli5: "Every spot on the screen has a tiny invisible wind arrow. Drop a speck of dust anywhere and it surfs from arrow to arrow!",
      "high-school": "At every (x, y) point, a formula gives horizontal and vertical speed. Updating position by (speed × small time step) traces smooth curved paths.",
      university: "Non-autonomous 2D dynamical system integrated numerically; streamlines freeze t while pathlines integrate the time-varying velocity field.",
      graduate: "Time-dependent vector field generating a two-parameter flow map Φ_{t₀}^t: ℝ² → ℝ²; finite-time Lyapunov exponents reveal Lagrangian coherent structures.",
    },
  },
  {
    id: "attractor",
    title: "Attractor — Lorenz Chaos (RK4)",
    sourceView: "Visual Math · Attractor",
    equation: {
      formula: "dx/dt = σ(y − x),  dy/dt = x(ρ − z) − y,  dz/dt = xy − βz",
      tokens: [
        { symbol: "σ(y − x)", words: "convection chasing temperature" },
        { symbol: "x(ρ − z) − y", words: "rising warmth folding back" },
        { symbol: "xy − βz", words: "energy settling into balance" },
      ],
      plainMeaning: "Three simple rules create endless, unrepeatable motion bound inside a butterfly shape.",
      tangibleExample: "Weather patterns: exact physics, yet tiny differences grow into different forecasts.",
    },
    levels: {
      tmli5: "Two tiny paper airplanes thrown almost the exact same way end up in different corners of the room—yet they both dance inside the same invisible butterfly!",
      "high-school": "Three linked equations track air speed and temperature. Using small 4th-order Runge–Kutta steps, we plot a 3D loop that never repeats itself.",
      university: "Autonomous 3D dissipative system (divergence −(σ + 1 + β) < 0) with a strange attractor of fractal dimension ~2.06 and positive maximal Lyapunov exponent λ₁ ≈ 0.906.",
      graduate: "Global trapping region with saddle-foci at C±; sensitive dependence on initial conditions yields mixing dynamics and a finite predictability horizon ln(1/ε)/λ₁.",
    },
  },
  {
    id: "topology",
    title: "Topology — Connected Components & Euler",
    sourceView: "Visual Math · Topology",
    equation: {
      formula: "χ = V − E + F   &   β₀ = connected components",
      tokens: [
        { symbol: "V", words: "vertices (points)" },
        { symbol: "− E", words: "minus edges (bridges)" },
        { symbol: "+ F", words: "plus faces" },
        { symbol: "β₀", words: "number of separate islands" },
      ],
      plainMeaning: "Measures the deep connectivity—islands and loops—that survives stretching or bending.",
      tangibleExample: "A coffee mug and a doughnut both have exactly one hole, so topologists treat them as twins.",
    },
    levels: {
      tmli5: "If you stretch a rubber band into a square, a triangle, or a wiggly noodle, it's still one closed loop! Topology counts holes and islands instead of rulers.",
      "high-school": "Connect dots that are within distance r of each other. Count the dots (V) and bridges (E) to see how many separate groups (β₀) form as r grows.",
      university: "Vietoris–Rips filtration at scale r: β₀ counts connected components (0-th homology rank) while Euler characteristic χ = Σ(−1)ᵏ cₖ stays invariant under homotopy.",
      graduate: "Persistent homology H₀(VR_r(X)) tracks birth and death of connected components across the filtration parameter r, summarizing multiscale cluster structure via barcodes.",
    },
  },
  {
    id: "harmonograph",
    title: "Cadence Harmonograph",
    sourceView: "Visual Math · Harmonograph",
    equation: {
      formula: "x(t) = e^(−δt)·sin(t),   y(t) = e^(−δt)·sin(ρt + φ)",
      tokens: [
        { symbol: "e^(−δt)", words: "gentle fading over time" },
        { symbol: "sin(t), sin(ρt+φ)", words: "two perpendicular swings" },
        { symbol: "2π / |q·ρ − p|", words: "rosette precession period" },
      ],
      plainMeaning: "Two damped rhythms at right angles lock into luminous rosettes near simple ratios p : q.",
      tangibleExample: "A physical pendulum drawing spiraling geometric petals on paper as it slows down.",
    },
    levels: {
      tmli5: "Tie a pen to two swings moving sideways and forward at the same time. As the swings gently slow down, the pen draws a glowing flower!",
      "high-school": "Multiplying sine waves by an exponential decay e^(−δt) shrinks the amplitude over time. When frequency ratio ρ is near 3/2 or 4/3, neat Lissajous petals appear.",
      university: "Damped orthogonal harmonic oscillators; continued-fraction convergents p/q to ρ govern the beat frequency |qρ − p| and slow rosette precession.",
      graduate: "Quasi-periodic flow on a decaying 2-torus; Diophantine approximation quality of ρ determines phase-locking bandwidth and visual symmetry order.",
    },
  },
  {
    id: "acoustics",
    title: "Harmonic Sine Wave & 12-TET",
    sourceView: "Music · Oscilloscope",
    equation: {
      formula: "y(t) = A · sin(2π f t + φ)   |   f = 440 · 2^((m − 69)/12)",
      tokens: [
        { symbol: "A", words: "loudness" },
        { symbol: "f", words: "pitch in Hz (cycles/sec)" },
        { symbol: "2^((m−69)/12)", words: "equal-step octave ladder" },
      ],
      plainMeaning: "Pure air-pressure circles mapped to musical notes on a logarithmic octave ladder.",
      tangibleExample: "Doubling 220 Hz to 440 Hz jumps exactly one octave higher on a piano.",
    },
    levels: {
      tmli5: "Sound is air wiggling back and forth. Fast wiggles sound high like a bird; slow wiggles sound low like a drum!",
      "high-school": "Each octave doubles the frequency f, so our ears hear pitch logarithmically. Twelve equal piano steps multiply frequency by the 12th root of 2 each time.",
      university: "Logarithmic frequency-to-pitch mapping (cochlear tonotopy) paired with continuous-time sinusoidal synthesis and Weber–Fechner perceptual scaling.",
      graduate: "12-tone equal temperament approximates just-intonation rational ratios (3/2, 5/4) via the multiplicative group (ℝ₊, ·) ≅ (ℝ, +) under log₂.",
    },
  },
  {
    id: "sha256",
    title: "SHA-256 Avalanche Diffusion",
    sourceView: "Cyber · Avalanche Chamber",
    equation: {
      formula: "T₁ = h + Σ₁(e) + Ch(e,f,g) + Kᵢ + Wᵢ",
      tokens: [
        { symbol: "Σ₁(e)", words: "bitwise rotations" },
        { symbol: "Ch(e,f,g)", words: "nonlinear bit choice" },
        { symbol: "Kᵢ + Wᵢ", words: "prime constants + message" },
      ],
      plainMeaning: "64 mixing rounds scramble 1 flipped bit until ~50% of all 256 output bits invert.",
      tangibleExample: "Changing one letter in a book completely scrambles its cryptographic fingerprint.",
    },
    levels: {
      tmli5: "It's like a super-blender for words: change just one tiny letter, and after 64 spins the whole secret smoothie looks completely different!",
      "high-school": "Each round rotates, shifts, and XORs 32-bit binary numbers. By round 64, flipping 1 input bit flips roughly half (128 out of 256) of the output bits.",
      university: "Merkle–Damgård / Davies–Meyer compression function satisfying Shannon's Confusion & Diffusion and the Strict Avalanche Criterion (Hamming distance ≈ 128 ± 8).",
      graduate: "ARX/Boolean nonlinear mixing over (ℤ/2³²ℤ)⁸; algebraic degree and differential trail propagation ensure pseudorandomness against preimage and collision attacks.",
    },
  },
  {
    id: "flatlands",
    title: "Adversarial Flatlands — Meaning Gap",
    sourceView: "Cyber · Adversarial Flatlands",
    equation: {
      formula: "R(t) = max(0, F(t) − M₃(t))",
      tokens: [
        { symbol: "F(t)", words: "live traffic signal" },
        { symbol: "M₃(t)", words: "rank-3 remembered routine" },
        { symbol: "max(0, …)", words: "unexplained positive surprise" },
      ],
      plainMeaning: "Subtracts learned normal behaviour from live traffic so anomalies glow cleanly.",
      tangibleExample: "A quiet seabed of routine traffic letting sudden attacker currents stand out.",
    },
    levels: {
      tmli5: "If you know what your classroom normally sounds like, any sudden whisper from the hallway stands out right away!",
      "high-school": "We store a simplified average of normal network traffic M₃(t) and subtract it from today's traffic F(t). Anything left over above zero is a surprise.",
      university: "Online low-rank (rank-3 SVD) subspace tracking with gated learning rate α = 0.02; positive residual R = (F − M)_+ isolates out-of-subspace anomalies.",
      graduate: "Robust online PCA / subspace residual projection with adversarial-poisoning gating: prevents anomalous gradients from corrupting the background manifold M₃.",
    },
  },
  {
    id: "islands",
    title: "Defender Islands — Shear vs. Spin",
    sourceView: "Cyber · Defender Islands",
    equation: {
      formula: "∇u = ½(∇u + ∇uᵀ) [shear] + ½(∇u − ∇uᵀ) [spin]",
      tokens: [
        { symbol: "∇u", words: "how fast current bends" },
        { symbol: "½(∇u + ∇uᵀ)", words: "stretching & steering" },
        { symbol: "½(∇u − ∇uᵀ)", words: "whirlpools & eddies" },
      ],
      plainMeaning: "Splits any fluid flow into stretching currents and swirling blind-spot eddies.",
      tangibleExample: "Water rushing past a pier: fast straight jets in the middle, quiet eddies behind.",
    },
    levels: {
      tmli5: "Water can stretch out like taffy or spin around like a whirlpool. Splitting them apart helps us see where things hide in the swirl!",
      "high-school": "A 2×2 table of how speed changes in x and y can be split into a symmetric part (stretching) and an antisymmetric part (spinning).",
      university: "Cauchy–Stokes decomposition of the 2D velocity-gradient tensor ∇u ∈ ℝ²ˣ² into symmetric strain-rate tensor S and skew-symmetric vorticity tensor Ω.",
      graduate: "so(2) ⊕ Sym₀(2) ⊕ ℝ·I Lie-algebraic decomposition of gl(2, ℝ); Okubo–Weiss criterion Q = ‖Ω‖² − ‖S‖² classifies elliptic eddy traps vs hyperbolic jets.",
    },
  },
  {
    id: "world-model",
    title: "Predictive World Model — Free Energy",
    sourceView: "Philosophy · World Models",
    equation: {
      formula: "F = D_KL[q(s) ‖ p(s | o)] − ln p(o)",
      tokens: [
        { symbol: "q(s)", words: "internal belief state" },
        { symbol: "p(s | o)", words: "true hidden cause" },
        { symbol: "D_KL", words: "gap between belief and reality" },
      ],
      plainMeaning: "Memory updates internal world models whenever sensory surprise signals a mismatch.",
      tangibleExample: "Hearing an unexpected chord forces your brain to revise its expectation.",
    },
    levels: {
      tmli5: "Your brain guesses what happens next—like catching a ball. When the ball bounces weird, your brain updates its guess for next time!",
      "high-school": "The brain compares what it predicted with what it actually saw. The difference (prediction error) adjusts memory so future guesses are closer.",
      university: "Variational Bayes / predictive coding: minimizing free energy F upper-bounds sensory surprise −ln p(o) while aligning approximate posterior q(s) with p(s|o).",
      graduate: "Active inference & Helmholtz machine formulation: gradient descent on variational free energy couples perceptual inference q(s) with synaptic reconsolidation dynamics.",
    },
  },
];

export const MATH_RESOURCES: readonly MathResourceLink[] = [
  {
    name: "Khan Academy — Mathematics",
    url: "https://www.khanacademy.org/math",
    topic: "Foundations · Algebra to Differential Equations",
    note: "Step-by-step interactive exercises from arithmetic and trigonometry through linear algebra and calculus.",
  },
  {
    name: "3Blue1Brown",
    url: "https://www.3blue1brown.com/",
    topic: "Visual Intuition · Linear Algebra, Calculus, Fourier",
    note: "Animated visual essays that turn abstract symbols into geometric intuition.",
  },
  {
    name: "MIT OpenCourseWare — Mathematics",
    url: "https://ocw.mit.edu/search/?d=Mathematics",
    topic: "University & Graduate · ODEs, Topology, Information Theory",
    note: "Full lecture notes, problem sets, and exams from MIT undergraduate and graduate courses.",
  },
  {
    name: "Paul's Online Math Notes",
    url: "https://tutorial.math.lamar.edu/",
    topic: "Calculus & Differential Equations",
    note: "Clear worked examples for derivatives, integrals, and differential equations.",
  },
];
