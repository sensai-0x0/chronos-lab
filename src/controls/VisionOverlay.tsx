import { useEffect } from 'react';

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
    title: 'Free From New Kings',
    text: 'Free ourselves from out-of-control capitalism and concentrated power—keep knowledge and craft open to all.',
  },
  {
    pos: 'bottom-left',
    title: 'Dance in the Streets',
    text: 'If we cannot steer the ship onto course, we go down dancing in the streets—together, with open hearts and active souls.',
  },
  {
    pos: 'bottom-right',
    title: 'Peace and Love, World.',
    text: 'Every equation, wave, and memory trace here is a testament to the beautiful things in the world.',
  },
] as const;

/**
 * Full-screen Vision overlay showing the Vision artwork framed by broken-down floating boxes
 * over the raining 3D particle field.
 */
export function VisionOverlay({ open, onClose }: VisionOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <section className="vision-stage" aria-label="Chronos Lab Vision">
      <div className="vision-topbar">
        <span className="vision-badge">Chronos Lab · Vision</span>
        <button type="button" onClick={onClose} className="walkthrough-btn primary">
          Return to Attractor (Esc)
        </button>
      </div>

      <div className="vision-center-art">
        <img
          src="/chronos-vision.png"
          alt="Father and daughter standing beneath luminous golden attractors and harmonic wave ribbons"
          className="vision-image"
        />
      </div>

      {VISION_FRAGMENTS.map((frag) => (
        <article key={frag.title} className={`vision-float-box ${frag.pos}`}>
          <h3>{frag.title}</h3>
          <p>{frag.text}</p>
        </article>
      ))}
    </section>
  );
}
