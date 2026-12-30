# Hosting, Domain & Infrastructure Cost Plan

**Project:** Utility Lab (`browser-utility-platform` — internal codename only)  
**Research & Pricing Verification Date:** 2026-12-30  
**FX Reference Used for INR Estimates:** ~₹95.00 per 1 USD (2026 spot range ~₹94.00–₹96.20/USD; live rates fluctuate).

> **Important Note:** All costs below distinguish **Verified Official Plan Limits/Pricing** from **Scenario Modeling Assumptions**. Never assume an infrastructure layer remains free at every traffic or asset-delivery scale.

---

## 1. Free Static Hosting vs. Free Application Server

| Dimension | Free Static Hosting (Cloudflare Pages) | "Free Tier" Server / Backend (VPS / PaaS) |
|---|---|---|
| **Execution Model** | Pre-built HTML/CSS/JS/WASM served from global CDN edge caches; computation runs in user's browser | Remote CPU/RAM processes uploaded files and renders responses per request |
| **Bandwidth / Compute Bottleneck** | Zero server CPU used for file processing; scales effortlessly with traffic | File uploads + FFmpeg/PDF processing exhaust free CPU/RAM/egress within dozens of concurrent users |
| **Operational Overhead** | No OS patching, no queues, no temp file cleanup cron jobs, no storage leaks | Server crashes, disk exhaustion, abuse/malware uploads, GDPR/retention liability |
| **Commercial Use** | Explicitly permitted on Cloudflare Pages Free | Many "free" PaaS tiers restrict commercial traffic or sleep on inactivity |

---

## 2. Intended Stack & Verified Provider Limits (2026-12-30)

### 2.1 Domain Registration — Hostinger (India)
- **Role:** Registrar only for the eventual `.com` domain (DNS delegated to Cloudflare nameservers).
- **Verified Pricing (Hostinger India):**
  - First-year promotional `.com` registration: **~₹899 – ₹1,499** (varies by promo/term).
  - Standard `.com` renewal: **₹1,499 / year** + **18% GST** = **~₹1,769 / year** (ICANN fee ~₹17; WHOIS privacy protection included free).
- **Important Rule:** Do not purchase any domain until brand availability and trademark checks are complete.

### 2.2 DNS, CDN & Static Hosting — Cloudflare Pages (Free Plan)
- **Commercial Use:** **Allowed** (verified).
- **Static Asset Bandwidth & Requests:** **Unlimited** (no monthly GB cap on static assets).
- **Builds:** **500 builds / month**, 1 concurrent build, 20-minute build timeout.
- **Project Limits:** Max **20,000 files** per deployment; max **25 MiB per individual file**.
- **Preview Deployments:** Supports branch/commit previews on `*.pages.dev` (`browser-utility-lab-preview.pages.dev`) with automatic `X-Robots-Tag: noindex` on hash previews and configurable `_headers` rules for the `.pages.dev` root.
- **SSL & DNS:** Free Universal SSL and global Anycast DNS.

### 2.3 Large Asset Distribution — Cloudflare R2 (Phase 3/4 Only)
Why R2 is needed later: Cloudflare Pages enforces a **25 MiB per-file limit**. While all MVP assets (Astro HTML, React islands, `@jsquash/*` codecs <500 KB each, `PDF.js`, `@cantoo/pdf-lib`) easily fit under 25 MiB, future `ffmpeg.wasm` (~20–31 MiB) or AI ONNX models (40–150+ MiB) will require **Cloudflare R2** + aggressive browser `Cache-Control` / `Cache API` caching.
- **Verified R2 Free Tier (per month):**
  - Standard Storage: **10 GB-month**
  - Class A Operations (writes/uploads/lists): **1 million requests**
  - Class B Operations (reads/downloads): **10 million requests**
  - Egress (outbound bandwidth): **$0 (Free)**
- **Verified R2 Paid Rates (above free tier):**
  - Standard Storage: **$0.0185 / GB-month** (updated rate; ~₹1.76/GB-mo)
  - Class A: **$4.50 / million** (~₹427.50/M)
  - Class B: **$0.36 / million** (~₹34.20/M)
  - Egress: **$0**

---

## 3. Alternative Static Hosting Evaluation

