# Phase 03 — Graph model and 3D renderer

Branch: `feat/claude-03-graph-renderer` (from `feat/claude-02-content`)

## Breaking changes

None to existing code. This phase only adds files, plus one tuning change to a file added in Phase 01:

- `src/mathematics/journey-layout.ts`: `DEFAULT_ARC` changes to `{ turns: 1.5, radiusStart: 200, radiusEnd: 320, height: 620 }`, and the helix starts at +π/3, so the earliest era-shifters face the camera instead of bunching at the back. Nothing outside this feature uses it.

Nothing renders on screen until Phase 04 adds the page and route.

## What was added

All files are under `graphical-memory/`.

| File | Purpose |
| --- | --- |
| `src/journey/graph.ts` | Builds a Graphology graph from the JSON. Provides `ancestry`, `childrenOf`, `eraIds`, `crossLinksOf`, `emphasis` and the progressive-disclosure rule `visibleNodeIds`, and turns the graph into plain view objects (`journeyView`). |
| `src/hooks/use-motif-journey.ts` | Fetches `/data/motif-journey.json` once per page load, validates it with `parseJourney`, and exposes loading, ready and error states. |
| `src/visualisation/journey/MotifGraph3D.tsx` | The renderer (react-force-graph-3d and three.js). Era-shifters are pinned on the time arc, deeper layers bloom from their parents, a spine line traces the arc, text sprites label the nodes, and transformation links pulse to their dynamics. It reuses the existing `bloom.ts`, `geometry.ts` and `palette.ts`. |
| `src/visualisation/journey/journey-palette.ts` | A time gradient for eras (amber for the 1700s through magenta to cyan for now), lighter shades by depth, and one colour per transformation. |
| `src/visualisation/journey/label-sprite.ts` | Cached canvas-texture text labels, with disposal. |
| `tests/journey-graph.test.ts` | Graph, ancestry, disclosure rules, view freshness, cross-links and palette. |

## How the layers unfold

- No focus: the 30 era-shifters are shown.
- Focusing a node reveals the children of that node and of each of its ancestors, so the whole path down to a trace stays visible with each level's siblings.
- Clicking empty space moves the focus up one layer.
- Transformation links appear only when both of their ends are visible.

## Pulses

One `createPulseScheduler` (from Phase 01) drives every visible transformation link, advanced on each animation frame. All synchronisation links share a single Kuramoto population. Pulses stop when the user prefers reduced motion, and the camera then moves without animating.

## Verification

- `bun run typecheck`: passes.
- `bun test`: 99 tests pass.
- Checked in headless Chrome as part of Phase 04 (screenshots are in that phase's notes).
