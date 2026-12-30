# Design System Specification — Utility Lab (`browser-utility-platform`)

> **Notice:** `Utility Lab` is an internal codename only, not the final public brand. All brand tokens and copy live in `src/config/site.config.ts` and `src/styles/global.css`.

## 1. Visual Direction
**Hybrid B + A:** *Modern Utility Workshop* inside interactive tool workspaces (neutral matte stage, crisp `1px` borders, `tabular-nums` data readouts, tactile compact controls) paired with *Technical Editorial* hierarchy across the homepage, category indexes, and `/guides/`.

## 2. Color Tokens (Studio Slate & Deep Teal — Light + Dark)
- **Light Surfaces:** Canvas `#f8fafc`, Elevated Stage `#ffffff`, Subtle Well `#f1f5f9`, Hairline Border `#e2e8f0`, Control Border `#cbd5e1`.
- **Light Ink:** Primary `#0f172a`, Secondary `#475569` (WCAG AA compliant).
- **Dark Surfaces:** Canvas `#0b0f14`, Elevated Stage `#121821`, Subtle Well `#1b2430`, Hairline Border `#1e293b`, Control Border `#2d3b4e`.
- **Dark Ink:** Primary `#f1f5f9`, Secondary `#94a3b8` (WCAG AA compliant).
- **Accent:** Deep Teal `#0f766e` (button bg with `#ffffff` ink >= 5.4:1 contrast), Hover `#115e59`, Interactive Text Accent (`#0f766e` light / `#2dd4bf` dark).
- **Semantic:** Success `#059669` / `#34d399`, Warning `#b45309` / `#fbbf24`, Danger `#be123c` / `#fb7185`.

## 3. Typography
- **UI & Headings:** `IBM Plex Sans` (self-hosted via `@fontsource/ibm-plex-sans`, weights 400, 500, 600, 700).
- **Technical / Metrics / Extensions:** `JetBrains Mono` (self-hosted via `@fontsource/jetbrains-mono`, weights 400, 500) with `font-variant-numeric: tabular-nums`.
- **Strict Rule:** Zero external `fonts.googleapis.com` requests.

## 4. Anti-Slop Guardrails (Mandatory)
1. **No** purple/blue gradients, radial hero glows, gradient text, or `backdrop-filter` glassmorphism cards.
2. **No** decorative blobs, floating badges, emoji UI icons, fake testimonials, or fabricated stats.
3. **No** uniform `rounded-3xl` bento grids or 3-column filler feature cards. Use `6px` (`--radius-sm`) for controls and `8px` (`--radius-md`) for panels.
4. **No** `Inter` or `Poppins`.
5. Every interactive tool page uses an archetype-specific layout tailored to its task.
6. Every layout must pass inspection at `375px`, `768px`, `1024px`, and `1440px` with zero horizontal overflow and zero `@axe-core/playwright` violations.
