export interface ToolFaq {
  readonly question: string;
  readonly answer: string;
}

export interface ToolStep {
  readonly title: string;
  readonly detail: string;
}

export interface ToolDocSpec {
  readonly metaDescription: string;
  readonly engineLabel: string;
  readonly supportedInputs: readonly string[];
  readonly supportedOutputs: readonly string[];
  readonly steps: readonly ToolStep[];
  readonly limitations: readonly string[];
  readonly guidanceTitle: string;
  readonly guidanceParagraphs: readonly string[];
  readonly faqs: readonly ToolFaq[];
  readonly relatedToolIds: readonly string[];
}

export const toolDocsById: Record<string, ToolDocSpec> = {
  'image-compressor': {
    metaDescription:
      'Compress JPG, PNG, WebP, and AVIF images locally in your browser with live split comparison, EXIF privacy stripping, and batch ZIP export. Zero uploads.',
    engineLabel: 'Web Worker + @jsquash WebAssembly codecs',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['JPG', 'PNG', 'WebP', 'AVIF', 'ZIP (batch)'],
    steps: [
      {
        title: 'Select photos from your device',
        detail: 'Drop a single photo or a batch of JPG, PNG, WebP, or AVIF images directly into the stage.',
      },
      {
        title: 'Tune quality & inspect live split',
        detail: 'Adjust WebP, AVIF, or MozJPEG quality locally inside a Web Worker and inspect crispness.',
      },
      {
        title: 'Download individually or as ZIP',
        detail: 'Save lightweight images straight from browser memory with EXIF & GPS headers stripped.',
      },
    ],
    limitations: [
      'Processing runs sequentially (1 image at a time) on mobile devices to stay within browser RAM limits.',
      'PNG uses lossless compression; for maximum byte reduction on photographs, switch output format to WebP or JPEG.',
      'Very large images above 16.7 MP on iOS Safari may hit browser canvas limits unless a max width is set.',
    ],
    guidanceTitle: 'Choosing Practical Compression Settings',
    guidanceParagraphs: [
      'A quality setting between 75% and 85% in WebP or MozJPEG usually cuts file weight dramatically while keeping edges, text, and skin tones clean. Use the live split-screen slider above to inspect fine detail before downloading.',
      'For oversized smartphone photos (4000px+ wide), combining quality compression with a 1200px or 1920px max width produces far smaller files than crushing full-resolution pixels alone.',
    ],
    faqs: [
      {
        question: 'Are my photos uploaded to any server?',
        answer:
          'No. Compression runs inside your browser using WebAssembly codecs (@jsquash) in an isolated Web Worker. Zero file bytes are sent over the network.',
      },
      {
        question: 'Can I compress multiple images at once?',
        answer:
          'Yes. Drop as many images as your device memory supports and download them individually or packed into one ZIP archive.',
      },
      {
        question: 'Does it keep or remove EXIF GPS metadata?',
        answer:
          'EXIF & GPS stripping is enabled by default for privacy. Uncheck the metadata option in the settings panel if you want standard JPEG output.',
      },
    ],
    relatedToolIds: ['image-converter', 'image-resizer', 'image-web-pipeline'],
  },
  'image-resizer': {
    metaDescription:
      'Resize JPG, PNG, WebP, and AVIF photos in batches by exact pixels, percentage, or web presets with aspect-ratio lock directly in your browser.',
    engineLabel: 'Web Worker + OffscreenCanvas & @jsquash encoders',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['JPG', 'PNG', 'WebP', 'AVIF', 'ZIP (batch)'],
    steps: [
      {
        title: 'Add photos in any mix of sizes',
        detail: 'Drop portrait or landscape images from desktop folders or phone albums.',
      },
      {
        title: 'Pick exact pixels or percentage',
        detail: 'Enter a target width, choose a web preset (1200px / 1920px), or scale uniformly by percentage.',
      },
      {
        title: 'Export scaled images locally',
        detail: 'Verify pixel dimensions in the output queue and save single files or one batch ZIP.',
      },
    ],
    limitations: [
      'Upscaling small images beyond 100% interpolates existing pixels and will not synthesize sharp new detail.',
      'Mobile browsers limit individual output canvases to ~16.7 million pixels.',
    ],
    guidanceTitle: 'Resizing Without Distortion',
    guidanceParagraphs: [
      'Leave "Preserve aspect ratio" checked and enter only a target width (for example, 1200px for blog images) so height scales proportionally across mixed portrait and landscape batches.',
      'Percentage scaling reads each photo’s original dimensions first, making it useful for shrinking mixed camera batches by 50% in one pass.',
    ],
    faqs: [
      {
        question: 'Can I resize portrait and landscape photos in the same batch?',
        answer:
          'Yes. Entering only a max width (or using Percent mode) scales every photo proportionally without stretching.',
      },
      {
        question: 'Does resizing happen locally on my device?',
        answer:
          'Yes. OffscreenCanvas and WebAssembly encoders run inside your browser with zero server uploads.',
      },
    ],
    relatedToolIds: ['image-compressor', 'image-cropper', 'image-converter'],
  },
  'image-converter': {
    metaDescription:
      'Convert JPG, PNG, WebP, and AVIF image batches locally using WebAssembly codecs with custom JPEG background fill and ZIP download. Zero uploads.',
    engineLabel: 'Web Worker + @jsquash codecs (WebP / MozJPEG / AVIF / PNG)',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['WebP', 'JPG', 'PNG', 'AVIF', 'ZIP (batch)'],
    steps: [
      {
        title: 'Drop images in any web format',
        detail: 'Load JPG, PNG, WebP, or AVIF files straight into browser memory without uploading.',
      },
      {
        title: 'Pick target format & fill color',
        detail: 'Convert to WebP, AVIF, PNG, or JPEG and choose a background color if flattening alpha transparency.',
      },
      {
        title: 'Download converted files cleanly',
        detail: 'Save individual converted images or bundle the entire batch into a single ZIP archive.',
      },
    ],
    limitations: [
      'Converting transparent PNG or WebP images to JPEG flattens transparency onto the selected background fill color.',
      'Animated WebP/GIF multi-frame export is not preserved here; only the primary frame is converted.',
    ],
    guidanceTitle: 'Choosing the Target Format',
    guidanceParagraphs: [
      'Convert PNG or JPEG photos to WebP for fast website loading with full transparency support, or convert WebP downloads back to PNG/JPEG when legacy portals reject .webp uploads.',
      'AVIF offers even tighter compression for large web imagery, though encoding in WebAssembly takes longer on low-power phones.',
    ],
    faqs: [
      {
        question: 'Is there a daily file cap or credit limit?',
        answer:
          'No. Because your own browser runs the conversion, there are no artificial 10-credits/day server limits.',
      },
      {
        question: 'What happens to transparency when converting PNG to JPG?',
        answer:
          'JPEG does not support alpha transparency, so transparent areas are filled cleanly with the background color you pick (white by default).',
      },
    ],
    relatedToolIds: ['image-compressor', 'exif-remover', 'image-web-pipeline'],
  },
  'image-metadata-viewer': {
    metaDescription:
      'Inspect hidden EXIF camera details, capture timestamps, IPTC/XMP headers, and embedded GPS coordinates in photos locally without uploading files.',
    engineLabel: 'Web Worker + exifr header parser (read-only)',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'TIFF', 'HEIC'],
    supportedOutputs: ['On-screen grouped table', 'JSON metadata report'],
    steps: [
      {
        title: 'Select a photo to inspect',
        detail: 'Drop a JPEG, PNG, WebP, TIFF, or HEIC image from your camera roll or downloads.',
      },
      {
        title: 'Review highlighted privacy headers',
        detail: 'Inspect GPS coordinates, camera model, lens details, timestamps, and color profiles grouped by risk.',
      },
      {
        title: 'Export JSON or clean headers',
        detail: 'Copy the parsed metadata report as JSON or pass the image directly to EXIF & GPS Remover.',
      },
    ],
    limitations: [
      'Social media platforms (WhatsApp, Instagram, X) usually strip EXIF headers on upload; downloaded social images often show zero camera tags.',
      'Reads metadata headers only—it does not modify or clean the file.',
    ],
    guidanceTitle: 'Understanding Hidden Photo Metadata',
    guidanceParagraphs: [
      'Smartphones frequently embed exact GPS latitude/longitude, altitude, capture timestamps, lens specs, and device identifiers inside EXIF and XMP headers.',
      'Fields highlighted as sensitive help you spot location or device identifiers immediately before sharing photos publicly.',
    ],
    faqs: [
      {
        question: 'Does viewing my photo metadata send my photo anywhere?',
        answer:
          'No. Only the local file header bytes are parsed inside a browser Web Worker.',
      },
      {
        question: 'Why did my photo show no GPS tags?',
        answer:
          'Either location permissions were disabled for the camera, or the messaging/social app you saved the photo from already stripped EXIF headers.',
      },
    ],
    relatedToolIds: ['exif-remover', 'pdf-metadata-remover', 'image-compressor'],
  },
  'exif-remover': {
    metaDescription:
      'Remove GPS coordinates and EXIF/XMP/IPTC metadata from JPG, PNG, and WebP photos locally. Lossless JPEG marker stripping with Before/After tag audit.',
    engineLabel: 'Binary JPEG marker stripper & Canvas re-encoder + exifr audit',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP'],
    supportedOutputs: ['Cleaned JPG (lossless)', 'Cleaned PNG/WebP', 'ZIP (batch)'],
    steps: [
      {
        title: 'Load photos before sharing',
        detail: 'Select single photos or batches that may hold GPS coordinates or device metadata.',
      },
      {
        title: 'Strip EXIF, XMP & IPTC locally',
        detail: 'Binary JPEG APP1/APP13 markers are removed losslessly without re-compressing camera pixels.',
      },
      {
        title: 'Confirm 0 tags in audit & save',
        detail: 'Verify Before & After tag counts show GPS cleanly wiped before saving individual files or ZIP.',
      },
    ],
    limitations: [
      'Metadata removal does not erase visual information (such as street signs or faces) inside the pixels themselves.',
      'PNG and WebP files are cleanly re-encoded via Canvas because lossless segment stripping applies specifically to JPEG APP1/APP13/COM markers.',
    ],
    guidanceTitle: 'Lossless JPEG Cleaning vs. Re-Encoding',
    guidanceParagraphs: [
      'For JPEG photos, this tool strips APP1 (EXIF and XMP), APP13 (IPTC), and COM comment segments directly from the binary file structure while keeping the compressed image pixels and ICC color profile intact—so zero generation loss occurs.',
      'After cleaning, every file is re-inspected locally to confirm zero remaining EXIF or GPS tags.',
    ],
    faqs: [
      {
        question: 'Does removing EXIF data reduce JPEG image quality?',
        answer:
          'No. JPEG metadata segments are stripped directly without re-compressing pixel data.',
      },
      {
        question: 'How do I know the GPS data is really gone?',
        answer:
          'The Before & After Metadata Audit table re-parses the output file locally and shows 0 remaining tags and GPS clean status.',
      },
    ],
    relatedToolIds: ['image-metadata-viewer', 'image-compressor', 'image-web-pipeline'],
  },
  'image-cropper': {
    metaDescription:
      'Crop JPG, PNG, WebP, and AVIF images in your browser with 1:1, 16:9, 4:3, and 4:5 aspect presets, exact pixel readout, and automatic EXIF cleanup.',
    engineLabel: 'Browser Canvas 2D + Web Worker encoder',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['JPG', 'PNG', 'WebP'],
    steps: [
      {
        title: 'Open an image on the canvas',
        detail: 'Drop a JPG, PNG, WebP, or AVIF photo to load the interactive framing box locally.',
      },
      {
        title: 'Choose ratio & drag crop handles',
        detail: 'Pick 1:1, 16:9, 4:3, 4:5, or Free aspect ratios while watching exact live pixel output size.',
      },
      {
        title: 'Export cropped & EXIF-clean file',
        detail: 'Download the cropped image with old uncropped EXIF preview thumbnails automatically scrubbed.',
      },
    ],
    limitations: [
      'Crops one image interactively at a time for precision framing.',
      'Strips EXIF metadata automatically on cropped export so old uncropped EXIF thumbnails are never left behind.',
    ],
    guidanceTitle: 'Framing With Aspect Presets',
    guidanceParagraphs: [
      'Pick 1:1 for square avatars, 16:9 for video thumbnails, 4:5 for portrait feeds, or Free to drag any custom rectangle. The live pixel readout above the stage shows exact output dimensions before export.',
    ],
    faqs: [
      {
        question: 'Does cropping strip old EXIF preview thumbnails?',
        answer:
          'Yes. Cropped exports scrub EXIF headers so an uncropped camera thumbnail cannot leak outside the cropped frame.',
      },
      {
        question: 'Can I keep exact social or video ratios while dragging?',
        answer:
          'Yes. Pick 1:1, 16:9, 4:3, or 4:5 presets and drag the bottom-right corner handle—the crop frame locks to that ratio automatically.',
      },
    ],
    relatedToolIds: ['image-rotator-flipper', 'image-resizer', 'image-compressor'],
  },
  'image-rotator-flipper': {
    metaDescription:
      'Rotate photos 90°, 180°, or 270° and mirror horizontally or vertically in batches directly inside your browser. Permanent pixel transform with ZIP download.',
    engineLabel: 'Web Worker + OffscreenCanvas pixel transform',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['JPG', 'PNG', 'WebP', 'ZIP (batch)'],
    steps: [
      {
        title: 'Select sideways or mirrored photos',
        detail: 'Add one image or a batch of camera photos that display rotated in browsers or apps.',
      },
      {
        title: 'Apply 90° turns or mirror flips',
        detail: 'Rotate 90°, 180°, 270° or flip horizontally/vertically with live preview confirmation.',
      },
      {
        title: 'Save pixel-corrected images',
        detail: 'Download upright files individually or as a ZIP archive baked directly into the pixel grid.',
      },
    ],
    limitations: [
      'Rotates pixels cleanly inside OffscreenCanvas rather than altering EXIF Orientation flags, ensuring consistent display across all apps.',
    ],
    guidanceTitle: 'Fixing Sideways Phone Photos Permanently',
    guidanceParagraphs: [
      'Many apps display sideways images when they ignore EXIF Orientation headers. Baking the 90/180/270-degree rotation or horizontal/vertical mirror directly into pixels guarantees consistent display everywhere.',
    ],
    faqs: [
      {
        question: 'Can I rotate or flip multiple images at once?',
        answer:
          'Yes. Drop a batch, preview the rotation/flip angle live, and export all files as a ZIP archive.',
      },
      {
        question: 'Why do phone photos look upright here but sideways elsewhere?',
        answer:
          'Some viewers ignore the EXIF Orientation tag. This tool rotates the actual pixels so the image stays upright across every app and portal.',
      },
    ],
    relatedToolIds: ['image-cropper', 'image-resizer', 'image-compressor'],
  },
  'svg-to-png': {
    metaDescription:
      'Convert vector SVG files into crisp 1x–4x high-DPI PNG images with optional transparency locally in your browser. Supports batch rasterization and ZIP.',
    engineLabel: 'Browser SVG rasterizer + Canvas HiDPI exporter',
    supportedInputs: ['SVG'],
    supportedOutputs: ['PNG', 'ZIP (batch)'],
    steps: [
      {
        title: 'Load one or more SVG graphics',
        detail: 'Drop vector logos, icons, or illustrations directly from your computer.',
      },
      {
        title: 'Set 1x–4x scale or custom width',
        detail: 'Choose crisp HiDPI multipliers and keep transparency or apply a solid background color.',
      },
      {
        title: 'Download sharp PNGs or ZIP',
        detail: 'Export high-resolution PNG files ready for decks, app icons, or social posts.',
      },
    ],
    limitations: [
      'SVGs referencing external cross-origin <image> URLs may fail browser canvas rendering due to CORS security rules.',
      'Custom external web fonts referenced inside an SVG require embedded paths or system fonts to render identically.',
    ],
    guidanceTitle: 'Exporting Crisp High-DPI PNGs From Vector SVGs',
    guidanceParagraphs: [
      'Choose 2x or 4x scale multipliers for Retina/HiDPI logos and icons, or set an exact pixel width while preserving the SVG viewBox aspect ratio.',
    ],
    faqs: [
      {
        question: 'Does SVG to PNG preserve transparent backgrounds?',
        answer:
          'Yes, transparency is preserved by default. Uncheck "Transparent background" if you want a solid fill color behind the icon.',
      },
      {
        question: 'Why does SVG output scale sharply at 2x or 4x?',
        answer:
          'SVG graphics are mathematical vectors rather than fixed pixels, so scaling before rasterizing renders crisp edges for high-DPI displays.',
      },
    ],
    relatedToolIds: ['image-converter', 'image-resizer', 'image-compressor'],
  },
  'image-to-pdf': {
    metaDescription:
      'Combine ordered JPG, PNG, and WebP photos into compact A4, US Letter, or fit-to-image PDF files in your browser with optional optimization and EXIF strip.',
    engineLabel: 'Web Worker image optimizer + @cantoo/pdf-lib assembler',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP'],
    supportedOutputs: ['PDF'],
    steps: [
      {
        title: 'Add receipts, scans, or photos',
        detail: 'Drop JPG, PNG, or WebP images and arrange them in exact page order.',
      },
      {
        title: 'Pick A4, US Letter, or Fit to Image',
        detail: 'Keep smart optimization enabled so large smartphone photos pack into a compact PDF.',
      },
      {
        title: 'Generate & save combined PDF',
        detail: 'Download the assembled PDF document directly from browser memory.',
      },
    ],
    limitations: [
      'Embedding dozens of uncompressed high-resolution photos increases browser memory; keep optimization enabled for smaller PDFs.',
    ],
    guidanceTitle: 'Avoiding 50 MB Photo PDFs',
    guidanceParagraphs: [
      'Smartphone photos often exceed 4000px wide. Keeping "Optimize & strip EXIF before embedding" enabled caps oversized photos cleanly and creates compact, shareable A4 or US Letter PDFs.',
    ],
    faqs: [
      {
        question: 'Can I reorder pages before generating the PDF?',
        answer:
          'Yes. Use the Up/Down controls on the page list to arrange images in exact order before exporting.',
      },
      {
        question: 'Which paper size should I choose?',
        answer:
          'Use A4 or US Letter for standard printable documents, or Fit to Image when merging receipts or design slides without margins.',
      },
    ],
    relatedToolIds: ['pdf-merger', 'pdf-to-image', 'image-compressor'],
  },
  'image-web-pipeline': {
    metaDescription:
      'Strip EXIF/GPS metadata, cap max width, convert to WebP or AVIF, compress, and download one ZIP archive in a single local browser worker pipeline.',
    engineLabel: 'Chained Web Workers (Metadata Strip → Resize → @jsquash → JSZip)',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['WebP', 'AVIF', 'JPG', 'PNG', 'ZIP (batch)'],
    steps: [
      {
        title: 'Drop raw camera or product photos',
        detail: 'Select a full folder of photos ready for blog publishing, e-commerce, or docs.',
      },
      {
        title: 'Configure the 4-stage pipeline',
        detail: 'Set EXIF/GPS stripping, max width cap, WebP/AVIF conversion, and target quality in one pass.',
      },
      {
        title: 'Export web-ready assets & ZIP',
        detail: 'Run all stages inside browser workers and download the finished images or ZIP bundle.',
      },
    ],
    limitations: [
      'Applies one consistent max-width, format, and quality preset across the entire batch.',
    ],
    guidanceTitle: 'One-Pass Privacy & Web Publishing Workflow',
    guidanceParagraphs: [
      'Instead of opening four separate tools to clean GPS metadata, resize wide camera photos, convert to WebP, and compress for web delivery, this pipeline runs all four steps sequentially inside browser workers and packs the results into one ZIP.',
    ],
    faqs: [
      {
        question: 'Are intermediate files uploaded or saved anywhere?',
        answer:
          'No. Intermediate buffers stay in browser worker memory and are released immediately after packing the final download.',
      },
      {
        question: 'Does the pipeline preserve aspect ratios when capping width?',
        answer:
          'Yes. Smaller images stay unstretched while oversized photos scale down cleanly before converting to WebP or AVIF.',
      },
    ],
    relatedToolIds: ['exif-remover', 'image-compressor', 'image-converter'],
  },
  'pdf-metadata-remover': {
    metaDescription:
      'Inspect and wipe hidden Author, Producer, Creator, Title, and XMP XML metadata from PDF documents strictly inside your browser with zero file uploads.',
    engineLabel: 'Web Worker + @cantoo/pdf-lib Info & XMP scrubber',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Cleaned PDF'],
    steps: [
      {
        title: 'Select a PDF to inspect',
        detail: 'Drop reports, contracts, or resumes directly from disk without uploading bytes.',
      },
      {
        title: 'Inspect existing document fields',
        detail: 'Review embedded Author, Creator, Producer, Title, Subject, and XMP streams locally.',
      },
      {
        title: 'Scrub properties & save clean PDF',
        detail: 'Clear hidden metadata fields while keeping every page layout, font, and vector intact.',
      },
    ],
    limitations: [
      'Clearing metadata removes Info dictionary fields and XMP XML streams; it does not redact visible text or images inside pages.',
      'Password-encrypted PDFs must be unlocked before inspecting or scrubbing metadata.',
    ],
    guidanceTitle: 'What Hidden Data Lives Inside PDFs',
    guidanceParagraphs: [
      'Office suites and PDF exporters often write Author names, software versions (Producer/Creator), titles, and timestamps into both the PDF Info dictionary and embedded XMP streams. Scrubbing both locally protects privacy before sharing documents.',
    ],
    faqs: [
      {
        question: 'Is PDF metadata cleaning the same as PDF redaction?',
        answer:
          'No. Metadata cleaning clears hidden document properties (Author, Producer, dates). It does not black out or remove visible content on pages.',
      },
      {
        question: 'Does wiping PDF metadata alter layout or text?',
        answer:
          'No. Document pages, vector text, and fonts remain untouched; only the document Info dictionary and XML metadata stream are cleared.',
      },
    ],
    relatedToolIds: ['exif-remover', 'pdf-password-protect', 'pdf-merger'],
  },
  'pdf-merger': {
    metaDescription:
      'Merge multiple PDF documents in custom order directly in your browser with first-page thumbnails, page count checks, and zero server uploads.',
    engineLabel: 'PDF.js thumbnail renderer + @cantoo/pdf-lib Web Worker',
    supportedInputs: ['PDF (2 or more)'],
    supportedOutputs: ['Combined PDF'],
    steps: [
      {
        title: 'Select two or more PDF files',
        detail: 'Drop contracts, invoices, or application packets; each file renders a page-1 preview locally.',
      },
      {
        title: 'Order files in exact sequence',
        detail: 'Move documents up or down and confirm total page counts before combining.',
      },
      {
        title: 'Merge & download immediately',
        detail: 'Join documents structurally inside a Web Worker with original text and vectors preserved.',
      },
    ],
    limitations: [
      'Password-protected PDFs must be unlocked first before merging.',
      'Merging huge PDFs totaling over 150 MB on mobile browsers may approach tab RAM limits.',
    ],
    guidanceTitle: 'Combining Confidential PDFs Locally',
    guidanceParagraphs: [
      'Drop multiple contracts, invoices, or application packets, confirm page counts and first-page thumbnails, arrange their sequence, and combine them into one PDF directly in browser memory.',
    ],
    faqs: [
      {
        question: 'Is there a limit on how many PDFs I can merge per day?',
        answer:
          'No daily quota or account is required. Only your device’s available browser memory limits batch size.',
      },
      {
        question: 'Can I reorder documents before merging?',
        answer:
          'Yes. Each uploaded PDF displays a first-page thumbnail and Up/Down ordering controls so you can verify the exact sequence first.',
      },
    ],
    relatedToolIds: ['pdf-page-organizer', 'pdf-splitter', 'image-to-pdf'],
  },
  'pdf-splitter': {
    metaDescription:
      'Extract specific page ranges (1-3, 5) or split every page into individual PDFs packed in a ZIP archive locally inside your browser without uploading.',
    engineLabel: 'PDF.js lazy thumbnails + @cantoo/pdf-lib Web Worker',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Extracted PDF', 'Individual Page PDFs (ZIP)'],
    steps: [
      {
        title: 'Load a multi-page PDF locally',
        detail: 'Open any unencrypted PDF to view lazy-loaded page thumbnails in your browser.',
      },
      {
        title: 'Select pages or enter ranges',
        detail: 'Click specific pages, type ranges like 1-3, 5, 8-10, or switch to Split All pages.',
      },
      {
        title: 'Export extracted PDF or ZIP',
        detail: 'Save your selected range as one clean PDF or download every page as a separate PDF in a ZIP.',
      },
    ],
    limitations: [
      'Encrypted PDFs require unlocking with your known password before splitting.',
    ],
    guidanceTitle: 'Range Extraction vs. Full Page Split',
    guidanceParagraphs: [
      'Use "Extract Selected" with range syntax like 1-3, 5, 8-10 (or click page thumbnails) to pull specific sections into one clean PDF, or choose "Split All (ZIP)" to turn every page into its own PDF file.',
    ],
    faqs: [
      {
        question: 'How does the page range input work?',
        answer:
          'Enter comma-separated page numbers and ranges like "1-3, 5, 8-10" and click Apply to highlight matching pages.',
      },
      {
        question: 'Can I save every page as a separate PDF at once?',
        answer:
          'Yes. Switch to "Split All (ZIP)" to generate individual single-page PDFs packed into one ZIP download.',
      },
    ],
    relatedToolIds: ['pdf-page-organizer', 'pdf-merger', 'pdf-to-image'],
  },
  'pdf-page-organizer': {
    metaDescription:
      'Reorder pages, rotate sideways scans 90°, and delete unwanted PDF pages in a visual thumbnail grid locally in your browser with zero quality loss.',
    engineLabel: 'PDF.js lazy thumbnails + @cantoo/pdf-lib page copier',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Reordered / Rotated PDF'],
    steps: [
      {
        title: 'Open a PDF in the thumbnail grid',
        detail: 'Page previews render lazily as you scroll so longer PDFs stay responsive.',
      },
      {
        title: 'Reorder, rotate 90°, or delete',
        detail: 'Fix sideways scans, rearrange sections, or remove blank cover pages in one view.',
      },
      {
        title: 'Save organized PDF locally',
        detail: 'Rebuild page order structurally inside a Web Worker with zero re-compression loss.',
      },
    ],
    limitations: [
      'Thumbnails render lazily as you scroll so multi-page PDFs stay lightweight on mobile.',
      'You must keep at least 1 page in the output PDF.',
    ],
    guidanceTitle: 'Visual Page Management Without Cloud Uploads',
    guidanceParagraphs: [
      'Inspect every page thumbnail in one responsive grid to move pages left or right, rotate sideways scans 90 degrees, and delete blank or unwanted cover sheets in a single export.',
    ],
    faqs: [
      {
        question: 'Does rotating or deleting pages re-compress text?',
        answer:
          'No. Pages are copied structurally with @cantoo/pdf-lib, preserving original vector text and embedded fonts.',
      },
      {
        question: 'Will a large 50-page PDF slow down my phone?',
        answer:
          'Page thumbnails render lazily as you scroll into view so browser memory stays predictable even on longer documents.',
      },
    ],
    relatedToolIds: ['pdf-splitter', 'pdf-merger', 'pdf-metadata-remover'],
  },
  'pdf-to-image': {
    metaDescription:
      'Render PDF pages to crisp PNG, JPG, or WebP images at 1x–3x resolution locally in your browser, with automatic ZIP export for multi-page documents.',
    engineLabel: 'PDF.js canvas renderer + OffscreenCanvas / @jsquash + JSZip',
    supportedInputs: ['PDF'],
    supportedOutputs: ['PNG', 'JPG', 'WebP', 'ZIP (multi-page)'],
    steps: [
      {
        title: 'Drop a PDF document locally',
        detail: 'Load slides, receipts, or brochures directly inside browser memory.',
      },
      {
        title: 'Pick PNG/JPG/WebP & 1x–3x scale',
        detail: 'Choose 2x for crisp readable text or 1x for lightweight mobile previews.',
      },
      {
        title: 'Export single image or ZIP',
        detail: 'Save single-page exports directly or download numbered multi-page images inside a ZIP.',
      },
    ],
    limitations: [
      '3x scale creates large high-resolution canvases; use 1x or 2x for long documents on mobile.',
      'Password-protected PDFs must be unlocked first.',
    ],
    guidanceTitle: 'Choosing Scale and Image Format',
    guidanceParagraphs: [
      'Use PNG at 2x scale for crisp slides, receipts, or architectural diagrams, or WebP/JPEG when converting photo-heavy brochures where smaller file sizes matter.',
    ],
    faqs: [
      {
        question: 'How are multi-page exports downloaded?',
        answer:
          'Single-page PDFs download directly as an image; multi-page PDFs pack sequentially numbered images into one ZIP archive.',
      },
      {
        question: 'Which scale (1x, 2x, 3x) should I pick?',
        answer:
          '2x balances sharp readable text with fast memory-safe exports; choose 3x for printing or zooming into dense schematics.',
      },
    ],
    relatedToolIds: ['image-to-pdf', 'pdf-splitter', 'image-compressor'],
  },
  'pdf-password-protect': {
    metaDescription:
      'Encrypt PDF files with local AES-256 protection or unlock password-protected PDFs you own directly inside your browser tab memory. Zero uploads.',
    engineLabel: '@cantoo/pdf-lib AES-256 (/V 5 /R 6) + Web Crypto API',
    supportedInputs: ['PDF'],
    supportedOutputs: ['AES-256 Protected PDF', 'Unlocked PDF'],
    steps: [
      {
        title: 'Choose Protect or Unlock mode',
        detail: 'Drop a PDF to either lock with AES-256 encryption or decrypt using your known password.',
      },
      {
        title: 'Enter password in tab memory',
        detail: 'Passwords never leave your browser tab; cryptographic keys are generated locally via Web Crypto.',
      },
      {
        title: 'Download encrypted or unlocked PDF',
        detail: 'Save the protected or decrypted document immediately with zero server round-trips.',
      },
    ],
    limitations: [
      'Unlock mode works strictly for documents whose current password you already know. Password cracking is not supported.',
    ],
    guidanceTitle: 'AES-256 Browser Encryption',
    guidanceParagraphs: [
      'Protect mode encrypts your PDF locally using AES-256 (/V 5 /R 6) and Web Crypto randomness. Unlock mode decrypts a protected PDF in browser memory when you provide the valid password and saves an unprotected copy.',
    ],
    faqs: [
      {
        question: 'Does anyone see the password I type?',
        answer:
          'No. Passwords stay strictly inside your browser tab memory and are never transmitted or logged.',
      },
      {
        question: 'Can this tool recover a forgotten PDF password?',
        answer:
          'No. Unlock mode decrypts documents only when you enter the valid owner or user password.',
      },
    ],
    relatedToolIds: ['pdf-metadata-remover', 'pdf-merger', 'pdf-page-organizer'],
  },
};
