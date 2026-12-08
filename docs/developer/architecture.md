# Architecture

## Design Principles

1. **Standalone Visualisation Laboratory First**: Only Vite (`bun run dev`) is required to run the interactive observatory.
2. **Strict Separation of Concerns**: Keep the **mathematical engine** (`src/mathematics/`), **temporal memory** (`src/temporal/`, `src/stores/`), and **rendering engine** (`src/visualisation/`, `src/shaders/`) independent. This keeps CHRONOS a general-purpose instrument for complex systems rather than coupling it to a single domain (such as cybersecurity).
3. **Validated Boundaries**: All settings and event payloads are validated with Zod (`src/schemas/`) at module boundaries.
4. **Deterministic Time**: All visualisations advance via the lab clock (`useSimulationFrame`), ensuring pause, time scale, and event replay remain consistent everywhere.

## Directory Structure

```text
chronos-lab/
├── docs/
│   ├── user/                     # End-user guides
│   ├── developer/                # Architecture, stack, and extensibility docs
│   ├── visual-math/              # Mathematical representations and rendering bridge
│   └── ingest/archive/           # Archived source architecture/planning notes
├── src/
│   ├── mathematics/              # Pure, immutable maths (tensors, manifolds, topology, Kuramoto, attractors, FFT/DFT)
│   ├── temporal/                 # Deterministic clock, append-only event stream, replay by reduction
│   ├── schemas/                  # Zod schemas for events and simulation settings
│   ├── stores/                   # Zustand store (settings, clock, event stream)
│   ├── visualisation/            # 3D React Three Fiber views and frame hooks
│   ├── shaders/                  # Custom GLSL shaders
│   ├── controls/                 # Simulation control panel
│   ├── adapters/                 # Extensible transport/data-source adapters (WebSocket/REST, datasets)
│   ├── components/               # Extensible shared UI components
│   ├── hooks/                    # Extensible shared React hooks
│   └── registry/                 # Extensible registries for views, attractors, and modules
├── services/
│   └── chronos-intelligence/     # Optional Python mathematical research backend (planned)
├── infra/                        # Optional persistence/topology infrastructure (planned)
└── tests/                        # bun test suites
```

## Startup Processes

### Process 01 — Frontend (CHRONOS Observatory)

- **Stack**: Bun · Vite · React · Three.js
- **Command**: `bun run dev`
- **Role**: Standalone interactive 3D visualisation laboratory. Communicates with Process 02 over WebSocket / REST when an external backend is enabled.

### Process 02 — Optional Backend (Mathematical Intelligence Engine)

- **Location**: `services/chronos-intelligence/`
- **Stack**: Python (`uv`), PyTorch, TensorLy, SciPy, FastAPI, Uvicorn
- **Command**: `uv run uvicorn main:app --reload` (requires creating `main.py` with a FastAPI app)
- **Role**: Offloads heavy tensor decomposition, temporal graph learning, and persistent homology.

### Future Data & Topology Stores (`infra/`)

- **PostgreSQL**: Temporal persistence
- **Memgraph**: Relational topology

Neither Process 02 nor the databases are required for the standalone visualisation laboratory.
