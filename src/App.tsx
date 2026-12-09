import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Vector3 } from 'three';
import { AmbientAscentPlayer } from './audio/ambient-ascent';
import { ChronosIntroModal } from './controls/ChronosIntroModal';
import { ControlPanel } from './controls/ControlPanel';
import { DictionaryDefinition } from './controls/DictionaryDefinition';
import { ExploreWalkthrough } from './controls/ExploreWalkthrough';
import { FixedJourneyBar } from './controls/FixedJourneyBar';
import { FloatingHeader } from './controls/FloatingHeader';
import { GALLERY_PRESETS, type GalleryPreset } from './controls/GalleryPresets';
import { VisionOverlay } from './controls/VisionOverlay';
import { resolveRootRoute } from './routes';
import type { SimulationSettings } from './schemas/simulation';
import { labStore, useLab } from './stores/lab-store';
import {
  FADE_TO_BLACK_END_SEC,
  FIXED_JOURNEY_STEPS,
  clampJourneyIndex,
  resolveArrivalState,
  type ArrivalPhase,
} from './temporal/arrival-journey';
import { Flow } from './visualisation/Flow';
import { IncidentGlow } from './visualisation/IncidentGlow';
import { Manifold } from './visualisation/Manifold';
import { Orbit } from './visualisation/Orbit';
import { ParticleField } from './visualisation/ParticleField';
import { ParticleRain } from './visualisation/ParticleRain';
import { Surface } from './visualisation/Surface';
import { Weave } from './visualisation/Weave';

/** Advances the lab clock once per rendered frame. */
function ClockDriver() {
  useFrame((_, delta) => labStore.getState().advance(delta));
  return null;
}

/** Smoothly glides the camera to a Gallery Preset pose until the user orbits manually or the target settles. */
function CameraChoreography({
  targetPose,
  poseKey,
}: {
  readonly targetPose: readonly [number, number, number];
  readonly poseKey: number;
}) {
  const { camera } = useThree();
  const activeRef = useRef(false);
  const goalRef = useRef(new Vector3(...targetPose));

  useEffect(() => {
    goalRef.current.set(targetPose[0], targetPose[1], targetPose[2]);
    activeRef.current = poseKey > 0;
  }, [targetPose, poseKey]);

  useFrame((_, delta) => {
    if (!activeRef.current) return;
    const alpha = Math.min(1, delta * 3.2);
    camera.position.lerp(goalRef.current, alpha);
    camera.lookAt(0, 0, 0);
    if (camera.position.distanceTo(goalRef.current) < 0.04) {
      activeRef.current = false;
    }
  });

  return null;
}

function Scene({ settings }: { readonly settings: SimulationSettings }) {
  switch (settings.visualisation) {
    case 'manifold': return <Manifold />;
    case 'orbit': return <Orbit attractor={settings.attractor} />;
    case 'weave': return <Weave count={settings.oscillators} coupling={settings.coupling} />;
    case 'surface': return <Surface />;
    case 'flow': return <Flow attractor={settings.attractor} />;
    case 'particles': return <ParticleField attractor={settings.attractor} count={settings.particles} />;
  }
}

