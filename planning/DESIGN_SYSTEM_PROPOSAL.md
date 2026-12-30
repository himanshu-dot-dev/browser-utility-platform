# Design System Proposal & Visual Direction Options

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Proposal Date:** 2026-12-30  
**Status:** Exploration & Comparison Only — **No final direction, color palette, or font is locked until your approval.**

---

## 1. Design Philosophy: Built Like a Precision Instrument

Utility Lab should feel like a **well-calibrated digital workbench**—confident, legible, fast, and calm. Because visitors spend 80% of their attention looking at *their own photos, PDFs, or code* inside the workspace, the interface chrome must step back visually while keeping controls crystal clear.

---

## 2. Three Candidate Design Directions (Comparison)

### Direction A: Technical Editorial
- **Visual Identity:** High-craft technical publication meets utility tool (inspired by modern engineering docs, Swiss editorial grids, and restrained print-like hierarchy). Warm off-white paper canvas, crisp `1px` rules, generous documentation typography below a sharp, bordered tool frame.
- **Typography Options:** Editorial display/prose pairing such as `Instrument Sans` or `IBM Plex Sans` + `JetBrains Mono` for metrics/extensions/code (with `Source Serif 4` optional *only* inside `/guides/` long-form articles).
- **Color Direction:** Warm neutral stone canvas (`#FAFAF9` / `#F5F5F4`), deep charcoal ink (`#18181B`), crisp structural borders (`#E4E4E7`), paired with one authoritative muted accent (e.g., Forest/Emerald `#0F766E` or Cobalt `#1D4ED8`).
- **Grid & Layout:** Asymmetric 12-column editorial grid; homepage pairs a crisp utility directory index with live search/quick-jump rather than decorative hero cards.
- **Strengths:** Feels unmistakably human-crafted and anti-slop; makes below-the-fold guides and documentation pleasant to read (great for AdSense & SEO trust).
- **Weaknesses:** Can feel slightly document-heavy if tool workspaces don't contrast sharply enough against the warm canvas.

### Direction B: Modern Utility Workshop *(Strongest Functional Fit)*
- **Visual Identity:** Inspired by precision desktop/web tools (Squoosh, Linear/Raycast utility discipline, modern camera/audio software)—neutral cool-slate studio surfaces where **the user's file preview sits on a neutral checkerboard/matte stage** flanked by tactile, compact control panels.
- **Typography Options:** `IBM Plex Sans` or `Geist` (crisp legibility at `13px–14px` control density) + `JetBrains Mono` (`tabular-nums` for byte deltas, pixel dimensions, percentages, page counts).
- **Color Direction:** Studio cool-neutral (`#FFFFFF` / `#F8FAFC` / `#F1F5F9`), deep slate ink (`#0F172A`), `1px` hairline borders (`#CBD5E1` / `#E2E8F0`), functional semantic accents (e.g., crisp Teal/Blue primary action + Emerald savings indicator + Amber warning + Rose error).
- **Grid & Layout:** Workspace-first modular panes (desktop side-by-side canvas + inspector rail; mobile stacked preview + bottom/inline control sheet). Homepage uses a compact, instant-filterable **Command/Tool Index** grouped by workflow.
- **Strengths:** Best ergonomics for complex MVP tools (Image Diff Slider, Cropper, PDF Page Grid, Chained Privacy Pipeline); neutral canvas never distorts color perception of user photos!
- **Weaknesses:** Must guard against looking overly clinical or developer-only for everyday consumers merging PDFs.

