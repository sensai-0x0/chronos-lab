# Phase 01 — Mathematics

Branch: `feat/claude-01-mathematics` (from `feat/claude`)

## Breaking changes

None. This phase only adds files. No existing file, export, route, script or dependency changes.

## What was added

All files are under `graphical-memory/`.

| File | Purpose |
| --- | --- |
| `src/mathematics/transformations.ts` | The nine complex-systems transformations that type the Motif Journey's links, the dynamics behind each one, and a deterministic pulse scheduler. |
| `src/mathematics/journey-layout.ts` | Geometry of the journey: a rising conical helix for the 30 era-shifters (the time arc) and golden-angle Fibonacci-sphere blooms for deeper layers. |
| `tests/transformations.test.ts` | Dynamics, rhythms and scheduler: bounds, determinism, Kuramoto locking, sandpile stability. |
| `tests/journey-layout.test.ts` | Arc monotonicity and radius, bloom radius and spread. |

## The nine transformations

Each link type pulses to the rhythm of a small dynamical system:

| Key | Dynamics driving the pulses |
| --- | --- |
| `phase-transition` | `m = tanh((λ − λc)/w)`: pulse rate jumps as a slowly rising control crosses its threshold |
| `bifurcation` | Logistic map at r = 3.56, just before chaos |
| `emergence` | Rule 110 cellular automaton; fires when the centre cell is alive |
| `feedback` | Echo bursts with gain below 1, each repeat fainter |
| `attractor` | Lorenz system (RK4); fires each time the trajectory switches wings |
| `synchronisation` | One shared Kuramoto population whose coupling ramps up, so all such links fall into step |
| `diffusion` | Poisson arrivals (exponential waiting times) |
| `symmetry-breaking` | Pitchfork `ẋ = μx − x³`, hesitating then committing to one branch |
| `criticality` | Bak–Tang–Wiesenfeld sandpile; avalanches release bursts of pulses |

These dynamics are illustrative motion, not a model of music history. The module is renderer-free and uses the existing `hash.ts` seeded random generator, matching the repo's `mathematics/` conventions.

## Verification

- `bun run typecheck`: passes.
- `bun test`: 74 tests pass, the 47 existing ones and 27 new.
