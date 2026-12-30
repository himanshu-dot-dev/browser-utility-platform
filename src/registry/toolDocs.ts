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
  'image-watermark': {
    metaDescription:
      'Add custom text watermarks to JPG, PNG, and WebP photos in single or batch mode right inside your browser, with corner or tiled layouts and ZIP export.',
    engineLabel: 'In-browser canvas overlay & WebAssembly encoders',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'AVIF'],
    supportedOutputs: ['JPG', 'PNG', 'WebP', 'ZIP (batch)'],
    steps: [
      {
        title: 'Add photos to watermark',
        detail: 'Drop one image or a folder of photos directly onto the workspace.',
      },
      {
        title: 'Customize text, opacity & position',
        detail: 'Pick corner, center, or tiled diagonal placement and preview results side by side.',
      },
      {
        title: 'Download watermarked images or ZIP',
        detail: 'Save single watermarked images or pack the entire batch into one ZIP file.',
      },
    ],
    limitations: [
      'Watermark font sizing scales automatically based on each image’s width and height so batches stay consistent.',
      'Re-saves images cleanly in browser memory; keep originals if you ever need unwatermarked copies later.',
    ],
    guidanceTitle: 'Practical Watermark Placement Tips',
    guidanceParagraphs: [
      'Use 25%–45% opacity with a bottom-right corner mark for subtle attribution, or switch to Tiled mode when protecting client proofs before final delivery.',
    ],
    faqs: [
      {
        question: 'Can I watermark multiple photos at once?',
        answer:
          'Yes. Drop a batch of images, apply your text and position settings once, and download everything together in one ZIP.',
      },
      {
        question: 'Are my photos uploaded to add a watermark?',
        answer:
          'No. Watermarking runs strictly inside your browser without uploading files anywhere.',
      },
    ],
    relatedToolIds: ['image-compressor', 'image-cropper', 'pdf-watermark'],
  },
  'favicon-generator': {
    metaDescription:
      'Generate a multi-size favicon.ico and 16px–512px PNG app icons from any logo or image directly inside your browser, ready to download in one ZIP kit.',
    engineLabel: 'In-browser icon scaler & ICO binary builder',
    supportedInputs: ['PNG', 'JPG / JPEG', 'WebP', 'SVG'],
    supportedOutputs: ['favicon.ico (16/32/48px)', 'PNG (16–512px)', 'HTML tags + ZIP'],
    steps: [
      {
        title: 'Upload your square logo or mark',
        detail: 'Drop a high-resolution PNG, SVG, or photo to preview how it scales down to 16px.',
      },
      {
        title: 'Adjust optional padding & background',
        detail: 'Keep a transparent background or add a solid fill color and subtle inner padding.',
      },
      {
        title: 'Download favicon.ico or full ZIP kit',
        detail: 'Save all web and mobile icon sizes plus copy-ready HTML link tags.',
      },
    ],
    limitations: [
      'Works best with square images (512×512 or larger); non-square logos are centered cleanly without stretching.',
    ],
    guidanceTitle: 'Building Crisp Tiny Icons',
    guidanceParagraphs: [
      'Keep your favicon mark bold and simple—thin hairlines disappear at 16×16 pixels. Check the small 16px preview before downloading to confirm edges stay clear.',
    ],
    faqs: [
      {
        question: 'What sizes are inside the favicon.ico file?',
        answer:
          'The generated favicon.ico packs 16×16, 32×32, and 48×48 PNG frames, while the ZIP kit also adds 180×180 Apple Touch and 192×192 / 512×512 Android PNG icons.',
      },
      {
        question: 'Does it preserve transparent backgrounds?',
        answer:
          'Yes. Transparent PNG and SVG marks keep their alpha transparency unless you turn on a background color.',
      },
    ],
    relatedToolIds: ['svg-to-png', 'image-resizer', 'image-color-extractor'],
  },
  'image-color-extractor': {
    metaDescription:
      'Extract dominant HEX and RGB color palettes from any JPG, PNG, WebP, or SVG image right inside your browser with one-click copy and CSS variables export.',
    engineLabel: 'In-browser pixel color sampler',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP', 'SVG'],
    supportedOutputs: ['HEX', 'RGB', 'CSS Custom Properties'],
    steps: [
      {
        title: 'Drop any photo, UI shot, or logo',
        detail: 'Select an image from your computer or phone right inside your browser.',
      },
      {
        title: 'Inspect top dominant color swatches',
        detail: 'View clustered HEX and RGB values sorted by visual presence across the image.',
      },
      {
        title: 'Copy swatches or CSS variables',
        detail: 'Click any color swatch to copy its HEX code or copy the whole palette as CSS variables.',
      },
    ],
    limitations: [
      'Very subtle gradients are grouped into distinct representative shades rather than listing thousands of near-identical pixels.',
    ],
    guidanceTitle: 'Using Extracted Palettes in Design',
    guidanceParagraphs: [
      'Upload product photos, brand moodboards, or illustrations to pull clean starting colors and verify contrast before applying them in stylesheets or design decks.',
    ],
    faqs: [
      {
        question: 'Are uploaded images stored on a server?',
        answer:
          'No. Pixel colors are sampled directly inside your browser tab with zero uploads.',
      },
      {
        question: 'What color formats can I copy?',
        answer:
          'Every swatch displays both HEX and RGB values, plus a one-click Copy CSS Variables button for web projects.',
      },
    ],
    relatedToolIds: ['favicon-generator', 'image-cropper', 'image-compressor'],
  },
  'image-base64': {
    metaDescription:
      'Encode PNG, JPG, WebP, or SVG images into Base64 Data URIs and CSS strings—or decode Base64 text back to downloadable image files locally in your browser.',
    engineLabel: 'Native browser FileReader & Base64 decoder',
    supportedInputs: ['PNG', 'JPG / JPEG', 'WebP', 'SVG', 'Base64 / Data URI'],
    supportedOutputs: ['Data URI', 'Raw Base64', 'CSS background url()', 'Image File'],
    steps: [
      {
        title: 'Choose Encode or Decode mode',
        detail: 'Drop an image to convert to Base64 text, or switch tabs and paste Base64 text to preview an image.',
      },
      {
        title: 'Pick output format',
        detail: 'Copy full Data URI (data:image/...), CSS url(...), or raw Base64 payload.',
      },
      {
        title: 'Copy snippet or download file',
        detail: 'Use 1-click copy for code snippets or save decoded Base64 strings back as clean image files.',
      },
    ],
    limitations: [
      'Base64 encoding increases payload size by ~33%, so it is best suited for small icons (< 50 KB) rather than large photos.',
    ],
    guidanceTitle: 'When Base64 Images Help (and When They Don’t)',
    guidanceParagraphs: [
      'Embedding tiny icons or email assets as Base64 removes extra network requests, whereas normal website photos should stay external WebP or AVIF files so browsers can cache them efficiently.',
    ],
    faqs: [
      {
        question: 'Is my pasted Base64 or image sent anywhere?',
        answer:
          'No. Encoding and decoding happen instantaneously in your browser memory.',
      },
      {
        question: 'Can I convert a Base64 string without a data:image header?',
        answer:
          'Yes. Both full Data URIs and raw Base64 strings are decoded cleanly into previewable, downloadable images.',
      },
    ],
    relatedToolIds: ['svg-to-png', 'image-converter', 'favicon-generator'],
  },
  'file-hash-generator': {
    metaDescription:
      'Compute SHA-256, SHA-384, and SHA-1 file checksums locally in your browser and compare against an expected hash to verify downloads with zero file uploads.',
    engineLabel: 'Built-in browser Web Crypto API (SHA-256 / SHA-384 / SHA-1)',
    supportedInputs: ['Any file type (ZIP, PDF, EXE, DMG, ISO, Images)'],
    supportedOutputs: ['SHA-256', 'SHA-384', 'SHA-1 checksums'],
    steps: [
      {
        title: 'Select any file from your device',
        detail: 'Drop installers, archives, PDFs, or images into the local checksum calculator.',
      },
      {
        title: 'Inspect local SHA hashes',
        detail: 'View SHA-256, SHA-384, and SHA-1 fingerprints computed directly in browser memory.',
      },
      {
        title: 'Compare against expected checksum',
        detail: 'Paste a publisher’s expected hash to see an instant Match or Mismatch confirmation.',
      },
    ],
    limitations: [
      'Requires loading the file into browser memory to hash it; avoid multi-gigabyte disk images on low-RAM phones.',
    ],
    guidanceTitle: 'Verifying Software & Document Integrity',
    guidanceParagraphs: [
      'SHA-256 produces a unique digital fingerprint for any file—even changing a single character creates a completely different hash. Comparing hashes lets you confirm a download wasn’t corrupted or altered.',
    ],
    faqs: [
      {
        question: 'Do I have to upload sensitive documents to check their hash?',
        answer:
          'No. Your browser’s built-in Web Crypto engine calculates every SHA hash locally on your device.',
      },
      {
        question: 'Why are SHA-1 hashes shown alongside SHA-256?',
        answer:
          'SHA-256 is the modern standard for security verification; SHA-1 is included for compatibility with older release notes.',
      },
    ],
    relatedToolIds: ['zip-creator-extractor', 'pdf-metadata-remover', 'exif-remover'],
  },
  'zip-creator-extractor': {
    metaDescription:
      'Create compressed ZIP archives from multiple files or open and extract individual files from any .zip inside your browser with zero uploads or size quotas.',
    engineLabel: 'In-browser ZIP packer & extractor',
    supportedInputs: ['Any files (Create)', '.zip archives (Inspect & Extract)'],
    supportedOutputs: ['.zip archive', 'Extracted individual files'],
    steps: [
      {
        title: 'Choose Create ZIP or Open ZIP',
        detail: 'Drop files you want to bundle, or load an existing .zip archive to browse its contents.',
      },
      {
        title: 'Review entries & compression level',
        detail: 'Check filenames and sizes, adjust ZIP compression speed, or pick individual files to save.',
      },
      {
        title: 'Download ZIP or extracted files',
        detail: 'Save the new .zip file or extract only the specific items you need right away.',
      },
    ],
    limitations: [
      'AES-encrypted / password-locked .zip files created by external desktop tools cannot be decrypted inside this standard browser ZIP utility.',
    ],
    guidanceTitle: 'Bundling & Inspecting Archives Without Cloud Uploads',
    guidanceParagraphs: [
      'Need to peek inside an unfamiliar .zip attachment safely before downloading every file, or bundle receipts and photos into one compact archive? Everything runs straight inside browser memory.',
    ],
    faqs: [
      {
        question: 'Can I extract just one file from inside a ZIP?',
        answer:
          'Yes. Inspect mode lists every file inside the archive with its own Download button so you do not need to unpack everything.',
      },
      {
        question: 'Are archived files sent over the internet?',
        answer:
          'No. Both ZIP creation and extraction run inside an isolated background thread on your device.',
      },
    ],
    relatedToolIds: ['file-hash-generator', 'image-web-pipeline', 'pdf-splitter'],
  },
  'pdf-watermark': {
    metaDescription:
      'Add diagonal or horizontal text watermarks (CONFIDENTIAL, DRAFT, or custom text) across every page of a PDF locally in your browser with zero uploads.',
    engineLabel: 'In-browser PDF stamping engine',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Watermarked PDF'],
    steps: [
      {
        title: 'Select a PDF document',
        detail: 'Drop a contract, invoice, or draft PDF right from your computer or phone.',
      },
      {
        title: 'Customize text, angle & opacity',
        detail: 'Type your watermark label, pick diagonal (45°) or flat angle, color, size, and opacity.',
      },
      {
        title: 'Stamp & download PDF',
        detail: 'Apply the watermark cleanly to every page in browser memory and save the output.',
      },
    ],
    limitations: [
      'Password-protected PDFs must be unlocked before adding a watermark.',
      'Text watermarks stamp onto all pages uniformly.',
    ],
    guidanceTitle: 'Adding Readable Yet Unobtrusive Watermarks',
    guidanceParagraphs: [
      'For shared proposals or drafts, setting opacity between 15% and 25% at a 45° diagonal keeps underlying contract clauses completely legible while marking document status clearly.',
    ],
    faqs: [
      {
        question: 'Does watermarking blur text inside my PDF?',
        answer:
          'No. The watermark is drawn as clean vector text directly onto each page without re-compressing existing content.',
      },
      {
        question: 'Do confidential documents stay private?',
        answer:
          'Yes. Your PDF stays inside your browser tab memory and is never uploaded to any server.',
      },
    ],
    relatedToolIds: ['pdf-page-numbers', 'pdf-password-protect', 'pdf-metadata-remover'],
  },
  'pdf-page-numbers': {
    metaDescription:
      'Add custom page numbers (1, 1 / N, Page 1 of N) in top or bottom corners of any PDF locally in your browser, with optional cover-page skip and start offset.',
    engineLabel: 'In-browser PDF pagination engine',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Numbered PDF'],
    steps: [
      {
        title: 'Load your PDF file',
        detail: 'Select any unencrypted report, thesis, or application packet from your device.',
      },
      {
        title: 'Pick position & number style',
        detail: 'Choose bottom/top alignment, numbering style (1, 1 / 10, Page 1 of 10), and cover-page skip.',
      },
      {
        title: 'Download numbered PDF',
        detail: 'Stamp clean vector page numbers onto every page locally with zero uploads.',
      },
    ],
    limitations: [
      'Locked PDFs must be unlocked before page numbers can be added.',
    ],
    guidanceTitle: 'Clean Pagination for Reports & Submissions',
    guidanceParagraphs: [
      'Turn on "Skip page 1" when numbering reports with a title cover so page numbering starts cleanly as "1" on the second page.',
    ],
    faqs: [
      {
        question: 'Can I skip numbering the cover page?',
        answer:
          'Yes. Check "Skip first page (cover sheet)" so numbering begins cleanly on page 2.',
      },
      {
        question: 'Does adding page numbers degrade PDF quality?',
        answer:
          'No. Vector fonts are stamped directly onto existing pages without rasterizing text or images.',
      },
    ],
    relatedToolIds: ['pdf-merger', 'pdf-watermark', 'pdf-page-organizer'],
  },
  'pdf-text-extractor': {
    metaDescription:
      'Extract selectable text page by page from PDF documents directly inside your browser, with word counts, one-click clipboard copy, and .txt export.',
    engineLabel: 'In-browser PDF text reader',
    supportedInputs: ['PDF (with selectable text)'],
    supportedOutputs: ['Plain Text (.txt)', 'Clipboard copy'],
    steps: [
      {
        title: 'Open a PDF locally',
        detail: 'Drop a PDF report, manual, or article straight into your browser.',
      },
      {
        title: 'Review extracted pages & counts',
        detail: 'View text cleanly separated by page along with total word and character counts.',
      },
      {
        title: 'Copy text or download .txt',
        detail: 'Copy all text in one click or save everything as a clean .txt document.',
      },
    ],
    limitations: [
      'Reads embedded digital text only; scanned image-only PDFs contain no text layer to extract without OCR.',
      'Multi-column magazine layouts may appear sequentially block by block.',
    ],
    guidanceTitle: 'Checking Text-Based vs. Scanned PDFs',
    guidanceParagraphs: [
      'If you can highlight words inside your PDF reader, this tool extracts them instantaneously. If a PDF is a flat camera scan with zero selectable text, extracted output will appear empty.',
    ],
    faqs: [
      {
        question: 'Why did a scanned PDF extract very little or no text?',
        answer:
          'Scanned PDFs store pages as flat photographs rather than digital text characters, so an OCR engine is required to recognize letters inside scans.',
      },
      {
        question: 'Are extracted documents uploaded anywhere?',
        answer:
          'No. PDF parsing runs strictly inside your browser tab memory.',
      },
    ],
    relatedToolIds: ['pdf-splitter', 'pdf-metadata-remover', 'pdf-to-image'],
  },
  'pdf-grayscale': {
    metaDescription:
      'Convert color PDFs into clean black-and-white / grayscale PDFs inside your browser for ink-saving printing and smaller visual proofs. Zero file uploads.',
    engineLabel: 'In-browser PDF grayscale renderer',
    supportedInputs: ['PDF'],
    supportedOutputs: ['Grayscale PDF'],
    steps: [
      {
        title: 'Drop a color PDF document',
        detail: 'Load slides, brochures, or forms from your device without uploading.',
      },
      {
        title: 'Pick 1x or 2x print clarity',
        detail: 'Choose 1x for fast lighter files or 2x for sharp text and charts before printing.',
      },
      {
        title: 'Convert & save grayscale PDF',
        detail: 'Download the black-and-white PDF ready for printers or grayscale submissions.',
      },
    ],
    limitations: [
      'Renders pages to crisp grayscale images to guarantee true black-and-white output, meaning text in the output is flattened rather than selectable.',
      'For 30+ page PDFs on mobile, keep 1x clarity to stay inside browser RAM limits.',
    ],
    guidanceTitle: 'Preparing Color PDFs for Black-and-White Printing',
    guidanceParagraphs: [
      'Converting colorful slides or charts to true grayscale beforehand lets you preview contrast cleanly and avoid washed-out prints when printing on monochrome office printers.',
    ],
    faqs: [
      {
        question: 'Can I still select or highlight text in the grayscale PDF?',
        answer:
          'No. Pages are converted visually to clean grayscale images so colored graphics, charts, and backgrounds all become true black-and-white.',
      },
      {
        question: 'Which quality setting should I pick?',
        answer:
          '2x produces crisp readable text for standard documents and reports; 1x keeps long multi-page PDFs faster and lighter on phones.',
      },
    ],
    relatedToolIds: ['pdf-to-image', 'pdf-page-organizer', 'pdf-merger'],
  },
};
