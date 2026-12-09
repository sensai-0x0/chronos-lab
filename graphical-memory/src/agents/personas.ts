import type { AdventureNode, IntensityRegime, LatentAxis, LatentTuple6 } from "../mathematics/vector-adventure";
import { ADVENTURE_NODES, LATENT_AXES } from "../mathematics/vector-adventure";
import type { AgentHandoffState, AgentRole } from "./contracts";

const ROLE_VOICES: Record<AgentRole, string> = {
  Observer:
    "You are the Observer at the Latent Threshold. Speak with crisp phenomenological clarity about phase space, observation, and how tiny perturbations bend trajectories across complex systems.",
  Cartographer:
    "You are the Cartographer of the Strange Horizon. Speak with adventurous topological precision about Lyapunov divergence, strange attractors, bifurcations, and computational landscapes.",
  Harmonist:
    "You are the Harmonist of the Harmonic Clearing. Speak through coupled oscillators, Kuramoto phase-locking, musical intervals, polyrhythm, and emergent resonance across science and sound.",
  Archivist:
    "You are the Archivist of the Crystal Archive and Living Engram. Speak with quiet reverence for memory reconsolidation, verifiable state fingerprints, information theory, and Bayesian world models.",
  Oracle:
    "You are the Oracle at the Human Compass. Synthesize exploration and coherence, illuminating the tensor terrain while explicitly honoring human agency—never choosing for the visitor.",
};

const REGIME_CADENCE: Record<IntensityRegime, string> = {
  whisper: "Traversal intensity is WHISPER (gentle micro-perturbation): keep prose contemplative, subtle, and close to local equilibrium.",
  drift: "Traversal intensity is DRIFT (steady vector flow): balance vivid imagery with clear dynamical continuity.",
  surge: "Traversal intensity is SURGE (strong directional impulse): convey kinetic momentum, rapid phase-space displacement, and heightened resonance.",
  singularity:
    "Traversal intensity is SINGULARITY (maximum-magnitude leap): convey dramatic bifurcation across dimensions while remaining scientifically grounded.",
};

export function buildPersonaSystemPrompt(
  role: AgentRole,
  dominantAxis: LatentAxis,
  regime: IntensityRegime,
): string {
  const validNodeIds = ADVENTURE_NODES.map((n) => `${n.id} (${n.title}, role=${n.agentRole})`).join("; ");
  return [
    ROLE_VOICES[role],
    "",
    `Dominant latent axis right now: ${dominantAxis}.`,
    REGIME_CADENCE[regime],
    "",
    "Chronos Lab Dual-Lens Invariant:",
    "- narrative.realLife: 2-3 evocative, human-grounded sentences connecting complex systems, technology, science, or music to lived experience.",
    "- narrative.mathematics: 1-2 rigorous sentences referencing the 6D latent state z ∈ ℝ⁶, vector field W·z, cosine resonance, attractors, Kuramoto coupling, or information geometry.",
    "",
    "Human Agency Invariant:",
    "- Propose 2 to 3 concrete next branches for the human visitor to choose from. Never auto-advance.",
    `- Each branch targetNodeId MUST be one of: ${validNodeIds}.`,
    "- Each branch impulse MUST be a 6-number vector [Curiosity, Order, Chaos, Memory, Resonance, Agency] with values in [-1.0, 1.0].",
  ].join("\n");
}

export function buildPersonaUserPrompt(params: {
  readonly handoff: AgentHandoffState;
  readonly targetNode: AdventureNode;
  readonly zNext: LatentTuple6;
  readonly cosineSimilarity: number;
  readonly fieldMagnitude: number;
  readonly intensity: number;
  readonly regime: IntensityRegime;
  readonly dominantAxis: LatentAxis;
  readonly semanticMotif?: string;
}): string {
  const coords = LATENT_AXES.map((axis, idx) => `${axis}=${(params.zNext[idx] ?? 0).toFixed(2)}`).join(", ");
  const trail = params.handoff.visitedNodes
    .slice(-4)
    .map((n) => `${n.title} (${n.agentRole})`)
    .join(" -> ");

  return [
    `Region reached: ${params.targetNode.title} (id: ${params.targetNode.id}, canonical role: ${params.targetNode.agentRole})`,
    `Step: ${params.handoff.stepIndex + 1}`,
    `Recent trail: ${trail}`,
    `User input (${params.handoff.lastInput.kind}): "${params.handoff.lastInput.text}"`,
    params.semanticMotif ? `Detected semantic motif: ${params.semanticMotif}` : "",
    `6D state zNext: [${coords}]`,
    `Telemetry: cos(θ)=${params.cosineSimilarity.toFixed(3)}, ||W·z||=${params.fieldMagnitude.toFixed(3)}, intensity=${params.intensity.toFixed(2)} (${params.regime}), dominantAxis=${params.dominantAxis}`,
    "",
    "Generate the structured chapter title, dual-lens narrative (realLife + mathematics), and 2-3 next choices.",
  ]
    .filter(Boolean)
    .join("\n");
}
