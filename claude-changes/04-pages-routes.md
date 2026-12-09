# Phase 04 — Page, controls and route

Branch: `feat/claude-04-pages-routes` (from `feat/claude-03-graph-renderer`)

This is the only phase that edits existing files: `src/App.tsx` (2 lines) and `src/components/TopNav.tsx` (2 lines).

## Breaking changes

### 1. `/journey` URLs now open a new page

`App.tsx` adds `<Route path="/journey/:nodeId?" component={MotifJourneyPage} />` before the catch-all route. Before this change, `/journey` and anything under it fell through to `HomePage`. Any existing link to a `/journey…` URL now lands on the journey instead.

### 2. The nav bar gains a fifth tab and overflows further on phones

A "Journey" tab sits between Memory Lab and Visual Math, and the bar widens by 79 px. At a 390 px viewport the bar's contents were already 37 px wider than the bar (393 of 356 px); with the new tab they are 116 px wider (472 px), so the Vision tab is pushed off screen. A fix is proposed below but not applied, because it changes your layout.

![Nav at 390 px](images/nav-overflow-390px.png)

### 3. Nav highlighting now matches sub-paths

The active test changes from an exact match to: exact match, **or** the location starts with `href + "/"` (except for Home). This is needed so the Journey tab stays lit on `/journey/<node>`. No existing route has sub-paths, so current behaviour is unchanged, but a future `/lab/...` route would highlight Memory Lab.

## Other effects (not breaking)

- **Bundle size**: the main chunk grows from 2,157 kB to 2,189 kB minified (603 kB to 613 kB gzip). The build already warned about chunks over 500 kB before this change.
- **Network**: the journey page fetches `/data/motif-journey.json` (291 kB, 49 kB gzip) and loads images from `commons.wikimedia.org`. Any future Content-Security-Policy would need to allow that host (and `upload.wikimedia.org`, where it redirects) in `img-src`. The repo has no CSP today.
- **Unknown node ids** in the URL (e.g. `/journey/not-a-node`) show the overview rather than an error.

## What was added

All files are under `graphical-memory/`.

| File | Purpose |
| --- | --- |
| `src/pages/MotifJourneyPage.tsx` | The page. The URL holds the focus (`/journey/<node-id>`), so every node can be linked and the browser's back button steps back through the journey. It also handles loading and error states, Esc (clear the filter, then go up a layer), the telemetry chip and the dock toggle, following the Memory Lab layout. |
| `src/controls/MotifInspector.tsx` | The reading panel. With no focus it lists the 30 era-shifters; with a focus it shows the path, layer, year, place and kind, the summary, a credited image, the children, and every transformation link with its relationship text. Everything is keyboard-reachable. |
| `src/controls/TransformationLegend.tsx` | The nine transformations with link counts. Selecting one isolates its links and reveals its description, equation and motion; for synchronisation it also shows live Kuramoto coherence. |

## Screenshots

These were taken in headless Chrome with software WebGL. Commons images and Google Fonts can't load in that sandbox, so the image slot shows its caption text instead.

Overview, with the time arc rising from 1738 (amber) to 2019 (cyan):

![Overview](images/journey-overview.png)

An era-shifter in focus, its motifs unfolded and its transformation links explained:

![Era focus](images/journey-era-focus.png)

A trace in focus, with the full path kept visible:

![Trace focus](images/journey-trace-focus.png)

The legend isolating attractor links:

![Legend filter](images/journey-legend-filter.png)

## Proposed improvements (not applied — your approval needed)

1. **Nav overflow on phones.** Let the link row scroll sideways (`overflow-x-auto` with hidden scrollbars) or collapse it into a menu below about 480 px. This already affected the four-tab bar.
2. **Force-graph tooltips are unstyled.** `MemoryGraph3D` and `MemoryMap2D` emit `<div class="tooltip">`, but `styles.css` defines no `.tooltip` rule. The journey renderer uses inline styles to avoid this; adding a `.tooltip` rule would fix the Memory Lab tooltips too.
3. **Code-split the 3D routes.** Loading `MemoryLabPage` and `MotifJourneyPage` with `React.lazy` would take three.js and the force-graph libraries out of the initial bundle for Home, Visual Math and Vision.
4. **More synchronisation links in the content.** Only one link (Nancarrow → Reich) uses synchronisation, so its shared Kuramoto population has a single oscillator. Two candidates: Maelzel's metronome → Nancarrow's tempo canons, and Charanjit Singh's DIN-synced machines → live-coding clocks.

## Verification

- `bun run typecheck`: passes.
- `bun test`: 99 tests pass.
- `bun run build`: succeeds, with the same large-chunk warning as before.
- Headless Chrome:
  - `/journey` and `/journey/<id>` render.
  - Clicking an era-shifter in the panel changes the URL, and Esc returns to `/journey`.
  - The legend filter isolates links.
  - `/lab`, `/` and `/vision` still load.
  - The app logs no errors, apart from the blocked Google Fonts request.
