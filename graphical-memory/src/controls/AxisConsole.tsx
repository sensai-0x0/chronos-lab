import { AXES, type AxisKey, type MemoryAxes } from "../mathematics/axes";
import { AXIS_GUIDES, DEPTH_GUIDE, type AxisGuide } from "../guides/axis-guides";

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
  return (
    <details className="guide">
      <summary>Explain</summary>
      <section className="voice voice-professor" aria-label="Professor">
        <h4>Professor</h4>
        {guide.professor.formulae.map((formula) => (
          <code key={formula}>{formula}</code>
        ))}
        <p>{guide.professor.note}</p>
      </section>
      <section className="voice voice-father" aria-label="Father figure">
        <h4>Father figure</h4>
        <p>{guide.fatherFigure}</p>
      </section>
    </details>
  );
}

function AxisSlider({ id, label, value, min, max, step, description, guide, onChange }: SliderProps) {
  const descriptionId = `${id}-description`;
  return (
    <div className="axis">
      <div className="axis-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{value.toFixed(2)}</output>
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
      />
      <p id={descriptionId} className="axis-description">
        {description}
      </p>
      <GuideVoices guide={guide} />
    </div>
  );
}

export function AxisConsole({ axes, depth, onAxisChange, onDepthChange, onReset }: AxisConsoleProps) {
  return (
    <section className="panel" aria-labelledby="console-title">
      <h2 id="console-title">Memory axes</h2>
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
      <button type="button" className="reset" onClick={onReset}>
        Reset parameters
      </button>
      <p className="disclaimer">A visual mapping of the axes, not a validated model of memory dynamics.</p>
    </section>
  );
}
