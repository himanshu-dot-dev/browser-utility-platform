# MVP Specification & First-Release Prioritization

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Specification Date:** 2026-12-30

---

## 1. First-Release Strategy Comparison & Scorecard

### Strategies Evaluated
- **Strategy A — Image-First Platform:** Only image compression, resizing, conversion, and EXIF cleaning. *(Strong technical reliability, fast build, but narrower cross-category workshop appeal and less resilience against Squoosh/TinyPNG.)*
- **Strategy B — Image + PDF Platform:** Image and PDF tools without dedicated privacy/metadata hub positioning. *(High demand, but misses the clean privacy differentiation angle.)*
- **Strategy C — Multi-Category Starter (Image + PDF + Dev + Selected Video/Audio):** Broad showcase across 4–5 categories at launch. *(High maintenance, dilutes SEO authority, video `ffmpeg.wasm` introduces `COOP`/`COEP` AdSense conflict, GPL risk, and mobile OOM failures.)*
- **Strategy B+ (Recommended) — Image + Privacy/Metadata + Core PDF Workshop:** 15 tightly coupled, 100% client-side tools sharing 3 core engines + a signature chained *Image Privacy & Web Prep Pipeline*.

### Transparent Prioritization Scorecard (1–10 Scale; Weighted Total / 10)

| Evaluation Criterion | Weight | Strategy A (Image Only) | Strategy B (Image + PDF) | Strategy C (Broad w/ Video+Dev) | **Strategy B+ (Image + Privacy + Core PDF)** |
|---|---|---|---|---|---|
| Search Intent & Demand Potential | 20% | 8.0 | 9.0 | 9.0 | **9.2** |
| Browser Reliability & Mobile Safety | 20% | 9.5 | 8.5 | 4.5 *(video OOM)* | **8.8** |
| Competitive Differentiation | 20% | 7.0 | 7.5 | 6.5 | **8.8** *(chained privacy + batch)* |
| Build Speed & Low Complexity | 15% | 9.0 | 7.5 | 4.0 | **7.8** |
| Shared Engine Synergy & Workflows | 15% | 8.0 | 8.5 | 5.5 | **9.5** |
| SEO Focus & AdSense Readiness | 10% | 8.5 | 8.5 | 5.0 *(COOP/COEP clash)* | **9.0** |
| **Weighted Score** | **100%** | **8.30** | **8.28** | **5.98** | **8.88 (Winner)** |

---

## 2. MVP Feature Tiering

- **Essential Launch Features (Core 15 Tools + Pipeline):** Listed in Section 3 below.
- **High-Value Secondary Features (Include if schedule allows in late MVP / Phase 1.5):**
  - Dedicated format-pair landing pages (`PNG to WebP`, `JPG to WebP`, `WebP to PNG`) once unique format-specific guidance & presets are written.
  - Persistent preset memory in `localStorage` (e.g., remember preferred WebP quality 80).
- **Nice-to-Have Features (Phase 1.5 / Phase 2):**
  - PWA Service Worker offline caching for core Image/PDF tools.
  - Keyboard shortcuts across Cropper and PDF Page Organizer.
- **Explicitly Deferred Features:**
  - Deep PDF Compressor (`qpdf-wasm` + raster fallback -> Phase 2).
  - PDF Watermark / Signer / Page Numbering / Text Extractor -> Phase 2.
  - All Developer, Document, Audio, Video (`ffmpeg.wasm`), and Local AI (`Tesseract.js`, `ONNX`) tools -> Phases 2–4.

---

## 3. Exact MVP Tool Specifications (15 Tools + 1 Chained Pipeline)

### Hub 1: Image Tools (`/image-tools/`)

