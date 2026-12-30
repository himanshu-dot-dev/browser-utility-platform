# Complete Tool Inventory, Feasibility & Product Roadmap

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Evaluation Date:** 2026-12-30

---

## 1. Feasibility Classification & Evaluation Criteria

Every proposed tool across all 7 categories (155 tools total) has been evaluated against browser-only execution constraints (no backend processing, mobile RAM constraints, `COOP`/`COEP` AdSense impact, and permissive open-source licensing).

| Classification | Definition |
|---|---|
| **Very Easy** | Native JavaScript or standard browser API (`Canvas`, `File`, `Web Crypto`, DOM) |
| **Easy** | Small permissive JS/TS library (`< ~200 KB` gzipped, pure JS/TS, no heavy WASM) |
| **Medium** | Dedicated Web Worker + moderate WASM/TS engine (`@jsquash/*`, `PDF.js`, `@cantoo/pdf-lib`, `qpdf-wasm`) |
| **Advanced** | Heavy WASM/WebCodecs/Web Audio pipeline, large memory footprint, or multi-MB runtime assets |
| **Difficult** | Complex format fidelity, browser incompatibility gaps, high mobile OOM risk, or `COOP`/`COEP` isolation needs |
| **Not Suitable Initially** | Requires external servers/APIs, non-permissive licensing (`AGPL`/`GPL`/`CC-BY-NC`), or excessive client resource cost |

