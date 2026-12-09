import { useEffect, useRef, useState } from 'react';
import type { AttractorName, VisualisationName } from '../schemas/simulation';
import { useLab } from '../stores/lab-store';

interface DictionaryEntry {
  readonly word: string;
  readonly phonetic: string;
  readonly partOfSpeech: string;
  readonly definition: string;
}

const ATTRACTOR_DICTIONARY: Readonly<Record<AttractorName, DictionaryEntry>> = {
  lorenz: {
    word: 'Lorenz attractor',
    phonetic: '/ləˈrɛnts/',
    partOfSpeech: 'n.',
    definition:
      'a twin-winged deterministic flow whose nearby trajectories diverge exponentially yet remain bound within one luminous form.',
  },
  rossler: {
    word: 'Rössler attractor',
    phonetic: '/ˈrœslɐ/',
    partOfSpeech: 'n.',
    definition:
      'a continuous spiral manifold that folds gently upon itself, revealing chaos in its simplest three-dimensional ribbon.',
  },
  aizawa: {
    word: 'Aizawa attractor',
    phonetic: '/aɪˈzɑːwə/',
    partOfSpeech: 'n.',
    definition:
      'a toroidal dynamical system weaving polar filaments around a spherical core before sweeping back through its axis.',
  },
};

const VIEW_DICTIONARY: Readonly<Record<VisualisationName, DictionaryEntry>> = {
  orbit: ATTRACTOR_DICTIONARY.lorenz,
  manifold: {
    word: 'Manifold',
    phonetic: '/ˈmænɪfoʊld/',
    partOfSpeech: 'n.',
    definition: 'a curved topological space that resembles flat Euclidean ground at every intimate point.',
  },
  weave: {
    word: 'Weave (Kuramoto)',
    phonetic: '/wiːv/',
    partOfSpeech: 'v.',
    definition: 'to couple independent oscillators until their private rhythms lock into a single shared phase.',
  },
  surface: {
    word: 'Surface',
    phonetic: '/ˈsɜːrfɪs/',
    partOfSpeech: 'n.',
    definition: 'a continuous two-dimensional wave field whose elevation encodes evolving temporal energy.',
  },
  flow: {
    word: 'Vector Flow',
    phonetic: '/floʊ/',
    partOfSpeech: 'n.',
    definition: 'an invisible current of directional velocities guiding every particle along smooth phase curves.',
  },
  particles: {
    word: 'Particle Field',
    phonetic: '/ˈpɑːrtɪkəl/',
    partOfSpeech: 'n.',
    definition: 'thousands of independent points advecting together to make hidden dynamical geometry visible.',
  },
};

const MAX_AUTO_SHOWS = 2;

interface DictionaryDefinitionProps {
  readonly interactionCount: number;
}

/**
 * Displays a Dictionary-style definition in scripted italic font matching the attractor's #ffd43b gold.
 * Appears automatically after the first interaction (up to 2 times), then rests quietly unless hovered.
 */
export function DictionaryDefinition({ interactionCount }: DictionaryDefinitionProps) {
  const settings = useLab((s) => s.settings);
  const [autoVisible, setAutoVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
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
          <div className="dictionary-head">
            <span>{entry.word}</span>
            <span className="dictionary-phonetic">{entry.phonetic}</span>
            <span className="dictionary-pos">{entry.partOfSpeech}</span>
          </div>
          <p className="dictionary-def">{entry.definition}</p>
        </div>
      ) : (
        <div className="dictionary-whisper">
          {entry.word} · hover for definition
        </div>
      )}
    </aside>
  );
}