#### 1. Image Compressor (`/image-tools/image-compressor/`)
- **Problem & Users:** Creators, developers, and everyday users need smaller JPG/PNG/WebP/AVIF files without uploading personal photos or hitting TinyPNG's 20-image cap.
- **Search Intent:** `"compress image online"`, `"compress jpg without losing quality"`, `"local bulk image compressor"`.
- **Features:** Single & multi-file batch queue, per-format quality slider, optional target-dimension cap, side-by-side before/after visual comparison slider, exact byte/% savings, optional "Strip EXIF Metadata" toggle, individual or ZIP download (`fflate`).
- **Tech:** `@jsquash/jpeg`, `@jsquash/webp`, `@jsquash/png`, `@jsquash/avif`, `OffscreenCanvas`, `fflate`.
- **Compatibility & Limits:** Modern evergreen browsers; sequential 1-worker mode on mobile; soft warning above 30 MB/file or 25 images/batch on mobile.
- **User Flow:** Drop images -> adjust quality/format -> inspect live preview diff -> click Compress / Download ZIP.
- **Acceptance Criteria:** 10 mixed JPG/PNG files compress locally with zero network payload requests; ZIP downloads intact; `URL.revokeObjectURL` cleans memory on reset.
- **Advantage vs. Competitors:** Combines Squoosh-grade codecs + visual diff slider *with* TinyPNG-style batch ZIP export and zero uploads.

#### 2. Bulk Image Compressor (Unified or Distinct Intent Scope)
- **Specification Decision:** Share the exact same worker queue and UI engine as Image Compressor. If published as a separate route `/image-tools/bulk-image-compressor/` in Phase 1.5, differentiate UI default to multi-folder/queue preset table + ZIP naming rules; **for Day-1 MVP, keep unified inside `/image-tools/image-compressor/`** to avoid thin duplicate pages under Google's Scaled Content Abuse policy (and target bulk keywords cleanly in dedicated sections/presets). *(Wait: that reduces bloat while preserving all functionality—giving 14 distinct single-tool URLs + 1 Pipeline URL = 15 live tool pages!)*

Let's keep all 15 distinct MVP launch pages sharp and non-overlapping:
1. **Image Compressor** (single + batch + before/after diff)
2. **Image Resizer**
3. **Image Converter** (JPG / PNG / WebP / AVIF batch)
4. **Image Cropper** (interactive crop + aspect ratios)
5. **Image Rotator & Flipper** (unified fast transform tool—avoids thin 1-button pages)
6. **SVG to PNG Converter**
7. **Image to PDF**
8. **Image Metadata & EXIF Viewer**
9. **Image EXIF & GPS Remover**
10. **PDF Metadata Viewer & Remover**
11. **PDF Merger**
12. **PDF Splitter & Page Extractor**
13. **PDF Page Organizer** (Reorder, Rotate, Delete pages in one visual grid)
14. **PDF to Image**
15. **PDF Password Protector & Unlocker** *(plus the **Image Privacy & Web Prep Pipeline** integrated across Image/Privacy tools!)*

Let's detail each remaining MVP tool clearly:

#### 2. Image Resizer (`/image-tools/image-resizer/`)
- **Problem & Search Intent:** Resize photos by px or percentage for web/forms (`"resize image online"`, `"bulk image resizer"`).
- **Features:** Width/height inputs, aspect-ratio lock, percentage scale, common presets (1080p, 1200px web, square), batch resize + ZIP, format preserve or convert.
- **Tech:** `createImageBitmap` + `OffscreenCanvas` (or `@jsquash/resize` high-quality Lanczos option).
- **Limits:** Warn on iOS Safari canvas limits (>16.7 MP output).
- **Acceptance Criteria:** Maintains crisp aspect ratio; batch of 20 images exports resized in ZIP without UI freeze (`INP <= 200ms`).

#### 3. Image Converter (`/image-tools/image-converter/`)
- **Problem & Search Intent:** Convert between JPG, PNG, WebP, and AVIF (`"image format converter"`, `"webp to png"`, `"jpg to webp"`).
- **Features:** Batch conversion, transparency background fill picker when converting PNG/WebP alpha -> JPG, quality control, ZIP export.
- **Tech:** `@jsquash/*` codecs + `Canvas` decode + `fflate`.
- **Advantage:** Instant local multi-file conversion with zero daily credit caps (unlike CloudConvert/Convertio).

