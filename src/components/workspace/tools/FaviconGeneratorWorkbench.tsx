import { useEffect, useId, useState } from 'react';
import { Archive, Check, Copy, Download } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { ArchiveEntryInput, ArchivePackResult } from '@/engine/types';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

interface GeneratedPngPreview {
  readonly size: number;
  readonly filename: string;
  readonly url: string;
  readonly buffer: ArrayBuffer;
}

const FILENAME_FOR_SIZE: Record<number, string> = {
  16: 'favicon-16x16.png',
  32: 'favicon-32x32.png',
  48: 'favicon-48x48.png',
  180: 'apple-touch-icon.png',
  192: 'android-chrome-192x192.png',
  512: 'android-chrome-512x512.png',
};

const HTML_SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`;

export function FaviconGeneratorWorkbench() {
  const paddingId = useId();
  const bgId = useId();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [paddingPct, setPaddingPct] = useState(0);
  const [useBg, setUseBg] = useState(false);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [icoBuffer, setIcoBuffer] = useState<ArrayBuffer | null>(null);
  const [previews, setPreviews] = useState<GeneratedPngPreview[]>([]);
  const [copiedHtml, setCopiedHtml] = useState(false);

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  async function buildIcons(file: File, paddingPercent: number, fillBg: boolean, fillHex: string) {
    setBusy(true);
    setError(null);
    try {
      const buf = await file.arrayBuffer();
      const res = await processingManager.runJob<
        {
          buffer: ArrayBuffer;
          sourceMimeType: string;
          paddingPercent: number;
          backgroundHex?: string;
        },
        {
          icoBuffer: ArrayBuffer;
          pngs: ReadonlyArray<{ readonly size: number; readonly buffer: ArrayBuffer }>;
        }
      >(
        'image',
        'generateFavicon',
        {
          buffer: buf,
          sourceMimeType: file.type,
          paddingPercent,
          backgroundHex: fillBg ? fillHex : undefined,
        },
        { transfer: [buf] },
      );

      const nextPreviews: GeneratedPngPreview[] = res.pngs.map((entry) => ({
        size: entry.size,
        filename: FILENAME_FOR_SIZE[entry.size] ?? `icon-${entry.size}.png`,
        url: URL.createObjectURL(new Blob([entry.buffer], { type: 'image/png' })),
        buffer: entry.buffer,
      }));
      setIcoBuffer(res.icoBuffer);
      setPreviews(nextPreviews);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate favicons.');
    } finally {
      setBusy(false);
    }
  }

  function handleSelectFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    void buildIcons(file, paddingPct, useBg, bgColor);
  }

  async function handleDownloadZip() {
    if (!icoBuffer || previews.length === 0) return;
    const entries: ArchiveEntryInput[] = [
      { name: 'favicon.ico', data: icoBuffer.slice(0) },
      ...previews.map((p) => ({ name: p.filename, data: p.buffer.slice(0) })),
    ];
    const packed = await processingManager.runJob<
      { entries: ArchiveEntryInput[] },
      ArchivePackResult
    >('archive', 'packZip', { entries }, { transfer: entries.map((e) => e.data) });
    triggerBlobDownload(new Blob([packed.buffer], { type: 'application/zip' }), 'favicon-kit.zip');
  }

  async function handleCopySnippet() {
    await navigator.clipboard.writeText(HTML_SNIPPET);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 1800);
  }

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
        multiple={false}
        acceptedLabels={['PNG', 'SVG', 'JPG', 'WebP']}
        maxRecommendedMB={20}
        disabled={busy}
        helperText="Drop a square logo or icon (512×512+ recommended) to build a complete favicon kit."
        onFilesSelected={handleSelectFile}
      />

      {error && (
        <NoticeBanner tone="error" title="Favicon generation error">
          {error}
        </NoticeBanner>
      )}

      {sourceFile && previews.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-panel space-y-5 p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{sourceFile.name}</p>
                <p className="mono-data text-xs text-[var(--text-muted)]">
                  6 PNG icons + multi-size favicon.ico generated locally
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {icoBuffer && (
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        new Blob([icoBuffer], { type: 'image/x-icon' }),
                        'favicon.ico',
                      )
                    }
                    className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>favicon.ico</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  <span>Download Full Kit (ZIP)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {previews.map((item) => (
                <div
                  key={item.size}
                  className="flex flex-col items-center justify-between gap-2.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-center"
                >
                  <div className="alpha-checker-box flex h-20 w-full items-center justify-center p-2">
                    <img
                      src={item.url}
                      alt={`${item.size}x${item.size} favicon preview`}
                      style={{
                        width: `${Math.min(60, Math.max(16, item.size))}px`,
                        height: `${Math.min(60, Math.max(16, item.size))}px`,
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="mono-data text-xs font-semibold text-[var(--text-primary)]">
                      {item.size}×{item.size}px
                    </p>
                    <p className="truncate text-[11.5px] text-[var(--text-muted)]">
                      {item.filename}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  HTML &lt;head&gt; Tags
                </span>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  {copiedHtml ? (
                    <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedHtml ? 'Copied!' : 'Copy HTML'}</span>
                </button>
              </div>
              <pre className="mono-data overflow-x-auto text-xs leading-relaxed text-[var(--text-secondary)]">
                {HTML_SNIPPET}
              </pre>
            </div>
          </div>

          <aside className="surface-panel h-fit space-y-4 p-5 lg:col-span-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Icon Adjustments</h2>

            <div>
              <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                <label htmlFor={paddingId}>Inner padding</label>
                <span className="mono-data text-[var(--text-primary)]">{paddingPct}%</span>
              </div>
              <input
                id={paddingId}
                type="range"
                min={0}
                max={20}
                value={paddingPct}
                onChange={(e) => setPaddingPct(Number(e.target.value))}
                className="mt-2 h-2 w-full accent-[var(--accent)]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={useBg}
                onChange={(e) => setUseBg(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Add solid background fill</span>
            </label>

            {useBg && (
              <div>
                <label htmlFor={bgId} className="block text-xs font-medium text-[var(--text-secondary)]">
                  Background color
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id={bgId}
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
                  />
                  <span className="mono-data text-xs text-[var(--text-secondary)]">{bgColor}</span>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => void buildIcons(sourceFile, paddingPct, useBg, bgColor)}
              className="control-btn w-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              {busy ? 'Regenerating...' : 'Update Icon Previews'}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
