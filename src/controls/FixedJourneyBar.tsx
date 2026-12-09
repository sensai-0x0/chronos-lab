import { FIXED_JOURNEY_STEPS, clampJourneyIndex } from '../temporal/arrival-journey';

interface FixedJourneyBarProps {
  readonly stepIndex: number;
  readonly onSelectStep: (index: number) => void;
  readonly onOpenVision: () => void;
  readonly onExit: () => void;
}

/**
 * Deterministic 4-stage Fixed Journey controller offered to visitors after the Chronos modal.
 */
export function FixedJourneyBar({
  stepIndex,
  onSelectStep,
  onOpenVision,
  onExit,
}: FixedJourneyBarProps) {
  const idx = clampJourneyIndex(stepIndex);
  const step = FIXED_JOURNEY_STEPS[idx]!;
  const isLast = idx === FIXED_JOURNEY_STEPS.length - 1;

  return (
    <aside className="fixed-journey-bar" aria-label="Fixed guided journey">
      <div className="walkthrough-meta">
        <span>
          Fixed Journey · Stage {step.step} / {FIXED_JOURNEY_STEPS.length}
        </span>
        <button type="button" onClick={onExit} className="walkthrough-btn" aria-label="Exit fixed journey">
          Exit
        </button>
      </div>

      <h3 className="walkthrough-title">{step.title}</h3>
      <p className="walkthrough-body">{step.prompt}</p>

      <div className="walkthrough-actions">
        {step.kind === 'external-lab' ? (
          <a
            href="https://chronos-graphical-memory.pages.dev/lab"
            className="walkthrough-btn primary"
            style={{ textDecoration: 'none' }}
          >
            {step.actionLabel}
          </a>
        ) : step.kind === 'vision' ? (
          <button type="button" onClick={onOpenVision} className="walkthrough-btn primary">
            {step.actionLabel}
          </button>
        ) : (
          <button type="button" onClick={() => onSelectStep(idx)} className="walkthrough-btn primary">
            {step.actionLabel}
          </button>
        )}

        <div style={{ display: 'flex', gap: '6px' }}>
          {idx > 0 && (
            <button type="button" onClick={() => onSelectStep(idx - 1)} className="walkthrough-btn">
              Prev
            </button>
          )}
          <button
            type="button"
            onClick={() => (isLast ? onExit() : onSelectStep(idx + 1))}
            className="walkthrough-btn"
          >
            {isLast ? 'Complete' : 'Next'}
          </button>
        </div>
      </div>
    </aside>
  );
}
