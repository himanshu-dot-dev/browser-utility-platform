import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ArrowRight, Upload } from 'lucide-react';
import { formatByteSize } from './BatchQueue';

interface QuickLink {
  readonly label: string;
  readonly href: string;
}

interface DetectedFileInfo {
  readonly name: string;
  readonly size: number;
  readonly kindLabel: string;
  readonly suggestions: readonly QuickLink[];
}

function classifyFile(file: File): DetectedFileInfo {
  const lower = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  if (mime === 'application/pdf' || lower.endsWith('.pdf')) {
    return {
      name: file.name,
      size: file.size,
      kindLabel: 'PDF document',
      suggestions: [
        { label: 'Merge PDFs', href: '/pdf-tools/pdf-merger/' },
        { label: 'Split / Extract Pages', href: '/pdf-tools/pdf-splitter/' },
        { label: 'Reorder / Rotate Pages', href: '/pdf-tools/pdf-page-organizer/' },
        { label: 'Wipe PDF Metadata', href: '/privacy-tools/pdf-metadata-remover/' },
        { label: 'Protect / Unlock PDF', href: '/pdf-tools/pdf-password-protect/' },
      ],
    };
  }

  if (mime === 'image/svg+xml' || lower.endsWith('.svg')) {
    return {
      name: file.name,
      size: file.size,
      kindLabel: 'SVG vector',
      suggestions: [{ label: 'Convert SVG to PNG', href: '/image-tools/svg-to-png/' }],
    };
  }

  return {
    name: file.name,
    size: file.size,
    kindLabel: 'Raster image',
    suggestions: [
      { label: 'Compress Image', href: '/image-tools/image-compressor/' },
      { label: 'Strip EXIF & GPS', href: '/privacy-tools/exif-remover/' },
      { label: 'Convert Format', href: '/image-tools/image-converter/' },
      { label: 'Resize / Crop', href: '/image-tools/image-resizer/' },
      { label: 'Web Prep Pipeline', href: '/image-tools/image-web-pipeline/' },
    ],
  };
}

export function QuickStartRouter() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [detected, setDetected] = useState<DetectedFileInfo | null>(null);

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setDetected(classifyFile(file));
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    handleFiles(event.target.files);
    event.target.value = '';
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    handleFiles(event.dataTransfer.files);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-xl border border-dashed px-3.5 py-2.5 text-left transition-colors ${
        dragging
          ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
          : 'border-[var(--border-default)] bg-[var(--bg-subtle)]'
      }`}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*,.svg,application/pdf,.pdf"
        onChange={handleChange}
        className="sr-only"
      />

      {detected ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 text-xs">
              <strong className="text-[var(--text-primary)]">{detected.name}</strong>
              <span className="mono-data ml-2 text-[var(--text-muted)]">
                ({formatByteSize(detected.size)} · {detected.kindLabel})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDetected(null)}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Reset
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {detected.suggestions.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--accent-text)] no-underline transition-colors hover:border-[var(--accent)]"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5 text-xs text-[var(--text-secondary)]">
            <Upload className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            <span>
              <strong className="text-[var(--text-primary)]">Drop any image, SVG, or PDF</strong>{' '}
              to get instant matching tool links
            </span>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="min-h-[32px] cursor-pointer rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
          >
            Detect File
          </button>
        </div>
      )}
    </div>
  );
}