#### 4. Image Cropper (`/image-tools/image-cropper/`)
- **Problem & Search Intent:** Crop photos to custom or locked aspect ratios (`"crop image online"`, `"image cropper"`).
- **Features:** Touch-friendly interactive crop box, aspect presets (Free, 1:1, 16:9, 4:3, 4:5), exact pixel readout, output format choice.
- **Tech:** React canvas overlay + `OffscreenCanvas`/`Canvas` crop export.
- **Acceptance Criteria:** Smooth touch dragging on mobile viewports without page scroll conflict.

#### 5. Image Rotator & Flipper (`/image-tools/image-rotator-flipper/`)
- **Problem & Search Intent:** Fix sideways phone photos or mirror images (`"rotate image online"`, `"flip image horizontally"`).
- **Features:** 90°/180°/270° rotate, horizontal/vertical flip, batch apply, lossless orientation fix option or clean pixel re-render.
- **Tech:** `Canvas` transform + `exifr` initial orientation normalization.

#### 6. SVG to PNG Converter (`/image-tools/svg-to-png/`)
- **Problem & Search Intent:** Rasterize vector SVG logos/icons to crisp high-DPI PNGs (`"svg to png converter"`).
- **Features:** Custom pixel width/height or scale multiplier (1x, 2x, 4x), transparent or solid background, batch support.
- **Tech:** Sanitized SVG Blob URL -> `Image()` -> `Canvas.toBlob('image/png')`.
- **Limitations:** Clearly warn if SVG references external blocked cross-origin `<image>` URLs (browser security tainting).

#### 7. Image to PDF (`/image-tools/image-to-pdf/` — cross-linked from `/pdf-tools/`)
- **Problem & Search Intent:** Combine scans/receipts/photos into one PDF (`"jpg to pdf"`, `"images to pdf"`).
- **Features:** Drag-and-drop image ordering, page size (Fit to Image, A4, Letter), orientation (Auto/Portrait/Landscape), margin presets, optional pre-compression to keep PDF small.
- **Tech:** `@cantoo/pdf-lib` + `@jsquash/jpeg`.
- **Advantage:** Solves the classic "50 MB photo PDF" bloat via built-in optional image downscaling before embedding.

---

### Hub 2: Privacy & Metadata Tools (`/privacy-tools/`)

