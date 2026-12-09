import { useEffect, useState } from 'react';
import { visualisations, type SimulationSettings } from '../schemas/simulation';
import { labStore, useLab } from '../stores/lab-store';

interface FloatingHeaderProps {
  readonly walkthroughOpen: boolean;
  readonly onToggleWalkthrough: () => void;
}

/**
 * Floating top header that reveals on mouse-over near the top edge (or via its subtle peek pill),
 * keeping the full-screen attractor art unobstructed.
 */
export function FloatingHeader({ walkthroughOpen, onToggleWalkthrough }: FloatingHeaderProps) {
  const activeView = useLab((s) => s.settings.visualisation);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (e.clientY <= 36) setHovered(true);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div
      className="floating-header-zone"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {!hovered && (
        <button
          type="button"
          className="header-peek"
          onClick={() => setHovered(true)}
          aria-label="Reveal Chronos Lab header"
        >
          Chronos Lab · Hover for menu
        </button>
      )}

      <header className={`floating-header ${hovered ? '' : 'collapsed'}`} aria-label="Chronos Lab navigation">
        <span className="header-brand">
          <span className="header-dot" aria-hidden="true" />
          <span>Chronos Lab</span>
        </span>

        {visualisations.map((view) => (
          <button
            key={view}
            type="button"
            onClick={() => labStore.getState().update({ visualisation: view as SimulationSettings['visualisation'] })}
            className={`header-pill ${activeView === view ? 'active' : ''}`}
          >
            {view}
          </button>
        ))}

        <button
          type="button"
          onClick={onToggleWalkthrough}
          className="header-pill accent"
          aria-pressed={walkthroughOpen}
        >
          {walkthroughOpen ? 'Hide guide' : 'Explore the Art'}
        </button>

        <a href="/lab" className="header-pill" title="Open Memory Lab observatory">
          Memory Lab
        </a>
        <a href="/visual-math" className="header-pill" title="Open Visual Math canvases">
          Visual Math
        </a>
      </header>
    </div>
  );
}