> **Important Note on Demand & SEO:** Demand and SEO difficulty below are qualitative hypotheses based on observed SERP competition ([COMPETITOR_ANALYSIS.md](file:///c:/Users/hs521/Desktop/Devlopment/browser-utility-platform/planning/COMPETITOR_ANALYSIS.md)), **not** fabricated search volume numbers.

---

## 2. Complete Tool Inventory & Feasibility Matrix

### A. Image Tools (30 Proposed)

| # | Tool | Feasibility | Processing Engine & Likely Dependencies | Browser / Mobile / Memory Notes | Dev Effort | Demand / Competition / SEO Hypothesis | Reusability | Phase |
|---|---|---|---|---|---|---|---|---|
| 1 | Image Compressor | **Medium** | `@jsquash/jpeg`, `@jsquash/webp`, `@jsquash/png`, `Canvas`/`OffscreenCanvas` | Universal modern; mobile OK up to ~25 MP per image; ~50–150 MB RAM | Med | High demand / High comp / Core head+long-tail | **Core Engine** | **MVP** |
| 2 | Bulk Image Compressor | **Medium** | Same `@jsquash/*` Worker pool + `fflate` (ZIP) | Sequential queue on mobile (1–2 workers) to avoid OOM | Low (shared) | High demand / Med-High comp / Strong differentiator | **Core Engine** | **MVP** *(shared UI/SEO scope)* |
| 3 | Image Resizer | **Very Easy** | `OffscreenCanvas` / `createImageBitmap` + `fflate` | Universal; fast; watch canvas max pixel limits on iOS Safari (~16.7 MP) | Low | High demand / High comp / High | **Core Engine** | **MVP** |
| 4 | Image Converter | **Medium** | `@jsquash/*` + `Canvas` + `fflate` | Universal; AVIF encoding slower on low-end mobile | Low-Med | High demand / High comp / Format-pair SEO | **Core Engine** | **MVP** |
| 5 | Image Cropper | **Easy** | `Canvas` + React interactive crop overlay | Universal; touch-friendly crop handles critical on mobile | Med | High demand / Med-High comp / High | High | **MVP** |
| 6 | Image Rotator | **Very Easy** | `Canvas` transform / lossless JPEG EXIF orientation (`piexifjs`) | Universal; very low RAM | Low | Med demand / Med comp / Combine w/ Flipper or Cropper | High | **MVP** *(combined or paired)* |
| 7 | Image Flipper | **Very Easy** | `Canvas` scale(-1, 1) | Universal; very low RAM | Low | Low-Med demand / Med comp / Group w/ Rotator | High | **MVP** *(in Transform UI)* |
| 8 | Image Watermark Tool | **Easy** | `Canvas` / `OffscreenCanvas` text & image overlay | Universal; batchable via `fflate` | Low-Med | Med demand / Med comp / Solid | High | **Phase 2** |
| 9 | Image Background Remover | **Advanced** | `onnxruntime-web` / WebGPU + **commercially licensed** segmentation model *(NOT `CC-BY-NC` RMBG-1.4)* | 40–85 MB model download; WebGPU fast, CPU WASM slow; mobile OOM >1024px | High | Very high demand / Very high comp (Adobe, remove.bg) | AI Engine | **Phase 4** |
| 10 | Image Upscaler | **Advanced** | `onnxruntime-web` + WebGPU (e.g., ESRGAN-lite) | Very slow on CPU; high VRAM spike; mobile crash risk | High | High demand / High comp / High | AI Engine | **Phase 4** |
| 11 | Image Denoiser | **Advanced** | `onnxruntime-web` / WebGL shaders | High compute for minimal mass utility vs compression | High | Low-Med demand / Med comp / Niche | AI Engine | **Phase 4** |
| 12 | Image Metadata Viewer | **Easy** | `exifr` (`MIT`) | Universal; reads partial file header bytes (~64 KB) = ultra-low RAM | Low | Med demand / Med comp / Strong privacy funnel | **Privacy Core** | **MVP** |
| 13 | Image Metadata Remover | **Easy** | `piexifjs` (`MIT`) for lossless JPEG + Canvas re-encode for PNG/WebP | Universal; batchable + ZIP | Low | Med-High demand / Med comp / Strong differentiator | **Privacy Core** | **MVP** |
| 14 | EXIF Remover | **Easy** | Same engine as #13 | Same as #13 *(handle SEO overlap cleanly via canonical/focused angle)* | Shared | High intent keyword variant | **Privacy Core** | **MVP** *(unified w/ #13 or targeted)* |
| 15 | GPS Metadata Remover | **Easy** | Same engine as #13 + GPS tag pre-check via `exifr` | Same as #13; high-trust privacy use case | Shared | Specific high-intent privacy query | **Privacy Core** | **MVP** *(dedicated workflow/page)* |
| 16 | Image to PDF | **Easy** | `@cantoo/pdf-lib` (`MIT`) + `@jsquash/jpeg` | Universal; watch memory if embedding 50+ raw photos | Low-Med | Very high demand / High comp / **Bridge tool** | **Bridge Engine** | **MVP** |
| 17 | SVG Optimizer | **Medium** | Browser-bundled `svgo` (or custom XML/SVG minifier) | `svgo` needs Node polyfill/browser shim; low RAM | Med | Med demand (devs/designers) / Med comp / Good | Standalone | **Phase 2** |
| 18 | SVG to PNG | **Easy** | `Image` + `SVG` Blob URL + `Canvas` (custom width/DPI) | Universal; note external `<image>` refs in SVGs tainted by CORS | Low | High demand / Med comp / Easy win | Image Core | **MVP** |
| 19 | PNG to WebP | **Medium** | `@jsquash/webp` + `fflate` | Same as #4 Image Converter | Shared | Very high format-pair search intent | Image Core | **Phase 1b / MVP** *(preset route or unified)* |
| 20 | JPG to WebP | **Medium** | `@jsquash/webp` + `fflate` | Same as #4 | Shared | Very high format-pair search intent | Image Core | **Phase 1b / MVP** |
| 21 | WebP to PNG | **Medium** | `@jsquash/webp` decode -> `Canvas`/`@jsquash/png` | Same as #4 | Shared | Very high format-pair search intent | Image Core | **Phase 1b / MVP** |
| 22 | AVIF Converter | **Medium** | `@jsquash/avif` | Slower encoding in WASM on mobile CPU; ~1–2s desktop | Shared | Growing demand / Lower comp than JPG/PNG | Image Core | **MVP** *(in Converter)* |
| 23 | GIF Compressor | **Advanced** | `gifsicle-wasm` or `ffmpeg.wasm` / `gifenc` | Frame-by-frame palette quantization heavy in JS; mobile slow | Med-High | High demand (Ezgif dominates) / High comp | GIF Engine | **Phase 3** |
| 24 | GIF Resizer | **Advanced** | `gifsicle-wasm` / `gifuct-js` + `gifenc` | Frame disposal/transparency bugs common | Med-High | Med demand (Ezgif dominates) / Med-High comp | GIF Engine | **Phase 3** |
| 25 | Favicon Generator | **Easy** | `Canvas` + minimal `.ico` binary builder + `fflate` | Universal; low RAM | Low | High dev/webmaster demand / Med comp | Image Core | **Phase 2** |
| 26 | Image Color Extractor | **Very Easy** | `Canvas` `getImageData` + k-means / median-cut quantization | Universal; very low RAM | Low | Med demand / Med comp / Nice utility | Image Core | **Phase 2** |
| 27 | Image to Base64 | **Very Easy** | `FileReader.readAsDataURL()` | Universal; warn for large files (>2 MB) | Very Low | Med-High dev demand / Med comp | Dev Bridge | **Phase 2** |
| 28 | Base64 to Image | **Very Easy** | `atob` / `Blob` / `<img>` preview + download | Universal; validate MIME header safely | Very Low | Med-High dev demand / Med comp | Dev Bridge | **Phase 2** |
| 29 | Duplicate Image Finder | **Medium** | `Canvas` perceptual hash (dHash/pHash) + Web Worker | Memory risk if comparing 500+ large local photos | Med | Niche demand / Low comp / Hard to market | Niche | **Phase 3 / Defer** |
| 30 | Image Comparison Tool | **Very Easy** | Split-pane slider UI (CSS/React) | Universal | Low | Low standalone demand — **Embed inside Compressor!** | **UX Feature** | **MVP (Embedded)** |

---

### B. PDF Tools (28 Proposed)

| # | Tool | Feasibility | Processing Engine & Likely Dependencies | Browser / Mobile / Memory Notes | Dev Effort | Demand / Competition / SEO Hypothesis | Reusability | Phase |
|---|---|---|---|---|---|---|---|---|
| 1 | PDF Viewer | **Medium** | `PDF.js` (`Apache-2.0`) | Universal; browsers already view PDFs natively, low standalone search edge | Med | Low standalone diff / High comp | **PDF Core** | **MVP (Embedded)** |
| 2 | PDF Merger | **Easy–Med** | `@cantoo/pdf-lib` (`MIT`) + `PDF.js` (thumbnails) | Universal; memory scales with combined PDF size (~2x file size peak) | Med | Very high demand / Very high comp / Essential | **PDF Core** | **MVP** |
| 3 | PDF Splitter | **Easy–Med** | `@cantoo/pdf-lib` + `PDF.js` + `fflate` | Universal; ZIP export for multi-split | Med | Very high demand / Very high comp / Essential | **PDF Core** | **MVP** |
| 4 | PDF Compressor | **Difficult** | `qpdf-wasm` (`Apache-2.0`) + `PDF.js` / JPEG stream recompression | Pure `pdf-lib` barely compresses! True compression requires WASM stream rewriting or lossy rasterization | High | Very high demand / Very high comp / High risk if weak | PDF Engine | **Phase 2** *(once QPDF + hybrid tested)* |
| 5 | PDF to Image | **Medium** | `PDF.js` + `Canvas` / `@jsquash/*` + `fflate` | Page-by-page sequential render keeps mobile RAM safe | Med | Very high demand / High comp | **PDF Core** | **MVP** |
| 6 | Image to PDF | **Easy** | `@cantoo/pdf-lib` | Universal; page size & margin presets | Low-Med | Very high demand / High comp | **Bridge** | **MVP** |
| 7 | PDF Page Extractor | **Easy–Med** | `@cantoo/pdf-lib` + `PDF.js` | Shared codebase with Splitter | Low (shared) | High demand / High comp | **PDF Core** | **MVP** *(paired w/ Splitter)* |
| 8 | PDF Page Reorder | **Medium** | `@cantoo/pdf-lib` + `PDF.js` thumbnails | Drag-and-drop touch UX tricky on mobile | Med | Med-High demand / Med-High comp | **PDF Core** | **MVP** *(in Page Organizer)* |
| 9 | PDF Page Rotator | **Easy** | `@cantoo/pdf-lib` + `PDF.js` | Universal; fast | Low (shared) | Med-High demand / Med-High comp | **PDF Core** | **MVP** *(in Page Organizer)* |
| 10 | PDF Page Deleter | **Easy** | `@cantoo/pdf-lib` + `PDF.js` | Universal; fast | Low (shared) | Med-High demand / Med-High comp | **PDF Core** | **MVP** *(in Page Organizer)* |
| 11 | PDF Watermark | **Easy** | `@cantoo/pdf-lib` | Text/image overlay across pages; low RAM | Low-Med | Med demand / Med comp | PDF Core | **Phase 2** |
| 12 | PDF Page Numbering | **Easy** | `@cantoo/pdf-lib` | Position/format options; low RAM | Low | Med demand / Med comp | PDF Core | **Phase 2** |
| 13 | PDF Annotator | **Difficult** | `PDF.js` + SVG/Canvas overlay + `@cantoo/pdf-lib` | Complex coordinate mapping, fonts, Undo/Redo | High | Med demand / Very high comp (Adobe/Smallpdf) | Specialized | **Phase 3 / Defer** |
| 14 | PDF Signer | **Medium** | Signature canvas/image + `@cantoo/pdf-lib` | Visual placement easy; cryptographic PAdES (`LibPDF`) complex | Med | High demand / Very high comp (DocuSign/Smallpdf) | PDF Core | **Phase 2** *(visual draw/place)* |
| 15 | PDF Form Filler | **Medium** | `@cantoo/pdf-lib` / `LibPDF` (`@libpdf/core`) | AcroForms vary wildly; XFA forms unsupported in JS | Med-High | Med demand / High comp | Specialized | **Phase 3** |
| 16 | PDF Metadata Viewer | **Easy** | `@cantoo/pdf-lib` / `PDF.js` | Universal; fast | Low | Med demand / Low-Med comp / Strong privacy fit | **Privacy Core** | **MVP** |
| 17 | PDF Metadata Remover | **Easy** | `@cantoo/pdf-lib` (clears Info dict & XMP stream) | Universal; note residual XMP/incremental updates edge cases | Low | Med demand / Low-Med comp / Strong privacy fit | **Privacy Core** | **MVP** |
| 18 | PDF Password Protector | **Medium** | `@cantoo/pdf-lib` (`encrypt()` AES-256) or `qpdf-wasm` | Upstream `pdf-lib` lacks this; `@cantoo/pdf-lib` or `qpdf-wasm` solves it | Med | High demand / Med-High comp | PDF Core | **MVP** |
| 19 | PDF Decryptor (known pwd) | **Medium** | `qpdf-wasm` (`Apache-2.0`) or `LibPDF` | Only for user-supplied known passwords; strictly disallow cracking | Med | High demand / Med-High comp | PDF Core | **MVP** |
| 20 | PDF OCR | **Advanced** | `PDF.js` -> Canvas -> `Tesseract.js` (`Apache-2.0`) -> `@cantoo/pdf-lib` | Multi-MB `.traineddata` download per language; slow on multi-page mobile | High | High demand / High comp | AI/OCR | **Phase 4** |
| 21 | PDF Text Extractor | **Easy–Med** | `PDF.js` `getTextContent()` | Layout/column ordering imperfect on complex PDFs; fails on scanned PDFs | Low-Med | Med-High demand / Med comp | PDF Core | **Phase 2** |
| 22 | PDF Search | **Medium** | `PDF.js` | Browsers already have `Ctrl+F` built into native PDF viewer | Med | Very low standalone demand | Low value | **Defer / Skip** |
| 23 | PDF Redactor | **Difficult** | True redaction must permanently destroy underlying text/vector objects, not draw black boxes! | `pdf-lib` cannot safely strip overlapping vector glyphs under a box; `PDF.js` raster-flatten loses text | High | High liability if flawed! | High risk | **Not Suitable Initially** |
| 24 | PDF to Markdown | **Difficult** | `PDF.js` heuristics | Headings, tables, multi-column layouts break frequently without ML | High | Growing dev/AI demand / Hard quality bar | Specialized | **Phase 3** |
| 25 | PDF to HTML | **Difficult** | `PDF.js` / `pdf2htmlEX` (heavy C++ port) | Poor visual fidelity on complex layouts | High | Low-Med demand / Poor reliability | Specialized | **Defer** |
| 26 | PDF Repair | **Advanced** | `qpdf-wasm` | Works for broken xref tables; fails on truncated binary files | Med | Niche demand / Low-Med comp | PDF Engine | **Phase 3** |
| 27 | PDF Grayscale | **Medium–Adv** | `PDF.js` rasterize + grayscale + `@cantoo/pdf-lib` (or Ghostscript WASM — AGPL!) | Rasterizing degrades crisp vector text; vector grayscale complex | Med-High | Low-Med demand / Med comp | PDF Engine | **Phase 3** |
| 28 | PDF Flatten | **Easy–Med** | `@cantoo/pdf-lib` `form.flatten()` (forms) or rasterize | Easy for AcroForm fields; annotations require rendering | Low-Med | Niche demand / Low comp | PDF Core | **Phase 2** |

---

### C. Video Tools (25 Proposed)

> **Critical Architectural Assessment:** Client-side video processing is the single highest-risk category for an AdSense + static-host MVP. Prebuilt `ffmpeg.wasm` with `libx264` is **GPL v2+** (copyleft risk) and ~20–31 MiB (exceeds Cloudflare Pages 25 MiB per-file limit, requiring R2); multi-threaded `@ffmpeg/core-mt` requires `SharedArrayBuffer` (`COOP`/`COEP` headers), which conflicts with Google AdSense; and mobile browsers frequently OOM on >100–200 MB HD videos. Meanwhile, **Mediabunny + WebCodecs** avoids GPL/huge WASM for modern MP4/WebM, though browser/codec edge cases remain. **Recommendation: Defer all 25 video tools to Phase 3.**

| # | Tool | Feasibility | Likely Engine | Mobile / Memory / Compatibility Notes | Phase |
|---|---|---|---|---|---|
| 1 | Video to GIF | **Advanced** | `ffmpeg.wasm` (LGPL build) or WebCodecs + `gifenc` | High RAM & slow palette pass on long HD clips; strict duration/resolution cap needed | **Phase 3** |
| 2 | GIF to Video | **Advanced** | `Mediabunny` / `WebCodecs` or `ffmpeg.wasm` | Needs MP4/WebM muxing; H.264 licensing/codec support varies | **Phase 3** |
| 3 | Video Compressor | **Difficult** | `Mediabunny` (`WebCodecs`) or `ffmpeg.wasm` | Software x264 in WASM is painfully slow & GPL; WebCodecs lacks universal bitrate predictability | **Phase 3 / Evaluate** |
| 4 | Video Converter | **Difficult** | `ffmpeg.wasm` (LGPL) / `Mediabunny` | Large files OOM mobile; AVI/MOV/MKV/HEVC patent & browser codec gaps | **Phase 3** |
| 5–7 | Trimmer / Cutter / Merger | **Advanced** | `Mediabunny` / `MP4Box.js` / `ffmpeg.wasm` (`-c copy` fast!) | Stream-copy trimming/cutting in `MP4Box.js`/`ffmpeg` is fast; re-encoding is slow | **Phase 3** |
| 8–10 | Resizer / Cropper / Rotator | **Difficult** | `WebCodecs` + `WebGPU`/`Canvas` + muxer | Requires full video re-encode; heavy CPU/battery drain | **Phase 3** |
| 11–13 | Video to MP3 / WAV / Muter | **Advanced** | `Web Audio API` / `Mediabunny` / `ffmpeg.wasm` | Video Muter (remux dropping audio track) & WAV extraction feasible without GPL! | **Phase 3** |
| 14–15 | Speed Changer / Reverser | **Difficult** | `ffmpeg.wasm` / `WebCodecs` | Video Reverser requires decoding all frames into RAM — extreme OOM risk! | **Phase 4 / Skip Reverser** |
| 16–18 | Screenshot / Thumbnail / Frame Extractor | **Medium** | Native `<video>` + `Canvas` or `WebCodecs` + `fflate` | **Actually feasible without FFmpeg!** Good Phase 2/3 quick win for MP4/WebM | **Phase 2 / 3** |
| 19–21 | Video Watermark / Subtitle Burner / Aspect Ratio | **Difficult** | `WebCodecs` + `Canvas`/`WebGPU` or `ffmpeg.wasm` | Full re-encode required; font/ASS subtitle rendering in browser is brittle | **Phase 4 / Defer** |
| 22 | Contact Sheet Generator | **Medium** | `<video>` seek + `Canvas` grid | Low memory; feasible with native browser APIs | **Phase 3** |
| 23 | Video Metadata Viewer | **Easy–Med** | `mediainfo.js` (WASM, `BSD-2-Clause`) or `MP4Box.js` | Reads headers/atoms; low RAM | **Phase 2 / 3** |
| 24–25 | Audio Remover / Audio Replacer | **Advanced** | `Mediabunny` / `MP4Box.js` / `ffmpeg.wasm` | Remuxing is fast if codecs match container | **Phase 3** |

---

### D. Audio Tools (18 Proposed)

> **Architectural Assessment:** Much lighter than video! Native `Web Audio API` (`AudioContext`, `OfflineAudioContext`, `MediaRecorder`) handles decoding, slicing, mixing, gain/normalization, and WAV export cleanly. Only MP3 encoding (`lamejs` / WASM) or non-standard formats (FLAC/OGG/M4A encode) need small external encoders. **Recommendation: Phase 3** (after Image, Privacy, PDF, and Dev foundations).

| # | Tool | Feasibility | Likely Engine | Notes | Phase |
|---|---|---|---|---|---|
| 1–2 | Audio Converter / Compressor | **Medium–Adv** | `Web Audio API` + `lamejs`/WASM encoders | Decode via `decodeAudioData`; WAV/Opus/MP3 encode | **Phase 3** |
| 3–5 | Trimmer / Merger / Splitter | **Medium** | `Web Audio API` (`OfflineAudioContext`) + WAV/MP3 encoder | Uncompressed PCM float32 uses ~10 MB/min/channel RAM | **Phase 3** |
| 6–7 | MP3 to WAV / WAV to MP3 | **Easy–Med** | `decodeAudioData` -> WAV (`Very Easy`); WAV -> `lamejs` (`Medium`) | Check `lamejs` maintenance/ESM bundling | **Phase 3** |
| 8 | Audio Extractor (from video) | **Medium** | `Mediabunny` / `Web Audio API` | Browser `decodeAudioData` works on MP4/WebM audio tracks | **Phase 3** |
| 9–11 | Speed / Volume / Normalizer | **Easy–Med** | `OfflineAudioContext` (`GainNode`, peak/LUFS scan) | Clean, fast, zero-upload | **Phase 3** |
| 12–13 | Audio Metadata Viewer / Remover | **Easy–Med** | `music-metadata` (`MIT`) + ID3 rebuilder | Viewer easy; lossless tag stripping varies across MP3/M4A/FLAC | **Phase 3** |
| 14 | Audio Visualizer | **Easy** | `Web Audio API` (`AnalyserNode`) + `Canvas` | Recording video export requires `MediaRecorder`/`WebCodecs` | **Phase 3** |
| 15 | Silence Remover | **Medium** | PCM amplitude thresholding in Worker | Fast, useful for podcasters/voice notes | **Phase 3** |
| 16 | Voice Recorder | **Very Easy** | `MediaRecorder` + `getUserMedia` | Universal; note mic permission UX | **Phase 3** |
| 17 | Audio Reverser | **Easy** | Reverse Float32Array channels in `AudioBuffer` | Fun/niche; low demand | **Phase 3** |
| 18 | Speech to Text | **Advanced** | `Transformers.js` (`Whisper` ONNX) or Web Speech API | Web Speech API sends audio to browser vendor servers (violates local privacy!); local Whisper is 40–150+ MB | **Phase 4 (AI)** |

---

### E. Document and File Tools (19 Proposed)

| # | Tool | Feasibility | Likely Engine | Notes | Phase |
|---|---|---|---|---|---|
| 1–2 | DOCX Viewer / DOCX to TXT | **Easy–Med** | `mammoth.js` (`BSD-2-Clause`) or `JSZip` XML parse | Good fidelity for text/basic formatting; complex Word layouts shift | **Phase 3** |
| 3 | Markdown to HTML | **Very Easy** | `marked` / `markdown-it` + `DOMPurify` | Safe, instant, zero-server | **Phase 2** |
| 4–5 | Markdown to PDF / TXT to PDF | **Easy** | `@cantoo/pdf-lib` (TXT) / HTML print-to-PDF or `PDF` renderer | Browser `window.print()` CSS `@page` produces crisp PDFs | **Phase 2 / 3** |
| 6–8 | CSV Viewer / CSV to JSON / JSON to CSV | **Easy** | `PapaParse` (`MIT`) | Handles streaming & large CSVs in Web Worker | **Phase 2** |
| 9 | XLSX Viewer | **Medium** | `exceljs` (`MIT`) or `SheetJS` Community (`Apache-2.0`) | Verify distribution/bundle size (~300–600 KB) | **Phase 3** |
| 10–11 | ZIP Extractor / ZIP Creator | **Easy** | `fflate` (`MIT`) | Already bundled in MVP for batch downloads! | **Phase 2** |
| 12 | File Hash Generator | **Very Easy** | Native `crypto.subtle.digest` (SHA-256/512) + `hash-wasm` (MD5/BLAKE3) | Chunked `File.slice()` handles multi-GB files with <50 MB RAM! | **Phase 2** |
| 13–14 | File Metadata / File Comparison | **Easy–Med** | `file-type` + text/hex diff (`diff`) | Text diff easy; binary diff memory-heavy | **Phase 3** |
| 15 | Duplicate File Finder | **Medium** | Chunked `crypto.subtle` / `hash-wasm` + File System Access API | High RAM/disk friction in browser | **Defer** |
| 16–17 | EPUB Reader / EPUB to PDF | **Difficult** | `epub.js` (Reader) / EPUB->PDF layout rendering | EPUB->PDF pagination fidelity in browser is poor | **Defer EPUB->PDF** |
| 18 | File Size Converter | **Very Easy** | Pure JS math (KB/KiB/MB/MiB) | Low SEO moat; tiny utility | **Phase 3** |
| 19 | File Merger | **Medium** | Context-dependent (CSV/TXT/PDF/ZIP) | Too ambiguous as generic tool; keep format-specific | **Skip (Split by format)** |

---

### F. Developer Tools (31 Proposed)

> **Architectural Assessment:** Almost all 31 developer tools are **Very Easy / Easy** (`Pure TS` or `<50 KB` libs), carry **zero mobile RAM risk**, and fit the privacy promise ("paste JWTs/configs/keys without leaking them to servers"). However, IT-Tools and CyberChef already own this space for power users, and Google AdSense RPMs on pure dev tools vary. **Recommendation: Launch as cohesive Phase 2 hub** (12–15 highest-intent dev tools), reusing `fflate`, `crypto.subtle`, and code-editor components.

| Group | Tools | Feasibility | Likely Dependencies | Phase |
|---|---|---|---|---|
| **JSON Suite (1–6)** | JSON Formatter, Minifier, Validator, Diff, JSON to TypeScript, JSON to Zod | **Very Easy–Easy** | Native `JSON.parse`, `diff`, `json-to-ts` / AST generator | **Phase 2** |
| **Data Formats (7–9)** | XML Formatter, YAML Formatter, YAML to JSON | **Easy** | `js-yaml` (`MIT`), `fast-xml-parser` (`MIT`) | **Phase 2** |
| **Encoding & Crypto (10–18)** | Base64 Enc/Dec, URL Enc/Dec, HTML Entity, JWT Decoder, UUID Gen, Password Gen, Hash Gen | **Very Easy** | Native `TextEncoder`, `crypto.randomUUID()`, `crypto.getRandomValues()`, `crypto.subtle` | **Phase 2** |
| **Code & Query (19–26)** | Regex Tester, SQL Formatter, CSS/JS/HTML Minifier, CSS Formatter, Code Diff, Markdown Editor | **Easy–Med** | `sql-formatter`, `prettier` standalone (heavy ~1–2 MB!), `terser`, `diff` | **Phase 2 / 3** |
| **Dev Utilities (27–31)** | Color Converter, Timestamp Converter, Cron Parser, QR Code Generator, QR Code Scanner | **Very Easy–Easy** | `qrcode` (`MIT`), `jsQR` / `BarcodeDetector` API, `cronstrue` | **Phase 2** |

---

### G. AI and Privacy Tools (20 Proposed)

#### Privacy Tools (15–20) — **High Priority!**
| # | Tool | Feasibility | Engine | Phase |
|---|---|---|---|---|
| 15 | Metadata Cleaner (Unified Image+PDF+Audio) | **Easy–Med** | `exifr` + `piexifjs` + `@cantoo/pdf-lib` | **MVP** (Image + PDF) |
| 16 | GPS Data Remover | **Easy** | `exifr` + `piexifjs` + Canvas | **MVP** |
| 17 | PDF Metadata Cleaner | **Easy** | `@cantoo/pdf-lib` | **MVP** |
| 18 | Audio Metadata Cleaner | **Medium** | ID3/MP4 atom parser | **Phase 3** |
| 19 | Video Metadata Cleaner | **Advanced** | `MP4Box.js` / `ffmpeg.wasm` (LGPL) | **Phase 3** |
| 20 | C2PA Content Credentials Inspector | **Medium** | `@contentauth/c2pa-web` (`MIT`, WASM) | **Phase 3 / 4** |

#### AI-Powered Utilities (1–14) — **Deferred to Phase 4 (Strict Reality Check)**
| # | Tool | Feasibility | Model Size & Runtime Reality | Licensing & Value Assessment | Phase |
|---|---|---|---|---|---|
| 1 | AI Background Remover | **Advanced** | ~42–85 MB quantized ONNX (`WebGPU` fast, CPU slow) | **TRAP:** `bria-rmbg-1.4` is `CC-BY-NC` (no commercial/AdSense use!). Must use `Apache/MIT` alternative (e.g., MODNet/U2-Net/RMBG-2.0 check license) | **Phase 4** |
| 2–3 | AI Upscaler / Denoiser | **Difficult** | 15–65 MB ONNX + massive tensor VRAM | Crashes mobile tabs on >1000px images; very slow on CPU | **Phase 4** |
| 4 | AI OCR | **Medium–Adv** | `Tesseract.js` (`Apache-2.0`) ~10–30 MB WASM + language data | Most reliable local OCR; **top candidate for early Phase 4** | **Phase 4** |
| 5–6 | Caption / Alt Text Gen | **Difficult** | Vision-language models (200–900 MB+) | Unacceptable download wait for quick web utility | **Not Suitable Initially** |
| 7–9 | Face Blur / Object Detect / Classify | **Medium–Adv** | MediaPipe / ONNX (`Apache-2.0`) ~5–25 MB | **Face Blur** has strong privacy alignment! Good Phase 4 candidate | **Phase 4** |
| 10–12 | Audio Transcribe / Subtitles / Speech Translate | **Difficult** | Whisper tiny/base quantized ONNX (39–140 MB+) | Long download, heavy RAM; desktop WebGPU viable only | **Phase 4** |
| 13–14 | Document Summarizer / PDF Chat | **Not Suitable Initially** | Browser LLMs need 1–4 GB weights + WebGPU | Impractical for organic quick-visit users on mobile/average laptops | **Not Suitable Initially** |

---

## 3. Shared Processing Engines & Tool Dependencies

Building shared, lazy-loaded processing engines prevents code duplication across 100+ future tools:

1. **Image Codec & Transform Engine (`@jsquash/*` + `OffscreenCanvas` + `fflate`)**
   - Powers: *Image Compressor, Bulk Compressor, Image Resizer, Image Converter, PNG/JPG/WebP/AVIF presets, Image Cropper, Image Rotator/Flipper, SVG to PNG, Image-to-PDF input prep*.
2. **Metadata Inspection & Scrubbing Engine (`exifr` + `piexifjs` + `@cantoo/pdf-lib`)**
   - Powers: *Image Metadata Viewer, EXIF Remover, GPS Remover, PDF Metadata Viewer/Cleaner, Chained Privacy Pipeline*.
3. **PDF Structural & Render Engine (`PDF.js` + `@cantoo/pdf-lib` + `qpdf-wasm` later)**
   - Powers: *PDF Merger, Splitter, Page Extractor, Page Organizer (Reorder/Rotate/Delete), Image to PDF, PDF to Image, Password Protect/Unlock, Watermark/Numbers/Sign (Phase 2)*.
4. **Archive & Streaming Package Engine (`fflate`)**
   - Powers: *Multi-file ZIP download across ALL batch tools + standalone Phase 2 ZIP Creator/Extractor*.
5. **Dev Text/Crypto Engine (`crypto.subtle` + `diff` + parsers)**
   - Powers: *Phase 2 Developer Tools + File Hash Generator*.

---

## 4. Phased Release Roadmap

- **Phase 1 (MVP — 15 Core Tools):** Image Hub (7) + Privacy/Metadata Hub (3) + Core PDF Hub (5) + Chained *Image Privacy & Web Prep* pipeline.
- **Phase 1.5 (Post-MVP Polish & Format Landing Pages):** Dedicated high-intent format landing pages where search demand warrants distinct instructions/presets (*PNG to WebP, JPG to WebP, WebP to PNG*) + PWA offline caching for core Image/PDF tools.
- **Phase 2 (Expansion + Pre-AdSense Maturity):** `qpdf-wasm` PDF Compressor, PDF Watermark/Page Numbers/Visual Signer/Text Extractor, SVG Optimizer, Image Watermark/Favicon/Base64/Color Extractor, Top 12 Developer Tools, ZIP Creator/Extractor, Hash Generator, CSV/JSON/Markdown converters.
- **Phase 3 (Audio + Lightweight Video + Docs):** Web Audio suite, Video Frame/Thumbnail Extractor & Video Metadata Viewer, `Mediabunny`/WebCodecs lightweight Video Trimmer/Muter/GIF (with strict mobile caps), DOCX/XLSX viewers, C2PA Inspector.
- **Phase 4 (Opt-In Local AI — Cloudflare R2 Backed):** `Tesseract.js` OCR, Privacy Face Blur, Commercially-licensed WebGPU Background Removal & Whisper Transcription (only for capable devices with clear download size disclosure).
