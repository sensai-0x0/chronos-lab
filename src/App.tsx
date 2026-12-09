import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useCallback, useEffect, useState } from 'react';
import { ControlPanel } from './controls/ControlPanel';
import { DictionaryDefinition } from './controls/DictionaryDefinition';
import { ExploreWalkthrough } from './controls/ExploreWalkthrough';
import { FloatingHeader } from './controls/FloatingHeader';
import type { SimulationSettings } from './schemas/simulation';
import { labStore, useLab } from './stores/lab-store';
import { Flow } from './visualisation/Flow';
import { IncidentGlow } from './visualisation/IncidentGlow';
import { Manifold } from './visualisation/Manifold';
import { Orbit } from './visualisation/Orbit';
import { ParticleField } from './visualisation/ParticleField';
import { Surface } from './visualisation/Surface';
import { Weave } from './visualisation/Weave';

/** Advances the lab clock once per rendered frame. */
function ClockDriver() {
  useFrame((_, delta) => labStore.getState().advance(delta));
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
  const [interactionCount, setInteractionCount] = useState(0);

  const registerInteraction = useCallback(() => {
    setInteractionCount((c) => c + 1);
  }, []);

  // Also trigger dictionary display when settings change after initial load
  useEffect(() => {
    return labStore.subscribe((state, prev) => {
      if (state.settings !== prev.settings || state.stream.events.length !== prev.stream.events.length) {
        setInteractionCount((c) => c + 1);
      }
    });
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
      />

      <Canvas camera={{ position: [0, 1.5, 5], fov: 50 }} dpr={[1, 2]}>
        <color attach="background" args={['#05060a']} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 2]} intensity={1.2} />
        <ClockDriver />
        <Scene settings={settings} />
        <IncidentGlow />
        <OrbitControls enableDamping />
      </Canvas>

      <ControlPanel />
      <ExploreWalkthrough open={walkthroughOpen} onClose={() => setWalkthroughOpen(false)} />
      <DictionaryDefinition interactionCount={interactionCount} />
    </main>
  );
}
