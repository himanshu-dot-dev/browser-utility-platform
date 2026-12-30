# Decisions, Rejected Alternatives & Open Questions

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Last Updated:** 2026-12-30

---

## 1. Key Decisions Made

| ID | Decision | Rationale |
|---|---|---|
| **D-01** | Position as **"Privacy-First Browser File Workshop"** (Image + Privacy/Metadata + Core PDF) for MVP | Avoids generic all-in-one dilution while differentiating via batching, visual diffs, and chained workflows |
| **D-02** | Use **Astro (`output: 'static'`) + React Islands + Tailwind CSS + TypeScript** | Zero JS overhead on SEO/guide content; rich stateful React UI only inside tool workspaces |
| **D-03** | Centralize brand, domain, canonical URL, sitemap, and preview flags in **`site.config.ts`** | Honors "Utility Lab" as a temporary internal codename ready for seamless domain/brand swap |
| **D-04** | Use **2-level URL hierarchy** (`/category-slug/tool-slug/`) | Scales cleanly to 100+ tools, builds topical hub authority, maps directly to `BreadcrumbList` |
| **D-05** | Keep MVP **100% free of `COOP`/`COEP` headers** (single-threaded WASM/JS workers) | Avoids breaking future Google AdSense scripts (`require-corp`) or ad cookies (`credentialless`) |
| **D-06** | Enforce a **permissive license allowlist** (`MIT`, `Apache-2.0`, `BSD`) | Rejects `MuPDF.js` (`AGPL-3.0`), `libx264` (`GPL v2+`), and `bria-rmbg-1.4` (`CC-BY-NC`) |
| **D-07** | Defer **PDF Compressor, Video (`ffmpeg.wasm`), Audio, OCR, and Local AI** past MVP | Prevents weak quality (`pdf-lib` non-compression), mobile OOM crashes, and 40–170 MB model bloat |
| **D-08** | Host static site on **Cloudflare Pages Free** + register `.com` at **Hostinger** (R2 later) | Cloudflare allows commercial use with unlimited static bandwidth; Vercel Hobby bans commercial sites |
| **D-09** | Launch **ad-free MVP**, pre-building zero-CLS reserved ad slots & trust pages | Maximizes Core Web Vitals, user trust, and future AdSense approval eligibility |
| **D-10** | Disable indexing on `browser-utility-lab-preview.pages.dev` via `X-Robots-Tag: noindex` | Prevents duplicate/staging preview pages from entering Google's index |

---

## 2. Rejected Alternatives

1. **Launching 100+ Tools at Day 1:** Rejected due to QA burden, thin SEO risk (Scaled Content Abuse), and fragile mobile reliability across video/AI categories.
2. **Next.js / Full SSR Backend:** Rejected because server compute adds cost, latency, and security exposure while violating the zero-server architecture constraint.
3. **`MuPDF.js` for PDF Rendering/Compression:** Rejected due to `AGPL-3.0` source-disclosure obligation for closed-source network services (commercial license required otherwise).
4. **Prebuilt GPL `ffmpeg.wasm` + `COOP`/`COEP` in MVP:** Rejected due to >25 MiB Cloudflare Pages file cap, GPL copyleft, AdSense conflict, and poor mobile video RAM tolerance.
5. **Vercel Hobby Hosting:** Rejected because Vercel explicitly prohibits commercial/ad-monetized usage on the free Hobby plan.
6. **Relying on `FAQPage` Rich Results:** Rejected because Google deprecated `FAQPage` rich results for general websites (keep visible FAQs for users; focus JSON-LD on `WebApplication` and `BreadcrumbList`).
7. **Creating Duplicate Synonym Pages at Launch** (e.g., separate thin pages for EXIF Remover vs GPS Remover vs Metadata Remover without unique UI/content): Rejected to avoid keyword cannibalization and thin-content risk.

---

## 3. Technical Risk Register