### Direction C: Minimalist Product Interface
- **Visual Identity:** Ultra-restrained, spacious consumer-first clarity (inspired by clean Swiss utility apps and stripped-back Smallpdf clarity without the upsell clutter).
- **Typography Options:** `Plus Jakarta Sans` (approachable open counters) or `DM Sans` + `JetBrains Mono` for numeric readouts.
- **Color Direction:** Pure white background (`#FFFFFF`), soft neutral gray containers (`#F4F4F5`), high-contrast near-black ink (`#111827`), single crisp brand accent (e.g., Indigo-free Deep Teal `#0D9488` or Warm Terracotta/Amber-Orange `#C2410C` / Deep Slate Blue `#2563EB`).
- **Grid & Layout:** Generous whitespace, centered single-column linear task flow (`Drop -> Adjust -> Download`), simple 2-column or list tool index on homepage.
- **Strengths:** Lowest cognitive load for non-technical users; very easy to make responsive on 375px mobile screens.
- **Weaknesses:** Single-column linear layouts are weaker for side-by-side image comparison, live JSON input/output, or multi-panel PDF page organizing.

### Side-by-Side Comparison

| Dimension | Direction A: Technical Editorial | Direction B: Modern Utility Workshop | Direction C: Minimalist Product Interface |
|---|---|---|---|
| **Best Audience Fit** | Readers + privacy-conscious researchers | Creators, power users, multi-step batchers | Everyday casual single-task visitors |
| **Anti-Slop Distinctiveness** | Very High | High | Moderate–High |
| **Workspace Ergonomics** | Moderate | **Highest** (neutral color-accurate stage) | High for simple tasks, weaker for multi-pane |
| **SEO & Guide Readability** | **Highest** | High | High |
| **Recommended Synthesis** | **Hybrid B + A:** *Utility Workshop* inside interactive tool workspaces + *Technical Editorial* typography & calm whitespace for homepage/guides |

---

## 3. Color Palette & Typography Alternatives (Pre-Branding)

> No brand color or font is finalized yet; below are evaluated system-ready options compliant with **WCAG 2.1/2.2 AA** (`>= 4.5:1` normal text, `>= 3:1` UI borders/focus rings).

### 3.1 Color Palette Alternatives (All Anti-Slop, Zero Purple/Neon Gradients)
1. **Option 1 — "Studio Slate & Deep Teal" (Privacy & Precision):**
   - Surfaces: `#FFFFFF` (stage), `#F8FAFC` (app bg), `#F1F5F9` (subtle well) | Dark mode: `#0B0F14`, `#121821`, `#1B2430`
   - Ink: `#0F172A` (primary), `#475569` (secondary — verified >7:1 on light) | Dark: `#F1F5F9` / `#94A3B8` (verified >4.5:1)
   - Primary Action Accent: Deep Teal `#0F766E` (hover `#115E59`) — calm, security/privacy-associated without cliché neon.
2. **Option 2 — "Warm Paper & Cobalt Ink" (Editorial Craft):**
   - Surfaces: `#FAFAF8`, `#F3F2EE`, `#FFFFFF` | Dark mode: `#111110`, `#191917`, `#222220`
   - Ink: `#18181B`, `#52525B`
   - Primary Action Accent: Precision Cobalt `#1D4ED8` — crisp software authority.
3. **Option 3 — "Graphite & Signal Amber/Emerald" (Industrial Utility):**
   - Surfaces: `#FAFAFA`, `#F4F4F5`, `#FFFFFF`
   - Ink: `#111111`, `#525252`
   - Primary Action Accent: Deep Forest `#15803D` or Graphite `#18181B` with Signal Emerald `#059669` reserved strictly for compression/privacy success states.

### 3.2 Typography Pairings (Zero Inter/Poppins Default)
All headings/UI use self-hosted `.woff2` (for privacy + zero external Google Fonts latency) or instant fallback system fonts, paired with `tabular-nums` on all metrics:
1. **`IBM Plex Sans` + `JetBrains Mono`:** Industrial engineering precision, unmatched legibility at small control sizes (`12px–14px`), distinct `0`/`O` and `1`/`l`/`I`.
2. **`Geist` + `JetBrains Mono`:** Crisp modern software clarity, high x-height, tight UI balance.
3. **`Plus Jakarta Sans` + `JetBrains Mono`:** Slightly warmer consumer accessibility while keeping technical data sharp.

---

## 4. Token Architecture & System Standards

