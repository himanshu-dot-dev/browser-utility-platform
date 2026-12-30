import type { CategoryMeta } from '@/config/site.config';

export type ToolStatus = 'live' | 'planned';

export type ToolArchetype =
  | 'visual-diff-batch'
  | 'interactive-canvas'
  | 'privacy-audit-table'
  | 'visual-page-grid'
  | 'linear-export-form'
  | 'chained-pipeline';

export interface ToolDescriptor {
  readonly id: string;
  readonly slug: string;
  readonly category: CategoryMeta['slug'];
  readonly name: string;
  readonly summary: string;
  readonly formats: readonly string[];
  readonly archetype: ToolArchetype;
  readonly status: ToolStatus;
}

/**
 * Central Tool Registry.
 * Only tools with `status === 'live'` are emitted as indexable routes and added to the sitemap.
 */
export const mvpTools: readonly ToolDescriptor[] = [
  // Image Tools (7 + 1 Chained Pipeline)
  {
    id: 'image-compressor',
    slug: 'image-compressor',
    category: 'image-tools',
    name: 'Image Compressor',
    summary: 'Shrink single or batch photos with a live before/after slider and ZIP download.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF'],
    archetype: 'visual-diff-batch',
    status: 'live',
  },
  {
    id: 'image-resizer',
    slug: 'image-resizer',
    category: 'image-tools',
    name: 'Image Resizer',
    summary: 'Resize photo batches by pixels, percentage, or common web presets without distortion.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF'],
    archetype: 'visual-diff-batch',
    status: 'live',
  },
  {
    id: 'image-converter',
    slug: 'image-converter',
    category: 'image-tools',
    name: 'Image Converter',
    summary: 'Convert batches between JPG, PNG, WebP, and AVIF cleanly in your browser.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF'],
    archetype: 'visual-diff-batch',
    status: 'live',
  },
  {
    id: 'image-cropper',
    slug: 'image-cropper',
    category: 'image-tools',
    name: 'Image Cropper',
    summary: 'Crop photos with touch-friendly handles, aspect presets (1:1, 16:9), and exact pixel size.',
    formats: ['JPG', 'PNG', 'WebP'],
    archetype: 'interactive-canvas',
    status: 'live',
  },
  {
    id: 'image-rotator-flipper',
    slug: 'image-rotator-flipper',
    category: 'image-tools',
    name: 'Image Rotator & Flipper',
    summary: 'Rotate 90/180/270 degrees or flip horizontally and vertically in batches.',
    formats: ['JPG', 'PNG', 'WebP'],
    archetype: 'interactive-canvas',
    status: 'live',
  },
  {
    id: 'svg-to-png',
    slug: 'svg-to-png',
    category: 'image-tools',
    name: 'SVG to PNG Converter',
    summary: 'Turn vector SVG logos and icons into sharp PNG images at 1x–4x resolution.',
    formats: ['SVG', 'PNG'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'image-to-pdf',
    slug: 'image-to-pdf',
    category: 'image-tools',
    name: 'Image to PDF',
    summary: 'Combine ordered photos into A4, Letter, or fit-to-image PDFs with size control.',
    formats: ['JPG', 'PNG', 'WebP', 'PDF'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'image-web-pipeline',
    slug: 'image-web-pipeline',
    category: 'image-tools',
    name: 'Image Privacy & Web Prep Pipeline',
    summary: 'Remove GPS tags, resize, convert to WebP/AVIF, compress, and download one ZIP in a single pass.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF', 'ZIP'],
    archetype: 'chained-pipeline',
    status: 'live',
  },
  {
    id: 'image-watermark',
    slug: 'image-watermark',
    category: 'image-tools',
    name: 'Image Watermark Tool',
    summary: 'Stamp text watermarks across single photos or batches in corners, center, or tiled patterns.',
    formats: ['JPG', 'PNG', 'WebP', 'ZIP'],
    archetype: 'visual-diff-batch',
    status: 'live',
  },
  {
    id: 'favicon-generator',
    slug: 'favicon-generator',
    category: 'image-tools',
    name: 'Favicon Generator',
    summary: 'Turn one square logo into a complete favicon.ico and 16px–512px PNG icon pack in a ZIP.',
    formats: ['PNG', 'JPG', 'SVG', 'ICO'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'image-color-extractor',
    slug: 'image-color-extractor',
    category: 'image-tools',
    name: 'Image Color Palette Extractor',
    summary: 'Pull dominant HEX and RGB color swatches from any photo with one-click copy.',
    formats: ['JPG', 'PNG', 'WebP', 'HEX'],
    archetype: 'privacy-audit-table',
    status: 'live',
  },
  {
    id: 'image-base64',
    slug: 'image-base64',
    category: 'image-tools',
    name: 'Image to Base64 & Decoder',
    summary: 'Convert images to Data URI / Base64 strings or decode Base64 text back into image files.',
    formats: ['PNG', 'JPG', 'WebP', 'Base64'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  // Privacy & Metadata Tools (3)
  {
    id: 'image-metadata-viewer',
    slug: 'image-metadata-viewer',
    category: 'privacy-tools',
    name: 'Image Metadata & EXIF Viewer',
    summary: 'See hidden camera model, date taken, and GPS location saved inside any photo.',
    formats: ['JPG', 'PNG', 'WebP', 'TIFF', 'HEIC'],
    archetype: 'privacy-audit-table',
    status: 'live',
  },
  {
    id: 'exif-remover',
    slug: 'exif-remover',
    category: 'privacy-tools',
    name: 'Image EXIF & GPS Remover',
    summary: 'Delete hidden GPS location and camera details before sharing photos, keeping image quality intact.',
    formats: ['JPG', 'PNG', 'WebP'],
    archetype: 'privacy-audit-table',
    status: 'live',
  },
  {
    id: 'pdf-metadata-remover',
    slug: 'pdf-metadata-remover',
    category: 'privacy-tools',
    name: 'PDF Metadata Viewer & Remover',
    summary: 'View and clear hidden author names, software info, and properties inside PDF files.',
    formats: ['PDF'],
    archetype: 'privacy-audit-table',
    status: 'live',
  },
  {
    id: 'file-hash-generator',
    slug: 'file-hash-generator',
    category: 'privacy-tools',
    name: 'File Hash & Checksum Verifier',
    summary: 'Compute SHA-256, SHA-384, and SHA-1 checksums locally and verify file downloads without uploads.',
    formats: ['SHA-256', 'SHA-512', 'Any File'],
    archetype: 'privacy-audit-table',
    status: 'live',
  },
  {
    id: 'zip-creator-extractor',
    slug: 'zip-creator-extractor',
    category: 'privacy-tools',
    name: 'ZIP Creator & Extractor',
    summary: 'Pack private files into a ZIP archive or inspect and extract existing ZIPs inside your browser.',
    formats: ['ZIP', 'Any File'],
    archetype: 'visual-page-grid',
    status: 'live',
  },
  // PDF Tools (5)
  {
    id: 'pdf-merger',
    slug: 'pdf-merger',
    category: 'pdf-tools',
    name: 'PDF Merger',
    summary: 'Combine multiple PDFs with first-page previews and drag-to-reorder sequencing.',
    formats: ['PDF'],
    archetype: 'visual-page-grid',
    status: 'live',
  },
  {
    id: 'pdf-splitter',
    slug: 'pdf-splitter',
    category: 'pdf-tools',
    name: 'PDF Splitter & Page Extractor',
    summary: 'Extract custom page ranges or split every page into a ZIP archive.',
    formats: ['PDF', 'ZIP'],
    archetype: 'visual-page-grid',
    status: 'live',
  },
  {
    id: 'pdf-page-organizer',
    slug: 'pdf-page-organizer',
    category: 'pdf-tools',
    name: 'PDF Page Organizer',
    summary: 'Reorder, rotate, and delete individual PDF pages visually in one grid.',
    formats: ['PDF'],
    archetype: 'visual-page-grid',
    status: 'live',
  },
  {
    id: 'pdf-to-image',
    slug: 'pdf-to-image',
    category: 'pdf-tools',
    name: 'PDF to Image',
    summary: 'Turn PDF pages into sharp PNG, JPG, or WebP images and save all pages as a ZIP.',
    formats: ['PDF', 'PNG', 'JPG', 'WebP'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'pdf-password-protect',
    slug: 'pdf-password-protect',
    category: 'pdf-tools',
    name: 'PDF Password Protector & Unlocker',
    summary: 'Encrypt PDFs with AES-256 or remove protection when you know the current password.',
    formats: ['PDF'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'pdf-watermark',
    slug: 'pdf-watermark',
    category: 'pdf-tools',
    name: 'PDF Watermark',
    summary: 'Stamp diagonal or horizontal text watermarks across every PDF page with custom opacity.',
    formats: ['PDF'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'pdf-page-numbers',
    slug: 'pdf-page-numbers',
    category: 'pdf-tools',
    name: 'PDF Page Numbering',
    summary: 'Add clean page numbers (1 / N, Page 1 of N) in top or bottom corners of any PDF.',
    formats: ['PDF'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'pdf-text-extractor',
    slug: 'pdf-text-extractor',
    category: 'pdf-tools',
    name: 'PDF Text Extractor',
    summary: 'Extract selectable text page by page from PDF documents for easy copy or .txt download.',
    formats: ['PDF', 'TXT'],
    archetype: 'linear-export-form',
    status: 'live',
  },
  {
    id: 'pdf-grayscale',
    slug: 'pdf-grayscale',
    category: 'pdf-tools',
    name: 'PDF to Grayscale',
    summary: 'Convert color PDFs into crisp black-and-white documents ready for economical printing.',
    formats: ['PDF'],
    archetype: 'linear-export-form',
    status: 'live',
  },
] as const;

export function getToolsByCategory(category: CategoryMeta['slug']): readonly ToolDescriptor[] {
  return mvpTools.filter((tool) => tool.category === category);
}
