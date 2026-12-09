import { useEffect, useRef, useState } from 'react';
import type { AttractorName, VisualisationName } from '../schemas/simulation';
import { useLab } from '../stores/lab-store';

interface DictionaryEntry {
  readonly word: string;
  readonly phonetic: string;
  readonly partOfSpeech: string;
  readonly mathematics: string;
  readonly realLife: string;
}

const ATTRACTOR_DICTIONARY: Readonly<Record<AttractorName, DictionaryEntry>> = {
  lorenz: {
    word: 'Lorenz attractor',
    phonetic: '/ləˈrɛnts/',
    partOfSpeech: 'n.',
    mathematics:
      'a twin-winged deterministic flow whose nearby trajectories diverge exponentially yet remain bound within one luminous form.',
    realLife:
      'like weather or a fluttering butterfly: exact nature that stays wildly unpredictable yet always traces the same familiar shape.',
  },
  rossler: {
    word: 'Rössler attractor',
    phonetic: '/ˈrœslɐ/',
    partOfSpeech: 'n.',
    mathematics:
      'a continuous spiral manifold that folds gently upon itself, revealing chaos in its simplest three-dimensional ribbon.',
    realLife:
      'like cream folded endlessly into coffee—one smooth spiral that never quite repeats the same swirl twice.',
  },
  aizawa: {
    word: 'Aizawa attractor',
    phonetic: '/aɪˈzɑːwə/',
    partOfSpeech: 'n.',
    mathematics:
      'a toroidal dynamical system weaving polar filaments around a spherical core before sweeping back through its axis.',
    realLife:
      'like smoke rings breathing around a glowing lantern, looping outward and returning through the centre.',
  },
};

const VIEW_DICTIONARY: Readonly<Record<VisualisationName, DictionaryEntry>> = {
  orbit: ATTRACTOR_DICTIONARY.lorenz,
  manifold: {
    word: 'Manifold',
    phonetic: '/ˈmænɪfoʊld/',
    partOfSpeech: 'n.',
    mathematics: 'a curved topological space that resembles flat Euclidean ground at every intimate point.',
    realLife: 'like Earth’s horizon—flat wherever your feet stand, yet curved into a sphere when you step back.',
  },
  weave: {
    word: 'Weave (Kuramoto)',
    phonetic: '/wiːv/',
    partOfSpeech: 'v.',
    mathematics: 'to couple independent oscillators until their private rhythms lock into a single shared phase.',
    realLife: 'like fireflies in a dark clearing or a band locking into the groove without a conductor.',
  },
  surface: {
    word: 'Surface',
    phonetic: '/ˈsɜːrfɪs/',
    partOfSpeech: 'n.',
    mathematics: 'a continuous two-dimensional wave field whose elevation encodes evolving temporal energy.',
    realLife: 'like ripples crossing a still pond when two pebbles land side by side.',
  },
  flow: {
    word: 'Vector Flow',
    phonetic: '/floʊ/',
    partOfSpeech: 'n.',
    mathematics: 'an invisible current of directional velocities guiding every particle along smooth phase curves.',
    realLife: 'like leaves drifting down a winding river past rocks and quiet eddies.',
  },
  particles: {
    word: 'Particle Field',
    phonetic: '/ˈpɑːrtɪkəl/',
    partOfSpeech: 'n.',
    mathematics: 'thousands of independent points advecting together to make hidden dynamical geometry visible.',
    realLife: 'like starlings murmuring across an evening sky, making invisible wind currents visible.',
  },
};

const MAX_AUTO_SHOWS = 2;

interface DictionaryDefinitionProps {
  readonly interactionCount: number;
}

/**
 * Displays a Dictionary-style definition in scripted italic font matching the attractor's #ffd43b gold,
 * with a toggle for `In real life` vs `In mathematics`.
 */
export function DictionaryDefinition({ interactionCount }: DictionaryDefinitionProps) {
  const settings = useLab((s) => s.settings);
  const [autoVisible, setAutoVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [realLifeMode, setRealLifeMode] = useState(false);
  const shownCountRef = useRef(0);
  const hideTimerRef = useRef<number | null>(null);

  const entry =
    settings.visualisation === 'orbit'
      ? ATTRACTOR_DICTIONARY[settings.attractor]
      : VIEW_DICTIONARY[settings.visualisation];

  useEffect(() => {
    if (interactionCount === 0) return;
    if (shownCountRef.current >= MAX_AUTO_SHOWS) return;

    shownCountRef.current += 1;
    setAutoVisible(true);

    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setAutoVisible(false);
    }, 5200);
  }, [interactionCount]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  const visible = autoVisible || hovered;

  return (
    <aside
      className="dictionary-zone"
      aria-label="Dictionary definition"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {visible ? (
        <div className="dictionary-card" role="status" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div className="dictionary-head">
              <span>{entry.word}</span>
              <span className="dictionary-phonetic">{entry.phonetic}</span>
              <span className="dictionary-pos">{entry.partOfSpeech}</span>
            </div>
            <button
              type="button"
              onClick={() => setRealLifeMode((v) => !v)}
              className="walkthrough-btn"
              style={{ fontStyle: 'normal', fontFamily: 'Inter, sans-serif', fontSize: '10px', flexShrink: 0 }}
            >
              {realLifeMode ? 'In real life' : 'In mathematics'}
            </button>
          </div>
          <p className="dictionary-def">{realLifeMode ? entry.realLife : entry.mathematics}</p>
        </div>
      ) : (
        <div className="dictionary-whisper">
          {entry.word} · hover for definition
        </div>
      )}
    </aside>
  );
}
