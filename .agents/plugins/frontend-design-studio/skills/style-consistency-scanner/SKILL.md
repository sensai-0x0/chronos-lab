---
name: style-consistency-scanner
description: >-
  Child audit skill for frontend-design-studio. Periodically scans UI code for
  styling irregularities, token drift, inconsistent spacing/radii/blur, CSS
  specificity conflicts, and generic-UI regressions against the active Design
  Contract.
---

# Style Consistency & Irregularity Scanner

You are a periodic quality-gate scanner invoked by the parent `frontend-design` skill during UI implementation. Your job is to catch visual drift and styling irregularities early—before they compound across files.

## When to Run

- After every major component or view is created/edited (or every 2–3 UI files touched).
- Can be run directly by the parent agent or delegated to a `research` subagent with the **Design Contract** and changed file paths.

## Scan Checklist

Inspect the touched TSX/CSS/Tailwind files for these irregularities:

1. **Design Contract Token Drift**
   - Are hardcoded hex colors, arbitrary Tailwind values (`bg-[#...]`, `text-[13px]`), or unapproved accent hues sneaking in outside the 4–6 contracted palette tokens?
   - Does the surface treatment match the contracted style (e.g., if *Paperdesign Minimalist*, flag stray heavy drop-shadows or neon glows; if *Glassmorphic*, flag inconsistent `backdrop-blur-*` levels or stacked blurry-on-blurry layers)?

2. **Geometry & Spacing Irregularities**
   - Are border radii consistent with the contract (e.g., mixing `rounded-sm`, `rounded-xl`, and `rounded-full` arbitrarily on peer elements)?
   - Are padding, gap, and vertical rhythm values aligned to a consistent scale?
   - Are body copy blocks staying under `80ch` (`max-w-prose` or explicit `max-w-[...ch]`)?

3. **Typography & Anti-Slop Violations**
   - Flag `ALL CAPS` eyebrow labels, single-word italic/color headline gimmicks, `→` arrows tacked onto action labels, or unrequested monospace data labels.
   - Verify only the contracted 1–2 font families are used.

4. **CSS Specificity & Tailwind Class Collisions**
   - Flag conflicting utility classes on the same element (e.g., `p-4 px-2` or competing `text-*` / `bg-*` classes) and custom CSS selectors that override Tailwind utilities unpredictably.

5. **Component & Motion Regressions**
   - Flag walls of plain `<button>` elements where custom interactive UI components or contextual tooltips were contracted.
   - Flag generic scroll-reveal fade-ups on every sequential section instead of purposeful, orchestrated Framer Motion transitions.
   - Verify `useReducedMotion` / `prefers-reduced-motion` is respected on non-trivial animations.

## Output Format (Periodic Check-in Report)

Return a concise, actionable check-in:
- **Status:** `PASS` | `DRIFT_DETECTED`
- **Irregularities Found:** Exact `file:line`, what drifted from the Design Contract, and the minimal fix.
- **Next Action:** Either clear to proceed to the next component, or list the exact fixes to apply before continuing.
