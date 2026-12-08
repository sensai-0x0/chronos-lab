// Overlay controls: choose a visualisation and attractor, tune time and coupling, raise incidents.
import { attractorNames, visualisations, type SimulationSettings } from '../schemas/simulation';
import { labStore, useLab } from '../stores/lab-store';

function Slider({ label, field, min, max, step }: { label: string; field: 'timeScale' | 'coupling'; min: number; max: number; step: number }) {
  const value = useLab((s) => s.settings[field]);
  return (
    <label className="control">
      <span>{label} <output>{value.toFixed(2)}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => labStore.getState().update({ [field]: Number(e.target.value) })} />
    </label>
  );
}

export function ControlPanel() {
  const settings = useLab((s) => s.settings);
  const running = useLab((s) => s.clock.running);
  const time = useLab((s) => s.clock.time);
  const update = (patch: Partial<SimulationSettings>) => labStore.getState().update(patch);

  return (
    <aside className="panel controls" aria-label="Simulation controls">
      <h2>Chronos Lab</h2>
      <label className="control">
        <span>View</span>
        <select value={settings.visualisation} onChange={(e) => update({ visualisation: e.target.value as SimulationSettings['visualisation'] })}>
          {visualisations.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
      </label>
      <label className="control">
        <span>Attractor</span>
        <select value={settings.attractor} onChange={(e) => update({ attractor: e.target.value as SimulationSettings['attractor'] })}>
          {attractorNames.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </label>
      <Slider label="Time scale" field="timeScale" min={0} max={4} step={0.05} />
      <Slider label="Coupling K" field="coupling" min={0} max={6} step={0.1} />
      <div className="buttons">
        <button type="button" onClick={() => labStore.getState().toggleRunning()}>{running ? 'Pause' : 'Play'}</button>
        <button type="button" onClick={() => labStore.getState().recordIncident(0.8, 'manual')}>Raise incident</button>
      </div>
      <p className="clock">t = {time.toFixed(2)}</p>
    </aside>
  );
}
