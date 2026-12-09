import { useEffect, useState } from 'react';

interface VisionOverlayProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const VISION_FRAGMENTS = [
  {
    pos: 'top-left',
    title: 'First-Person Life',
    text: 'The first-person experience of Life is irreducibly special—technology must serve human presence, never replace it.',
  },
  {
    pos: 'top-right',
    title: 'Creativity & Presence',
    text: 'Chronos Lab lives at the juncture of mathematics, neuroscience, music, and real-time systems as instruments of beauty.',
  },
  {
    pos: 'mid-left',
    title: 'Protect Our Earth',
    text: 'We share a responsibility to care for our living planet and build tools worthy of the world we inhabit.',
  },
  {
    pos: 'mid-right',
    title: 'Shared Craft & Abundance',
    text: 'Open knowledge, living systems, and creative craft belong to everyone—tools built to uplift people and planet together.',
  },
  {
    pos: 'bottom-left',
    title: 'Dance in the Streets United',
    text: "We strongly believe that we know enough biology to dance on the streets united… and just because we're alive!",
  },
  {
    pos: 'bottom-right',
    title: 'Peace and Love, World.',
    text: 'Every equation, wave, and memory trace here is a testament to the beautiful things in the world.',
  },
] as const;

type CyclePhase = 'constellation' | 'focus';

/**
 * Full-screen Vision overlay: outer tags fade away as each quote disappears
 * from the periphery and fades into the centre over the Vision artwork.
 */
export function VisionOverlay({ open, onClose }: VisionOverlayProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [cyclePhase, setCyclePhase] = useState<CyclePhase>('focus');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!open) return;
    setActiveIdx(0);
    setCyclePhase('focus');
  }, [open]);

  useEffect(() => {
    if (!open || paused) return;
    const delayMs = cyclePhase === 'focus' ? 5200 : 1200;
    const timer = window.setTimeout(() => {
      if (cyclePhase === 'focus') {
        setCyclePhase('constellation');
      } else {
        setActiveIdx((i) => (i + 1) % VISION_FRAGMENTS.length);
        setCyclePhase('focus');
      }
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [open, paused, cyclePhase]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        setActiveIdx((i) => (i + 1) % VISION_FRAGMENTS.length);
        setCyclePhase('focus');
      } else if (e.key === 'ArrowLeft') {
        setActiveIdx((i) => (i - 1 + VISION_FRAGMENTS.length) % VISION_FRAGMENTS.length);
        setCyclePhase('focus');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const focused = VISION_FRAGMENTS[activeIdx]!;
  const isFocusing = cyclePhase === 'focus';

  return (
    <section className="vision-stage" aria-label="Chronos Lab Vision">
      <div className="vision-topbar">
        <span className="vision-badge">Chronos Lab · Vision</span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="walkthrough-btn"
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" onClick={onClose} className="walkthrough-btn primary">
          Return to Attractor (Esc)
        </button>
      </div>

      <div className={`vision-center-art ${isFocusing ? 'is-dimmed' : ''}`}>
        <img
          src="/chronos-vision.png"
          alt="Father and daughter standing beneath luminous golden attractors and harmonic wave ribbons"
          className="vision-image"
        />
      </div>

      {/* Focused quote fading in at the centre */}
      <article
        key={focused.title}
        className={`vision-center-quote ${isFocusing ? 'is-visible' : 'is-hidden'}`}
        aria-live="polite"
      >
        <p className="vision-center-eyebrow">
          {String(activeIdx + 1).padStart(2, '0')} / {String(VISION_FRAGMENTS.length).padStart(2, '0')} · {focused.title}
        </p>
        <blockquote className="vision-center-text">“{focused.text}”</blockquote>
      </article>

      {/* Peripheral tags: active quote disappears when focused; all other tags fade out */}
      {VISION_FRAGMENTS.map((frag, idx) => {
        const isSelf = idx === activeIdx;
        const tagClass = isFocusing
          ? isSelf
            ? 'is-taken'
            : 'is-faded'
          : 'is-idle';
        return (
          <button
            key={frag.title}
            type="button"
            onClick={() => {
              setActiveIdx(idx);
              setCyclePhase('focus');
            }}
            className={`vision-float-tag ${frag.pos} ${tagClass}`}
          >
            {frag.title}
          </button>
        );
      })}

      <div className="vision-dot-rail" aria-label="Vision quote selector">
        {VISION_FRAGMENTS.map((frag, idx) => (
          <button
            key={frag.title}
            type="button"
            aria-label={`Focus quote: ${frag.title}`}
            onClick={() => {
              setActiveIdx(idx);
              setCyclePhase('focus');
            }}
            className={`vision-dot ${idx === activeIdx ? 'is-active' : ''}`}
          />
        ))}
      </div>
    </section>
  );
}
