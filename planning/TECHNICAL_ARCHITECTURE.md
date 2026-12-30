# Technical Architecture Plan

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Architecture Date:** 2026-12-30  
**Target Stack:** Astro (Static Output), TypeScript, Tailwind CSS, Selective React Islands, Web Workers, WebAssembly, Native Browser APIs.

---

## 1. Architectural Principles

1. **Zero-Server File Processing:** Files selected or dropped by users remain strictly in browser memory (`File`, `ArrayBuffer`, `Blob`, `ImageBitmap`, or worker memory). No upload API endpoints exist.
2. **Static-First Astro Shell (Zero JS by Default):** Every landing page renders fast, crawlable static HTML via Astro (`output: 'static'`). Interactive UI islands (`client:load` or `client:visible`) hydrate *only* the tool workspace, leaving header, guides, FAQs, and navigation as pure HTML/CSS.
3. **Strict Decoupling via Tool Registry & Processing Manager:** UI components never import WASM binaries directly. Every tool registers a typed descriptor in a central **Tool Registry** and dispatches jobs to a shared **Processing Manager**, which manages Web Worker pools, cancellation, progress events, memory cleanup, and lazy engine loading.
4. **Centralized Configuration (`site.config.ts`):** Brand name (`Utility Lab` codename for now), domain, canonical URL base, sitemap base, preview mode flags (`noindex`), and theme tokens are read from one file—enabling instant rebranding when the final `.com` domain is chosen.
5. **AdSense-Safe Execution Isolation (No `COOP`/`COEP` in MVP):** All MVP processing engines run in standard single-threaded Web Workers and native browser APIs without `SharedArrayBuffer`. This avoids `Cross-Origin-Embedder-Policy: require-corp` conflicts that block third-party Google AdSense scripts and creatives.

---

## 2. System & Processing Data-Flow Diagrams

### A. Static Delivery & Lazy Engine Hydration
```mermaid
flowchart LR
  User["User Browser"] -->|"HTTPS Request"| CF["Cloudflare Edge CDN / Pages"]
  CF -->|"Static HTML + CSS (<50KB)"| AstroPage["Astro Tool Landing Page"]
  AstroPage -->|"Hydrate Tool Island"| ToolUI["React Workspace Island"]
  ToolUI -->|"User Drops File (Lazy Load)"| WorkerMgr["Processing Manager"]
  WorkerMgr -->|"Fetch Static JS/WASM Chunk (<25 MiB)"| CF
  WorkerMgr -.->|"Future Phase 4 >25 MiB Models/WASM"| R2["Cloudflare R2 + Cache API"]
```

### B. Client-Side Processing Pipeline (Main Thread <-> Web Worker)
```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant UI as Tool Workspace (React Island)
  participant PM as Processing Manager (Main Thread)
  participant W as Dedicated Web Worker
  participant E as Engine (Canvas / jSquash / pdf-lib / PDF.js)

  U->>UI: Drop File(s) + Choose Options / Pipeline
  UI->>PM: enqueueJob(toolId, files, options)
  PM->>PM: Pre-flight check (MIME, size, device RAM guard)
  PM->>W: Spawn or reuse idle Worker + transfer ArrayBuffer
  W->>E: Lazy-import required codec/library
  loop Per File / Per Page / Per Pipeline Step
    E-->>W: Progress % + intermediate buffer
    W-->>PM: postMessage({ type: 'progress', pct })
    PM-->>UI: Update progress bar & item status
  end
  alt User clicks Cancel
    UI->>PM: cancelJob(jobId)
    PM->>W: worker.terminate() (hard abort) + spawn clean replacement
  else Success
    W-->>PM: postMessage({ resultBlob / Uint8Array }, [transferable])
    PM->>UI: Create ObjectURL preview + size delta
    U->>UI: Download single file or ZIP (fflate)
    UI->>PM: On clear/unmount -> URL.revokeObjectURL()
  end
```

### C. Shared Multi-Category Engine Architecture
```mermaid
flowchart TD
  Registry["Central Tool Registry (Metadata, Formats, Pipeline Compatibility)"] --> UI["Shared Tool Workspace Shell"]
  UI --> Queue["Batch Queue + Pipeline Runner"]
  Queue --> PM["Processing Manager (Worker Pool, Abort, Memory Guard)"]
  PM --> ImgW["Image Worker (@jsquash/*, OffscreenCanvas, piexifjs, exifr)"]
  PM --> PdfW["PDF Worker (PDF.js, @cantoo/pdf-lib, qpdf-wasm)"]
  PM --> ZipW["Archive Worker (fflate streaming ZIP)"]
  PM -.->|"Phase 2+"| DevW["Dev/Text Worker (crypto.subtle, parsers, diff)"]
  PM -.->|"Phase 3+"| MediaW["Media Worker (Web Audio, Mediabunny/WebCodecs)"]
  PM -.->|"Phase 4+"| AIW["AI Worker (Tesseract.js, ONNX Runtime Web / WebGPU)"]
```

---

## 3. Core Architectural Subsystems

