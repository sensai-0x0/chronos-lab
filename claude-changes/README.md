# Claude changes: Motif Journey

A record of the changes Claude made to add the Motif Journey knowledge graph to `graphical-memory`, with breaking changes listed first in each phase.

Each phase is its own branch, stacked in order on `feat/claude`. Merge them in this order:

| Phase | Branch | Breaking changes |
| --- | --- | --- |
| [01 — Mathematics](01-mathematics.md) | `feat/claude-01-mathematics` | None |
| [02 — Content](02-content.md) | `feat/claude-02-content` | None |
| [03 — Graph model and renderer](03-graph-renderer.md) | `feat/claude-03-graph-renderer` | None |
| [04 — Page, controls and route](04-pages-routes.md) | `feat/claude-04-pages-routes` | 3: `/journey` URLs now open the new page; the nav gains a tab and overflows further on phones; nav highlighting matches sub-paths |

Only Phase 04 edits existing files, and only `src/App.tsx` and `src/components/TopNav.tsx`. Proposed improvements to existing code are listed at the end of the Phase 04 notes and have not been applied.

![Motif Journey overview](images/journey-overview.png)