#### 8. Image Metadata & EXIF Viewer (`/privacy-tools/image-metadata-viewer/`)
- **Problem & Search Intent:** Inspect hidden camera model, timestamps, software, and GPS coordinates inside photos (`"exif viewer online"`, `"check photo metadata"`).
- **Features:** Grouped readable table (Camera, Exposure, Date/Time, GPS Coordinates + privacy alert badge if location present, XMP/IPTC), JSON export, one-click button: **"Remove All Metadata Now"** (chains directly into #9).
- **Tech:** `exifr` (`MIT`) — reads header bytes fast with minimal RAM.
- **Compatibility:** Supports JPG, TIFF, HEIC/AVIF/PNG/WebP chunks where supported by `exifr`.

#### 9. Image EXIF & GPS Remover (`/privacy-tools/exif-remover/`)
- **Problem & Search Intent:** Strip GPS coordinates and device metadata before posting photos online (`"remove exif data"`, `"remove gps from photo"`).
- **Features:** Batch dropzone, live count of metadata tags/GPS found *before* vs *0 tags remaining after*, lossless JPEG segment stripping (`piexifjs` / segment strip) with fallback to Canvas pixel re-encode for PNG/WebP, ZIP download, plus one-click chain to Resize/Compress.
- **Tech:** `exifr` (verify clean) + `piexifjs` (lossless JPEG) + `Canvas` (PNG/WebP).
- **Acceptance Criteria:** Re-inspecting output file with `exifr` confirms zero GPS/EXIF tags remain.

#### 10. PDF Metadata Viewer & Remover (`/privacy-tools/pdf-metadata-remover/`)
- **Problem & Search Intent:** Inspect and scrub Author, Creator, Producer, Title, Subject, Keywords, and creation dates from PDFs (`"remove pdf metadata"`, `"pdf metadata viewer"`).
- **Features:** Before/after metadata table, selective or full metadata wipe, clear caveat if document contains rasterized visual info (metadata cleaner != redaction).
- **Tech:** `@cantoo/pdf-lib`.

---

### Hub 3: Core PDF Workshop (`/pdf-tools/`)

#### 11. PDF Merger (`/pdf-tools/pdf-merger/`)
- **Problem & Search Intent:** Combine multiple confidential PDFs into one (`"merge pdf without upload"`, `"combine pdf online free"`).
- **Features:** Multi-file dropzone, first-page thumbnail preview + page count per file, drag-and-drop file ordering, client-side combine, instant download.
- **Tech:** `@cantoo/pdf-lib` + `PDF.js` (thumbnails).
- **Limits:** Warn if combined total exceeds ~150 MB on mobile; fail gracefully on encrypted PDFs with prompt to unlock first.

#### 12. PDF Splitter & Page Extractor (`/pdf-tools/pdf-splitter/`)
- **Problem & Search Intent:** Extract specific page ranges (`1-3, 5, 8-10`) or split every page into separate PDFs (`"split pdf online"`, `"extract pdf pages"`).
- **Features:** Visual page thumbnail grid (`PDF.js`), click-to-select pages or range syntax input, mode switch (Extract into 1 PDF vs Split into individual PDFs in ZIP).
- **Tech:** `PDF.js` + `@cantoo/pdf-lib` + `fflate`.

#### 13. PDF Page Organizer (`/pdf-tools/pdf-page-organizer/`)
- **Problem & Search Intent:** Reorder, rotate (90°/180°/270°), or delete unwanted pages in one PDF (`"reorder pdf pages"`, `"delete pdf pages"`, `"rotate pdf"`).
- **Features:** Unified interactive page grid with drag-to-reorder, per-page rotate and delete icons, undo last action, export clean PDF.
- **Tech:** `PDF.js` (lazy thumbnail render via IntersectionObserver so 100-page PDFs don't crash mobile!) + `@cantoo/pdf-lib`.

#### 14. PDF to Image (`/pdf-tools/pdf-to-image/`)
- **Problem & Search Intent:** Convert PDF pages to PNG, JPG, or WebP images (`"pdf to png"`, `"pdf to jpg"`).
- **Features:** Output format selector, resolution/scale selector (1x Screen, 2x High, 3x Print—with mobile memory warning at 3x), page range filter, batch ZIP export.
- **Tech:** `PDF.js` + `Canvas` / `@jsquash/*` + `fflate`.

#### 15. PDF Password Protector & Unlocker (`/pdf-tools/pdf-password-protect/`)
- **Problem & Search Intent:** Add AES-256 password protection to a PDF, or remove a password from a PDF *whose password the user already knows* (`"password protect pdf"`, `"remove password from pdf"`).
- **Features:** Mode toggle (`Protect` vs `Unlock with Known Password`), explicit policy notice that password cracking is unsupported, zero-upload guarantee (passwords never leave browser memory).
- **Tech:** `@cantoo/pdf-lib` (`encrypt()`) + `qpdf-wasm` (`Apache-2.0`) for robust AES-256 decryption/re-encryption.

### Signature Cross-Tool Workflow (Embedded in Image & Privacy Hubs)
- **Image Privacy & Web Prep Pipeline:** Allows selecting multiple photos -> (1) Strip EXIF/GPS -> (2) Resize to max width -> (3) Convert to WebP/AVIF -> (4) Compress -> (5) Export single ZIP archive—all in one continuous worker pass without saving intermediate files.