### 3.1 Central Configuration (`src/config/site.config.ts`)
Must centralize all identity and deployment properties so "Utility Lab" can be swapped seamlessly:
- `codename` / `brandName` / `tagline`
- `siteUrl` (driven by environment variable, e.g., `PUBLIC_SITE_URL`, defaulting safely to preview `https://browser-utility-lab-preview.pages.dev` when unset)
- `isPreviewDeployment` boolean (controls `robots` meta and `_headers` `noindex` enforcement)
- `canonicalBase` and `sitemapUrl`
- `categories` metadata (slugs, labels, nav order)
- `contactEmail` / `legalEntity` placeholders

### 3.2 Tool Registry (`src/registry/tools.ts`)
A declarative manifest for every tool page and pipeline step:
- `id`, `slug`, `categorySlug` (`image-tools`, `privacy-tools`, `pdf-tools`)
- `status`: `'live' | 'beta' | 'planned'` — **Critical Rule:** Astro's static router and `@astrojs/sitemap` only emit pages and indexable URLs for `status === 'live'`.
- `acceptedMimeTypes`, `acceptedExtensions`, `maxRecommendedFileMB`, `maxBatchCountDesktop`, `maxBatchCountMobile`
- `engineId` (maps to lazy worker module)
- `pipelineOutputs`: declares whether output can chain directly into another tool (e.g., `EXIF Remover -> Image Resize -> Image Convert -> Image Compress`)
- `seo`: `title`, `description`, `h1`, `relatedToolIds`, `relatedGuideSlugs`

### 3.3 Processing Manager & Worker Lifecycle
Why a dedicated Processing Manager matters (preventing common browser tool failures):
- **Engine Reuse:** Keeps an initialized worker warm between consecutive files in the same batch (avoiding re-instantiating WASM for every photo), then terminates idle heavy workers after timeout (e.g., 60s) to free WASM linear memory.
- **Hard Cancellation:** JavaScript promises inside WASM loops cannot always yield mid-encode. `worker.terminate()` guarantees instant cancellation when the user hits "Cancel" or drops new files.
- **Sequential Mobile Concurrency:** Detects `navigator.hardwareConcurrency` and `navigator.deviceMemory` (where available on Chromium) + user-agent mobile heuristics. Desktop runs `min(cores - 1, 3)` workers for images; mobile defaults to **1 worker sequentially** to prevent tab OOM crashes.
- **Memory Leak Prevention:**
  - Always use `Transferable` objects (`ArrayBuffer`) across `postMessage` to avoid doubling memory via structured cloning.
  - Strictly call `imageBitmap.close()` immediately after drawing to `OffscreenCanvas`.
  - Track created `URL.createObjectURL()` strings in a cleanup registry and revoke them when items are removed, replaced, or on component unmount.

### 3.4 Browser Capability Detection & Graceful Fallbacks
At workspace initialization (client-side only):
- `OffscreenCanvas` check -> fallback to hidden DOM `<canvas>` on main thread or worker-less fallback if unsupported.
- `WebAssembly` check -> block cleanly with clear unsupported-browser message if disabled (e.g., hardened enterprise browsers).
- `PDF.js` + iOS Safari Canvas limits -> clamp preview thumbnail DPI (`scale <= 1.5`) and cap max canvas pixel area (~16.7M pixels on iOS Safari) with explicit user warning if an oversized image exceeds browser canvas limits.

### 3.5 Cross-Tool Workflows (Chained Pipelines)
Instead of forcing users to download and re-upload files across 4 browser tabs:
- **In-Memory Artifact Handoff:** Each completed job outputs an in-memory `File`/`Blob` array that can either be downloaded directly, zipped via `fflate`, or passed via one click ("Continue with output in...") to a compatible downstream tool—or configured upfront in the **Image Privacy & Web Prep Pipeline** (`Strip EXIF/GPS -> Resize -> Convert Format -> Compress -> Download ZIP`).
- No server session or IndexedDB persistence required for normal single-session pipelines (optional IndexedDB opt-in only for future PWA resume/model cache).

---

## 4. Candidate Libraries & Dependency Audit (MVP + Planned)

