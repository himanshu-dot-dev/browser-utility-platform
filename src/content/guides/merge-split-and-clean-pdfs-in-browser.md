---
title: "Merge, Split & Clean PDFs Locally in Your Browser"
description: "How browser-based PDF merging, range splitting, page rotation, AES-256 encryption, and metadata removal work in local memory without uploading sensitive files."
publishedAt: 2026-12-31
category: "pdf-tools"
readingMinutes: 4
relatedToolIds: ["pdf-merger", "pdf-splitter", "pdf-page-organizer", "pdf-password-protect", "pdf-metadata-remover"]
---

Contracts, tax returns, resumes, and ID scans are some of the most sensitive documents people handle online. Traditional PDF websites upload those files to remote servers before returning a merged or split document. Modern browser APIs remove that requirement for everyday structural PDF tasks.

## How Local PDF Manipulation Works

TabTinker splits PDF handling across two focused browser libraries:

1. **Thumbnail previews (`PDF.js`):** Renders page previews onto local canvases inside your browser so you can inspect page order and orientation without sending document images over the network.
2. **Structural editing & encryption (`@cantoo/pdf-lib`):** Copies exact page objects between PDFs when merging or splitting, updates page rotation matrices (`90°`, `180°`, `270°`), clears Info dictionary and XMP XML metadata fields, and applies `AES-256` (`/V 5 /R 6`) password protection directly in browser RAM.

Because pages are copied structurally during merging, splitting, and organizing, embedded vector fonts and sharp text stay untouched instead of being re-compressed as blurry images.

## Choosing the Right Local PDF Tool

| Task | Recommended Tool | Quality Impact |
|---|---|---|
| Combine contracts or application packets | [PDF Merger](/pdf-tools/pdf-merger/) | Lossless page copy |
| Pull specific pages or split all pages to ZIP | [PDF Splitter](/pdf-tools/pdf-splitter/) | Lossless page copy |
| Fix sideways scans or delete cover sheets | [PDF Page Organizer](/pdf-tools/pdf-page-organizer/) | Lossless rotation & reorder |
| Remove hidden author & software properties | [PDF Metadata Remover](/privacy-tools/pdf-metadata-remover/) | Layout & text unchanged |
| Lock a PDF with a password before emailing | [PDF Password Protector](/pdf-tools/pdf-password-protect/) | AES-256 encryption |

## Practical Browser Constraints to Know

- **Password-locked inputs:** Encrypted PDFs must be unlocked using your known password in [PDF Password Protector & Unlocker](/pdf-tools/pdf-password-protect/) before merging, splitting, or clearing metadata.
- **Large document RAM limits:** Because everything executes inside your browser tab, combining very large PDFs (150 MB+) on low-memory mobile phones can approach tab memory limits. For long documents, process in smaller batches or convert pages at `1x` scale in [PDF to Image](/pdf-tools/pdf-to-image/).
- **Metadata cleaning vs. redaction:** Clearing PDF metadata removes hidden Author, Title, Producer, and XMP tags; it does not black out visible text on pages.
