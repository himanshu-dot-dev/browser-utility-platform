# Design Toolkit, Skills & Visual Verification Plan

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Research & Verification Date:** 2026-12-30  
**Target Agent Environment:** Google Antigravity + Astro + TypeScript + Tailwind CSS + React Islands

> **Planning-Only Notice:** Nothing in this document has been installed or executed yet. All installation commands are documented for post-approval setup.

---

## 1. How Antigravity Loads Skills & Plugins (Verified Locally)

Per Antigravity's built-in customization guide (`agy-customizations`), Antigravity discovers project-specific customizations automatically from:
- **Workspace Skills:** `.agents/skills/<skill-name>/SKILL.md` (or `.agent/skills/...`, plus `.agents/rules/*.md`, `AGENTS.md`, `GEMINI.md`)
- **Global Skills / Plugins:** `~/.gemini/config/` (plus installed Marketplace plugins)
- **Precedence:** Workspace project customizations override global discovery and built-in skills. Skills use **progressive disclosure** (only name + description load initially; full instructions load on demand).

---

## 2. Detailed Evaluation of Design Skills, MCPs & Testing Tools

### 2.1 Agent Design Skills

#### A. **Impeccable** (`https://github.com/pbakaus/impeccable`)
- **What it does:** Open-source design-director skill system built by Paul Bakaus (evolving from Anthropic's `frontend-design` skill). Establishes explicit `PRODUCT.md` / `DESIGN.md` context and provides structured design-steering & audit commands (`shape`, `init`, `critique`, `audit`, `polish`, `distill`, `clarify`, `typeset`, `layout`, `optimize`, `harden`) plus a static "AI slop detector" script.
- **Does it genuinely improve design vs. just generate code?** **Genuinely improves design quality.** Its `critique` (UX heuristics), `audit` (20-point a11y/perf/responsive check), `distill`, and deterministic anti-slop rules directly target the exact failure modes we want to eliminate.
- **Compatibility:** Explicitly supports **Google Antigravity** (`npx skills add https://github.com/pbakaus/impeccable -a antigravity`), works cleanly with **Astro + TypeScript + Tailwind** because it guides design decisions and audits code rather than locking you into a React SaaS template.
- **License, Dependencies & Limitations:** Core skill pack is **Apache-2.0** (free, open-source). Requires Node/`npx` only at skill install time; zero runtime dependencies in your app. *Limitation:* Advanced *Impeccable Pro* ecosystem features are gated/commercial, and static rules still require real browser screenshot inspection to catch rendered layout bugs.

#### B. **UI UX Pro Max** (`https://github.com/nextlevelbuilder/ui-ux-pro-max-skill`)
- **What it does:** Local Python BM25 search engine over curated CSV databases of UI styles, palettes, font pairings, UX rules, and stack-specific guides—including a dedicated `astro.csv` stack guide—outputting a structured `MASTER.md` design system specification before coding.
- **Does it genuinely improve design vs. just generate code?** **Mixed — useful for early token exploration, risky if left unconstrained.** It prevents random font/color guessing and understands Astro islands/View Transitions, *but* its database includes trendy SaaS tropes (Bento grids, Glassmorphism, vibrant gradients) that can re-introduce AI slop unless strictly filtered by anti-slop rules.
- **Compatibility:** Supports Antigravity, Astro (`astro.csv`), and TypeScript.
- **License, Dependencies & Limitations:** **MIT License**. Requires **Python 3.x** installed on PATH to run `search.py`. *Security/hygiene note:* Do not enable unverified optional third-party external API extensions; stick to the local offline CSV search only.

#### C. **Anthropic `frontend-design`** (`https://github.com/anthropics/skills` -> `frontend-design`)
- **What it does:** Instruction-only `SKILL.md` prompting intentional typography, color restraint, and anti-template layouts.
- **Assessment:** **Apache-2.0** (for example instruction skills in the repo), zero dependencies, Antigravity-compatible via `.agents/skills/`. However, **Impeccable already subsumes and expands this skill** with structured `audit`/`critique`/`polish` workflows—making standalone `frontend-design` redundant if Impeccable is installed.

#### D. **Vercel Labs `web-design-guidelines`** (`https://github.com/vercel-labs/agent-skills`)
- **What it does:** **MIT-licensed** static review skill checking 100+ web interface rules (accessibility, focus rings, keyboard behavior, form labels, typography, layout hygiene) and reporting `file:line` issues.
- **Assessment:** Very lightweight, zero runtime deps, Antigravity-compatible (`npx skills add`), Astro/TS friendly. Great as a **pre-commit code-level UI hygiene pass** alongside Impeccable's `audit`, though it does not inspect rendered pixels.

---

### 2.2 Design Reference, MCP & Visual Inspection Tools

#### E. **Mobbin Plugin & MCP** (`antigravity-plugins-partners/plugin/mobbin` — **Already Installed**)
- **What it does:** Searches 600,000+ real shipped web/mobile screens, flows, and sections (`search_screens`, `search_flows`, `search_sections`) and includes a `redesign-screen` skill that adapts patterns *within our own design system* (paired with `plain-writing`).
- **Role & Limitations:** Best used during UI pattern research (dropzones, batch queues, settings drawers, empty/error states). Paid Mobbin plan/account governs full MCP access; never use it to clone a single competitor.

#### F. **Playwright MCP** (**Already Installed**) + **Playwright Test (`toHaveScreenshot`)** + **`@axe-core/playwright`**
- **What it does:**
  - *Playwright MCP:* Lets Antigravity interact with live pages, click/upload files, read DOM/console logs, and take screenshots.
  - *Playwright Test + `@axe-core/playwright` (devDependencies later in Milestone 6):* Runs deterministic automated tests across **375px, 768px, 1024px, 1440px**, executes `AxeBuilder` WCAG 2.1/2.2 AA accessibility scans, and captures `toHaveScreenshot()` visual regression baselines.
- **License:** Apache-2.0 (`Playwright`), MPL-2.0 (`axe-core`). Zero production bundle cost.

#### G. **Chrome DevTools MCP** (`antigravity-plugins-official/plugin/chrome-devtools-plugin` / `ChromeDevTools/chrome-devtools-mcp`)
- **What it does:** Connects Antigravity directly to Chrome DevTools Protocol (CDP) to inspect live computed CSS styles, accessibility trees, Core Web Vitals traces (LCP/INP/CLS), console errors, and **verify zero file-upload network requests** during browser processing!
- **Assessment:** **High-value addition** for Milestones 5–7 (debugging CSS layout shifts, verifying `0 bytes uploaded` in Network trace, and measuring real INP/CLS).

#### H. **Antigravity Built-in `browser` Subagent** (**Already Available**)
- **What it does:** Built-in Chrome DevTools visual browsing agent that navigates live `localhost` / preview URLs, interacts with UI controls, and inspects rendered visual UI state across screen sizes without extra installation.

#### I. **UI Component & Icon Primitives (Implementation Layer)**
- **Unstyled Accessible Primitives (`React Aria Components` or `Base UI` — MIT):** Recommended *only* inside React tool islands for complex interactive widgets (modals, popovers, selects, sliders, tabs) so keyboard navigation, ARIA roles, and focus traps work reliably without inheriting opinionated SaaS styling.
- **Icons (`Lucide` or `Tabler Icons` — ISC/MIT, tree-shaken SVGs):** Consistent `1.5px` stroke icons; strictly avoid UI emojis.

#### J. **Marketplace Tools Evaluated as Optional / Unnecessary**
- **Stitch Design (`antigravity-plugins-official/plugin/stitch`):** Optional if you want quick interactive canvas prototyping before Astro implementation, but unnecessary if we design directly in clean wireframes -> Tailwind tokens.
- **Figma / Canva / Designkit / Subframe:** Unnecessary/redundant for MVP. We are not generating marketing decks or maintaining a Figma-to-Code pipeline, and permanent branding/logos are explicitly out of scope until the final `.com` brand is chosen.

---

## 3. Comprehensive Toolkit Comparison Matrix

| Tool / Skill | Category | Antigravity Ready? | Astro / TS Fit | License / Cost | Runtime Deps | Genuine Value vs. Hype | Recommendation |
|---|---|---|---|---|---|---|---|
| **Impeccable** (`pbakaus/impeccable`) | Anti-slop & Design Direction Skill | Yes | High (agnostic) | Apache-2.0 (Pro tiers exist) | None | **High** — enforces craft floor, `critique`, `audit`, slop checks | **Essential** |
| **Vercel `web-design-guidelines`** | UI & A11y Code Review Skill | Yes | High | MIT | None | **High** — fast `file:line` a11y & focus audit | **Essential** |
| **Playwright MCP + `@axe-core/playwright`** | Browser E2E, Visual & A11y QA | Yes (**Installed**) | High | Apache-2.0 / MPL-2.0 | Dev-only | **Essential** — deterministic 375–1440px screenshots + WCAG scans | **Essential** |
| **Chrome DevTools MCP** | Live CSS, Network & CWV Inspection | Yes (Marketplace) | High | Apache-2.0 | Chrome / Node | **High** — verifies zero uploads + computed styles + CWV traces | **Essential (Milestones 5–7)** |
| **Antigravity `browser` Subagent** | Live Visual UI Inspection | Built-in | High | Built-in | None | **High** — immediate visual critique of `localhost` builds | **Essential** |
| **Mobbin MCP** | Shipped UX Flow Reference | Yes (**Installed**) | Agnostic | Account/Plan-gated | None | **High (Research)** — real upload/settings/mobile patterns | **Essential (Research)** |
| **UI UX Pro Max** | Token & Stack Inspiration DB | Yes | High (`astro.csv`) | MIT | Python 3.x | **Medium** — good for `astro.csv` ideas, but risks Bento/slop if unfiltered | **Optional (Research Only)** |
| **Anthropic `frontend-design`** | Early Aesthetic Prompt Skill | Yes | High | Apache-2.0 | None | **Redundant** — largely superseded by Impeccable | **Skip (Use Impeccable)** |
| **React Aria / Base UI + Tailwind** | Accessible Unstyled Primitives | N/A (code lib) | High (React islands) | MIT / Apache-2.0 | Minimal island JS | **High** — zero-slop custom styling with bullet-proof a11y | **Essential (Impl)** |
| **Stitch / Subframe / Figma / Canva** | Visual Canvas / Marketing Design | Marketplace | Varies | Varies | External SaaS | **Low for MVP** — adds workflow overhead without solving tool UX | **Skip / Unnecessary** |

---

## 4. Recommended Minimal Toolkit Mapped by Project Stage

| Project Stage | Primary Tools Used | Purpose |
|---|---|---|
| **1. Initial Product & UX Research** | `Mobbin MCP` + competitor inspection | Study real file pickers, progress queues, empty states, mobile sheets |
| **2. Visual Direction Exploration** | `Impeccable` (`shape`/`init`) + (optionally `UI UX Pro Max` filtered) | Define `DESIGN.md` craft floor and test direction options without SaaS clichés |
| **3. Design System Creation** | `Tailwind CSS` semantic CSS variables + `Impeccable` rules | Build neutral palette, type scale, spacing, hairline borders, zero-slop tokens |
| **4. Homepage Planning** | `Impeccable` (`layout`, `distill`) + `Siteinspire` reference check | Ensure compact utility-first discovery, not generic SaaS marketing blocks |
| **5. Individual Tool-Page Design** | `Mobbin MCP` + Tool Archetype specs | Tailor unique layouts for Compressor vs PDF Merger vs JSON Formatter |
| **6. Frontend Implementation** | Astro + TypeScript + Tailwind + `React Aria`/`Base UI` + `Lucide` | Accessible islands with zero-JS static SEO shell |
| **7. Visual Refinement** | Antigravity `browser` subagent + `Impeccable` (`critique`, `polish`) | Real rendered screenshot critique at 375/768/1024/1440px |
| **8. Accessibility Testing** | `Vercel web-design-guidelines` + `@axe-core/playwright` + keyboard testing | Automated WCAG 2.1/2.2 AA scan + manual Tab/Esc/focus audit |
| **9. Final Quality Assurance** | `Chrome DevTools MCP` + `Playwright toHaveScreenshot()` + Lighthouse | Verify `LCP/INP/CLS`, zero network file uploads, zero horizontal overflow |

---

## 5. Post-Approval Installation Reference (Do Not Run Now)

Once you approve the design plan and transition into Milestone 1/2:
1. **Impeccable (workspace-scoped for Antigravity):**
   `npx skills add https://github.com/pbakaus/impeccable -a antigravity`
2. **Vercel Web Design Guidelines (workspace-scoped for Antigravity):**
   `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines -a antigravity`
3. **Chrome DevTools MCP:** Enable **Chrome DevTools** (`antigravity-plugins-official/plugin/chrome-devtools-plugin`) from the Antigravity Plugins Manager.
4. *(Optional only if desired for `astro.csv` reference)*: `nextlevelbuilder/ui-ux-pro-max-skill` (requires Python 3.x; keep anti-slop rules strictly higher priority).
