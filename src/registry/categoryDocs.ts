import type { CategoryMeta } from '@/config/site.config';

export interface CategoryTaskGroup {
  readonly title: string;
  readonly description: string;
  readonly toolIds: readonly string[];
}

export interface CategoryUseCase {
  readonly title: string;
  readonly detail: string;
  readonly toolId: string;
  readonly anchorText: string;
}

export interface CategoryFaq {
  readonly question: string;
  readonly answer: string;
}

export interface CategoryDocSpec {
  readonly seoTitle: string;
  readonly metaDescription: string;
  readonly h1: string;
  readonly introParagraphs: readonly string[];
  readonly taskGroups: readonly CategoryTaskGroup[];
  readonly useCases: readonly CategoryUseCase[];
  readonly faqs: readonly CategoryFaq[];
}

export const categoryDocsBySlug: Record<CategoryMeta['slug'], CategoryDocSpec> = {
  'image-tools': {
    seoTitle: 'Free Online Image Tools — Compress & Convert | TabTinker',
    metaDescription:
      'Compress, resize, crop, watermark, and convert JPG, PNG, WebP, and AVIF images locally in your browser with WebAssembly and batch ZIP export. Zero uploads.',
    h1: 'Browser-Based Image Tools',
    introParagraphs: [
      'Shrink oversized camera photos, resize batches to exact pixel dimensions, convert between JPG, PNG, WebP, and AVIF, or turn vector SVGs into high-DPI PNG assets without sending files to a remote server.',
      'Each image tool loads WebAssembly encoders (MozJPEG, WebP, PNG, AVIF) and OffscreenCanvas scaling inside a local Web Worker, so single photos and multi-file batches stay on your device from start to ZIP download.',
    ],
    taskGroups: [
      {
        title: 'Optimize, Resize & Convert Batches',
        description: 'Prepare lighter web imagery with live side-by-side quality comparison and ZIP export.',
        toolIds: [
          'image-compressor',
          'image-resizer',
          'image-converter',
          'image-web-pipeline',
        ],
      },
      {
        title: 'Crop, Rotate & Watermark',
        description: 'Adjust framing, fix sideways phone photos permanently, or stamp text overlays.',
        toolIds: ['image-cropper', 'image-rotator-flipper', 'image-watermark'],
      },
      {
        title: 'Web, Vector & Document Exports',
        description: 'Build favicons, rasterize SVGs, assemble photo PDFs, or extract color palettes and Base64.',
        toolIds: [
          'svg-to-png',
          'favicon-generator',
          'image-to-pdf',
          'image-color-extractor',
          'image-base64',
        ],
      },
    ],
    useCases: [
      {
        title: 'Preparing blog or storefront photos in one pass',
        detail:
          'Strip GPS coordinates, cap width to 1600px, and convert raw JPEGs to WebP in one batch.',
        toolId: 'image-web-pipeline',
        anchorText: 'Open the Image Privacy & Web Prep Pipeline',
      },
      {
        title: 'Turning vector logos into crisp app icons',
        detail:
          'Render SVG marks at 2x–4x resolution or bundle a multi-size favicon.ico and PNG icon kit.',
        toolId: 'favicon-generator',
        anchorText: 'Generate a favicon.ico and PNG icon pack',
      },
      {
        title: 'Making receipts or scans shareable as one PDF',
        detail:
          'Arrange JPG and PNG photos in page order and export a compact A4 or US Letter PDF.',
        toolId: 'image-to-pdf',
        anchorText: 'Combine images into a PDF locally',
      },
    ],
    faqs: [
      {
        question: 'Are photos uploaded to a cloud server when compressing or converting?',
        answer:
          'No. Image decoding, scaling, and WebAssembly encoding execute inside your browser tab using Web Workers and local Blob downloads.',
      },
      {
        question: 'Why does AVIF encoding take longer than WebP?',
        answer:
          'AVIF achieves higher compression efficiency at the cost of heavier math. In client-side WebAssembly, WebP finishes noticeably faster for large mobile batches, while AVIF suits hero graphics where smallest byte size matters most.',
      },
      {
        question: 'Can I keep transparent backgrounds when converting images?',
        answer:
          'Yes, when exporting to PNG, WebP, or AVIF. Converting to JPEG flattens transparency onto the background fill color you choose.',
      },
    ],
  },
  'privacy-tools': {
    seoTitle: 'Privacy & File Security Tools — EXIF, Hash, ZIP | TabTinker',
    metaDescription:
      'Inspect and remove photo EXIF/GPS coordinates, clear PDF metadata, verify SHA-256 checksums, and pack or extract ZIP archives locally with zero uploads.',
    h1: 'Privacy, Metadata & Local File Security Tools',
    introParagraphs: [
      'Photos, PDFs, and downloaded archives frequently carry hidden metadata or unverified contents. Inspect camera EXIF and GPS tags, wipe personal document properties, compute cryptographic checksums, and unpack ZIPs inside browser memory.',
      'Because sensitive files never leave your computer or phone, you can audit and sanitize personal records before sharing them publicly or uploading them to external portals.',
    ],
    taskGroups: [
      {
        title: 'Photo Metadata & GPS Privacy',
        description: 'Inspect embedded camera tags or strip EXIF/XMP/IPTC segments losslessly.',
        toolIds: ['image-metadata-viewer', 'exif-remover'],
      },
      {
        title: 'Document, Checksum & Archive Inspection',
        description: 'Clear PDF properties, verify SHA-256 downloads, and browse ZIP archives safely.',
        toolIds: ['pdf-metadata-remover', 'file-hash-generator', 'zip-creator-extractor'],
      },
    ],
    useCases: [
      {
        title: 'Checking if a photo reveals your home GPS coordinates',
        detail:
          'Read hidden latitude, longitude, camera model, and capture time before posting images online.',
        toolId: 'image-metadata-viewer',
        anchorText: 'Inspect photo EXIF & GPS metadata',
      },
      {
        title: 'Stripping EXIF data without blurring JPEG quality',
        detail:
          'Delete APP1/APP13 metadata markers from JPEG files without re-compressing pixels, and verify 0 tags remain.',
        toolId: 'exif-remover',
        anchorText: 'Remove EXIF and GPS tags losslessly',
      },
      {
        title: 'Verifying downloaded installers or backups',
        detail:
          'Compute SHA-256, SHA-384, and SHA-1 digests locally via Web Crypto and compare against a publisher checksum.',
        toolId: 'file-hash-generator',
        anchorText: 'Verify file SHA-256 checksums',
      },
    ],
    faqs: [
      {
        question: 'Does stripping EXIF data remove faces or text inside the photo?',
        answer:
          'No. Metadata cleaning removes hidden header data such as GPS coordinates, camera specs, and author fields. Visible details in the image pixels stay unchanged.',
      },
      {
        question: 'How does PDF metadata removal differ from PDF redaction?',
        answer:
          'Metadata removal clears hidden properties like Author, Creator, Title, and XMP XML. It does not black out or redact visible text on PDF pages.',
      },
      {
        question: 'Can I verify that zero file bytes leave my browser?',
        answer:
          'Yes. Open browser DevTools (F12) -> Network before running any tool and confirm no POST file upload requests occur.',
      },
    ],
  },
  'pdf-tools': {
    seoTitle: 'Free Online PDF Tools — Merge, Split, Protect | TabTinker',
    metaDescription:
      'Merge, split, reorder, rotate, watermark, number, extract text, convert to images, and AES-256 encrypt PDFs directly in your browser without server uploads.',
    h1: 'Private Browser PDF Tools',
    introParagraphs: [
      'Work with contracts, invoices, application packets, and study notes directly in browser memory. Combine multiple PDFs, extract custom page ranges, rotate sideways scans, stamp page numbers or watermarks, and lock PDFs with AES-256 encryption.',
      'Thumbnails render locally with PDF.js while structural edits and encryption run via @cantoo/pdf-lib and the Web Crypto API, avoiding daily cloud quotas or third-party document storage.',
    ],
    taskGroups: [
      {
        title: 'Combine, Split & Organize Pages',
        description: 'Merge documents, pull specific page ranges, or rotate and reorder individual pages visually.',
        toolIds: ['pdf-merger', 'pdf-splitter', 'pdf-page-organizer'],
      },
      {
        title: 'Protect, Stamp & Number Documents',
        description: 'Add AES-256 password encryption, diagonal watermarks, or clean page numbering.',
        toolIds: ['pdf-password-protect', 'pdf-watermark', 'pdf-page-numbers'],
      },
      {
        title: 'Extract & Convert Formats',
        description: 'Render PDF pages to PNG/JPG/WebP, convert color PDFs to grayscale, or extract selectable text.',
        toolIds: ['pdf-to-image', 'pdf-grayscale', 'pdf-text-extractor'],
      },
    ],
    useCases: [
      {
        title: 'Assembling multi-document application packets',
        detail:
          'Preview page-1 thumbnails, verify total page counts, and merge separate PDFs in exact order.',
        toolId: 'pdf-merger',
        anchorText: 'Merge PDF files in your browser',
      },
      {
        title: 'Fixing sideways scans and removing cover sheets',
        detail:
          'Rotate individual pages 90°, rearrange order, and delete unwanted pages without re-compressing text.',
        toolId: 'pdf-page-organizer',
        anchorText: 'Reorder and rotate PDF pages',
      },
      {
        title: 'Encrypting sensitive PDFs before emailing',
        detail:
          'Apply AES-256 password protection locally so passwords never touch an external server.',
        toolId: 'pdf-password-protect',
        anchorText: 'Protect or unlock PDFs with AES-256',
      },
    ],
    faqs: [
      {
        question: 'Are confidential PDFs uploaded to a server for merging or encryption?',
        answer:
          'No. PDF parsing, thumbnail rendering, page assembly, and AES-256 encryption all run inside your browser memory.',
      },
      {
        question: 'Can I unlock a PDF if I forgot the password?',
        answer:
          'No. Unlock mode decrypts protected PDFs only when you enter the valid password you already own.',
      },
      {
        question: 'What size limits apply to browser PDF tools?',
        answer:
          'There are no arbitrary server file quotas; practical limits depend on your device RAM. On mobile browsers, keeping combined PDFs under ~100–150 MB ensures smooth performance.',
      },
    ],
  },
  'developer-tools': {
    seoTitle: 'Free Online Developer Tools — JSON, JWT, Regex | TabTinker',
    metaDescription:
      'Format JSON and XML, convert JSON to CSV, decode JWT tokens, test regex, encode Base64/URL/HTML, and generate UUIDs or passwords locally in your browser.',
    h1: 'Local Browser Developer Utilities',
    introParagraphs: [
      'Debug API payloads, CSV exports, regular expressions, bearer tokens, and encoded strings without pasting company configs or live credentials onto third-party paste sites.',
      'All formatting, parsing, UTF-8 Base64 encoding, and cryptographic UUID/password generation execute synchronously inside your browser using native JavaScript APIs, DOMParser, URLSearchParams, and Web Crypto.',
    ],
    taskGroups: [
      {
        title: 'Format & Convert Structured Data',
        description: 'Validate and beautify JSON/XML or convert between JSON arrays and RFC-4180 CSV.',
        toolIds: ['json-formatter', 'json-csv-converter', 'xml-formatter'],
      },
      {
        title: 'Encode, Escape & Parse Web Strings',
        description: 'Convert UTF-8 Base64, URL query parameters, HTML entities, and radix/ASCII values.',
        toolIds: [
          'text-base64',
          'url-encoder-parser',
          'html-entity-converter',
          'number-ascii-converter',
        ],
      },
      {
        title: 'Inspect Tokens, Patterns & Secrets',
        description: 'Decode JWT claims locally, test JavaScript regex with capture groups, and generate v4 UUIDs.',
        toolIds: ['jwt-decoder', 'regex-tester', 'uuid-password-generator'],
      },
    ],
    useCases: [
      {
        title: 'Inspecting auth JWT claims without leaking tokens',
        detail:
          'Decode header and payload JSON plus iat/exp timestamps strictly inside browser tab memory.',
        toolId: 'jwt-decoder',
        anchorText: 'Decode JWT claims locally',
      },
      {
        title: 'Converting API JSON arrays into spreadsheet CSVs',
        detail:
          'Transform nested arrays into properly quoted comma, semicolon, or tab-delimited CSV files.',
        toolId: 'json-csv-converter',
        anchorText: 'Convert JSON to CSV or CSV to JSON',
      },
      {
        title: 'Testing JavaScript regex capture groups live',
        detail:
          'Verify flags (g, i, m, s, u), highlighted matches, and numbered subgroup values before shipping code.',
        toolId: 'regex-tester',
        anchorText: 'Test regular expressions live',
      },
    ],
    faqs: [
      {
        question: 'Are JSON payloads or JWT tokens logged when I paste them here?',
        answer:
          'No. Everything runs locally in browser memory with zero backend API calls or payload logging.',
      },
      {
        question: 'Does the JWT Decoder verify cryptographic signatures?',
        answer:
          'No. It decodes Base64URL header and payload JSON plus expiration timestamps locally without requiring you to paste signing keys.',
      },
      {
        question: 'How are random passwords and UUIDs generated?',
        answer:
          'UUIDs use crypto.randomUUID() and passwords use rejection-sampled crypto.getRandomValues() from your browser Web Crypto API.',
      },
    ],
  },
};