export function App() {
  const [resolvedRoute] = useState(() => resolveRootRoute(window.location.pathname));
  const settings = useLab((s) => s.settings);
  const [phase, setPhase] = useState<ArrivalPhase>(() =>
    resolvedRoute.kind === 'home' ? 'montage' : 'free',
  );
  const [montageCaption, setMontageCaption] = useState('Where deterministic chaos takes wing…');
  const [blackoutOpacity, setBlackoutOpacity] = useState(0);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [journeyIndex, setJourneyIndex] = useState(0);
  const [visionOpen, setVisionOpen] = useState(() => resolvedRoute.kind === 'vision');
  const [interactionCount, setInteractionCount] = useState(0);
  const [activePreset, setActivePreset] = useState<GalleryPreset>(GALLERY_PRESETS[0]!);
  const [poseKey, setPoseKey] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const ambientRef = useRef<AmbientAscentPlayer | null>(null);
  const lastFrameIdRef = useRef<string>('');

  useEffect(() => {
    if (resolvedRoute.kind === 'observatory') {
      window.location.replace(resolvedRoute.targetUrl);
    }
  }, [resolvedRoute]);

  const registerInteraction = useCallback(() => {
    setInteractionCount((c) => c + 1);
  }, []);

  if (resolvedRoute.kind === 'observatory') {
    return (
      <main className="app flex items-center justify-center p-6 text-center">
        <div className="space-y-4">
          <p className="chronos-triad-eyebrow">Chronos Lab · Observatory</p>
          <h1 className="chronos-threshold-headline">Opening {resolvedRoute.label}…</h1>
          <div className="flex justify-center gap-3">
            <a href={resolvedRoute.targetUrl} className="walkthrough-btn primary">
              Continue to {resolvedRoute.label}
            </a>
            <a href="/" className="walkthrough-btn">
              Return Home
            </a>
          </div>
        </div>
      </main>
    );
  }

  // Deterministic arrival montage -> fade to black -> Chronos 4D modal
  useEffect(() => {
    if (phase !== 'montage' && phase !== 'fade-to-black') return;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsedSec = (now - start) / 1000;
      const state = resolveArrivalState(elapsedSec);
      setBlackoutOpacity(state.blackoutOpacity);
      setMontageCaption(`${state.frame.label} · ${state.frame.caption}`);

      if (state.frame.id !== lastFrameIdRef.current) {
        lastFrameIdRef.current = state.frame.id;
        labStore.getState().update(state.frame.settings);
      }

      if (elapsedSec >= FADE_TO_BLACK_END_SEC) {
        setBlackoutOpacity(0);
        setPhase('modal');
        return;
      }
      setPhase(state.phase);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const ambient = new AmbientAscentPlayer();
    ambientRef.current = ambient;
    return () => {
      ambient.dispose();
      ambientRef.current = null;
    };
  }, []);

  useEffect(() => {
    const ambient = ambientRef.current;
    if (!ambient) return;
    if (soundOn) ambient.start();
    else ambient.stop();
  }, [soundOn]);

  useEffect(() => {
    return labStore.subscribe((state, prev) => {
      if (state.settings !== prev.settings || state.stream.events.length !== prev.stream.events.length) {
        setInteractionCount((c) => c + 1);
      }
    });
  }, []);

  const handleSelectPreset = useCallback((preset: GalleryPreset) => {
    setActivePreset(preset);
    setPoseKey((k) => k + 1);
    labStore.getState().update(preset.settings);
  }, []);

  const selectJourneyStep = useCallback((rawIndex: number) => {
    const idx = clampJourneyIndex(rawIndex);
    setJourneyIndex(idx);
    const step = FIXED_JOURNEY_STEPS[idx]!;
    if (step.settings) {
      labStore.getState().update(step.settings);
    }
    if (step.kind === 'vision') {
      setVisionOpen(true);
    }
  }, []);

  const isIntro = phase === 'montage' || phase === 'fade-to-black';

  return (
    <main className="lab" onPointerDown={registerInteraction} onWheel={registerInteraction}>
      {!isIntro && (
        <FloatingHeader
          walkthroughOpen={walkthroughOpen}
          onToggleWalkthrough={() => setWalkthroughOpen((v) => !v)}
          activePresetId={activePreset.id}
          onSelectPreset={handleSelectPreset}
          soundOn={soundOn}
          onToggleSound={() => setSoundOn((v) => !v)}
          onOpenVision={() => {
            setPhase('free');
            setVisionOpen(true);
          }}
        />
      )}

      <Canvas camera={{ position: [0, 1.5, 5], fov: 50 }} dpr={[1, 2]}>
        <color attach="background" args={['#05060a']} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 2]} intensity={1.2} />
        <ClockDriver />
        <CameraChoreography targetPose={activePreset.camera} poseKey={poseKey} />
        <Scene settings={settings} />
        {visionOpen && <ParticleRain />}
        <IncidentGlow />
        <OrbitControls enableDamping />
      </Canvas>

      {/* Arrival montage caption + ambient sound + skip */}
      {isIntro && (
        <div className="montage-caption-bar">
          <span>{montageCaption}</span>
          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            className="walkthrough-btn"
            aria-pressed={soundOn}
          >
            {soundOn ? 'Sound: An Ending (On)' : 'Listen: An Ending'}
          </button>
          <button
            type="button"
            onClick={() => {
              setBlackoutOpacity(0);
              setPhase('modal');
            }}
            className="walkthrough-btn"
          >
            Skip intro
          </button>
        </div>
      )}

      {/* Fade-to-black veil */}
      {blackoutOpacity > 0.01 && (
        <div className="blackout-veil" style={{ opacity: blackoutOpacity }} aria-hidden="true" />
      )}

      {!isIntro && !visionOpen && <ControlPanel />}
      {!isIntro && !visionOpen && phase === 'journey' && (
        <FixedJourneyBar
          stepIndex={journeyIndex}
          onSelectStep={selectJourneyStep}
          onOpenVision={() => setVisionOpen(true)}
          onExit={() => setPhase('free')}
        />
      )}
      {!isIntro && !visionOpen && phase !== 'journey' && (
        <ExploreWalkthrough open={walkthroughOpen} onClose={() => setWalkthroughOpen(false)} />
      )}
      {!isIntro && !visionOpen && <DictionaryDefinition interactionCount={interactionCount} />}

      <ChronosIntroModal
        open={phase === 'modal'}
        onClose={() => setPhase('free')}
        onStartJourney={() => {
          setPhase('journey');
          selectJourneyStep(0);
        }}
        onViewVision={() => {
          setPhase('free');
          setVisionOpen(true);
        }}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((v) => !v)}
      />

      <VisionOverlay open={visionOpen} onClose={() => setVisionOpen(false)} />
    </main>
  );
}