### 4.1 Spacing, Radius & Border Philosophy
- **Spacing Scale (`4px` base):** `4, 8, 12, 16, 20, 24, 32, 48, 64, 96px`. Tighter intra-control spacing (`8px–12px`), generous inter-section breathing room (`48px–64px`).
- **Border System:** Crisp `1px solid var(--border-subtle)` structural boundaries instead of blurred drop shadows. Active/hover dropzones step up to `1px–2px dashed var(--accent)`. Focus rings strictly `2px solid var(--focus-ring)` with `2px` offset (`>= 3:1` contrast).
- **Radius System (Restrained, Not Bubble-Rounded):**
  - Inputs, buttons, small badges: `6px` (`rounded-md`)
  - Tool panels, dropzones, cards: `8px–10px` (`rounded-lg`) — never uniform `rounded-3xl` bubbles everywhere.
  - Status pills: `9999px` only when genuinely a compact status tag.
- **Dark Mode:** Semantic CSS custom properties (`--bg-canvas`, `--bg-surface`, `--text-primary`, `--text-muted`, `--border-default`) supporting `light` and `dark` via `prefers-color-scheme` + explicit user toggle. Watch dark mode muted-text trap (keep secondary text `>= 4.5:1` contrast).

### 4.2 Core Component & State Patterns
- **Buttons:** Primary (solid accent, white text), Secondary (subtle surface + `1px` border), Ghost (toolbar actions), Destructive (clear/delete page). Every button has explicit `:focus-visible`, `:disabled`, and loading spinner state.
- **Inputs & Sliders:** Visible `<label>`, live numeric readout in `tabular-nums`, keyboard arrow stepping, min `44x44px` touch targets on mobile.
- **File Dropzone:** Clear dashed boundary, native `<input type="file">` accessibility, drag-over highlight, accepted formats & device-safe size guidance right inside empty state, plus a compact *"Processed locally in your browser"* badge.
- **Batch Queue & Progress:** Per-file row showing thumbnail, filename, input size -> output size (`-62%`), deterministic progress bar, individual download, and **Cancel** button.
- **Loading / Empty / Error States:**
  - *Loading:* Show `"Initializing local WASM engine (~400 KB)..."` once on first run so users never think the page froze.
  - *Empty:* Actionable dropzone (never blank dead space).
  - *Error:* Specific, plain-English recovery advice (e.g., *"This PDF is password-protected. Unlock it first in PDF Password Unlocker."* or *"Image exceeds Safari's 16.7 MP canvas limit — enable auto-downscale to proceed."*).
- **Modals & Toasts:** Built on `React Aria` / `Base UI` with `Escape` close, focus trapping, and non-blocking bottom-right status toasts (`aria-live="polite"`).

### 4.3 Navigation & Homepage Structure (Non-Slop)
- **Top Header (Single Clean Bar):** Wordmark (configurable from `site.config.ts`) + concise Category Links (`Image Tools`, `Privacy Tools`, `PDF Tools`, `Guides`) + Theme Toggle. No bloated mega-menu clutter on MVP.
- **Homepage Composition:**
  1. Compact functional header: Clear H1 stating what the platform does + 1-line zero-upload guarantee + **Instant Tool Search / Filter Bar**.
  2. **Featured Chained Workflow Banner (1 compact row):** *"Image Privacy & Web Prep Pipeline: Strip EXIF -> Resize -> WebP -> Compress"*.
  3. **Categorized Tool Index:** Clean structured grid grouped by *Image*, *Privacy & Metadata*, and *PDF*, using concise 1-line utility descriptions and crisp SVG icons—no fake testimonial carousels or repetitive 3-column filler blocks.
  4. **How Local Verification Works + Selected Guides.**

---

## 5. Tool-Specific Interface Archetypes (No Cookie-Cutter Clones)

Shared tokens, chrome, and buttons stay identical—while the **workspace layout adapts to the task**:

