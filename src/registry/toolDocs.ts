export interface ToolFaq {
  readonly question: string;
  readonly answer: string;
}

export interface ToolStep {
  readonly title: string;
  readonly detail: string;
}

export interface ToolDocSpec {
  readonly seoTitle: string;
  readonly primaryKeyword: string;
  readonly secondaryKeywords: readonly string[];
  readonly searchIntent: 'transactional-tool' | 'informational-tool';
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
    seoTitle: 'Compress Images Online Free — JPG, PNG, WebP | TabTinker',
    primaryKeyword: 'compress image online',
    secondaryKeywords: ['image compressor', 'reduce image file size', 'compress jpg png webp'],
    searchIntent: 'transactional-tool',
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
    seoTitle: 'Resize Images Online Free — Pixels & Presets | TabTinker',
    primaryKeyword: 'resize image online',
    secondaryKeywords: ['bulk image resizer', 'resize photo by pixels', 'aspect ratio resizer'],
    searchIntent: 'transactional-tool',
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
    seoTitle: 'Image Converter Online — JPG, PNG, WebP, AVIF | TabTinker',
    primaryKeyword: 'convert image online',
    secondaryKeywords: ['webp to jpg', 'png to webp converter', 'avif image converter'],
    searchIntent: 'transactional-tool',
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
    seoTitle: 'EXIF & Photo Metadata Viewer Online | TabTinker',
    primaryKeyword: 'exif viewer online',
    secondaryKeywords: ['image metadata viewer', 'check gps in photo', 'view camera exif'],
    searchIntent: 'informational-tool',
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
    seoTitle: 'Remove EXIF, GPS & AI Metadata From Photos | TabTinker',
    primaryKeyword: 'remove exif data online',
    secondaryKeywords: [
      'strip gps from photo',
      'exif remover',
      'delete photo metadata',
      'remove ai image metadata',
      'strip c2pa content credentials',
    ],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Remove hidden GPS location, camera details, and AI image tags from JPG, PNG, and WebP files right in your browser without uploading.',
    engineLabel: 'Lossless JPEG cleaner & browser re-encoder',
    supportedInputs: ['JPG / JPEG', 'PNG', 'WebP'],
    supportedOutputs: ['Cleaned JPG (lossless)', 'Cleaned PNG/WebP', 'ZIP (batch)'],
    steps: [
      {
        title: 'Choose photos or AI images',
        detail: 'Pick one or more JPG, PNG, or WebP images that may hold location info, camera details, or hidden AI tags.',
      },
      {
        title: 'Clean hidden data on your device',
        detail: 'Your browser removes hidden file details automatically—JPG photos keep exact original quality, while PNG and WebP files are saved fresh without hidden tags.',
      },
      {
        title: 'Check the result and download',
        detail: 'Check the Before & After table to make sure 0 tags and no GPS info remain, then download your clean images or a ZIP.',
      },
    ],
    limitations: [
      'Removing hidden file details does not blur or erase things visible inside the picture itself (like faces, text, or visible logos/watermarks).',
      'JPG photos keep exact original pixel quality, while PNG and WebP images are rebuilt cleanly by your browser to strip all hidden tags.',
    ],
    guidanceTitle: 'Clean Photos and AI Images Without Losing Quality',
    guidanceParagraphs: [
      'Every photo or AI-generated image can carry hidden background notes inside the file—such as where a photo was taken (GPS location), which phone or camera took it, or tags showing which AI tool created it.',
      'For JPG photos, this tool deletes those hidden notes directly while keeping the picture itself untouched, so your photo stays at 100% original quality. For PNG and WebP images (including images saved from AI generators), your browser saves a fresh copy with all hidden tags and AI labels cleared.',
      'After cleaning, the tool re-checks every file inside your browser so you can see that zero tags remain before downloading.',
    ],
    faqs: [
      {
        question: 'Does removing hidden details reduce photo quality?',
        answer:
          'No for JPG photos—hidden file notes are removed directly without re-saving or blurring the image. PNG and WebP files are saved fresh by your browser at high quality to ensure all hidden tags are cleared.',
      },
      {
        question: 'Does this also remove "Generated by AI" tags from AI images?',
        answer:
          'Yes, when those tags are stored inside the file metadata. AI tools often attach hidden labels (such as C2PA or creator tags) inside exported images, which social media platforms read to show an AI label. Stripping metadata removes those hidden file tags before you post, though it does not remove visible watermarks or affect visual checks that look at the image itself.',
      },
      {
        question: 'How do I know the GPS location and hidden tags are really gone?',
        answer:
          'After cleaning, the Before & After Metadata Audit table checks the new file right in your browser and confirms 0 remaining tags and GPS clean status.',
      },
    ],
    relatedToolIds: ['image-metadata-viewer', 'image-compressor', 'image-web-pipeline'],
  },
  'image-cropper': {
    seoTitle: 'Crop Images Online Free — Aspect Presets | TabTinker',
    primaryKeyword: 'crop image online',
    secondaryKeywords: ['photo cropper', '16:9 image crop', 'square 1:1 image cropper'],
    searchIntent: 'transactional-tool',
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
      'Because some cameras save an uncropped preview thumbnail inside EXIF headers, cropped exports strip EXIF metadata automatically so trimmed regions never remain hidden inside the file.',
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
    seoTitle: 'Rotate & Flip Images Online — Batch Tool | TabTinker',
    primaryKeyword: 'rotate image online',
    secondaryKeywords: ['flip photo horizontally', 'mirror image online', 'fix sideways photo'],
    searchIntent: 'transactional-tool',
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
      'Batch mode applies the same 90°, 180°, 270°, or horizontal/vertical mirror transform across every queued image and lets you export everything in one ZIP archive.',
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
    seoTitle: 'SVG to PNG Converter Online — 1x to 4x DPI | TabTinker',
    primaryKeyword: 'svg to png converter',
    secondaryKeywords: ['convert svg to png online', 'high dpi svg export', 'batch svg to png'],
    searchIntent: 'transactional-tool',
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
      'Alpha transparency stays intact by default. If your SVG references custom web fonts, convert text to paths beforehand so every system renders identical letterforms.',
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
    seoTitle: 'Image to PDF Converter Online — JPG & PNG | TabTinker',
    primaryKeyword: 'image to pdf converter',
    secondaryKeywords: ['jpg to pdf online', 'png to pdf', 'combine photos into pdf'],
    searchIntent: 'transactional-tool',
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
      'Use Fit to Image when merging receipts or slide decks without white page margins, or choose A4/US Letter for standardized printable forms.',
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
    seoTitle: 'Image Web Prep Pipeline — Strip EXIF & WebP | TabTinker',
    primaryKeyword: 'batch image optimizer pipeline',
    secondaryKeywords: ['strip exif and convert to webp', 'bulk web image prep', 'resize convert compress zip'],
    searchIntent: 'transactional-tool',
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
      'Choose WebP when speed across mobile and desktop batches matters most, or switch to AVIF for hero photography where smallest byte size outweighs slower encoding.',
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
    seoTitle: 'Remove PDF Metadata Online — Clear Author | TabTinker',
    primaryKeyword: 'remove pdf metadata online',
    secondaryKeywords: ['pdf metadata viewer', 'clear pdf author properties', 'strip pdf xmp'],
    searchIntent: 'transactional-tool',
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
      'This tool clears both standard Info dictionary fields and XMP XML metadata streams while keeping all visible text, vector graphics, and page formatting intact.',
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
    seoTitle: 'Merge PDF Files Online Free — Browser Tool | TabTinker',
    primaryKeyword: 'merge pdf online',
    secondaryKeywords: ['combine pdf files', 'join pdfs in browser', 'pdf merger no upload'],
    searchIntent: 'transactional-tool',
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
      'Pages are copied structurally rather than flattened to images, so sharp fonts, selectable text, and clickable links inside each document stay crisp.',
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
    seoTitle: 'Split PDF Online — Extract Pages to PDF/ZIP | TabTinker',
    primaryKeyword: 'split pdf online',
    secondaryKeywords: ['extract pdf pages', 'pdf page splitter', 'split pdf into single pages'],
    searchIntent: 'transactional-tool',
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
      'Page previews render on demand as you scroll, keeping memory usage predictable on multi-page documents.',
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
    seoTitle: 'Organize PDF Pages Online — Reorder & Rotate | TabTinker',
    primaryKeyword: 'organize pdf pages online',
    secondaryKeywords: ['reorder pdf pages', 'rotate pdf pages', 'delete pages from pdf'],
    searchIntent: 'transactional-tool',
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
      'Rotations update the PDF page rotation flag cleanly without re-compressing scans or degrading sharp text.',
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
    seoTitle: 'PDF to Image Converter — Export PNG & JPG | TabTinker',
    primaryKeyword: 'pdf to image converter',
    secondaryKeywords: ['pdf to png online', 'pdf to jpg converter', 'convert pdf pages to webp'],
    searchIntent: 'transactional-tool',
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
      'Multi-page PDFs automatically export numbered images inside one ZIP archive for quick downloading.',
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
    seoTitle: 'Password Protect or Unlock PDF Online | TabTinker',
    primaryKeyword: 'password protect pdf online',
    secondaryKeywords: ['encrypt pdf with aes-256', 'unlock pdf with password', 'lock pdf browser'],
    searchIntent: 'transactional-tool',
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
      'Because passwords stay inside your browser tab memory, sensitive credentials are never logged or transmitted across the network.',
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
    seoTitle: 'Add Watermark to Photos Online — Batch Tool | TabTinker',
    primaryKeyword: 'add watermark to image online',
    secondaryKeywords: ['batch photo watermark', 'tiled watermark generator', 'text watermark png'],
    searchIntent: 'transactional-tool',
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
      'Test contrast on both light and dark photos in the live preview before exporting your batch ZIP.',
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
    seoTitle: 'Favicon Generator Online — ICO & PNG Icons | TabTinker',
    primaryKeyword: 'favicon generator online',
    secondaryKeywords: ['create favicon.ico', 'png to ico generator', 'apple touch icon generator'],
    searchIntent: 'transactional-tool',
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
      'The generated ZIP kit includes multi-frame favicon.ico (16/32/48px), 180×180 Apple Touch icon, 192×192 / 512×512 PNGs, and copy-ready HTML link tags.',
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
    seoTitle: 'Image Color Palette Extractor — HEX & RGB | TabTinker',
    primaryKeyword: 'extract colors from image',
    secondaryKeywords: ['image color palette generator', 'get hex code from photo', 'css palette extractor'],
    searchIntent: 'transactional-tool',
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
      'Click any swatch to copy its HEX value, or export the full set of dominant colors as CSS custom properties in one click.',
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
    seoTitle: 'Image to Base64 Encoder & Decoder Online | TabTinker',
    primaryKeyword: 'image to base64 converter',
    secondaryKeywords: ['base64 to image decoder', 'image data uri generator', 'css background base64'],
    searchIntent: 'transactional-tool',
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
      'Decode mode accepts both full Data URIs (data:image/png;base64,...) and raw Base64 strings so you can inspect and save embedded assets safely.',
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
    seoTitle: 'File Hash Generator — SHA-256 Checksum Tool | TabTinker',
    primaryKeyword: 'sha256 file hash generator',
    secondaryKeywords: ['verify file checksum online', 'sha256 checksum checker', 'local file hash'],
    searchIntent: 'transactional-tool',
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
      'Paste the expected checksum published alongside an installer or backup archive to see an instant Match or Mismatch badge.',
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
    seoTitle: 'ZIP Creator & Extractor Online — No Upload | TabTinker',
    primaryKeyword: 'zip creator and extractor online',
    secondaryKeywords: ['unzip files in browser', 'create zip online free', 'inspect zip without downloading all'],
    searchIntent: 'transactional-tool',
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
      'Inspect mode displays file paths and uncompressed sizes so you can extract a single needed file instead of unpacking an entire archive.',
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
    seoTitle: 'Add Watermark to PDF Online — Custom Text | TabTinker',
    primaryKeyword: 'add watermark to pdf online',
    secondaryKeywords: ['pdf watermark tool', 'stamp confidential on pdf', 'browser pdf watermark'],
    searchIntent: 'transactional-tool',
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
      'Watermarks are drawn as crisp vector text directly onto each PDF page without rasterizing or blurring existing document text.',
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
    seoTitle: 'Add Page Numbers to PDF Online Free | TabTinker',
    primaryKeyword: 'add page numbers to pdf',
    secondaryKeywords: ['pdf page numbering online', 'number pdf pages', 'skip cover page numbering'],
    searchIntent: 'transactional-tool',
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
      'Pick top or bottom corner alignment and format styles such as "1", "1 / 10", or "Page 1 of 10" stamped as crisp vector text.',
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
    seoTitle: 'Extract Text From PDF Online — Copy or TXT | TabTinker',
    primaryKeyword: 'extract text from pdf online',
    secondaryKeywords: ['pdf to txt converter', 'copy text from pdf', 'pdf text reader browser'],
    searchIntent: 'transactional-tool',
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
      'Extracted content is organized page by page with live word counts so you can copy sections or download a single .txt file.',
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
    seoTitle: 'Convert PDF to Grayscale Online Free | TabTinker',
    primaryKeyword: 'convert pdf to grayscale',
    secondaryKeywords: ['pdf to black and white', 'grayscale pdf printer tool', 'remove color from pdf'],
    searchIntent: 'transactional-tool',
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
      'Choose 2x scale for crisp charts and small text on standard reports, or 1x scale when processing longer 30+ page decks on mobile devices.',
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
  'json-formatter': {
    seoTitle: 'JSON Formatter & Validator Online Free | TabTinker',
    primaryKeyword: 'json formatter online',
    secondaryKeywords: ['json validator', 'json beautifier minifier', 'escape unescape json'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Format, minify, validate syntax, and escape or unescape JSON strings directly in your browser with instant copy, download, and zero server uploads.',
    engineLabel: 'Built-in browser JSON parser',
    supportedInputs: ['Raw or minified JSON', 'Escaped JSON string'],
    supportedOutputs: ['Beautified JSON (2/4 spaces)', 'Minified JSON', 'Escaped String'],
    steps: [
      {
        title: 'Paste or type JSON data',
        detail: 'Drop in API responses, config files, or messy minified JSON objects.',
      },
      {
        title: 'Choose Beautify, Minify, or Escape',
        detail: 'Format with 2 or 4 spaces, strip whitespace, or check for exact syntax errors.',
      },
      {
        title: 'Copy or save .json output',
        detail: 'Copy formatted JSON with one click or download it straight as a .json file.',
      },
    ],
    limitations: [
      'Follows strict JSON syntax (comments and trailing commas are flagged as invalid JSON).',
    ],
    guidanceTitle: 'Keeping Sensitive JSON Payloads Local',
    guidanceParagraphs: [
      'API responses and app configs often contain user records or internal URLs. Formatting and validating JSON directly inside your browser keeps payloads off external paste sites.',
      'Switch between 2-space beautify, 4-space beautify, compact minify, and JSON string escape/unescape without re-pasting your input.',
    ],
    faqs: [
      {
        question: 'Is my JSON saved or logged anywhere?',
        answer:
          'No. Everything runs strictly in your browser tab memory and disappears as soon as you clear or close the page.',
      },
      {
        question: 'Does it tell me why invalid JSON fails?',
        answer:
          'Yes. Syntax errors display the browser parser error message immediately so you can locate missing quotes or trailing commas.',
      },
    ],
    relatedToolIds: ['json-csv-converter', 'xml-formatter', 'jwt-decoder'],
  },
  'json-csv-converter': {
    seoTitle: 'JSON to CSV & CSV to JSON Converter Online | TabTinker',
    primaryKeyword: 'json to csv converter',
    secondaryKeywords: ['csv to json online', 'convert json array to csv', 'tsv to json parser'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Convert JSON arrays to CSV spreadsheets or parse CSV text back into clean JSON objects directly inside your browser with comma, semicolon, or tab support.',
    engineLabel: 'In-browser RFC-4180 CSV & JSON converter',
    supportedInputs: ['JSON Array', 'CSV / TSV Text'],
    supportedOutputs: ['CSV File (.csv)', 'JSON File (.json)'],
    steps: [
      {
        title: 'Pick conversion direction',
        detail: 'Switch cleanly between JSON → CSV and CSV → JSON mode at the top.',
      },
      {
        title: 'Paste data & pick delimiter',
        detail: 'Select comma, semicolon, or tab separation matching your spreadsheet export.',
      },
      {
        title: 'Copy or download converted file',
        detail: 'Copy output directly or save it locally as a .csv or .json file.',
      },
    ],
    limitations: [
      'Nested JSON objects inside array items are serialized as compact JSON strings inside CSV cells.',
    ],
    guidanceTitle: 'Converting Tables Cleanly Without Server Uploads',
    guidanceParagraphs: [
      'Handles quoted cells containing commas or line breaks cleanly according to RFC-4180 rules without sending company exports to remote conversion websites.',
      'Pick Comma (,), Semicolon (;), or Tab separation to match Excel, Google Sheets, or European regional CSV exports.',
    ],
    faqs: [
      {
        question: 'Does JSON to CSV preserve commas inside text values?',
        answer:
          'Yes. Any field containing commas, quotes, or line breaks is automatically wrapped in double quotes.',
      },
      {
        question: 'Can I convert semicolon-separated European CSV files?',
        answer:
          'Yes. Choose Semicolon (;) or Tab from the delimiter menu before converting.',
      },
    ],
    relatedToolIds: ['json-formatter', 'xml-formatter', 'file-hash-generator'],
  },
  'xml-formatter': {
    seoTitle: 'XML Formatter & Validator Online Free | TabTinker',
    primaryKeyword: 'xml formatter online',
    secondaryKeywords: ['xml beautifier', 'xml syntax validator', 'minify xml online'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Format, indent, minify, and validate XML syntax right inside your browser using the built-in XML parser, with instant error checks and zero uploads.',
    engineLabel: 'Built-in browser XML DOMParser',
    supportedInputs: ['XML', 'SVG markup', 'RSS / Sitemap XML'],
    supportedOutputs: ['Indented XML (2/4 spaces)', 'Minified XML'],
    steps: [
      {
        title: 'Paste XML, sitemap, or SVG markup',
        detail: 'Insert unformatted or single-line XML straight into the editor.',
      },
      {
        title: 'Format & check syntax automatically',
        detail: 'Indent nested tags cleanly with 2 or 4 spaces and spot unclosed tag errors.',
      },
      {
        title: 'Copy or download clean XML',
        detail: 'Grab formatted XML or a minified compact string in one click.',
      },
    ],
    limitations: [
      'Validates well-formed XML tags using the browser parser rather than checking external XSD schemas.',
    ],
    guidanceTitle: 'Checking Feeds, Sitemaps & Config XMLs',
    guidanceParagraphs: [
      'Quickly spot mismatched closing tags or missing quotes inside sitemaps, Maven/Android configs, and SVG markup without uploading internal files.',
      'Choose 2-space or 4-space indentation for readable diffs, or Minify to strip inter-tag whitespace before deployment.',
    ],
    faqs: [
      {
        question: 'Can it catch unclosed XML tags?',
        answer:
          'Yes. Browser DOMParser immediately reports tag mismatch or syntax errors.',
      },
    ],
    relatedToolIds: ['json-formatter', 'html-entity-converter', 'svg-to-png'],
  },
  'text-base64': {
    seoTitle: 'Base64 Text Encoder & Decoder Online | TabTinker',
    primaryKeyword: 'base64 encode decode online',
    secondaryKeywords: ['base64 decoder', 'utf8 base64 encoder', 'url safe base64 tool'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Encode plain text or UTF-8 strings into standard or URL-safe Base64 and decode Base64 strings back into readable text locally inside your browser.',
    engineLabel: 'Native browser UTF-8 TextEncoder & Base64 API',
    supportedInputs: ['Plain UTF-8 text', 'Base64 / Base64URL strings'],
    supportedOutputs: ['Base64 string', 'URL-safe Base64', 'Decoded UTF-8 text'],
    steps: [
      {
        title: 'Choose Encode or Decode',
        detail: 'Switch between Text → Base64 and Base64 → Text anytime.',
      },
      {
        title: 'Paste text or Base64 string',
        detail: 'Toggle URL-safe mode (- and _ instead of + and /) when preparing tokens or URLs.',
      },
      {
        title: 'Copy result in one click',
        detail: 'Handled instantaneously in browser memory with full Unicode and emoji support.',
      },
    ],
    limitations: [
      'Designed for text strings; use Image to Base64 if you want Data URIs for image files.',
    ],
    guidanceTitle: 'UTF-8 Safe Encoding vs. Basic btoa()',
    guidanceParagraphs: [
      'Standard JavaScript btoa() fails on emojis and accented characters. Encoding via UTF-8 bytes first prevents character corruption across international languages.',
      'Enable URL-safe mode when preparing tokens or query parameters that replace + and / with - and _.',
    ],
    faqs: [
      {
        question: 'Does this support non-English text and emojis?',
        answer:
          'Yes. Text is converted through UTF-8 byte arrays first so emojis and accented text encode and decode reliably.',
      },
    ],
    relatedToolIds: ['image-base64', 'jwt-decoder', 'url-encoder-parser'],
  },
  'url-encoder-parser': {
    seoTitle: 'URL Encoder, Decoder & Query Parser Online | TabTinker',
    primaryKeyword: 'url encoder decoder online',
    secondaryKeywords: ['url query string parser', 'decode url parameters', 'edit query string live'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Encode and decode URL components, break URLs into protocol/host/path parts, and edit query string parameters interactively in your browser.',
    engineLabel: 'Built-in browser URL & URLSearchParams API',
    supportedInputs: ['Full URLs', 'Encoded URL strings', 'Query strings'],
    supportedOutputs: ['Encoded / Decoded URL', 'Editable Query Parameters table'],
    steps: [
      {
        title: 'Paste a URL or encoded string',
        detail: 'Enter a full web link or any query parameter string.',
      },
      {
        title: 'Inspect parts or edit query keys',
        detail: 'View protocol, host, path, and hash, or modify and add query parameters cleanly.',
      },
      {
        title: 'Copy updated or encoded URL',
        detail: 'Copy the rebuilt URL or encoded string with one click.',
      },
    ],
    limitations: [
      'Full URL breakdown requires a scheme like https://; partial strings still work in Encode/Decode mode.',
    ],
    guidanceTitle: 'Clean Query Parameter Debugging',
    guidanceParagraphs: [
      'Long tracking or redirect URLs become readable in seconds when split into individual key-value parameter rows you can toggle or edit directly.',
      'Use the lower quick encode/decode panel for raw query fragments or percent-encoded strings without a full https:// scheme.',
    ],
    faqs: [
      {
        question: 'Can I add or delete individual query parameters?',
        answer:
          'Yes. Edit keys/values, add new rows, or remove tracking parameters and copy the clean rebuilt URL.',
      },
    ],
    relatedToolIds: ['text-base64', 'html-entity-converter', 'jwt-decoder'],
  },
  'html-entity-converter': {
    seoTitle: 'HTML Entity Encoder & Decoder Online | TabTinker',
    primaryKeyword: 'html entity encoder decoder',
    secondaryKeywords: ['escape html characters', 'unescape html entities', 'html special chars converter'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Escape special characters (<, >, &, quotes) into HTML entities or decode escaped HTML entities back to plain text locally inside your browser.',
    engineLabel: 'In-browser HTML entity mapper',
    supportedInputs: ['HTML markup', 'Escaped HTML entities (&lt;, &#39;, &amp;)'],
    supportedOutputs: ['Escaped text', 'Decoded readable text'],
    steps: [
      {
        title: 'Pick Escape or Unescape mode',
        detail: 'Choose whether to convert raw markup into entities or decode existing entities.',
      },
      {
        title: 'Paste code snippet or text',
        detail: 'Optionally enable encoding for non-ASCII symbols as numeric entities.',
      },
      {
        title: 'Copy safe output',
        detail: 'Paste directly into templates, documentation, or email HTML.',
      },
    ],
    limitations: [
      'Decodes common named entities plus decimal (&#123;) and hex (&#x7B;) numeric entities.',
    ],
    guidanceTitle: 'Displaying Code Snippets Safely in HTML',
    guidanceParagraphs: [
      'Escaping <, >, &, and quotes prevents browsers from treating tutorial code examples or user text as active HTML tags.',
      'Turn on "Encode non-ASCII" when exporting legacy templates or email snippets that require numeric character references (&#123;).',
    ],
    faqs: [
      {
        question: 'Does unescaping execute HTML scripts?',
        answer:
          'No. Output is displayed strictly inside plain text boxes without ever rendering as active DOM markup.',
      },
    ],
    relatedToolIds: ['url-encoder-parser', 'xml-formatter', 'text-base64'],
  },
  'jwt-decoder': {
    seoTitle: 'JWT Decoder Online — Inspect Claims Locally | TabTinker',
    primaryKeyword: 'jwt decoder online',
    secondaryKeywords: ['decode json web token', 'inspect jwt payload exp', 'client side jwt debugger'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Inspect JWT headers, payload claims, and expiration timestamps directly inside your browser without pasting auth tokens onto third-party servers.',
    engineLabel: 'In-browser Base64URL JWT claim inspector',
    supportedInputs: ['JSON Web Token (header.payload.signature)'],
    supportedOutputs: ['Decoded Header JSON', 'Decoded Payload JSON', 'Expiration status'],
    steps: [
      {
        title: 'Paste your JWT string locally',
        detail: 'Drop a bearer token (with or without Bearer prefix) or load the built-in sample token.',
      },
      {
        title: 'Read header, payload & expiry time',
        detail: 'View pretty-printed JSON claims plus readable UTC ISO dates for exp and iat fields.',
      },
      {
        title: 'Copy decoded JSON safely',
        detail: 'Inspect claims cleanly knowing your token never left your device.',
      },
    ],
    limitations: [
      'Decodes Base64URL header and payload claims only; it does not verify cryptographic signatures because secret/public keys are not uploaded.',
    ],
    guidanceTitle: 'Why You Should Never Paste Real JWTs Into Online Cloud Tools',
    guidanceParagraphs: [
      'Live session JWTs often grant access to real APIs or accounts. Decoding tokens locally in your browser eliminates the risk of third-party access logs capturing active credentials.',
      'Header and payload Base64URL segments are decoded strictly in memory alongside human-readable ISO timestamps for iat and exp claims.',
    ],
    faqs: [
      {
        question: 'Does this verify whether a JWT signature is valid?',
        answer:
          'No. Checking signatures requires your server secret or public key. This tool safely decodes and checks claim timestamps locally.',
      },
      {
        question: 'Are tokens sent over the network?',
        answer:
          'Never. Splitting and Base64URL decoding happen purely in your browser memory.',
      },
    ],
    relatedToolIds: ['text-base64', 'json-formatter', 'uuid-password-generator'],
  },
  'uuid-password-generator': {
    seoTitle: 'UUID v4 & Password Generator Online | TabTinker',
    primaryKeyword: 'uuid v4 and password generator',
    secondaryKeywords: ['bulk uuid generator', 'random password generator online', 'web crypto password tool'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Generate bulk v4 UUIDs and strong customizable random passwords locally inside your browser using the built-in Web Crypto API with zero network requests.',
    engineLabel: 'Built-in browser Web Crypto API (randomUUID & getRandomValues)',
    supportedInputs: ['Quantity, length & character rules'],
    supportedOutputs: ['UUID v4 list', 'Cryptographic random passwords'],
    steps: [
      {
        title: 'Generate bulk UUIDs or a password',
        detail: 'Pick how many v4 UUIDs to generate (1–50) or adjust password length and symbol sets.',
      },
      {
        title: 'Customize formatting',
        detail: 'Toggle uppercase or hyphen-free UUIDs, and include uppercase, numbers, or symbols.',
      },
      {
        title: 'Copy generated values locally',
        detail: 'Everything is created straight from your OS hardware entropy via Web Crypto.',
      },
    ],
    limitations: [
      'Passwords and UUIDs are never stored—copy and save generated credentials into your password manager before refreshing.',
    ],
    guidanceTitle: 'Cryptographic Randomness Inside the Browser',
    guidanceParagraphs: [
      'Uses crypto.randomUUID() and rejection-sampled crypto.getRandomValues() rather than weak Math.random(), ensuring unbiased random passwords and compliant v4 UUIDs.',
      'Generate up to 50 UUIDs at once with uppercase or hyphen-free formatting, and customize password length from 8 to 64 characters.',
    ],
    faqs: [
      {
        question: 'Does anyone else see the passwords generated here?',
        answer:
          'No. Values are generated locally inside your browser tab memory and never transmitted anywhere.',
      },
    ],
    relatedToolIds: ['file-hash-generator', 'jwt-decoder', 'text-base64'],
  },
  'regex-tester': {
    seoTitle: 'Regex Tester Online — Live Match & Groups | TabTinker',
    primaryKeyword: 'regex tester online',
    secondaryKeywords: ['javascript regex debugger', 'test regular expression groups', 'live regex matcher'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Test JavaScript regular expressions with live match highlights, capture groups, and flags (g, i, m, s, u) directly inside your browser.',
    engineLabel: 'Built-in browser RegExp engine',
    supportedInputs: ['Regex pattern + flags', 'Sample test text'],
    supportedOutputs: ['Highlighted matches', 'Capture groups table'],
    steps: [
      {
        title: 'Enter a regular expression & flags',
        detail: 'Type your pattern and toggle g, i, m, s, or u flags.',
      },
      {
        title: 'Paste sample text to match',
        detail: 'Matches highlight live inside your sample text with zero page reloads.',
      },
      {
        title: 'Inspect match indices & groups',
        detail: 'Review every captured subgroup and character position in the results list.',
      },
    ],
    limitations: [
      'Uses your browser’s JavaScript RegExp engine; PCRE/Python-only syntax may behave differently.',
      'Caps match iteration on extremely huge inputs to keep your tab responsive.',
    ],
    guidanceTitle: 'Debugging Patterns Without Guesswork',
    guidanceParagraphs: [
      'Live inline highlights paired with numbered capture groups make it easy to verify whether parentheses capture exact substrings before deploying patterns to production code.',
      'Toggle JavaScript RegExp flags (g, i, m, s, u) individually to inspect global matches, multiline anchors, and Unicode character handling.',
    ],
    faqs: [
      {
        question: 'Why does only the first match appear?',
        answer:
          'Enable the "g" (global) flag to find every match across the test string instead of stopping after the first hit.',
      },
    ],
    relatedToolIds: ['json-formatter', 'url-encoder-parser', 'number-ascii-converter'],
  },
  'number-ascii-converter': {
    seoTitle: 'Number Base & ASCII Converter Online | TabTinker',
    primaryKeyword: 'binary hex decimal converter',
    secondaryKeywords: ['ascii to text converter', 'unicode escape converter', 'octal hex binary sync'],
    searchIntent: 'transactional-tool',
    metaDescription:
      'Convert numbers live between Binary, Octal, Decimal, and Hexadecimal—and convert text to ASCII decimal codes or Unicode \\uXXXX escapes in your browser.',
    engineLabel: 'Pure browser integer radix & UTF code-point converter',
    supportedInputs: ['Binary, Octal, Decimal, Hex', 'Text, ASCII codes, \\uXXXX escapes'],
    supportedOutputs: ['Live 4-base sync', 'ASCII codes & Unicode escapes'],
    steps: [
      {
        title: 'Edit any number base input',
        detail: 'Type Binary, Decimal, Hex, or Octal and watch the other three fields update instantly.',
      },
      {
        title: 'Or convert text ↔ ASCII / Unicode',
        detail: 'Translate strings into decimal ASCII/UTF code points or JavaScript \\uXXXX escapes.',
      },
      {
        title: 'Copy values directly',
        detail: 'Grab exact hex codes, binary bit strings, or escaped Unicode literals cleanly.',
      },
    ],
    limitations: [
      'Standard integer number base boxes support integers safely up to BigInt decimal/hex ranges.',
    ],
    guidanceTitle: 'Instant Radix & Character Inspection',
    guidanceParagraphs: [
      'Useful when inspecting permission bitmasks, color channel hex values, Unicode emoji code points, or ASCII byte sequences.',
      'Edit any of the Decimal, Hexadecimal, Binary, or Octal fields to sync all four bases live, or switch between Text, ASCII decimal codes, and Unicode \\uXXXX escapes.',
    ],
    faqs: [
      {
        question: 'Does it support large 64-bit hex or binary integers?',
        answer:
          'Yes. Number base conversion uses BigInt under the hood so large 64-bit and 128-bit integers stay exact without floating-point rounding.',
      },
    ],
    relatedToolIds: ['text-base64', 'html-entity-converter', 'image-color-extractor'],
  },
};
