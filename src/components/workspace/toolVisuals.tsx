import {
  Crop,
  FileLock2,
  FilePlus2,
  Image as ImageIcon,
  Images,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCw,
  ScanSearch,
  Scissors,
  ShieldOff,
  Workflow,
} from 'lucide-react';
import type { CategoryMeta } from '@/config/site.config';

export const POPULAR_TOOL_IDS = new Set([
  'image-compressor',
  'pdf-merger',
  'exif-remover',
  'image-converter',
  'pdf-page-organizer',
  'image-to-pdf',
]);

export interface CategoryTone {
  readonly label: string;
  readonly bgVar: string;
  readonly fgVar: string;
}

const CATEGORY_TONES: Record<CategoryMeta['slug'], CategoryTone> = {
  'image-tools': {
    label: 'Image Tools',
    bgVar: 'var(--cat-img-bg)',
    fgVar: 'var(--cat-img-fg)',
  },
  'privacy-tools': {
    label: 'Privacy & EXIF',
    bgVar: 'var(--cat-priv-bg)',
    fgVar: 'var(--cat-priv-fg)',
  },
  'pdf-tools': {
    label: 'PDF Tools',
    bgVar: 'var(--cat-pdf-bg)',
    fgVar: 'var(--cat-pdf-fg)',
  },
};

export function getCategoryTone(category: CategoryMeta['slug']): CategoryTone {
  return CATEGORY_TONES[category];
}

function renderGlyph(toolId: string) {
  const cls = 'h-5 w-5';
  const strokeWidth = 2;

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
    case 'image-metadata-viewer':
      return <ScanSearch className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'exif-remover':
      return <ShieldOff className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pdf-metadata-remover':
      return <FileLock2 className={cls} strokeWidth={strokeWidth} aria-hidden="true" />;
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
  return (
    <div
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px]"
      style={{ backgroundColor: tone.bgVar, color: tone.fgVar }}
    >
      {renderGlyph(toolId)}
    </div>
  );
}
