import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { ControlPanel } from './controls/ControlPanel';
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
  return (
    <main className="lab">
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
      <aside className="panel about" aria-label="About">
        <h2>About</h2>
        {/* To be written by the Chronos Lab group. */}
      </aside>
    </main>
  );
}
