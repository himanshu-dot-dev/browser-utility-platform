# Privacy Architecture, Compliance & Google AdSense Plan

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Research Date:** 2026-12-30  
**Disclaimer:** This document outlines technical privacy architecture and regulatory frameworks based on public guidance; it is **not formal legal advice**. Legal counsel or formal compliance review should verify policy text before enabling advertising or analytics.

---

## 1. The Honest Privacy Promise (Distinguishing File Data vs. Site Telemetry)

Many "privacy" websites overclaim *"we collect zero data"* while loading Google Analytics, AdSense, and Google Fonts. That damages trust. Utility Lab will communicate two distinct layers transparently:

### Layer 1: User Files & Document Content (Strictly Local)
- **Promise:** *"Your selected files are processed locally inside your browser and are never uploaded to our servers."*
- **Technical Guarantees:**
  - Zero file-upload HTTP endpoints (`POST /upload` does not exist).
  - Processing executes inside ephemeral Web Workers using browser RAM.
  - No file names, file hashes, EXIF GPS coordinates, or PDF contents are logged to analytics.
  - Object URLs and worker buffers are released on clear/close; no persistent cloud storage exists.
  - **Self-Verifiable Proof:** Users can inspect the browser DevTools `Network` tab while dropping/processing a file and observe zero file-payload network requests (and even disconnect Wi-Fi after loading an MVP tool page).

### Layer 2: Website Infrastructure & Third-Party Services (Separate From Files)
Even when files never leave the device, loading a webpage involves network requests:
- **Cloudflare Edge (CDN/DNS):** Processes standard HTTP connection metadata (IP address, User-Agent, request path) for routing, DDoS protection, and caching.
- **Fonts:** Recommend **system font stack or self-hosted WOFF2 fonts** served directly from our own origin—avoiding external `fonts.googleapis.com` requests in MVP.
- **Analytics (Optional, Phase 1/2):** If used, prefer privacy-respecting aggregate metrics (or Google Analytics with explicit consent controls where required) tracking *only* page views, tool completion counts, and anonymized error categories—never file metadata.
- **Future Google AdSense (Post-Launch):** Will set/read cookies or device identifiers for ad delivery, measurement, and personalization subject to regional consent rules.

---

## 2. Regional Regulatory Considerations (International `.com` Audience)

1. **European Economic Area (EEA), UK, and Switzerland (GDPR / UK GDPR / EU User Consent Policy):**
   - **Verified AdSense Requirement:** Google requires publishers serving ads in the EEA, UK, or Switzerland to integrate a **Google-certified Consent Management Platform (CMP)** supporting the **IAB Transparency and Consent Framework (TCF)**.
   - Without valid consent signals, Google restricts delivery to non-personalized/limited ads (lower yield) or halts ad serving.
2. **India (Digital Personal Data Protection Act — DPDP Act):**
   - While user files never reach a server, deploying third-party advertising/analytics cookies or personal identifiers requires a clear, accessible privacy notice explaining what data is collected, purpose of collection, user withdrawal/consent rights, and a grievance contact mechanism.
3. **US States (e.g., CCPA/CPRA) & Other Jurisdictions:**
   - Include standard opt-out / "Your Privacy Choices" disclosures once AdSense personalization is active.

---

## 3. Google AdSense Readiness Plan (Excluded From MVP Launch)

**Core Rule:** Do **not** integrate AdSense into the MVP release. Apply only after the site demonstrates stable organic indexing, real user utility, complete legal pages, and strong Core Web Vitals.

### 3.1 Verified AdSense Eligibility Checklist
- **Original, Valuable Content:** Every tool page must provide a genuinely working tool plus original usage guidance, format documentation, and FAQs (not thin placeholder pages).
- **Clear Navigation & Ownership:** Clean header/footer navigation, valid `<head>` verification snippet support, publisher age >= 18.
- **Mandatory Trust Pages (Required Before Application):**
  - `/about/` — Clear explanation of the platform, local-processing mission, and editorial standards.
  - `/privacy/` — Accurate two-layer policy (Local File Processing vs. Infrastructure/Cookies/Ads/Consent).
  - `/terms/` — Usage terms, acceptable use, limitation of liability (e.g., user responsibility for backups and verifying critical PDF outputs).
  - `/contact/` — Working contact channel (dedicated domain email once purchased) and bug/DMCA/privacy contact path.

### 3.2 Ad Placement & UX Safeguards (Anti-Accidental-Click & Zero-CLS)
Google AdSense policy strictly penalizes accidental clicks caused by placing ads too close to interactive controls:
- **NEVER place ads:**
  - Inside or immediately adjacent (< 24–32px buffer) to the file dropzone, "Select Files" button, "Process", or "Download / Download ZIP" buttons.
  - Overlapping modal dialogs, crop canvases, or drag-and-drop PDF page grids.
  - Using deceptive ad styles that mimic "Download" buttons!
- **Safe Placement Zones (Future Layout):**
  1. **Below-Tool / Above-Documentation Slot:** Clean horizontal container clearly labeled `"Advertisement"` positioned *below* the interactive workspace output bar and *above* the "Supported Formats & Guide" section, with fixed min-height (`min-h-[250px]` or `90px`) to keep `CLS <= 0.1`.
  2. **Desktop Right Sidebar (Optional on Wide Viewports):** Sticky/static 300×250 or 300×600 container separated visually from the tool card; collapses cleanly on mobile without pushing tool buttons around.
  3. **In-Article Slots in `/guides/*`:** Placed naturally between long-form guide sections.

### 3.3 The `COOP` / `COEP` Technical Constraint (Critical Warning)
- Multi-threaded WASM (`SharedArrayBuffer`, used by `@ffmpeg/core-mt`) requires `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.
- **`COEP: require-corp` blocks Google AdSense scripts and third-party ad creatives.** Even `COEP: credentialless` strips credentials/cookies from cross-origin ad requests and can disrupt programmatic fill/personalization.
- **Architectural Safeguard:** All MVP and Phase 2 tool pages avoid `SharedArrayBuffer` and omit `COOP`/`COEP` headers completely, guaranteeing smooth future AdSense integration. Any future Phase 3/4 heavy video or multi-threaded AI tool requiring `COOP`/`COEP` should either use single-threaded WebGPU/WebCodecs or operate without AdSense on isolated sub-routes after explicit testing.

---

## 4. Post-Launch Monetization Roadmap

1. **MVP Launch (Months 0–2):** Zero ads. Focus 100% on reliability, CWV scores, Search Console indexing, and publishing helpful guides.
2. **Pre-Application Audit (Month 3+):** Confirm 15+ live MVP tools + 8+ deep guides are indexed, legal/trust pages are complete, traffic shows steady organic impressions, and CLS/INP pass Core Web Vitals.
3. **CMP + AdSense Integration:** Integrate Google-certified CMP for EEA/UK/CH -> enable AdSense Auto/Manual reserved-height slots -> monitor CWV (`INP`/`CLS`) and bounce rate -> verify ad slots never interfere with mobile dropzones.