| Tool Archetype | Example Tools | Primary Layout Composition | Key Prioritized Controls |
|---|---|---|---|
| **1. Visual Diff & Batch Studio** | Image Compressor, Image Converter | Left/Top: Interactive **Before/After Split Canvas** (on active item) + Batch Queue Strip; Right/Bottom: Compact Inspector Panel | Format selector, Quality slider (`tabular-nums`), EXIF strip toggle, ZIP download |
| **2. Interactive Canvas Editor** | Image Cropper, Image Rotator/Flipper | Centered neutral matte stage with **direct-manipulation crop handles**; slim top/bottom action toolbar | Aspect presets (`1:1`, `16:9`, `Free`), exact `W × H` px inputs, 90° rotate/flip buttons |
| **3. Privacy Inspection & Scrub Table** | EXIF Viewer, EXIF/GPS Remover, PDF Metadata Cleaner | Two-pane **Before vs. After Metadata Audit Table** (highlighting sensitive GPS/Device/Author fields in Amber before cleaning) | Tag category filter, "Remove All Metadata" CTA, "Verify Clean Output" badge, ZIP export |
| **4. Visual Page Grid Workbench** | PDF Merger, PDF Splitter/Extractor, PDF Page Organizer | Responsive **Thumbnail Card Grid** (`PDF.js` lazy thumbs) with drag-to-reorder handles, page numbers, and per-page rotate/delete/select checkboxes | Range parser input (`1-3, 6`), "Select Odd/Even", Merge/Split CTA, ZIP or single PDF output |
| **5. Linear Security & Export Form** | PDF Password Protect/Unlock, Image to PDF, SVG to PNG | Clean **2-column Split**: Left = file list/preview + order; Right = focused parameter form (password strength/mode, A4/Letter/margins, DPI scale) | Clear password visibility toggle, known-password policy note, instant download |
| **6. Split Code & Validation Workbench *(Phase 2)*** | JSON Formatter, Diff Checker, Regex, JWT | **Dual Side-by-Side Monospace Editor** (stacking on mobile) with inline line-numbered error gutter | Format / Minify / Copy / Download buttons, schema/JSON validation status bar |
| **7. Timeline & Media Trim Stage *(Phase 3)*** | Video to GIF, Audio Trimmer | **Media Player + Interactive In/Out Scrubber Timeline** above compact FPS/width/format controls | Start/End timecodes, FPS selector, estimated output warning, worker progress + Cancel |

---

## 6. Responsive Breakpoints & Iterative Visual Quality Process

### Target Breakpoints
- **`375px` (Mobile Portrait):** Single-column stacked workspace; sticky bottom action bar for Download/Process; minimum `44px` tap targets; zero horizontal overflow.
- **`768px` (Tablet):** 2-column tool cards; collapsible inspector drawer or stacked preview + 2-column control strip.
- **`1024px` (Small Laptop):** Split canvas + side inspector rail (`~320px`); comfortable multi-column PDF thumbnail grid.
- **`1440px` (Desktop):** Constrained max workspace width (`1280px–1360px`) so lines and panels never over-stretch; optional desktop sidebar ad zone safely separated from controls.

### Mandatory 12-Step Visual Quality Loop (Per Milestone / Tool Archetype)
1. Design planning & anti-slop check (`Impeccable` `shape` / `DESIGN.md`)
2. Layout wireframe proposal (matching tool archetype)
3. User design direction approval
4. Initial Astro + Tailwind + React island implementation
5. Automated `Impeccable audit` + `Vercel web-design-guidelines` code pass
6. Live browser render & screenshot capture via **Antigravity `browser` subagent** and **Playwright** at **`375px`, `768px`, `1024px`, `1440px`**
7. Visual critique (alignment, hierarchy, density, zero decorative clutter, real file preview legibility)
8. Typography refinement (`tabular-nums`, line-height, truncation on long filenames)
9. Spacing & dark/light contrast refinement (`>= 4.5:1` / `>= 3:1`)
10. Automated **`@axe-core/playwright`** + keyboard-only (`Tab`/`Enter`/`Esc`) accessibility pass
11. **`Chrome DevTools MCP`** check: verify `0` file-upload network calls + `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`
12. Playwright `toHaveScreenshot()` baseline lock & final visual sign-off before commit.
