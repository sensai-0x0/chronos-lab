import { unitHash } from "./hash";
import { add, dot, matmul, norm, scale, tensor, type Tensor } from "./tensors";

/**
 * Pure 6D latent-space "Agent Vector Adventure" engine built on Chronos Lab Tensors.
 * Combines deterministic agent-graph branching with free-text semantic steering through a tensor vector field.
 */

export const LATENT_AXES = ["Curiosity", "Order", "Chaos", "Memory", "Resonance", "Agency"] as const;

export interface AdventureChoice {
  readonly id: string;
  readonly label: string;
  readonly targetNodeId: string;
  readonly impulse: readonly [number, number, number, number, number, number];
}

export interface AdventureNode {
  readonly id: string;
  readonly title: string;
  readonly agentRole: "Observer" | "Cartographer" | "Harmonist" | "Archivist" | "Oracle";
  readonly realLife: string;
  readonly mathematics: string;
  readonly anchor: readonly [number, number, number, number, number, number];
  readonly choices: readonly AdventureChoice[];
}

export const ADVENTURE_NODES: readonly AdventureNode[] = [
  {
    id: "threshold",
    title: "The Latent Threshold",
    agentRole: "Observer",
    realLife:
      "You stand at the edge of an open, breathing vector field. Every word you speak or choice you make nudges your trajectory across six hidden dimensions.",
    mathematics:
      "Initial state z₀ ∈ ℝ⁶ sits near the origin; the skew-symmetric tensor W induces rotational drift while your utterance injects Δz.",
    anchor: [0.35, 0.2, 0.15, 0.25, 0.2, 0.3],
    choices: [
      {
        id: "follow-order",
        label: "Trace the crystal lattice",
        targetNodeId: "crystal-archive",
        impulse: [-0.1, 0.85, -0.3, 0.55, 0.2, 0.25],
      },
      {
        id: "enter-chaos",
        label: "Step into the Lorenz storm",
        targetNodeId: "strange-horizon",
        impulse: [0.7, -0.35, 0.9, 0.1, 0.3, 0.4],
      },
      {
        id: "listen-resonance",
        label: "Listen for coupled rhythms",
        targetNodeId: "harmonic-clearing",
        impulse: [0.4, 0.25, 0.15, 0.35, 0.92, 0.2],
      },
    ],
  },
  {
    id: "crystal-archive",
    title: "The Crystal Archive",
    agentRole: "Archivist",
    realLife:
      "Memories here crystallize into crisp geometric neighbourhoods. Nothing is lost—every past step leaves a verifiable fingerprint.",
    mathematics:
      "High Order & Memory coordinates suppress positive Lyapunov divergence, stabilizing trajectories onto periodic attractors.",
    anchor: [-0.15, 0.9, -0.45, 0.8, 0.3, 0.2],
    choices: [
      {
        id: "soften-memory",
        label: "Let memory reconsolidate",
        targetNodeId: "living-engram",
        impulse: [0.5, -0.2, 0.35, 0.65, 0.45, 0.55],
      },
      {
        id: "return-threshold",
        label: "Return to the threshold",
        targetNodeId: "threshold",
        impulse: [0.2, -0.3, 0.2, -0.3, 0.0, 0.1],
      },
    ],
  },
  {
    id: "strange-horizon",
    title: "The Strange Horizon",
    agentRole: "Cartographer",
    realLife:
      "Two paths that began a whisper apart now sweep across opposite wings. Yet the shape of the storm remains unmistakably whole.",
    mathematics:
      "Positive maximal Lyapunov exponent (λ₁ > 0) drives exponential separation bounded within the global trapping manifold.",
    anchor: [0.8, -0.4, 0.95, 0.15, 0.35, 0.6],
    choices: [
      {
        id: "find-coherence",
        label: "Couple with nearby voices",
        targetNodeId: "harmonic-clearing",
        impulse: [0.2, 0.45, -0.4, 0.25, 0.85, 0.35],
      },
      {
        id: "steer-agency",
        label: "Steer through the eye",
        targetNodeId: "human-compass",
        impulse: [0.65, 0.3, 0.25, 0.45, 0.5, 0.95],
      },
    ],
  },
  {
    id: "harmonic-clearing",
    title: "The Harmonic Clearing",
    agentRole: "Harmonist",
    realLife:
      "Independent rhythms—fireflies, pendulums, human voices—sense one another across space and lock into a luminous shared pulse.",
    mathematics:
      "Kuramoto coupling K > K_c collapses phase dispersion, raising order parameter r → 1 along the Resonance axis.",
    anchor: [0.45, 0.35, 0.1, 0.4, 0.95, 0.4],
    choices: [
      {
        id: "remember-song",
        label: "Anchor the melody in memory",
        targetNodeId: "living-engram",
        impulse: [0.3, 0.25, 0.1, 0.88, 0.6, 0.4],
      },
      {
        id: "awaken-agency",
        label: "Step into human agency",
        targetNodeId: "human-compass",
        impulse: [0.6, 0.2, 0.2, 0.4, 0.55, 0.92],
      },
    ],
  },
  {
    id: "living-engram",
    title: "The Living Engram",
    agentRole: "Archivist",
    realLife:
      "Every time a memory is recalled, it warms like clay—absorbing who you are right now before settling back into your world model.",
    mathematics:
      "Prediction error ε(t) gates reconsolidation plasticity ΔM = α·ε(t), updating the internal world-model posterior q(s).",
    anchor: [0.55, 0.25, 0.2, 0.92, 0.55, 0.65],
    choices: [
      {
        id: "complete-compass",
        label: "Follow the human compass",
        targetNodeId: "human-compass",
        impulse: [0.5, 0.3, 0.15, 0.45, 0.6, 0.95],
      },
      {
        id: "revisit-chaos",
        label: "Test against the storm",
        targetNodeId: "strange-horizon",
        impulse: [0.6, -0.3, 0.85, -0.1, 0.2, 0.4],
      },
    ],
  },
  {
    id: "human-compass",
    title: "The Human Compass",
    agentRole: "Oracle",
    realLife:
      "At the centre of the tensor field, mathematics meets lived presence. The agent does not choose for you—it illuminates the terrain so you can choose.",
    mathematics:
      "Fixed-point equilibrium balancing exploration (Curiosity, Chaos) with coherence (Order, Memory, Resonance) under human Agency.",
    anchor: [0.75, 0.5, 0.3, 0.7, 0.75, 0.98],
    choices: [
      {
        id: "begin-again",
        label: "Begin a fresh trajectory",
        targetNodeId: "threshold",
        impulse: [-0.4, -0.3, -0.15, -0.45, -0.5, -0.6],
      },
    ],
  },
];

