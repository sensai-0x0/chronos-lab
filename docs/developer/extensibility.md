# Extensibility Guide

Chronos Lab is structured so new mathematical engines, visualisations, data sources, and backend services can be added without rewriting existing modules.

## Adding a Mathematical Capability

1. Write tests first in `tests/`.
2. Implement pure, immutable functions in `src/mathematics/` (avoid importing React, Three.js, or store state).
3. Document the mathematical model and its visual mapping in `docs/visual-math/`.

## Adding a Visualisation Mode

1. Add the mode identifier to `src/schemas/simulation.ts` (`visualisations`) so Zod validation and TypeScript types stay in sync.
2. Implement the Three.js / R3F component in `src/visualisation/` using `useSimulationFrame` so it respects pause and `timeScale`.
3. Add any custom GLSL to `src/shaders/`.
4. Register the view in `src/registry/` (as the registry grows) and wire it into `src/App.tsx`.

## Adding External Data Sources or Backend Bridges

1. Define validated input/output schemas in `src/schemas/`.
2. Place WebSocket/REST clients or dataset loaders in `src/adapters/`.
3. Emit validated events into `src/temporal/event-stream.ts` or update `src/stores/lab-store.ts` rather than coupling `src/visualisation/` directly to network calls.

## Adding UI Components & Hooks

- Place reusable UI widgets in `src/components/`.
- Place shared React hooks in `src/hooks/`.

## Adding the Optional Python Backend

- Develop inside `services/chronos-intelligence/` as an independent `uv` project exposing WebSocket/REST endpoints via FastAPI.
- Place any local database or orchestration configs (PostgreSQL, Memgraph) in `infra/`.
