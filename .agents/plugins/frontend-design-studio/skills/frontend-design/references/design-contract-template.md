# Design Contract Template

Complete this contract immediately after the user's style interview and before writing any UI code. Every child skill and the final parent review will grade implementation against these exact decisions.

```markdown
## Design Contract

- **Subject & Primary Job:** <What this product/screen does and who it is for>
- **Visual Style:** <e.g., Kinetic Blank Canvas / Paperdesign Minimalist / Glassmorphic Spatial / Technical Instrument>
- **Canvas & Motion Mode:** <e.g., Living Blank Canvas (Framer Motion orchestrated reveal) / Restrained / High-Energy>
- **Color Palette (4–6 Named Hex Tokens):**
  - `--bg-canvas`: `#...`
  - `--surface-primary`: `#...`
  - `--text-primary`: `#...`
  - `--text-muted`: `#...`
  - `--accent-primary`: `#...`
  - `--border-hairline`: `#...`
- **Typography:**
  - Display / Headline: `<Font Family, weight, tracking>`
  - Body / UI: `<Font Family, line-height, <80ch max-width>`
- **Surface & Geometry Rules:**
  - Border radius: `<e.g., 0px / 8px / 16px — strictly consistent>`
  - Elevation / Blur: `<e.g., flat 1px hairlines OR backdrop-blur-md bg-white/10>`
- **Layout Concept & Alignment:**
  - Alignment: `<left / center / asymmetric split>`
  - ASCII Wireframe:
    ```text
    [ ... ]
    ```
- **Custom Component & Tooltip Commitments:**
  - Replace generic buttons with: `<e.g., morphing pills, scrubbable dials, radial/dock triggers>`
  - Tooltip strategy: `<e.g., Framer Motion spring-animated contextual hints with keyboard/aria support>`
- **Explicit Anti-Patterns Forbidden:**
  - No generic SaaS card grids, no random purple gradients, no `ALL CAPS` eyebrow clutter, no `→` appended to every action, no generic fade-up on every scroll section.
```
