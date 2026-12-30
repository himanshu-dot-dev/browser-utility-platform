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
    engineLabel: 'In-browser WebAssembly image engine',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['JPG', 'PNG', 'WebP', 'AVIF', 'ZIP (batch)'],
    steps: [
      {
        title: 'Select photos from your device',
        detail: 'Drop a single photo or a batch of JPG, PNG, WebP, or AVIF images directly onto the page.',
      },
      {
        title: 'Tune quality & compare side by side',
        detail: 'Adjust quality for WebP, AVIF, or JPG in your browser and drag the split slider to check sharpness.',
      },
      {
        title: 'Download individually or as ZIP',
        detail: 'Save lightweight images straight to your device with private location tags removed.',
      },
    ],
    limitations: [
      'On phones, batches run one photo at a time so your browser tab stays responsive and avoids running out of memory.',
      'PNG uses lossless compression; switch output format to WebP or JPG for big size reductions on camera photos.',
      'Very large photos on iPhone/iPad may compress more reliably if you also enter a max width.',
    ],
    guidanceTitle: 'Choosing Practical Compression Settings',
    guidanceParagraphs: [
      'A quality setting between 75% and 85% in WebP or JPEG usually shrinks file size dramatically while keeping edges, text, and skin tones crisp. Drag the split comparison slider above before saving.',
      'For huge phone photos (4000px+ wide), combining compression with a 1200px or 1920px max width produces much smaller files than lowering quality alone.',
    ],
    faqs: [
      {
        question: 'Are my photos uploaded to any server?',
        answer:
          'No. Compression runs directly inside your browser using local WebAssembly encoders. Your photos stay on your device from start to finish.',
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
    engineLabel: 'In-browser canvas scaling & WebAssembly encoders',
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
        detail: 'Verify pixel dimensions in the queue and save single files or one batch ZIP.',
      },
    ],
    limitations: [
      'Making a tiny image larger stretches existing pixels and will not add sharp new detail.',
      'Mobile browsers cap maximum output canvas dimensions on very huge images.',
    ],
    guidanceTitle: 'Resizing Without Distortion',
    guidanceParagraphs: [
      'Leave "Preserve aspect ratio" checked and enter only a target width (for example, 1200px for websites) so height scales naturally across mixed portrait and landscape batches.',
      'Percentage scaling measures each photo’s original dimensions first, making it easy to cut a folder of camera photos to 50% size in one click.',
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
          'Yes. All image scaling and encoding run directly inside your browser with zero server uploads.',
      },
    ],
    relatedToolIds: ['image-compressor', 'image-cropper', 'image-converter'],
  },
  'image-converter': {
    metaDescription:
      'Convert JPG, PNG, WebP, and AVIF image batches locally using WebAssembly codecs with custom JPEG background fill and ZIP download. Zero uploads.',
    engineLabel: 'In-browser WebAssembly format converters',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['WebP', 'JPG', 'PNG', 'AVIF', 'ZIP (batch)'],
    steps: [
      {
        title: 'Drop images in any web format',
        detail: 'Load JPG, PNG, WebP, or AVIF files right in your browser without uploading.',
      },
      {
        title: 'Pick target format & fill color',
        detail: 'Switch to WebP, AVIF, PNG, or JPG and pick a background color when replacing transparent areas.',
      },
      {
        title: 'Download converted files cleanly',
        detail: 'Save individual converted images or bundle the whole batch into one ZIP archive.',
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
    engineLabel: 'Read-only browser header inspector',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'TIFF', 'HEIC'],
    supportedOutputs: ['On-screen grouped table', 'JSON metadata report'],
    steps: [
      {
        title: 'Select a photo to inspect',
        detail: 'Drop a JPEG, PNG, WebP, TIFF, or HEIC image from your camera roll or downloads.',
      },
      {
        title: 'Review highlighted privacy details',
        detail: 'See GPS location coordinates, camera model, lens details, timestamps, and settings grouped clearly.',
      },
      {
        title: 'Download report or clean headers',
        detail: 'Save a summary if needed, or switch straight to EXIF & GPS Remover to erase personal tags.',
      },
    ],
    limitations: [
      'Messaging and social apps (WhatsApp, Instagram, X) usually strip EXIF data automatically when images are sent.',
      'This tool is read-only—it shows hidden details without altering your file.',
    ],
    guidanceTitle: 'Understanding Hidden Photo Metadata',
    guidanceParagraphs: [
      'Phones and cameras frequently store exact GPS latitude/longitude, date and time taken, lens info, and device model inside your photo file.',
      'Sensitive items are highlighted automatically so you can check whether a picture reveals your home or workplace before sharing it online.',
    ],
    faqs: [
      {
        question: 'Does viewing my photo metadata send my photo anywhere?',
        answer:
          'No. Your browser reads only the local file on your device—nothing is uploaded.',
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
    engineLabel: 'Lossless JPEG cleaner & browser re-encoder',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP'],
    supportedOutputs: ['Cleaned JPG (lossless)', 'Cleaned PNG/WebP', 'ZIP (batch)'],
    steps: [
      {
        title: 'Load photos before sharing',
        detail: 'Select single photos or batches that may hold GPS coordinates or device info.',
      },
      {
        title: 'Remove EXIF & GPS tags locally',
        detail: 'For JPG photos, hidden metadata sections are deleted directly while keeping your image pixels untouched.',
      },
      {
        title: 'Confirm 0 tags remain & download',
        detail: 'Check the Before & After table confirming GPS data is wiped, then save clean files or a ZIP.',
      },
    ],
    limitations: [
      'Cleaning metadata does not blur or hide street signs, faces, or text visible inside the picture itself.',
      'PNG and WebP photos are rebuilt cleanly by your browser canvas, whereas JPG photos keep exact original pixel quality.',
    ],
    guidanceTitle: 'Lossless Cleaning Without Quality Loss',
    guidanceParagraphs: [
      'For JPG photos, this tool deletes hidden EXIF, GPS, and camera info directly from the file header while keeping the picture data intact—so your photo stays at 100% original quality.',
      'Every cleaned photo is double-checked right inside your browser so you can confirm zero GPS tags remain before downloading.',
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
    engineLabel: 'In-browser interactive crop editor',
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
    engineLabel: 'In-browser pixel rotation & mirror engine',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['JPG', 'PNG', 'WebP', 'ZIP (batch)'],
    steps: [
      {
        title: 'Select sideways or mirrored photos',
        detail: 'Add one image or a batch of camera photos that show rotated in apps or browsers.',
      },
      {
        title: 'Apply 90° turns or mirror flips',
        detail: 'Rotate 90°, 180°, 270° or flip horizontally/vertically with a live preview.',
      },
      {
        title: 'Save upright, ready-to-share images',
        detail: 'Download corrected photos individually or packed into one ZIP archive.',
      },
    ],
    limitations: [
      'Saves the upright rotation directly into the image itself instead of relying on camera orientation flags, so photos display upright in every app.',
    ],
    guidanceTitle: 'Fixing Sideways Phone Photos Permanently',
    guidanceParagraphs: [
      'Many portals and viewers ignore phone orientation tags and display vertical photos sideways. Saving the actual rotation permanently into the image prevents that everywhere.',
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
    engineLabel: 'In-browser SVG-to-PNG high-DPI exporter',
    supportedInputs: ['SVG'],
    supportedOutputs: ['PNG', 'ZIP (batch)'],
    steps: [
      {
        title: 'Load one or more SVG graphics',
        detail: 'Drop vector logos, icons, or illustrations directly from your computer.',
      },
      {
        title: 'Set 1x–4x scale or custom width',
        detail: 'Choose crisp high-resolution multipliers and keep transparency or apply a solid background.',
      },
      {
        title: 'Download sharp PNGs or ZIP',
        detail: 'Save crisp PNG images ready for presentations, apps, or social media.',
      },
    ],
    limitations: [
      'SVGs that link to external web images may not render inside the browser preview due to browser security rules.',
      'Custom web fonts referenced inside an SVG render best if converted to outlines beforehand.',
    ],
    guidanceTitle: 'Exporting Sharp PNGs From Vector SVGs',
    guidanceParagraphs: [
      'Choose 2x or 4x scale multipliers for crisp high-resolution logos and icons, or type an exact pixel width while keeping proportions locked.',
    ],
    faqs: [
      {
        question: 'Does SVG to PNG preserve transparent backgrounds?',
        answer:
          'Yes, transparency is kept by default. Uncheck "Transparent background" if you want a solid fill color behind the graphic.',
      },
      {
        question: 'Why does SVG output stay sharp at 2x or 4x?',
        answer:
          'SVG graphics are mathematical vectors rather than fixed pixels, so scaling before saving renders crisp edges at any size.',
      },
    ],
    relatedToolIds: ['image-converter', 'image-resizer', 'image-compressor'],
  },
  'image-to-pdf': {
    metaDescription:
      'Combine ordered JPG, PNG, and WebP photos into compact A4, US Letter, or fit-to-image PDF files in your browser with optional optimization and EXIF strip.',
    engineLabel: 'In-browser image optimizer & PDF builder',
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
    engineLabel: 'Multi-step in-browser workflow engine',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['WebP', 'AVIF', 'JPG', 'PNG', 'ZIP (batch)'],
    steps: [
      {
        title: 'Drop raw camera or product photos',
        detail: 'Select a full folder of photos ready for your blog, store, or social posts.',
      },
      {
        title: 'Choose your 4 cleanup & size settings',
        detail: 'Set EXIF/GPS removal, max width, WebP/AVIF format, and quality all in one place.',
      },
      {
        title: 'Export web-ready photos & ZIP',
        detail: 'Process everything locally on your device and download the finished images or ZIP.',
      },
    ],
    limitations: [
      'Applies one consistent max-width, format, and quality preset across the whole batch.',
    ],
    guidanceTitle: 'One-Pass Privacy & Web Publishing Workflow',
    guidanceParagraphs: [
      'Instead of opening four separate tools to clean GPS location tags, resize wide camera photos, convert to WebP, and shrink file sizes, this pipeline handles every step at once and packs the results into one ZIP.',
    ],
    faqs: [
      {
        question: 'Are intermediate files uploaded or saved anywhere?',
        answer:
          'No. Files stay in your browser tab memory throughout all four steps and clear automatically when you close the page.',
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
    engineLabel: 'In-browser PDF property inspector & cleaner',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Cleaned PDF'],
    steps: [
      {
        title: 'Select a PDF to inspect',
        detail: 'Drop reports, contracts, or resumes directly from your device without uploading.',
      },
      {
        title: 'Review hidden document details',
        detail: 'See embedded Author, software creator, Title, Subject, and XML metadata stored inside the PDF.',
      },
      {
        title: 'Clear properties & save clean PDF',
        detail: 'Wipe hidden metadata fields while keeping every page layout, font, and image intact.',
      },
    ],
    limitations: [
      'Clearing metadata removes hidden document properties; it does not redact or black out visible text on pages.',
      'Password-protected PDFs must be unlocked first before inspecting or cleaning properties.',
    ],
    guidanceTitle: 'What Hidden Data Lives Inside PDFs',
    guidanceParagraphs: [
      'Office apps and PDF writers often save Author names, software details, titles, and timestamps inside document properties. Clearing them locally protects your privacy before sharing PDFs publicly.',
    ],
    faqs: [
      {
        question: 'Is PDF metadata cleaning the same as PDF redaction?',
        answer:
          'No. Metadata cleaning clears hidden document properties (Author, software name, dates). It does not black out visible text on pages.',
      },
      {
        question: 'Does wiping PDF metadata change layout or text?',
        answer:
          'No. Pages, fonts, and layout remain untouched; only hidden document info fields are cleared.',
      },
    ],
    relatedToolIds: ['exif-remover', 'pdf-password-protect', 'pdf-merger'],
  },
  'pdf-merger': {
    metaDescription:
      'Merge multiple PDF documents in custom order directly in your browser with first-page thumbnails, page count checks, and zero server uploads.',
    engineLabel: 'In-browser PDF thumbnail preview & merger',
    supportedInputs: ['PDF (2 or more)'],
    supportedOutputs: ['Combined PDF'],
    steps: [
      {
        title: 'Select two or more PDF files',
        detail: 'Drop contracts, invoices, or application packets; each file shows a page-1 preview.',
      },
      {
        title: 'Order files in exact sequence',
        detail: 'Move documents up or down and confirm total page counts before combining.',
      },
      {
        title: 'Merge & download immediately',
        detail: 'Combine files right in your browser with original sharp text and formatting preserved.',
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
    engineLabel: 'In-browser PDF page viewer & splitter',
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
    engineLabel: 'In-browser PDF page viewer & organizer',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Reordered / Rotated PDF'],
    steps: [
      {
        title: 'Open a PDF in the thumbnail grid',
        detail: 'Page previews load as you scroll so longer PDFs stay quick and smooth.',
      },
      {
        title: 'Reorder, rotate 90°, or delete',
        detail: 'Fix sideways scans, rearrange sections, or remove blank cover pages in one view.',
      },
      {
        title: 'Save organized PDF locally',
        detail: 'Save the new page order right from browser memory with zero quality loss.',
      },
    ],
    limitations: [
      'Thumbnails load on demand as you scroll so multi-page PDFs stay lightweight on phones.',
      'You must keep at least 1 page in the output PDF.',
    ],
    guidanceTitle: 'Visual Page Management Without Cloud Uploads',
    guidanceParagraphs: [
      'Inspect every page thumbnail in one grid to move pages left or right, rotate sideways scans 90 degrees, and delete blank or unwanted cover sheets in a single export.',
    ],
    faqs: [
      {
        question: 'Does rotating or deleting pages blur text or images?',
        answer:
          'No. Pages are copied directly without re-compressing, keeping original text and graphics sharp.',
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
    engineLabel: 'In-browser PDF renderer & image exporter',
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
    engineLabel: 'In-browser AES-256 encryption engine',
    supportedInputs: ['PDF'],
    supportedOutputs: ['AES-256 Protected PDF', 'Unlocked PDF'],
    steps: [
      {
        title: 'Choose Protect or Unlock mode',
        detail: 'Drop a PDF to either lock with a password or unlock a document using your known password.',
      },
      {
        title: 'Enter your password safely locally',
        detail: 'Passwords never leave your browser; encryption runs right on your device.',
      },
      {
        title: 'Download encrypted or unlocked PDF',
        detail: 'Save the protected or decrypted document immediately with zero server uploads.',
      },
    ],
    limitations: [
      'Unlock mode works strictly for PDFs whose current password you already know. Forgotten-password cracking is not supported.',
    ],
    guidanceTitle: 'Strong Browser PDF Encryption',
    guidanceParagraphs: [
      'Protect mode locks your PDF locally using industry-standard AES-256 encryption. Unlock mode decrypts a protected PDF right in your browser when you enter the valid password and saves an unprotected copy.',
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
