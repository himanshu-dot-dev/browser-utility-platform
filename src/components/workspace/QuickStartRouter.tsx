import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import { ArrowRight, Search, Upload, X } from 'lucide-react';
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
        { label: 'Page Organizer', href: '/pdf-tools/pdf-page-organizer/' },
        { label: 'Add Watermark', href: '/pdf-tools/pdf-watermark/' },
        { label: 'Protect / Unlock PDF', href: '/pdf-tools/pdf-password-protect/' },
      ],
    };
  }

  if (mime === 'image/svg+xml' || lower.endsWith('.svg')) {
    return {
      name: file.name,
      size: file.size,
      kindLabel: 'SVG vector',
      suggestions: [
        { label: 'Convert SVG to PNG', href: '/image-tools/svg-to-png/' },
        { label: 'Favicon Generator', href: '/image-tools/favicon-generator/' },
      ],
    };
  }

  if (mime === 'application/zip' || lower.endsWith('.zip')) {
    return {
      name: file.name,
      size: file.size,
      kindLabel: 'ZIP archive',
      suggestions: [
        { label: 'Inspect & Extract ZIP', href: '/privacy-tools/zip-creator-extractor/' },
        { label: 'Verify File Hash', href: '/privacy-tools/file-hash-generator/' },
      ],
    };
  }

  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|avif|gif)$/i.test(lower)) {
    return {
      name: file.name,
      size: file.size,
      kindLabel: 'Image file',
      suggestions: [
        { label: 'Compress Image', href: '/image-tools/image-compressor/' },
        { label: 'EXIF & GPS Remover', href: '/privacy-tools/exif-remover/' },
        { label: 'Watermark Image', href: '/image-tools/image-watermark/' },
        { label: 'Extract Colors', href: '/image-tools/image-color-extractor/' },
        { label: 'Web Prep Pipeline', href: '/image-tools/image-web-pipeline/' },
      ],
    };
  }

  return {
    name: file.name,
    size: file.size,
    kindLabel: 'Local file',
    suggestions: [
      { label: 'File Hash Verifier', href: '/privacy-tools/file-hash-generator/' },
      { label: 'Pack into ZIP', href: '/privacy-tools/zip-creator-extractor/' },
    ],
  };
}

export function QuickStartRouter() {
  const searchId = useId();
  const fileInputId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);
  const [detected, setDetected] = useState<DetectedFileInfo | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get('q') || '';
    if (initialQ) setQuery(initialQ);

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement !== searchRef.current &&
        !(document.activeElement instanceof HTMLInputElement) &&
        !(document.activeElement instanceof HTMLTextAreaElement)
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };

    const onSync = (event: Event) => {
      const val = (event as CustomEvent<{ query?: string }>).detail?.query;
      if (typeof val === 'string') setQuery(val);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('ul-tool-search-sync', onSync);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('ul-tool-search-sync', onSync);
    };
  }, []);

  function updateSearch(val: string) {
    setQuery(val);
    window.dispatchEvent(new CustomEvent('ul-tool-search', { detail: { query: val } }));
  }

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
    <div className="mx-auto mt-7 max-w-[680px]">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex items-center gap-2 rounded-xl border p-1.5 pl-3.5 transition-colors focus-within:border-[var(--accent)] focus-within:outline-2 focus-within:outline-[var(--accent-tint)] ${
          dragging
            ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
            : 'border-[var(--border-default)] bg-[var(--bg-surface)]'
        }`}
      >
        <Search className="h-[18px] w-[18px] shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        <label htmlFor={searchId} className="sr-only">
          Search tools by task or format
        </label>
        <input
          ref={searchRef}
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => updateSearch(e.target.value)}
          placeholder="Search tools by task or format (Compress, EXIF, Merge PDF, JSON)…"
          className="min-w-0 flex-1 border-0 bg-transparent px-1.5 py-2 text-[14.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => updateSearch('')}
            aria-label="Clear search"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <span
          aria-hidden="true"
          className="mono-data hidden rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)] sm:inline-block"
        >
          /
        </span>
        <input
          ref={fileInputRef}
          id={fileInputId}
          type="file"
          aria-label="Choose a local file to match with a browser tool"
          accept="image/*,.svg,application/pdf,.pdf,.zip"
          onChange={handleChange}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-[13px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Drop file</span>
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[12.5px] text-[var(--text-muted)]">
        <span>Popular:</span>
        <a
          href="/image-tools/image-compressor/"
          className="font-medium text-[var(--text-secondary)] no-underline hover:text-[var(--accent-text)] hover:underline"
        >
          Image Compressor
        </a>
        <a
          href="/privacy-tools/exif-remover/"
          className="font-medium text-[var(--text-secondary)] no-underline hover:text-[var(--accent-text)] hover:underline"
        >
          EXIF &amp; GPS Remover
        </a>
        <a
          href="/pdf-tools/pdf-merger/"
          className="font-medium text-[var(--text-secondary)] no-underline hover:text-[var(--accent-text)] hover:underline"
        >
          PDF Merger
        </a>
        <a
          href="/pdf-tools/pdf-page-organizer/"
          className="font-medium text-[var(--text-secondary)] no-underline hover:text-[var(--accent-text)] hover:underline"
        >
          PDF Page Organizer
        </a>
        <a
          href="/image-tools/svg-to-png/"
          className="font-medium text-[var(--text-secondary)] no-underline hover:text-[var(--accent-text)] hover:underline"
        >
          SVG to PNG
        </a>
      </div>

      {detected && (
        <div className="mt-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 text-[13px]">
              <strong className="text-[var(--text-primary)]">{detected.name}</strong>
              <span className="mono-data ml-2 text-xs text-[var(--text-muted)]">
                ({formatByteSize(detected.size)} · {detected.kindLabel})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDetected(null)}
              className="cursor-pointer text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Reset
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {detected.suggestions.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--accent-text)] no-underline transition-colors hover:border-[var(--accent)]"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
