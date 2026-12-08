# Visual Math

`docs/visual-math/` documents the bridge between the pure mathematical engine (`src/mathematics/`) and the 3D rendering layer (`src/visualisation/`, `src/shaders/`).

Chronos Lab treats visualisations as interchangeable projections of an underlying dynamical or temporal system, all synchronised to the deterministic lab clock (`useSimulationFrame`).

## Documents

- [Representations & Mathematical Foundations](representations.md) — The six conceptual representations of the temporal tensor (**Weave**, **Orbit**, **Manifold**, **Flow**, **Attractor**, **Topology**) and how they map to implemented and planned modules.

## Mapping Concept to Current Implementation

| Conceptual Mode | Focus | Current Status in `src/` |
|---|---|---|
| **Weave** | Relational connectivity | Implemented (`src/visualisation/Weave.tsx`, `src/mathematics/synchronisation.ts`) |
| **Orbit** | Periodicity and cadence | Implemented (`src/visualisation/Orbit.tsx`, `src/mathematics/attractors.ts`, `src/mathematics/spectral-analysis.ts`) |
| **Manifold** | Continuous relational geometry | Implemented (`src/visualisation/Manifold.tsx`, `src/visualisation/Surface.tsx`, `src/mathematics/manifold.ts`) |
| **Flow** | Dynamic interaction trajectories | Implemented (`src/visualisation/Flow.tsx`, `src/visualisation/ParticleField.tsx`, `src/visualisation/fields.ts`) |
| **Attractor** | Nonlinear convergence | Core ODEs implemented (`src/mathematics/attractors.ts` — `lorenz`, `rossler`, `aizawa`), rendered via `Orbit`, `Flow`, and `ParticleField` |
| **Topology** | Persistent latent structures | Combinatorial primitives implemented (`src/mathematics/topology.ts` — Euler characteristic, $\beta_0$); persistent homology (`ripser`, `persim`) planned for `services/chronos-intelligence` |
