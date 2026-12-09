import { useEffect, useState } from 'react';
import { visualisations, type SimulationSettings } from '../schemas/simulation';
import { labStore, useLab } from '../stores/lab-store';
import { GALLERY_PRESETS, type GalleryPreset } from './GalleryPresets';

const OBSERVATORY_BASE_URL = 'https://chronos-graphical-memory.pages.dev';

const OBSERVATORY_PAGES = [
  { path: '/lab', label: 'Memory Lab' },
  { path: '/journey', label: '300 Years' },
  { path: '/visual-math', label: 'Visual Math' },
  { path: '/music', label: 'Music' },
  { path: '/cyber', label: 'Cyber' },
  { path: '/adventure', label: 'Adventure' },
  { path: '/philosophy', label: 'Philosophy' },
] as const;

interface FloatingHeaderProps {
  readonly walkthroughOpen: boolean;
  readonly onToggleWalkthrough: () => void;
  readonly activePresetId: string;
  readonly onSelectPreset: (preset: GalleryPreset) => void;
  readonly soundOn: boolean;
  readonly onToggleSound: () => void;
  readonly onOpenVision: () => void;
}

/**
 * Floating top header that reveals on mouse-over near the top edge (or via its subtle peek pill),
 * offering Gallery Presets, view switching, harmonic sound toggle, Vision, and Observatory pages.
 */
export function FloatingHeader({
  walkthroughOpen,
  onToggleWalkthrough,
  activePresetId,
  onSelectPreset,
  soundOn,
  onToggleSound,
  onOpenVision,
}: FloatingHeaderProps) {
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
          Chronos Lab · Gallery &amp; Pages
        </button>
      )}

      <header className={`floating-header ${hovered ? '' : 'collapsed'}`} aria-label="Chronos Lab navigation">
        <span className="header-brand">
          <span className="header-dot" aria-hidden="true" />
          <span>Chronos Lab</span>
        </span>

        {GALLERY_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            title={preset.subtitle}
            onClick={() => onSelectPreset(preset)}
            className={`header-pill ${activePresetId === preset.id ? 'active' : ''}`}
          >
            {preset.name}
          </button>
        ))}

        <span style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.12)' }} aria-hidden="true" />

        {visualisations.map((view) => (
          <button
            key={view}
            type="button"
            onClick={() => labStore.getState().update({ visualisation: view as SimulationSettings['visualisation'] })}
            className={`header-pill ${activeView === view ? 'accent' : ''}`}
          >
            {view}
          </button>
        ))}

        <span style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.12)' }} aria-hidden="true" />

        {OBSERVATORY_PAGES.map((page) => (
          <a
            key={page.path}
            href={`${OBSERVATORY_BASE_URL}${page.path}`}
            className="header-pill"
          >
            {page.label}
          </a>
        ))}

        <button type="button" onClick={onOpenVision} className="header-pill accent">
          Vision
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className={`header-pill ${soundOn ? 'active' : 'accent'}`}
          aria-pressed={soundOn}
        >
          {soundOn ? 'Sound: On' : 'Sound: Off'}
        </button>

        <button
          type="button"
          onClick={onToggleWalkthrough}
          className="header-pill accent"
          aria-pressed={walkthroughOpen}
        >
          {walkthroughOpen ? 'Hide guide' : 'Explore the Art'}
        </button>
      </header>
    </div>
  );
}