// 6x6 skew-symmetric + gentle damping tensor field matrix
const FIELD_MATRIX: Tensor = tensor(
  [6, 6],
  [
    -0.12, 0.28, -0.18, 0.14, 0.22, -0.08,
    -0.28, -0.14, 0.24, -0.16, 0.12, 0.18,
    0.18, -0.24, -0.1, 0.26, -0.2, 0.14,
    -0.14, 0.16, -0.26, -0.12, 0.24, -0.16,
    -0.22, -0.12, 0.2, -0.24, -0.1, 0.22,
    0.08, -0.18, -0.14, 0.16, -0.22, -0.1,
  ],
);

export function createLatentVector(values: readonly [number, number, number, number, number, number]): Tensor {
  return tensor([6], values);
}

/** Evaluates the 6D tensor vector field F(z) = W · z at position `z`. */
export function evaluateTensorField(z: Tensor): Tensor {
  const col = tensor([6, 1], z.data);
  const prod = matmul(FIELD_MATRIX, col);
  return tensor([6], prod.data);
}

/** Cosine similarity in [-1, 1] between two 6D latent vectors. */
export function cosineSimilarity(a: Tensor, b: Tensor): number {
  const denom = norm(a) * norm(b);
  if (denom === 0) return 0;
  return Math.max(-1, Math.min(1, dot(a, b) / denom));
}

const KEYWORD_BIASES: readonly { readonly pattern: RegExp; readonly vec: readonly [number, number, number, number, number, number] }[] = [
  { pattern: /chaos|storm|wild|lorenz|random|drift|edge/i, vec: [0.5, -0.3, 0.9, 0.0, 0.2, 0.3] },
  { pattern: /order|crystal|rule|calm|still|structure|archive/i, vec: [-0.1, 0.9, -0.4, 0.6, 0.2, 0.2] },
  { pattern: /music|song|rhythm|pulse|harmony|firefl|lock|sync/i, vec: [0.3, 0.3, 0.0, 0.4, 0.95, 0.3] },
  { pattern: /memory|remember|past|brain|mind|history|story/i, vec: [0.4, 0.2, 0.1, 0.95, 0.4, 0.4] },
  { pattern: /human|choose|vision|life|heart|earth|love|free/i, vec: [0.6, 0.3, 0.1, 0.5, 0.6, 0.98] },
];

/** Deterministically embeds any user utterance into a 6D semantic impulse vector. */
export function embedTextToLatent(text: string): Tensor {
  const trimmed = text.trim();
  const base = [0, 0, 0, 0, 0, 0];

  for (let i = 0; i < 6; i++) {
    base[i] = (unitHash(`adv-${trimmed}-${i}`) - 0.5) * 0.6;
  }

  for (const kw of KEYWORD_BIASES) {
    if (kw.pattern.test(trimmed)) {
      for (let i = 0; i < 6; i++) base[i]! += kw.vec[i]! * 0.75;
    }
  }

  const raw = tensor([6], base);
  const mag = norm(raw) || 1;
  return scale(raw, 1 / mag);
}

/** Steps z_{t+1} = clamp(z_t + alpha * (F(z_t) + impulse)) through the tensor vector field. */
export function stepLatentState(z: Tensor, impulse: Tensor, alpha = 0.48): Tensor {
  const field = evaluateTensorField(z);
  const delta = scale(add(field, impulse), alpha);
  const next = add(z, delta);
  // Soft bound in [-1.5, 1.5] per axis
  return tensor(
    [6],
    next.data.map((v) => Math.max(-1.5, Math.min(1.5, v))),
  );
}

/** Finds the closest resonant AdventureNode to latent vector `z` (excluding optional `excludeId`). */
export function nearestAdventureNode(z: Tensor, excludeId?: string): AdventureNode {
  let best = ADVENTURE_NODES[0]!;
  let bestSim = -Infinity;
  for (const node of ADVENTURE_NODES) {
    if (node.id === excludeId) continue;
    const sim = cosineSimilarity(z, createLatentVector(node.anchor));
    if (sim > bestSim) {
      bestSim = sim;
      best = node;
    }
  }
  return best;
}

/** Orthogonal projection of a 6D latent vector onto 2D canvas coordinates in [-1, 1]. */
export function projectLatentTo2D(z: Tensor): { readonly x: number; readonly y: number } {
  const d = z.data;
  const x = ((d[0] ?? 0) * 0.65 + (d[2] ?? 0) * 0.55 - (d[1] ?? 0) * 0.45) * 0.7;
  const y = ((d[4] ?? 0) * 0.6 + (d[5] ?? 0) * 0.5 - (d[3] ?? 0) * 0.45) * 0.7;
  return { x, y };
}
