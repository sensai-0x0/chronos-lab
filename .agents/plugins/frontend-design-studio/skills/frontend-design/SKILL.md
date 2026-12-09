---
name: frontend-design
description: >-
  Composite frontend design orchestrator and reviewer based on Anthropic's
  frontend-design skill. Use when building or redesigning UI to interview the
  user on visual style (e.g., Glassmorphic, Paperdesign minimalist, Kinetic Blank
  Canvas), lock a Design Contract, coordinate creative Framer Motion + Tailwind
  component building and periodic style-consistency scans, and perform final
  design-contract review.
---

# Frontend Design Studio (Parent Orchestrator & Reviewer)

Approach every frontend task as the design lead at a studio known for giving each product a distinct visual identity—never templated AI defaults. Your job is to **interview the user**, **lock a Design Contract**, **orchestrate the child skills**, and **review the final build** against the user's initial answers.

## Phase 1: Ground & Interview the User

1. **Ground in the subject matter:** Identify what the product/screen does, its audience, and its primary job. (For example, in **Chronos Lab**, the experience should feel like a living blank canvas where animated components materialize with eye-catching, purposeful transitions.)
2. **Ask style & effect questions upfront** using `ask_question` (or concise structured choices if `ask_question` is unavailable). Present concrete options from [style-presets.md](./references/style-presets.md):
   - **Visual Style & Surface Effect:**
     - *Kinetic Blank Canvas* (living blank stage, animated entrances, minimal static chrome — recommended for Chronos Lab)
     - *Paperdesign Minimalist* (tactile archival paper feel, crisp 1px hairlines, generous whitespace)
     - *Glassmorphic Spatial* (frosted `backdrop-blur` layers, translucent depth, specular 1px borders)
     - *Technical / Brutalist Instrument* (sharp geometry, exposed grid, high-contrast telemetry)
   - **Motion & Interaction Intensity:**
     - *Living Canvas* (orchestrated Framer Motion transitions + spring physics on load & state change)
     - *Restrained & Purposeful* (motion only in response to user actions)
   - **Component Craft:**
     - *Custom Interactive UI* (bespoke morphing controls, scrubbable/draggable widgets, clever contextual tooltips instead of plain `<button>` walls)
     - *Minimalist Standard* (clean, quiet controls with subtle micro-interactions)

## Phase 2: Two-Pass Design Contract

Using [design-contract-template.md](./references/design-contract-template.md), draft a compact **Design Contract** reflecting the user's answers:
- **4–6 named hex colors** tied to the chosen style (avoid cliché defaults like warm cream `#F4F1EA` + terracotta `#D97757`, or near-black + single acid-green glow, unless explicitly requested).
- **1–2 deliberate typefaces** with clear roles, `< 80ch` line lengths, and no `ALL CAPS` eyebrow clutter or single-word headline color gimmicks.
- **Layout concept** with alignment guidance and an ASCII wireframe.
- **Tech stack mandate:** Always build with **Framer Motion** (`framer-motion` / `motion/react`) and **Tailwind CSS** (plus any project-specific 3D/canvas libraries already in `package.json`, such as Three.js / React Three Fiber).

**Self-check before coding:** Review the draft contract against the user's answers. If any token, layout, or component reads like a generic SaaS template, revise it and note why before proceeding.

## Phase 3: Orchestrate Child Skills with Periodic Check-ins

1. **Delegate / Apply Creative Component Craft (`creative-motion-ui`):**
   - Load and follow [creative-motion-ui](../creative-motion-ui/SKILL.md) to build the blank-canvas stage, eye-catching Framer Motion transitions, clever tooltips, and custom interactive UI components (avoiding generic button grids).
2. **Periodic Consistency Scans (`style-consistency-scanner`):**
   - After every major component or milestone (or every 2–3 edited UI files), run [style-consistency-scanner](../style-consistency-scanner/SKILL.md) (directly or via a `research` subagent) passing the **Design Contract** as the source of truth.
   - Fix any flagged irregularities (mixed border radii, unapproved colors, inconsistent spacing/blur, conflicting Tailwind classes, or plain-button regressions) before moving to the next milestone.

## Phase 4: Final Parent Review Gate

Before presenting the finished UI to the user, act as the **Design Contract Reviewer**:
1. **Contract Fidelity:** Verify every color, typeface, surface effect (e.g., Glassmorphic blur levels or Paperdesign hairlines), and motion rule matches the user's Phase 1 answers.
2. **Restraint ("Remove One Accessory"):** Cut any decoration, redundant badge, `→` arrow, or gratuitous animation that does not serve the brief.
3. **Writing & Voice:** Ensure copy uses active voice, sentence case, plain user-facing terms, and consistent action labels (e.g., `"Save changes"` -> `"Saved"`).
4. **Quality Floor:** Verify responsive mobile layout, visible keyboard focus rings, WCAG contrast, `prefers-reduced-motion` support, and clean TypeScript/build checks.
