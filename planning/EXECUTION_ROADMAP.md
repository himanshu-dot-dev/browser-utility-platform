# Execution Roadmap (Post-Approval Implementation Plan)

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Status:** Ready for execution **only after user explicitly approves the Master Plan**. Do not start these milestones during the discovery phase.

---

## Milestone 1: Project Foundation & Central Config
- Initialize Astro (`output: 'static'`) with TypeScript (strict), Tailwind CSS, React integration, and `@astrojs/sitemap`.
- Create `src/config/site.config.ts` centralizing internal codename (`Utility Lab`), configurable `PUBLIC_SITE_URL` (`browser-utility-lab-preview.pages.dev` default), canonical/sitemap helpers, and preview `noindex` toggle.
- Configure `public/_headers` (Cloudflare Pages `X-Robots-Tag: noindex` for `.pages.dev` previews) and environment-aware `robots.txt`.
- Add dependency license audit script blocking `GPL`/`AGPL`/`CC-BY-NC` packages.

## Milestone 2: Design System, Anti-Slop Rules & Core UX Patterns
- Install approved design skills (`Impeccable`, Vercel `web-design-guidelines`) and enable `Chrome DevTools MCP` (per [DESIGN_TOOLKIT.md](file:///c:/Users/hs521/Desktop/Devlopment/browser-utility-platform/planning/DESIGN_TOOLKIT.md)).
- Establish `DESIGN.md` and Tailwind semantic CSS tokens (approved palette/typography pairing, `tabular-nums`, `1px` structural borders, `4px` spacing grid, dark/light mode contrast >= 4.5:1).
- Build accessible UI primitives (`React Aria`/`Base UI`), `Lucide`/`Tabler` SVG icons (zero UI emojis), file dropzone, batch queue list, progress bars, error banners, and task-specific tool archetypes.
- Build standardized `ToolLayout` skeleton with reserved-height slots for future AdSense compliance (`CLS <= 0.1`, safe buffers away from interactive buttons).
- Configure self-hosted `.woff2` / system typography (zero external Google Fonts requests).

## Milestone 3: Static Website Structure & Registry
- Build `src/registry/categories.ts` and `src/registry/tools.ts` with `live | beta | planned` gating so unpublished routes are never emitted or added to sitemap.
- Create homepage, `/image-tools/`, `/privacy-tools/`, `/pdf-tools/`, `/guides/`, and mandatory trust pages (`/about/`, `/privacy/`, `/terms/`, `/contact/`).
- Implement `BreadcrumbList` and `WebApplication` JSON-LD components.

## Milestone 4: Browser Processing Engine Foundation
- Build `ProcessingManager.ts` (worker pool, mobile sequential throttling, `Transferable` buffer passing, hard `worker.terminate()` cancellation, `ObjectURL` registry cleanup).
- Implement browser capability detection (`OffscreenCanvas`, `WebAssembly`, canvas pixel ceiling guards) and `archive.worker.ts` (`fflate` streaming ZIP).
- Validate `@cantoo/pdf-lib` vs `qpdf-wasm` AES-256 handling and JPEG lossless EXIF segment stripping on real mobile/camera test files.

## Milestone 5: MVP Tools Implementation (15 Tools + Pipeline)
- **Sprint 5A (Image & Privacy Core):** Image Compressor (with visual diff slider + batch ZIP), Image Resizer, Image Converter (`@jsquash/*`), EXIF Viewer (`exifr`), EXIF & GPS Remover.
- **Sprint 5B (Extended Image & Bridge):** Image Cropper, Image Rotator & Flipper, SVG to PNG, Image to PDF, and the chained *Image Privacy & Web Prep Pipeline*.
- **Sprint 5C (Core PDF Workshop):** PDF Metadata Viewer & Remover, PDF Merger, PDF Splitter & Page Extractor, PDF Page Organizer (lazy `PDF.js` thumbnail grid), PDF to Image, PDF Password Protector & Unlocker.

## Milestone 6: Testing, Visual Critique & Mobile Stress QA
- **4-Viewport Screenshot & Visual Critique:** Inspect every page archetype at **`375px`, `768px`, `1024px`, and `1440px`** using Antigravity `browser` subagent + `Impeccable` (`critique`/`audit`/`polish`) + Playwright `toHaveScreenshot()`.
- **Accessibility & Guidelines Audit:** Run `Vercel web-design-guidelines`, `@axe-core/playwright` (zero WCAG 2.1/2.2 AA violations), and full keyboard-only (`Tab`/`Enter`/`Esc`) testing.
- **Cross-browser & Memory Stress QA:** Chrome/Edge (Desktop & Android), Firefox, Safari (macOS & iOS); 20+ high-res photos batch on mobile, 100-page PDF lazy thumbnails, corrupted/encrypted PDF errors, mid-job cancel + repeat runs.
- **Chrome DevTools MCP Verification:** Confirm zero file-upload network requests across all 15 tools and verify `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`.

## Milestone 7: SEO & Content Preparation
- Write unique, people-first documentation, format tables, honest limitations, and FAQs for all 15 live MVP tools.
- Author Month-1 launch guides (JPEG vs WebP vs AVIF; Remove GPS/EXIF; Verify Zero-Upload Browser Processing).
- Run Lighthouse & Rich Results Test (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`, valid `BreadcrumbList` & `WebApplication` JSON-LD).

## Milestone 8: Preview Deployment (`browser-utility-lab-preview`)
- Connect GitHub `browser-utility-platform` to Cloudflare Pages project `browser-utility-lab-preview`.
- Verify `X-Robots-Tag: noindex` response header on `browser-utility-lab-preview.pages.dev` and confirm zero broken links or WASM MIME-type issues.

## Milestone 9: Brand Finalization & Public Launch
- Complete trademark & `.com` domain research -> purchase final `.com` domain on Hostinger -> connect Cloudflare DNS & custom domain in Cloudflare Pages.
- Update `site.config.ts` with final brand name and domain -> verify canonical URLs, `robots.txt`, and `sitemap-index.xml` -> submit sitemap to Google Search Console.

## Milestone 10: Post-Launch Iteration & Monetization Prep
- Monitor Search Console indexing & CrUX Core Web Vitals; publish Month 2–3 guides + Phase 1.5 format-pair pages.
- Execute Phase 2 roadmap (`qpdf-wasm` PDF Compressor, Developer Tools, Dev/Doc utilities) and complete AdSense + CMP readiness checklist when organic traction matures.