| Area | Candidate Library | License | Approx. Footprint | Role | Notes |
|---|---|---|---|---|---|
| **Framework** | `astro`, `@astrojs/react`, `@astrojs/sitemap`, `@astrojs/tailwind` | MIT | Build-time + minimal island runtime | Static site, routing, SEO | `output: 'static'` |
| **Image Codecs** | `@jsquash/jpeg`, `@jsquash/webp`, `@jsquash/avif`, `@jsquash/png`, `@jsquash/resize` | Apache-2.0 | ~100–500 KB per WASM codec (lazy-loaded per format) | High-efficiency compression & conversion | Single-threaded WASM works without `COOP`/`COEP` |
| **EXIF / Metadata** | `exifr` + `piexifjs` | MIT | ~35 KB + ~25 KB | Read EXIF/GPS/XMP; lossless JPEG strip | PNG/WebP clean via Canvas re-encode |
| **PDF Render** | `pdfjs-dist` (Mozilla PDF.js) | Apache-2.0 | ~300–600 KB core + worker + CMaps on demand | Page thumbnails, PDF-to-Image | Load CMap assets lazily only when needed |
| **PDF Manipulate** | `@cantoo/pdf-lib` (or `@libpdf/core`) | MIT | ~180–250 KB | Merge, split, reorder, rotate, metadata clean, AES-256 encrypt | Fixes upstream `pdf-lib` encryption & malformed PDF gaps |
| **PDF Low-Level (Ph 1b/2)** | `qpdf-wasm` (`@neslinesli93/qpdf-wasm`) | Apache-2.0 | ~2–4 MB WASM | Decrypt (known pwd), linearize, stream optimize | Avoids `MuPDF.js` (`AGPL-3.0`) |
| **ZIP Archive** | `fflate` | MIT | ~8–30 KB | Fast worker-based ZIP creation | Replaces heavier `jszip` |
| **Future Video (Ph 3)** | `Mediabunny` (`WebCodecs`) / LGPL `ffmpeg.wasm` | MIT / LGPL | Small (Mediabunny) vs ~20+ MB (FFmpeg) | Video trimming/muxing/GIF | Avoid GPL `libx264`; isolate on R2 if >25 MiB |
| **Future AI/OCR (Ph 4)** | `tesseract.js` (`Apache-2.0`), `onnxruntime-web` (`MIT`), `@huggingface/transformers` (`Apache-2.0`) | MIT / Apache-2.0 | 100–200 KB JS + 10–150 MB models | OCR, WebGPU inference | Verify *model weights* licenses individually (`CC-BY-NC` banned) |

---

## 5. Proposed Astro Project Folder Structure (Blueprint Only)

```text
browser-utility-platform/
├── planning/                       # Master planning documentation (current phase)
├── public/
│   ├── _headers                    # Cloudflare Pages headers (X-Robots-Tag for preview, caching)
│   ├── robots.txt                  # Controlled per environment or static build script
│   └── wasm/                       # Optional self-hosted WASM binaries (<25 MiB)
├── src/
│   ├── config/
│   │   └── site.config.ts          # Central brand, domain, canonical, preview, theme tokens
│   ├── registry/
│   │   ├── categories.ts           # Category definitions & nav hierarchy
│   │   └── tools.ts                # Central Tool Registry (live/planned status, limits, SEO)
│   ├── layouts/
│   │   ├── BaseLayout.astro        # Head, canonical, OG, JSON-LD, zero-CLS ad slot placeholders
│   │   ├── CategoryLayout.astro    # Category hub layout
│   │   └── ToolLayout.astro        # Standard tool shell: Hero -> Tool Island -> Docs/Examples -> FAQs
│   ├── components/
│   │   ├── static/                 # Pure Astro components (Header, Footer, Breadcrumbs, ToolCard, AdSlotReserved)
│   │   └── workspace/              # React Islands (DropZone, BatchQueue, ProgressBar, BeforeAfterSlider, CropCanvas, PdfPageGrid)
│   ├── engine/
│   │   ├── ProcessingManager.ts    # Worker pool, cancellation, memory guard, capability detection
│   │   ├── pipeline.ts             # Chained multi-step job runner
│   │   ├── workers/
│   │   │   ├── image.worker.ts
│   │   │   ├── pdf.worker.ts
│   │   │   ├── metadata.worker.ts
│   │   │   └── archive.worker.ts
│   │   └── codecs/                 # Lazy adapters for @jsquash, exifr, piexifjs, pdf-lib, PDF.js
│   ├── content/
│   │   ├── guides/                 # Astro Content Collections (MDX/MD educational guides)
│   │   └── tool-docs/              # Rich unique instructions, format tables, FAQs per tool
│   └── pages/
│       ├── index.astro
│       ├── [category]/
│       │   ├── index.astro         # Category hub page
│       │   └── [tool].astro        # Individual tool landing page (generated only for live tools)
│       ├── guides/
│       │   ├── index.astro
│       │   └── [slug].astro
│       ├── about.astro
│       ├── privacy.astro
│       ├── terms.astro
│       └── contact.astro
├── astro.config.mjs                # output: 'static', sitemap integration, site URL from env/config
├── package.json
└── tsconfig.json
```

---

## 6. Browser Compatibility & Performance Guardrails

- **Target Browsers:** Current + last 2 major versions of Chrome, Edge, Firefox, Safari (macOS & iOS), and Android Chrome.
- **Core Web Vitals Engineering Rules:**
  - Never auto-download WASM codecs on page load—load only on first file drop or tool interaction (`LCP <= 2.5s`, minimal initial JS).
  - Reserve fixed heights for tool dropzones and future ad containers (`CLS <= 0.1`).
  - Offload 100% of compression, EXIF parsing, PDF rendering, and ZIP generation to Web Workers (`INP <= 200ms`).
- **Pre-Flight File Limits (Client-Side Safety):** Soft warnings when single files exceed safe device thresholds (e.g., >30 MB single image or >100 MB PDF on mobile) without hard artificial paywall blocks—users can proceed at their own device's capacity with clear expectations.
