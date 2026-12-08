# CHRONOS Observatory — User Guide

Chronos Lab is an interactive scientific visualisation laboratory for exploring complex dynamical systems in time—including manifolds, strange attractors, coupled oscillators, and spectral structure.

## Launching the Observatory

Start the standalone frontend application with Bun:

```sh
bun install
bun run dev
```

Open the local URL printed by Vite (default `http://127.0.0.1:5180`).

## Interface & Controls

Use the **Chronos Lab** control panel to steer the simulation in real time:

- **View**: Switch between visual representations (`manifold`, `orbit`, `weave`, `surface`, `flow`, `particles`). See [Visualisation Modes](visualisation-modes.md) for what each view shows.
- **Attractor**: Select the dynamical system (`lorenz`, `rossler`, `aizawa`) for trajectory- and particle-based views.
- **Time scale**: Adjust the speed of the simulation clock (`0` to `4` in the slider).
- **Coupling K**: Adjust the coupling strength between oscillators (`0` to `6` in the slider) in synchronisation views.
- **Play / Pause**: Start or freeze the lab clock across all active visualisations.
- **Raise incident**: Emit a manual incident event onto the temporal stream, triggering a visual flare (`IncidentGlow`) at the current simulation time.

## Camera Navigation

- **Drag** to orbit around the 3D scene.
- **Scroll** to zoom in and out.
- **Right-drag** (or two-finger drag) to pan.
