import { useEffect, useState } from 'react';
import { labStore } from '../stores/lab-store';

interface WalkthroughStep {
  readonly title: string;
  readonly body: string;
  readonly actionLabel: string;
  readonly run: () => void;
}

const STEPS: readonly WalkthroughStep[] = [
  {
    title: '1. Strange Attractors in 3D',
    body: 'Drag anywhere across the dark canvas to orbit the golden Lorenz trajectory, or scroll to zoom inside its twin wings.',
    actionLabel: 'Focus Lorenz Orbit',
    run: () => labStore.getState().update({ visualisation: 'orbit', attractor: 'lorenz', timeScale: 1.4 }),
  },
  {
    title: '2. Bend Time & Coupling',
    body: 'Slide Time scale to slow or accelerate integration, and tune Coupling K to pull independent oscillators into synchrony.',
    actionLabel: 'Try Weave + Coupling',
    run: () => labStore.getState().update({ visualisation: 'weave', coupling: 3.8, timeScale: 1.2 }),
  },
  {
    title: '3. Six Living Projections',
    body: 'Switch View between orbit, manifold, weave, surface, flow, and particles—the same equations rendered in six visual languages.',
    actionLabel: 'Try Flow Field',
    run: () => labStore.getState().update({ visualisation: 'flow', attractor: 'rossler', timeScale: 1.5 }),
  },
  {
    title: '4. Raise an Incident',
    body: 'Inject a live perturbation pulse into the temporal event stream and watch the scene illuminate around the event.',
    actionLabel: 'Raise Incident',
    run: () => labStore.getState().recordIncident(0.9, 'walkthrough'),
  },
];

interface ExploreWalkthroughProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

/**
 * Progressive step-by-step walkthrough guiding visitors through the full-screen Chronos Lab art functions.
 */
export function ExploreWalkthrough({ open, onClose }: ExploreWalkthroughProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const step = STEPS[stepIndex]!;
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <aside className="walkthrough-card" role="dialog" aria-label="Explore the Art walkthrough">
      <div className="walkthrough-meta">
        <span>
          Explore the Art · {stepIndex + 1} / {STEPS.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="walkthrough-btn"
          aria-label="Close walkthrough"
        >
          ×
        </button>
      </div>

      <h3 className="walkthrough-title">{step.title}</h3>
      <p className="walkthrough-body">{step.body}</p>

      <div className="walkthrough-actions">
        <button type="button" onClick={step.run} className="walkthrough-btn primary">
          {step.actionLabel}
        </button>

        <div style={{ display: 'flex', gap: '6px' }}>
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="walkthrough-btn"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isLast) onClose();
              else setStepIndex((i) => i + 1);
            }}
            className="walkthrough-btn"
          >
            {isLast ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </aside>
  );
}
