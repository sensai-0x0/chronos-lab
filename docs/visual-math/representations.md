# Visual Math Representations

Chronos Lab models complex systems using six interchangeable visual representations of the same underlying temporal tensor and dynamical state.

## 1. Weave — Relational Connectivity

- **Visualisation**: `src/visualisation/Weave.tsx`
- **Mathematics**: `src/mathematics/synchronisation.ts`
- **Model**: Kuramoto coupled phase oscillators:
  $$\frac{d\theta_i}{dt} = \omega_i + \frac{K}{N} \sum_{j=1}^{N} \sin(\theta_j - \theta_i)$$
- **Metrics**: Complex order parameter $(r, \psi)$ measuring phase coherence $r \in [0, 1]$ and mean phase $\psi$.

## 2. Orbit — Periodicity and Cadence

- **Visualisation**: `src/visualisation/Orbit.tsx`
- **Mathematics**: `src/mathematics/attractors.ts`, `src/mathematics/spectral-analysis.ts`
- **Model**: Autonomous ODE trajectories and frequency/cadence structure via radix-2 FFT (with DFT fallback for non-power-of-two lengths).

## 3. Manifold — Continuous Relational Geometry

- **Visualisation**: `src/visualisation/Manifold.tsx`, `src/visualisation/Surface.tsx`
- **Shaders**: `src/shaders/surface.ts`
- **Mathematics**: `src/mathematics/manifold.ts`
- **Model**: Parametric 2-manifolds $(u, v) \in [0, 1]^2 \to \mathbb{R}^3$ (e.g. `sphere`, `torus`) sampled into indexed triangle meshes (`Float32Array` positions, `Uint32Array` indices).

## 4. Flow — Dynamic Interaction Trajectories

- **Visualisation**: `src/visualisation/Flow.tsx`, `src/visualisation/ParticleField.tsx`
- **Field Helpers**: `src/visualisation/fields.ts`
- **Model**: Advection of trajectories and particle ensembles through continuous vector fields driven by the lab clock.

## 5. Attractor — Nonlinear Convergence

- **Mathematics**: `src/mathematics/attractors.ts`
- **Integrators**: Classical fourth-order Runge–Kutta (`rk4`)
- **Systems**: `lorenz`, `rossler`, and `aizawa` vector fields.
- **Visualisation**: Currently explored through `Orbit`, `Flow`, and `ParticleField`, with `Attractor` serving as the conceptual mode for nonlinear convergence and phase-space structure.

## 6. Topology — Persistent Latent Structures

- **Mathematics**: `src/mathematics/topology.ts`
- **Current Primitives**: Euler characteristic ($\chi = V - E + F$) and connected-component count ($\beta_0$) via union-find.
- **Planned Extensions**: Persistent homology and topological data analysis (`ripser`, `persim`) via the optional `services/chronos-intelligence` backend.

## Cross-Cutting Event & Shader Layer

- **Incident Glow**: `src/visualisation/IncidentGlow.tsx` and `src/shaders/glow.ts` subscribe to the append-only event stream (`src/temporal/event-stream.ts`) and render temporal flares when incidents occur.
- **Tensors**: `src/mathematics/tensors.ts` provides dense, immutable, row-major `Float64Array` tensors as the foundational data structure for mathematical operations.
