import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { AXIS_GUIDES, DEPTH_GUIDE, type AxisGuide } from "../guides/axis-guides";
import { AXES, type AxisKey, type MemoryAxes } from "../mathematics/axes";

interface AxisConsoleProps {
  readonly axes: MemoryAxes;
  readonly depth: number;
  readonly onAxisChange: (key: AxisKey, value: number) => void;
  readonly onDepthChange: (value: number) => void;
  readonly onReset: () => void;
}

interface SliderProps {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly description: string;
  readonly guide: AxisGuide;
  readonly onChange: (value: number) => void;
}

function GuideVoices({ guide }: { readonly guide: AxisGuide }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="text-xs font-medium text-neural transition-colors hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
      >
        {open ? "Hide explanation" : "Explain"}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-2">
              <section className="rounded-xl border-l-2 border-neural bg-neural/5 p-3 text-xs leading-relaxed" aria-label="Professor">
                <h4 className="font-mono text-[11px] font-medium text-neural">Professor</h4>
                {guide.professor.formulae.map((formula) => (
                  <code key={formula} className="mt-1 block whitespace-pre-wrap font-mono text-[11px] text-neural">
                    {formula}
                  </code>
                ))}
                <p className="mt-1.5 text-muted">{guide.professor.note}</p>
              </section>
              <section className="rounded-xl border-l-2 border-resonance bg-resonance/5 p-3 text-xs leading-relaxed" aria-label="Father figure">
                <h4 className="font-mono text-[11px] font-medium text-resonance">Father figure</h4>
                <p className="mt-1.5 text-starlight/90">{guide.fatherFigure}</p>
              </section>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AxisSlider({ id, label, value, min, max, step, description, guide, onChange }: SliderProps) {
  const descriptionId = `${id}-description`;
  return (
    <div className="border-b border-hairline py-3 last:border-b-0">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <label htmlFor={id} className="font-medium text-starlight">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-xs tabular-nums text-neural">
          {value.toFixed(2)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-describedby={descriptionId}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        className="mt-2 w-full accent-neural focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
      />
      <p id={descriptionId} className="mt-1 text-xs leading-relaxed text-muted">
        {description}
      </p>
      <GuideVoices guide={guide} />
    </div>
  );
}

export function AxisConsole({ axes, depth, onAxisChange, onDepthChange, onReset }: AxisConsoleProps) {
  return (
    <section className="rounded-xl border border-hairline bg-elevated/90 p-4 backdrop-blur-md" aria-labelledby="console-title">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id="console-title" className="font-display text-sm font-semibold text-starlight">
          Memory axes
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-hairline px-3 py-1 text-xs text-muted transition-colors hover:border-neural hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
        >
          Reset
        </button>
      </div>
      <div>
        {AXES.map((axis) => (
          <AxisSlider
            key={axis.key}
            id={`axis-${axis.key}`}
            label={axis.label}
            value={axes[axis.key]}
            min={axis.min}
            max={axis.max}
            step={axis.step}
            description={axis.description}
            guide={AXIS_GUIDES[axis.key]}
            onChange={(value) => onAxisChange(axis.key, value)}
          />
        ))}
        <AxisSlider
          id="axis-depth"
          label="Depth (2D ↔ 3D)"
          value={depth}
          min={0}
          max={1}
          step={0.01}
          description="Folds the 3D layout onto the plane at 0 and restores full depth at 1."
          guide={DEPTH_GUIDE}
          onChange={onDepthChange}
        />
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        A visual mapping of the axes, not a validated model of memory dynamics.
      </p>
    </section>
  );
}
