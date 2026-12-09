import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Vector3 } from 'three';
import { HarmonicDrone } from './audio/harmonic-drone';
import { ControlPanel } from './controls/ControlPanel';
import { ChronosIntroModal } from './controls/ChronosIntroModal';
import { DictionaryDefinition } from './controls/DictionaryDefinition';
import { ExploreWalkthrough } from './controls/ExploreWalkthrough';
import { FloatingHeader } from './controls/FloatingHeader';
import { GALLERY_PRESETS, type GalleryPreset } from './controls/GalleryPresets';
import { VisionOverlay } from './controls/VisionOverlay';
import type { SimulationSettings } from './schemas/simulation';
import { labStore, useLab } from './stores/lab-store';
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
  const settings = useLab((s) => s.settings);
  const [walkthroughOpen, setWalkthroughOpen] = useState(true);
  const [chronosModalOpen, setChronosModalOpen] = useState(false);
  const [visionOpen, setVisionOpen] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);
  const [activePreset, setActivePreset] = useState<GalleryPreset>(GALLERY_PRESETS[0]!);
  const [poseKey, setPoseKey] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const droneRef = useRef<HarmonicDrone | null>(null);

  // Display 4D Chronos scripted-definition modal 3 seconds after first load
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setChronosModalOpen(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  const registerInteraction = useCallback(() => {
    setInteractionCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const drone = new HarmonicDrone();
    droneRef.current = drone;
    return () => {
      drone.dispose();
      droneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const drone = droneRef.current;
    if (!drone) return;
    if (soundOn) {
      drone.start(activePreset.baseHz, settings.timeScale, settings.coupling);
    } else {
      drone.stop();
    }
  }, [soundOn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (soundOn) {
      droneRef.current?.update(activePreset.baseHz, settings.timeScale, settings.coupling);
    }
  }, [soundOn, activePreset.baseHz, settings.timeScale, settings.coupling]);

  // Also trigger dictionary display when settings change after initial load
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

  return (
    <main
      className="lab"
      onPointerDown={registerInteraction}
      onWheel={registerInteraction}
    >
      <FloatingHeader
        walkthroughOpen={walkthroughOpen}
        onToggleWalkthrough={() => setWalkthroughOpen((v) => !v)}
        activePresetId={activePreset.id}
        onSelectPreset={handleSelectPreset}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((v) => !v)}
        onOpenVision={() => {
          setChronosModalOpen(false);
          setVisionOpen(true);
        }}
      />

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

      {!visionOpen && <ControlPanel />}
      {!visionOpen && <ExploreWalkthrough open={walkthroughOpen} onClose={() => setWalkthroughOpen(false)} />}
      {!visionOpen && <DictionaryDefinition interactionCount={interactionCount} />}

      <ChronosIntroModal
        open={chronosModalOpen}
        onClose={() => setChronosModalOpen(false)}
        onViewVision={() => {
          setChronosModalOpen(false);
          setVisionOpen(true);
        }}
      />

      <VisionOverlay open={visionOpen} onClose={() => setVisionOpen(false)} />
    </main>
  );
}
