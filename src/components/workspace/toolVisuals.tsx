import {
  Archive,
  AppWindow,
  Binary,
  Contrast,
  Crop,
  Droplet,
  FileLock2,
  FilePlus2,
  FileText,
  Fingerprint,
  Hash,
  Image as ImageIcon,
  Images,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  Minimize2,
  Palette,
  RefreshCw,
  RotateCw,
  ScanSearch,
  Scissors,
  ShieldOff,
  Stamp,
  Workflow,
} from 'lucide-react';
import type { CategoryMeta } from '@/config/site.config';

export interface CategoryTone {
  readonly label: string;
  readonly fgVar: string;
}

const CATEGORY_TONES: Record<CategoryMeta['slug'], CategoryTone> = {
  'image-tools': {
    label: 'Image Tools',
    fgVar: 'var(--cat-img-fg)',
  },
  'privacy-tools': {
    label: 'Privacy & Metadata',
    fgVar: 'var(--cat-priv-fg)',
  },
  'pdf-tools': {
    label: 'PDF Tools',
    fgVar: 'var(--cat-pdf-fg)',
  },
};

export function getCategoryTone(category: CategoryMeta['slug']): CategoryTone {
  return CATEGORY_TONES[category];
}

function renderGlyph(toolId: string) {
  const cls = 'h-5 w-5';
  const strokeWidth = 1.75;

  switch (toolId) {
    case 'image-compressor':
      return <Minimize2 className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-resizer':
      return <Maximize2 className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-converter':
      return <RefreshCw className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-cropper':
      return <Crop className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-rotator-flipper':
      return <RotateCw className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'svg-to-png':
      return <ImageIcon className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-to-pdf':
      return <FilePlus2 className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-web-pipeline':
      return <Workflow className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-watermark':
      return <Stamp className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'favicon-generator':
      return <AppWindow className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-color-extractor':
      return <Palette className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-base64':
      return <Binary className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'image-metadata-viewer':
      return <ScanSearch className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'exif-remover':
      return <ShieldOff className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-metadata-remover':
      return <FileLock2 className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'file-hash-generator':
      return <Fingerprint className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'zip-creator-extractor':
      return <Archive className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-merger':
      return <Layers className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-splitter':
      return <Scissors className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-page-organizer':
      return <LayoutGrid className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-to-image':
      return <Images className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-password-protect':
      return <Lock className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-watermark':
      return <Droplet className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-page-numbers':
      return <Hash className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-text-extractor':
      return <FileText className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-grayscale':
      return <Contrast className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    default:
      return <Workflow className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}

export function ToolBadgeIcon({
  toolId,
  category,
}: {
  toolId: string;
  category: CategoryMeta['slug'];
}) {
  const tone = getCategoryTone(category);
  const color = toolId === 'image-web-pipeline' ? 'var(--cat-pipe-fg)' : tone.fgVar;
  return (
    <span
      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5"
      style={{ color }}
    >
      {renderGlyph(toolId)}
    </span>
  );
}
