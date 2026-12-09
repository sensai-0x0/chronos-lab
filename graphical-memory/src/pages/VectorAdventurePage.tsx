import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { FormulaMorph, type FormulaTranslation } from "../components/FormulaMorph";
import { LensToggle } from "../components/LensToggle";
import { VectorAdventureCanvas } from "../components/VectorAdventureCanvas";
import { useLens } from "../context/LensContext";
import { useNavigationDepth } from "../context/NavigationContext";
import type { Tensor } from "../mathematics/tensors";
import {
  ADVENTURE_NODES,
  LATENT_AXES,
  cosineSimilarity,
  createLatentVector,
  embedTextToLatent,
  nearestAdventureNode,
  stepLatentState,
  type AdventureChoice,
} from "../mathematics/vector-adventure";

const SPRING = { type: "spring", stiffness: 320, damping: 28 } as const;

const VECTOR_STEP_FORMULA: FormulaTranslation = {
  formula: "zₜ₊₁ = zₜ + α · (W·zₜ + e(utterance))",
  tokens: [
    { symbol: "zₜ", words: "your 6D position in latent space" },
    { symbol: "W·zₜ", words: "the tensor vector field current" },
    { symbol: "e(utterance)", words: "the semantic direction of what you say" },
    { symbol: "α", words: "how far each step carries you" },
  ],
  plainMeaning:
    "Every choice or spoken phrase creates a high-dimensional impulse vector; combined with the underlying tensor field W, it steers your story through latent space.",
  tangibleExample:
    "Typing 'follow the crystal order' pulls your trajectory toward Order and Memory, while 'step into the storm' curves toward Chaos and Curiosity.",
};

interface HistoryEntry {
  readonly nodeId: string;
  readonly label: string;
  readonly z: Tensor;
}

export function VectorAdventurePage() {
  const { lens } = useLens();
  const { setSubTrail } = useNavigationDepth();

  const initialZ = createLatentVector(ADVENTURE_NODES[0]!.anchor);
  const [history, setHistory] = useState<readonly HistoryEntry[]>([
    { nodeId: ADVENTURE_NODES[0]!.id, label: ADVENTURE_NODES[0]!.title, z: initialZ },
  ]);
  const [utterance, setUtterance] = useState("");
  const [lastEcho, setLastEcho] = useState<string | null>(null);

  const currentEntry = history[history.length - 1]!;
  const currentNode = ADVENTURE_NODES.find((n) => n.id === currentEntry.nodeId) ?? ADVENTURE_NODES[0]!;
  const currentZ = currentEntry.z;

  // Sync story path into left yellow-dot BreadcrumbRail so user can always step back up any branch
  useEffect(() => {
    setSubTrail(
      history.map((h, idx) => ({
        id: `adv-${idx}-${h.nodeId}`,
        label: h.label,
        onActivate: () => setHistory((prev) => prev.slice(0, idx + 1)),
      })),
    );
    return () => setSubTrail([]);
  }, [history, setSubTrail]);

  const handleChoice = (choice: AdventureChoice) => {
    const nextZ = stepLatentState(currentZ, createLatentVector(choice.impulse));
    const target = ADVENTURE_NODES.find((n) => n.id === choice.targetNodeId) ?? nearestAdventureNode(nextZ);
    setLastEcho(`Chosen: "${choice.label}"`);
    setHistory((prev) => [...prev, { nodeId: target.id, label: target.title, z: nextZ }]);
  };

  const handleUtteranceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = utterance.trim();
    if (!trimmed) return;
    const impulse = embedTextToLatent(trimmed);
    const nextZ = stepLatentState(currentZ, impulse, 0.62);
    const target = nearestAdventureNode(nextZ, currentNode.id);
    const sim = cosineSimilarity(nextZ, createLatentVector(target.anchor));
    setLastEcho(`You said: "${trimmed}" → routed to ${target.title} (cos θ = ${sim.toFixed(2)})`);
    setHistory((prev) => [...prev, { nodeId: target.id, label: target.title, z: nextZ }]);
    setUtterance("");
  };

  return (
    <div className="px-6 py-8 text-starlight sm:px-10 sm:py-10">
      <div className="mx-auto w-full space-y-6">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-resonance">Agent Vector Adventure · 6D Tensor Field</p>
            <LensToggle compact />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Choose Your Own Trajectory in Latent Space
          </h1>
          <p className="max-w-[70ch] text-sm leading-relaxed text-muted sm:text-base">
            Pick a branch or speak directly to the Agent. Your words embed into a 6-dimensional vector and flow through
            the Chronos tensor field to reveal the next chapter.
          </p>
        </motion.header>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left: Live 6D -> 2D Tensor Field & Trajectory Canvas */}
          <div className="space-y-4">
            <VectorAdventureCanvas
              currentZ={currentZ}
              trajectory={history.map((h) => h.z)}
              activeNodeId={currentNode.id}
            />

            {/* 6D Latent Coordinate Bars */}
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-hairline bg-elevated/80 p-3.5 sm:grid-cols-6">
              {LATENT_AXES.map((axis, idx) => {
                const val = currentZ.data[idx] ?? 0;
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
                key={`${currentNode.id}-${lens}-${history.length}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRING}
                className="space-y-3"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="rounded-full border border-neural/40 bg-neural/10 px-2.5 py-0.5 text-neural">
                    Agent · {currentNode.agentRole}
                  </span>
                  <span className="text-muted">Step {history.length}</span>
                </div>

                <h2 className="font-display text-2xl font-semibold text-resonance">{currentNode.title}</h2>

                <p className="text-sm leading-relaxed text-starlight/90">
                  {lens === "real-life" ? currentNode.realLife : currentNode.mathematics}
                </p>

                {lastEcho && (
                  <p className="rounded-lg border border-hairline bg-void/70 px-3 py-2 font-mono text-[11px] text-neural">
                    {lastEcho}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Deterministic Branching Choices */}
            <div className="space-y-2 border-t border-hairline pt-4">
              <span className="block font-mono text-[10px] text-muted">Branching paths</span>
              <div className="grid gap-2">
                {currentNode.choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleChoice(choice)}
                    className="rounded-xl border border-hairline bg-void/70 px-3.5 py-2.5 text-left text-xs font-medium text-starlight transition-colors hover:border-resonance hover:text-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
                  >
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
                  placeholder="e.g. 'follow the crystal order' or 'step into the storm'"
                  className="min-w-0 flex-1 rounded-xl border border-hairline bg-void px-3 py-2 text-xs text-starlight placeholder:text-muted/60 focus:border-neural focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-resonance px-4 py-2 text-xs font-semibold text-void transition-transform hover:scale-[1.02]"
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