| Risk | Probability | Impact | Blocks MVP? | Defer? | Mitigation |
|---|---|---|---|---|---|
| **Mobile browser OOM on large batches / multi-page PDFs** | High | High | No (if guarded) | No | Sequential 1-worker mobile mode, lazy PDF thumbnail rendering, `ImageBitmap.close()`, soft MB/count warnings |
| **iOS Safari Canvas max pixel limit (~16.7 MP)** | Medium–High | Medium | No | No | Pre-flight dimension check + clean user error/downscale prompt before canvas allocation |
| **`COOP`/`COEP` breaking AdSense or third-party scripts** | High (if enabled) | High | Avoided | **Defer MT WASM** | Keep MVP single-threaded without `COOP`/`COEP`; isolate future MT/AI experiments |
| **`pdf-lib` failing on malformed or encrypted PDFs** | Medium | Medium | Partial | No | Use `@cantoo/pdf-lib` + `qpdf-wasm` (verify real-world test corpus during Milestone 4/5) |
| **PDF Compression user disappointment** | High (if shipped naively) | High | Yes | **Defer to Ph 2** | Do not ship weak compression; build `qpdf-wasm` + transparent raster/structural modes in Phase 2 |
| **WebGPU / WebCodecs browser fragmentation** | Medium–High | Medium | No | **Defer AI/Video** | Not used in MVP; Phase 3/4 always provide WASM fallback or capability gate |
| **Worker hang / memory leaks across repeated jobs** | Medium | High | No | No | Hard `worker.terminate()` on cancel + idle worker recycling + `URL.revokeObjectURL` tracking |
| **Cloudflare Pages 25 MiB per-file limit** | Low (MVP) / High (Ph 3–4) | Medium | No | R2 in Ph 3–4 | Verify all MVP chunks < 5 MiB; route >25 MiB WASM/AI models to Cloudflare R2 |
| **Copyleft / NC license contamination** | Medium | High | Yes (legal) | No | Automated license audit in CI (`license-checker`) blocking GPL/AGPL/CC-BY-NC |
| **Google AdSense rejection for thin utility pages** | Medium | High | No (post-MVP) | N/A | Pair every tool with unique guidance, real examples, guides, and complete trust pages before applying |

---

## 4. Unresolved Questions & Assumptions Needing Validation

1. **Final Public Brand Name & `.com` Domain:** Needs trademark screening (India/US/WIPO) and `.com` availability check before purchasing at Hostinger.
2. **Exact PDF Unlock Library Footprint:** Benchmark `@cantoo/pdf-lib` alone vs. adding `qpdf-wasm` (~2–4 MB) in Milestone 4 to verify AES-256 decryption reliability and bundle size on 3G/4G mobile.
3. **Lossless JPEG EXIF Stripping Edge Cases:** Verify `piexifjs` vs. lightweight raw JPEG APP1/APP13 segment stripping on progressive JPEGs and Apple/Android HDR/Gainmap JPEGs (so HDR metadata or orientation isn't corrupted unexpectedly).
4. **Analytics Tool Selection:** Decide between cookieless privacy-first analytics (e.g., Cloudflare Web Analytics — free, no cookies) vs. Google Analytics 4 (requires consent banner in EEA/UK). *Initial recommendation: Cloudflare Web Analytics in MVP.*
5. **AdSense + `COEP: credentialless` Testing (Phase 3/4):** Before bringing any `SharedArrayBuffer` video/AI tool onto ad-supported pages, run a live test verifying AdSense fill and policy compliance.

---

## 5. Approved Pre-Implementation Decisions (Confirmed 2026-12-30)

The following baseline choices are approved to begin **Milestone 1** (once `planning/` is committed by the user):

1. **MVP Scope:** **Strategy B+** — 15 core tools across **Image**, **Privacy/EXIF**, and **Core PDF** + the chained *Image Privacy & Web Prep Pipeline* (deferring PDF Compressor, Video, Audio, Developer hub, and Local AI to Phases 2–4).
2. **URL Structure:** `/<category-slug>/<tool-slug>/` with unified handling for overlapping compressor/EXIF intents to prevent duplicate thin pages.
3. **Visual Design Direction:** **Hybrid B + A** (*Modern Utility Workshop* workspaces + *Technical Editorial* homepage and guides).
4. **Pre-Brand Palette & Typography Tokens:** **Studio Slate & Deep Teal** + **`IBM Plex Sans` & `JetBrains Mono`** (stored in centralized CSS tokens and `site.config.ts` for easy future rebranding).
5. **Theme & MVP Analytics:** **Light + Dark mode** from Day 1, plus **cookieless Cloudflare Web Analytics** (no GA4/AdSense cookies in MVP).
6. **Design & QA Toolkit (Milestone 1/2):** Install **Impeccable** (`pbakaus/impeccable`) + **Vercel `web-design-guidelines`** (`vercel-labs/agent-skills`), and pair with **Mobbin MCP**, **Playwright MCP** (`@axe-core/playwright` + `toHaveScreenshot`), **Chrome DevTools MCP**, and Antigravity's built-in **`browser`** subagent.
7. **Staging Identity:** Keep **Utility Lab** + `browser-utility-lab-preview.pages.dev` (`X-Robots-Tag: noindex`) until final `.com` brand and trademark screening are complete.

### Remaining Post-Approval Items (Handled During Execution / Pre-Public Launch)
- Final public brand name, `.com` domain registration on Hostinger, and dedicated contact email (required before Milestone 9 public cutover and future AdSense application).
- Milestone 4 technical validation of `@cantoo/pdf-lib` vs. `qpdf-wasm` AES-256 footprint and JPEG lossless EXIF segment stripping on mobile/HDR photos.
