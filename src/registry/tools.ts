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
    summary: 'Single and batch compression with live visual diff slider and ZIP export.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF'],
    archetype: 'visual-diff-batch',
    status: 'live',
  },
  {
    id: 'image-resizer',
    slug: 'image-resizer',
    category: 'image-tools',
    name: 'Image Resizer',
    summary: 'Resize batches by exact pixels, percentage, or web presets with aspect lock.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF'],
    archetype: 'visual-diff-batch',
    status: 'live',
  },
  {
    id: 'image-converter',
    slug: 'image-converter',
    category: 'image-tools',
    name: 'Image Converter',
    summary: 'Convert batches locally between JPG, PNG, WebP, and AVIF with alpha handling.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF'],
    archetype: 'visual-diff-batch',
    status: 'live',
  },
  {
    id: 'image-cropper',
    slug: 'image-cropper',
    category: 'image-tools',
    name: 'Image Cropper',
    summary: 'Interactive touch-friendly crop canvas with aspect-ratio presets and exact px readout.',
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
    summary: 'Rasterize vector SVG files to crisp 1x-4x high-DPI PNG outputs.',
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
    summary: 'Chain EXIF/GPS removal, max-width resize, format conversion, compression, and ZIP export.',
    formats: ['JPG', 'PNG', 'WebP', 'AVIF', 'ZIP'],
    archetype: 'chained-pipeline',
    status: 'live',
  },
  // Privacy & Metadata Tools (3)
  {
    id: 'image-metadata-viewer',
    slug: 'image-metadata-viewer',
    category: 'privacy-tools',
    name: 'Image Metadata & EXIF Viewer',
    summary: 'Inspect camera model, timestamps, XMP/IPTC, and embedded GPS coordinates locally.',
    formats: ['JPG', 'PNG', 'WebP', 'TIFF', 'HEIC'],
    archetype: 'privacy-audit-table',
    status: 'live',
  },
  {
    id: 'exif-remover',
    slug: 'exif-remover',
    category: 'privacy-tools',
    name: 'Image EXIF & GPS Remover',
    summary: 'Scrub GPS location and camera metadata with lossless JPEG stripping and before/after audit.',
    formats: ['JPG', 'PNG', 'WebP'],
    archetype: 'privacy-audit-table',
    status: 'live',
  },
  {
    id: 'pdf-metadata-remover',
    slug: 'pdf-metadata-remover',
    category: 'privacy-tools',
    name: 'PDF Metadata Viewer & Remover',
    summary: 'Inspect and wipe hidden Author, Producer, Title, and XMP properties from PDFs.',
    formats: ['PDF'],
    archetype: 'privacy-audit-table',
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
    summary: 'Render PDF pages sequentially to PNG, JPG, or WebP and download as ZIP.',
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
] as const;

export function getToolsByCategory(category: CategoryMeta['slug']): readonly ToolDescriptor[] {
  return mvpTools.filter((tool) => tool.category === category);
}
