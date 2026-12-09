# Agent Vector Adventure — Agent Transmission & Handoff Protocol

This guide defines **what each agent must transmit to the user** and **what state must be passed forward between agents** so you can plan the hybrid deterministic + LLM **Agent Vector Adventure** architecture (compatible with LangGraph / Cloudflare Workers).

---

## 1. Core Architectural Separation

| Layer | Responsibility | Source |
| :--- | :--- | :--- |
| **Pure Tensor Physics** | 6D latent state $\mathbf{z}_t \in \mathbb{R}^6$, $6 \times 6$ field $\mathbf{W}\mathbf{z}_t$, cosine resonance, deterministic fallback embedding | [vector-adventure.ts](file:///Users/nullzero/Metacogna/chronos-lab/graphical-memory/src/mathematics/vector-adventure.ts), [tensors.ts](file:///Users/nullzero/Metacogna/chronos-lab/graphical-memory/src/mathematics/tensors.ts) |
| **LLM Narrator (Optional)** | Generates adaptive prose and candidate branch choices conditioned on $\mathbf{z}_t$ and user utterance | External Worker / LangGraph node |
| **Renderer** | Projects 6D → 2D/3D field arrows, agent nodes, and golden trajectory | [VectorAdventureCanvas.tsx](file:///Users/nullzero/Metacogna/chronos-lab/graphical-memory/src/components/VectorAdventureCanvas.tsx) |
| **UI & Breadcrumbs** | Renders choices, free-text steering, 6D axis meters, and depth rewind | [VectorAdventurePage.tsx](file:///Users/nullzero/Metacogna/chronos-lab/graphical-memory/src/pages/VectorAdventurePage.tsx) |

> [!IMPORTANT]
> **Human Agency Invariant:** Agents illuminate the tensor terrain and propose branches, but **never** auto-advance or override the user's chosen trajectory without explicit user input (click or utterance).

---

## 2. What Agents Must Transmit to You (User-Facing Payload)

Every turn, the active agent returns a validated structured response (`AgentTurnOutput`) containing:

```ts
export interface AgentTurnOutput {
  /** Active persona shaping the voice of this region */
  readonly agentRole: "Observer" | "Cartographer" | "Harmonist" | "Archivist" | "Oracle";
  readonly nodeId: string;
  readonly title: string;

  /** Dual-lens narrative so the user can toggle In real life / In mathematics */
  readonly narrative: {
    readonly realLife: string;
    readonly mathematics: string;
  };

  /** Updated 6D latent vector after F(z) + impulse step */
  readonly zNext: readonly [number, number, number, number, number, number]; // [Curiosity, Order, Chaos, Memory, Resonance, Agency]

  /** Field telemetry shown in the UI */
  readonly telemetry: {
    readonly cosineSimilarity: number; // [-1, 1] resonance with target node
    readonly fieldMagnitude: number;   // ||W·z||
    readonly dominantAxis: "Curiosity" | "Order" | "Chaos" | "Memory" | "Resonance" | "Agency";
  };

  /** 2–3 concrete next branches, each carrying a 6D impulse vector */
  readonly choices: readonly {
    readonly id: string;
    readonly label: string;
    readonly targetNodeId: string;
    readonly impulse: readonly [number, number, number, number, number, number];
  }[];
}
```

### Why each field matters to the user:
- **`zNext` (6D coordinates):** Drives the glowing trajectory on the canvas and updates the 6 axis bars so the user *feels* how their words bent the space.
- **`narrative.realLife` & `narrative.mathematics`:** Preserves Chronos Lab's dual-lens promise across every generated turn.
- **`telemetry.cosineSimilarity`:** Gives honest feedback on how strongly the user's utterance aligned with the chosen branch.

---

## 3. What Agents Must Pass Forward (Agent-to-Agent Handoff Contract)

When routing from one agent node to the next (e.g., `Observer` → `Cartographer` → `Archivist`), pass this immutable `AgentHandoffState`:

```ts
export interface AgentHandoffState {
  readonly sessionId: string;
  readonly stepIndex: number;
  readonly mode: "deterministic" | "hybrid-llm";

  /** Current & historical 6D latent vectors */
  readonly zCurrent: readonly [number, number, number, number, number, number];
  readonly trajectory: readonly (readonly [number, number, number, number, number, number])[];

  /** Last user action so the next agent knows *why* it was reached */
  readonly lastInput: {
    readonly kind: "choice" | "utterance";
    readonly text: string;
    readonly impulse: readonly [number, number, number, number, number, number];
  };

  /** Append-only breadcrumb trail for deterministic replay & rewind */
  readonly visitedNodes: readonly {
    readonly nodeId: string;
    readonly title: string;
    readonly agentRole: string;
  }[];

  /** Optional SHA-256 fingerprint of (zCurrent + stepIndex) for verifiable replay */
  readonly stateFingerprint?: string;
}
```

### Handoff Rules:
1. **Deterministic First, LLM Second:** Compute `zNext = stepLatentState(zCurrent, impulse)` *before* calling the LLM so the mathematical trajectory is always valid, bounded (`[-1.5, 1.5]^6`), and replayable even if the LLM times out.
2. **Rewind Safe:** Because `visitedNodes` and `trajectory` are append-only arrays, clicking any yellow dot in `BreadcrumbRail` slices both arrays to `idx + 1` and restores the exact prior `AgentHandoffState`.
3. **Schema Validation:** Validate any LLM-generated `AgentTurnOutput` with `zod` at the boundary; on validation failure, fall back seamlessly to the deterministic node in `ADVENTURE_NODES`.

---

## 4. Suggested Next Steps for Planning
1. **Prompt & Persona Tuning:** Define system prompts for each of the 5 `agentRole` personas (`Observer`, `Cartographer`, `Harmonist`, `Archivist`, `Oracle`) conditioned on `dominantAxis`.
2. **Backend Route:** Add a lightweight Cloudflare Worker `/api/adventure/turn` that accepts `AgentHandoffState`, calls your chosen LLM with structured JSON output, and returns `AgentTurnOutput`.
3. **3D Upgrade:** Swap `VectorAdventureCanvas` to a 3D Three.js manifold once you want visitors to orbit their 6D → 3D projected story path.
