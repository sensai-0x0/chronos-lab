import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { executeAdventureTurn } from "../agents/client";
import type { AgentHandoffState, AgentTurnOutput } from "../agents/contracts";
import { FormulaMorph, type FormulaTranslation } from "../components/FormulaMorph";
import { LensToggle } from "../components/LensToggle";
import { VectorAdventureCanvas } from "../components/VectorAdventureCanvas";
import { useLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
import {
  ADVENTURE_NODES,
  LATENT_AXES,
  computeAdventureTelemetry,
  createLatentVector,
  embedTextToLatentWithMagnitude,
  project2DDeltaToLatentImpulse,
  toLatentTuple,
  type LatentTuple6,
} from "../mathematics/vector-adventure";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

const VECTOR_STEP_FORMULA: FormulaTranslation = {
  formula: "zₜ₊₁ = zₜ + α(‖Δz‖) · (W·zₜ + Δz)",
  tokens: [
    { symbol: "zₜ", words: "your 6D position in latent space" },
    { symbol: "W·zₜ", words: "the tensor vector field current" },
    { symbol: "Δz", words: "your 6D direction + magnitude impulse (click, drag, keys, or words)" },
    { symbol: "α(‖Δz‖)", words: "intensity-modulated step gain (whisper → drift → surge → singularity)" },
  ],
  plainMeaning:
    "Every branch, canvas drag, directional key, or spoken phrase injects a 6D vector whose direction and magnitude govern how intensely you traverse latent space.",
  tangibleExample:
    "A short click or arrow tap whispers along the field; a long canvas drag, Shift+Arrow, or emphatic comment surges into new dimensional regimes.",
};

interface TurnSnapshot {
  readonly output: AgentTurnOutput;
  readonly source: "deterministic" | "llm";
  readonly stateFingerprint?: string;
}

function createInitialSnapshot(): TurnSnapshot {
  const startNode = ADVENTURE_NODES[0]!;
  const z0 = createLatentVector(startNode.anchor);
  const zeroImpulse = createLatentVector([0, 0, 0, 0, 0, 0]);
  const telemetry = computeAdventureTelemetry(z0, startNode.anchor, zeroImpulse);
  return {
    output: {
      agentRole: startNode.agentRole,
      nodeId: startNode.id,
      title: startNode.title,
      narrative: {
        realLife: startNode.realLife,
        mathematics: startNode.mathematics,
      },
      zNext: startNode.anchor,
      telemetry,
      choices: startNode.choices.map((c) => ({
        id: c.id,
        label: c.label,
        targetNodeId: c.targetNodeId,
        impulse: c.impulse,
      })),
    },
    source: "deterministic",
  };
}

export function VectorAdventurePage() {
  const { lens } = useLens();
  const { setSubTrail } = useNavigationDepth();

  const [sessionId] = useState(() => `chronos-${Math.random().toString(36).slice(2, 10)}`);
  const [mode, setMode] = useState<"deterministic" | "hybrid-llm">("hybrid-llm");
  const [history, setHistory] = useState<readonly TurnSnapshot[]>(() => [createInitialSnapshot()]);
  const [utterance, setUtterance] = useState("");
  const [lastEcho, setLastEcho] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const currentSnapshot = history[history.length - 1]!;
  const currentTurn = currentSnapshot.output;
  const currentZ = createLatentVector(currentTurn.zNext);
  const trajectoryTensors = history.map((h) => createLatentVector(h.output.zNext));

  // Sync append-only story path into left yellow-dot BreadcrumbRail for deterministic rewind
  useEffect(() => {
    setSubTrail(
      history.map((h, idx) => ({
        id: `adv-${idx}-${h.output.nodeId}`,
        label: h.output.title,
        onActivate: () => {
          abortRef.current?.abort();
          setIsThinking(false);
          setHistory((prev) => prev.slice(0, idx + 1));
          setLastEcho(`Rewound to Step ${idx + 1}: ${h.output.title}`);
        },
      })),
    );
    return () => setSubTrail([]);
  }, [history, setSubTrail]);

  const dispatchTurn = useCallback(
    async (params: {
      readonly kind: "choice" | "utterance";
      readonly text: string;
      readonly impulse: LatentTuple6;
      readonly targetNodeId?: string;
      readonly inputSource: "button" | "keyboard" | "canvas" | "utterance";
      readonly echoPrefix: string;
    }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const handoff: AgentHandoffState = {
        sessionId,
        stepIndex: history.length - 1,
        mode,
        zCurrent: currentTurn.zNext,
        trajectory: history.map((h) => h.output.zNext),
        lastInput: {
          kind: params.kind,
          text: params.text,
          impulse: params.impulse,
          targetNodeId: params.targetNodeId,
          inputSource: params.inputSource,
        },
        visitedNodes: history.map((h) => ({
          nodeId: h.output.nodeId,
          title: h.output.title,
          agentRole: h.output.agentRole,
        })),
        stateFingerprint: currentSnapshot.stateFingerprint,
      };

      setIsThinking(mode === "hybrid-llm" && !(params.inputSource === "keyboard" && params.kind === "choice"));

      const result = await executeAdventureTurn(handoff, { signal: controller.signal });
      if (controller.signal.aborted) return;

      setIsThinking(false);
      const regimeLabel = result.output.telemetry.regime ?? "drift";
      const fallbackSuffix = result.fallbackReason ? ` · deterministic fallback` : "";
      setLastEcho(
        `${params.echoPrefix} → ${result.output.title} (cos θ = ${result.output.telemetry.cosineSimilarity.toFixed(2)}, ${regimeLabel}${fallbackSuffix})`,
      );
      setHistory((prev) => [
        ...prev,
        {
          output: result.output,
          source: result.source,
          stateFingerprint: result.stateFingerprint,
        },
      ]);
    },
    [currentSnapshot.stateFingerprint, currentTurn.zNext, history, mode, sessionId],
  );

  const handleChoice = useCallback(
    (choice: AgentTurnOutput["choices"][number], inputSource: "button" | "keyboard" = "button") => {
      void dispatchTurn({
        kind: "choice",
        text: choice.label,
        impulse: choice.impulse,
        targetNodeId: choice.targetNodeId,
        inputSource,
        echoPrefix: `Chosen: "${choice.label}"`,
      });
    },
    [dispatchTurn],
  );

  const handleCanvasImpulse = useCallback(
    (dx: number, dy: number, magnitude: number) => {
      const impulseVec = project2DDeltaToLatentImpulse(dx, dy, magnitude);
      void dispatchTurn({
        kind: "choice",
        text: `Vector drag (${dx.toFixed(2)}, ${dy.toFixed(2)}) |v|=${magnitude.toFixed(2)}`,
        impulse: toLatentTuple(impulseVec),
        inputSource: "canvas",
        echoPrefix: `Canvas vector |v|=${magnitude.toFixed(2)}`,
      });
    },
    [dispatchTurn],
  );

  const handleUtteranceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = utterance.trim();
    if (!trimmed) return;
    const { vector, magnitude } = embedTextToLatentWithMagnitude(trimmed);
    setUtterance("");
    void dispatchTurn({
      kind: "utterance",
      text: trimmed,
      impulse: toLatentTuple(vector),
      inputSource: "utterance",
      echoPrefix: `You said: "${trimmed}" (|v|=${magnitude.toFixed(2)})`,
    });
  };

  // Keyboard steering: 1-3 for branches, WASD/Arrows (+ Shift for surge) when not typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement | null)?.isContentEditable) return;

      if (e.key === "1" || e.key === "2" || e.key === "3") {
        const choice = currentTurn.choices[Number(e.key) - 1];
        if (choice) {
          e.preventDefault();
          handleChoice(choice, "keyboard");
        }
        return;
      }

      const key = e.key.toLowerCase();
      let dx = 0;
      let dy = 0;
      if (key === "arrowright" || key === "d") dx = 1;
      else if (key === "arrowleft" || key === "a") dx = -1;
      else if (key === "arrowup" || key === "w") dy = 1;
      else if (key === "arrowdown" || key === "s") dy = -1;
      else return;

      e.preventDefault();
      const magnitude = e.shiftKey ? 1.45 : 0.32;
      const impulseVec = project2DDeltaToLatentImpulse(dx, dy, magnitude);
      void dispatchTurn({
        kind: "choice",
        text: `Key ${e.shiftKey ? "Shift+" : ""}${e.key} (|v|=${magnitude.toFixed(2)})`,
        impulse: toLatentTuple(impulseVec),
        inputSource: "keyboard",
        echoPrefix: `Key vector ${e.shiftKey ? "surge" : "whisper"}`,
      });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentTurn.choices, dispatchTurn, handleChoice]);

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full space-y-6">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-resonance">Agent Vector Adventure · 6D Tensor Field</p>
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Agent orchestration mode"
                className="inline-flex rounded-full border border-hairline bg-void/80 p-0.5 font-mono text-[10px]"
              >
                <button
                  type="button"
                  onClick={() => setMode("deterministic")}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    mode === "deterministic" ? "bg-neural/20 text-neural" : "text-muted hover:text-starlight"
                  }`}
                >
                  Deterministic
                </button>
                <button
                  type="button"
                  onClick={() => setMode("hybrid-llm")}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    mode === "hybrid-llm" ? "bg-resonance/20 text-resonance" : "text-muted hover:text-starlight"
                  }`}
                >
                  Hybrid Sonnet
                </button>
              </div>
              <LensToggle compact />
            </div>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Choose Your Own Trajectory in Latent Space
          </h1>
          <p className="max-w-[70ch] text-sm leading-relaxed text-muted sm:text-base">
            Click a branch, drag across the vector field, press WASD/Arrows (hold Shift to surge), or speak directly to
            the Agent. Direction and magnitude bend your 6-dimensional path through Chronos Lab.
          </p>
        </motion.header>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left: Live 6D -> 2D Tensor Field & Trajectory Canvas */}
          <div className="space-y-4">
            <VectorAdventureCanvas
              currentZ={currentZ}
              trajectory={trajectoryTensors}
              activeNodeId={currentTurn.nodeId}
              intensity={currentTurn.telemetry.intensity ?? 0.45}
              onVectorImpulse={handleCanvasImpulse}
            />

            {/* Live Field Telemetry Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-elevated/70 px-3.5 py-2 font-mono text-[10px]">
              <span className="text-muted">
                Dominant: <strong className="text-resonance">{currentTurn.telemetry.dominantAxis}</strong>
              </span>
              <span className="text-muted">
                cos θ: <strong className="text-neural">{currentTurn.telemetry.cosineSimilarity.toFixed(2)}</strong>
              </span>
              <span className="text-muted">
                ‖W·z‖: <strong className="text-neural">{currentTurn.telemetry.fieldMagnitude.toFixed(2)}</strong>
              </span>
              <span className="text-muted">
                Intensity:{" "}
                <strong className="text-resonance">
                  {((currentTurn.telemetry.intensity ?? 0) * 100).toFixed(0)}% ({currentTurn.telemetry.regime ?? "drift"})
                </strong>
              </span>
            </div>

            {/* 6D Latent Coordinate Bars */}
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-hairline bg-elevated/80 p-3.5 sm:grid-cols-6">
              {LATENT_AXES.map((axis, idx) => {
                const val = currentTurn.zNext[idx] ?? 0;
                const pct = Math.round(((val + 1.5) / 3) * 100);
                return (
                  <div key={axis} className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-muted">{axis}</span>
                      <span className="text-resonance">{val.toFixed(2)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-void">
                      <div
                        className="h-full rounded-full bg-neural transition-all"
                        style={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <FormulaMorph translation={VECTOR_STEP_FORMULA} label="Latent tensor step (click equation to explain)" />
          </div>

          {/* Right: Active Agent Node + Branching Choices + Free-Text Prompt */}
          <div className="flex flex-col justify-between space-y-4 rounded-xl border border-hairline bg-elevated/85 p-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentTurn.nodeId}-${lens}-${history.length}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRING}
                className="space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="rounded-full border border-neural/40 bg-neural/10 px-2.5 py-0.5 text-neural">
                    Agent · {currentTurn.agentRole}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-hairline bg-void/70 px-2 py-0.5 text-[10px] text-muted">
                      {currentSnapshot.source === "llm" ? "Sonnet" : "Deterministic"}
                    </span>
                    <span className="text-muted">Step {history.length}</span>
                  </div>
                </div>

                <h2 className="font-display text-2xl font-semibold text-resonance">{currentTurn.title}</h2>

                <p className="text-sm leading-relaxed text-starlight/90">
                  {lens === "real-life" ? currentTurn.narrative.realLife : currentTurn.narrative.mathematics}
                </p>

                {isThinking && (
                  <p className="rounded-lg border border-resonance/30 bg-resonance/10 px-3 py-2 font-mono text-[11px] text-resonance">
                    Routing through LangGraph subgraphs…
                  </p>
                )}

                {lastEcho && !isThinking && (
                  <p className="rounded-lg border border-hairline bg-void/70 px-3 py-2 font-mono text-[11px] text-neural">
                    {lastEcho}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Branching Choices */}
            <div className="space-y-2 border-t border-hairline pt-4">
              <span className="block font-mono text-[10px] text-muted">Branching paths (or press 1–3)</span>
              <div className="grid gap-2">
                {currentTurn.choices.map((choice, idx) => (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isThinking}
                    onClick={() => handleChoice(choice, "button")}
                    className="rounded-xl border border-hairline bg-void/70 px-3.5 py-2.5 text-left text-xs font-medium text-starlight transition-colors hover:border-resonance hover:text-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural disabled:opacity-50"
                  >
                    <span className="mr-2 font-mono text-[10px] text-muted">{idx + 1}.</span>
                    {choice.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Free-text Agent Steering */}
            <form onSubmit={handleUtteranceSubmit} className="space-y-2 border-t border-hairline pt-4">
              <label htmlFor="adventure-utterance" className="block font-mono text-[10px] text-muted">
                Or say anything to steer through the vector field
              </label>
              <div className="flex gap-2">
                <input
                  id="adventure-utterance"
                  type="text"
                  value={utterance}
                  onChange={(e) => setUtterance(e.target.value)}
                  placeholder="e.g. 'follow the crystal order' or 'polyrhythmic chaos!'"
                  className="min-w-0 flex-1 rounded-xl border border-hairline bg-void px-3 py-2 text-xs text-starlight placeholder:text-muted/60 focus:border-neural focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isThinking}
                  className="rounded-xl bg-resonance px-4 py-2 text-xs font-semibold text-void transition-transform hover:scale-[1.02] disabled:opacity-50"
                >
                  Steer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
