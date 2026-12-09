# Style & Effect Presets

Use these presets during the initial style interview to help the user choose a cohesive aesthetic direction, then lock the exact tokens into the Design Contract.

## 1. Kinetic Blank Canvas (Recommended for Chronos Lab)
- **Feel:** An uncluttered, living canvas where animated components materialize and respond with eye-catching, purposeful transitions.
- **Surfaces:** Deep neutral or crisp void canvas (`#09090B` or `#FAFAFA`), minimal static chrome, spatial breathing room.
- **Motion:** Orchestrated Framer Motion `AnimatePresence` / `layoutId` / spring physics (`stiffness: 320, damping: 28`), staggered reveals only on purposeful entry.
- **Components:** Floating interactive nodes, magnetic/morphing controls, contextual hover/focus tooltips instead of dense static toolbars.

## 2. Paperdesign Minimalist
- **Feel:** Tactile, calm, editorial paper-inspired minimalism with crisp hairlines and generous whitespace.
- **Surfaces:** Warm or cool archival paper tones (avoiding generic `#F4F1EA` + `#D97757` AI-slop pairings), subtle `1px` borders, zero or razor-thin elevation.
- **Typography:** High-craft serif or humanist sans with strict `< 80ch` line lengths and deliberate scale contrast.
- **Components:** Tactile tabs, inline expandable drawers, quiet segmented controls, understated micro-tooltips.

## 3. Glassmorphic Spatial
- **Feel:** Layered translucent depth with frosted glass panels floating over an atmospheric or interactive backdrop.
- **Surfaces:** `backdrop-blur-md` / `backdrop-blur-xl`, low-opacity fills (`bg-white/10` or `bg-zinc-900/50`), crisp `1px` specular top/left highlight borders (`border-white/15`).
- **Discipline:** Limit glass layers to 2–3 z-levels so text contrast stays WCAG AA compliant; never stack blurry cards inside blurry cards.

## 4. Technical / Brutalist Instrument
- **Feel:** Precision lab instrument—sharp geometry, exposed grid structure, high-contrast status indicators.
- **Surfaces:** Flat matte surfaces, `1px` structural dividers, zero soft drop-shadows, intentional `0px` or `2px` radii.
- **Components:** Scrubbable numeric dials, keyboard-first command palettes, live telemetry tooltips, tactile toggle switches.