| Provider | Commercial Use on Free Tier? | Free Bandwidth / Requests | Free Build / Deploy Limits | Paid Tier Trigger | Verdict |
|---|---|---|---|---|---|
| **Cloudflare Pages (Recommended)** | **Yes** | **Unlimited static** | 500 builds/mo, 25 MiB/file | Only if needing Workers/SSR scale or team seats | **Winner** — unlimited static bandwidth + commercial use allowed |
| **Vercel Hobby** | **No (Strictly personal/non-commercial)** | 100 GB/mo, 1M CDN reqs | 100 deploys/day | Mandatory **Pro ($20/mo/seat = ~₹1,900/mo)** as soon as ads/business launch | **Rejected** — Hobby blocks AdSense commercial monetization |
| **Netlify Free** | Yes | Metered via **300 credits/mo** (~15 GB bandwidth equivalent) | Metered via same 300 credits (~20–30 deploys) | Hard pause when credits run out; **Pro $20/mo (~₹1,900/mo)** | **Backup only** — 300-credit ceiling quickly exhausted at 10k–100k visitors |

---

## 4. Traffic & Asset Cost Scenarios (in INR)

### Modeling Assumptions
- **MVP Asset Profile (Scenarios 1–4A):** Static HTML/CSS/JS + `@jsquash/*`, `PDF.js`, `@cantoo/pdf-lib`, `exifr`, `piexifjs`, `fflate` — every individual file is **< 2 MiB** (well under Cloudflare Pages' 25 MiB cap), so **R2 is not needed in MVP**.
- **Future AI/Heavy WASM Profile (Scenario 4B):** Assumes Phase 4 AI models (e.g., 50 MB ONNX model) hosted on Cloudflare R2, with **30% of 1M visitors** triggering an uncached Class B fetch (~1–2 R2 reads per user session; note: `Cache API` / HTTP cache headers reduce repeat R2 hits).
- **Domain Cost Amortized:** Initial year ~₹1,060–₹1,769; renewal **₹1,769/year** (~₹147/month including 18% GST).

| Scenario | Monthly Visitors | Hosting (CF Pages Free) | R2 Storage & Ops | Domain (Amortized w/ GST) | Total Monthly Est. (INR) | Total Annual Est. (INR) | Notes / Bottlenecks |
|---|---|---|---|---|---|---|---|
| **1. Initial Launch** | 0 – 1,000 | ₹0 | ₹0 (Not needed) | ~₹147/mo (₹1,769/yr) | **~₹147** | **~₹1,769** | Watch 500 builds/mo limit during active iteration (use local dev + batch PRs) |
| **2. Early Growth** | 10,000 | ₹0 | ₹0 (Not needed) | ~₹147/mo | **~₹147** | **~₹1,769** | Unlimited static bandwidth absorbs spikes cleanly |
| **3. Traction** | 100,000 | ₹0 | ₹0 (MVP assets on Pages) | ~₹147/mo | **~₹147** | **~₹1,769** | Zero server scaling required; focus purely on CWV & SEO |
| **4A. Scale (MVP/Ph 2 Static Only)** | 1,000,000 | ₹0 | ₹0 (If all chunks <25 MiB) | ~₹147/mo | **~₹147** | **~₹1,769** | Verify Cloudflare Terms / fair-use if hosting custom heavy binaries on Pages instead of R2 |
| **4B. Scale (With Phase 4 AI/R2)** | 1,000,000 | ₹0 | ₹0 (within 10M free Class B ops & 10 GB storage, $0 egress!) | ~₹147/mo | **~₹147** | **~₹1,769** | Even at 15M R2 Class B reads (5M overage): 5 × ₹34.20 = **~₹171/mo extra** (~₹318/mo total) |

> **Reality Check:** If you later add **Cloudflare Pages Functions** (SSR/API) beyond 100,000 dynamic requests/day, Workers Paid starts at **$5/month (~₹475/mo)**. Keeping the site **100% static** avoids this entirely. Also watch **build frequency** during development (preview builds count toward the 500 builds/month Free cap; upgrade to Pages Pro at $20/mo only if team builds exceed 500/month).

---

## 5. Deployment Recommendations

1. **Preview Phase:** Deploy `main` or `preview` branch to `browser-utility-lab-preview.pages.dev` with `_headers` enforcing `X-Robots-Tag: noindex, nofollow` across all preview URLs.
2. **Production Domain Cutover:** Register `.com` at Hostinger -> point nameservers to Cloudflare -> attach custom domain in Cloudflare Pages -> configure `PUBLIC_SITE_URL` in `site.config.ts` -> verify HTTP 301 redirect from `pages.dev` production alias (or keep `X-Robots-Tag: noindex` on `*.pages.dev` specifically via `_headers` host rule so Google never indexes duplicate `pages.dev` copies).
3. **Immutable Asset Caching:** Configure long `Cache-Control: public, max-age=31536000, immutable` headers for hashed Astro JS/WASM chunks so repeat tool visits cost zero bandwidth and load instantaneously.
