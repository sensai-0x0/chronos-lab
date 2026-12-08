# Visualisation Modes

CHRONOS is designed around interchangeable representations of the same underlying temporal state. Each view highlights a different structural property of the system:

## Active Views

- **`orbit`**: Periodicity, cadence, and phase-space trajectories of strange attractors (`lorenz`, `rossler`, `aizawa`).
- **`weave`**: Relational connectivity and phase coherence across coupled oscillators (Kuramoto model).
- **`manifold`**: Continuous relational geometry rendered as parametric 2-manifold meshes.
- **`surface`**: Animated wave surface driven by the simulation clock and custom GLSL shaders.
- **`flow`**: Dynamic interaction trajectories moving through continuous vector fields.
- **`particles`**: Large-scale particle ensemble advected along the selected attractor's vector field.

## Conceptual Modes

Across the broader CHRONOS design, six conceptual lenses guide how temporal tensors are interpreted:

1. **Weave** — Relational connectivity
2. **Orbit** — Periodicity and cadence
3. **Manifold** — Continuous relational geometry
4. **Flow** — Dynamic interaction trajectories
5. **Attractor** — Nonlinear convergence
6. **Topology** — Persistent latent structures

For the mathematical models behind each mode, see [docs/visual-math/representations.md](../visual-math/representations.md).
