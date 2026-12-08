# Tech Stack

This document distinguishes between **currently installed** dependencies in `package.json` and **proposed** libraries for future expansion.

> [!NOTE]
> Proposed dependencies listed below have not yet been compatibility-tested against the existing project configuration.

## 1. Frontend & Visualisation

### Currently Installed
- `three` (`@types/three`) — Spatial geometry and WebGL rendering
- `@react-three/fiber`, `@react-three/drei` — Declarative React Three.js scene graph and helpers
- `react`, `react-dom` — UI rendering
- `zustand` — State management (`src/stores/lab-store.ts`)
- `zod` — Runtime schema validation (`src/schemas/`)
- `vite`, `typescript`, `bun` — Build, typechecking, and test runner

### Proposed Additions
```sh
bun add @react-three/postprocessing postprocessing
bun add d3 react-force-graph-3d
bun add leva motion
bun add -d @types/d3
```
- **Leva**: Interactive scientific experimentation controls
- **D3 / react-force-graph-3d**: Graph and relational network visualisations
- **Postprocessing / Motion**: Visual effects and UI transitions

## 2. Mathematical Intelligence (Frontend)

Currently, `src/mathematics/` implements pure TypeScript modules with zero external math runtime dependencies. Proposed additions for expanded client-side capabilities:

```sh
bun add @tensorflow/tfjs mathjs
bun add fft.js ml-matrix ml-pca
```

| Library | Responsibility |
|---|---|
| TensorFlow.js | Tensor operations and machine learning |
| Math.js | Mathematical transformations |
| FFT.js | Frequency and cadence analysis |
| ML-Matrix | Linear algebra and matrix decomposition |
| ML-PCA | Dimensionality reduction and latent structure |
| TSL (Three.js Shading Language) | GPU-driven mathematical effects (included in Three.js) |

## 3. Mathematical Research Backend (Optional Python Environment)

For advanced tensor decomposition, temporal graph learning, persistent homology, and topological data analysis, a separate Python environment is planned under `services/chronos-intelligence/`:

```sh
uv init chronos-intelligence
cd chronos-intelligence

uv add torch torch-geometric tensorly
uv add numpy scipy scikit-learn
uv add networkx ripser persim
uv add fastapi uvicorn
```
