import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2 } from 'lucide-react';
import { ObjectUrlRegistry } from '@/engine/objectUrlRegistry';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { ImageToPdfEntry, PdfPagePreset } from '@/engine/codecs/pdfCodec';
import type { ImageProcessResult, ImageTransformOptions } from '@/engine/types';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

interface OrderedImageItem {
  readonly id: string;
  readonly file: File;
  readonly previewUrl: string;
}

export function ImageToPdfWorkbench() {
  const presetId = useId();
  const marginId = useId();
  const qualityId = useId();

  const [items, setItems] = useState<OrderedImageItem[]>([]);
  const [preset, setPreset] = useState<PdfPagePreset>('a4');
  const [marginPt, setMarginPt] = useState(24);
  const [optimizeForSize, setOptimizeForSize] = useState(true);
  const [jpegQuality, setJpegQuality] = useState(82);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastOutputBytes, setLastOutputBytes] = useState<number | null>(null);

  const registryRef = useRef(new ObjectUrlRegistry());
  const counterRef = useRef(0);

  useEffect(() => {
    const reg = registryRef.current;
    return () => reg.revokeAll();
  }, []);

  function handleAddFiles(files: File[]) {
    setError(null);
    setLastOutputBytes(null);
    const created = files.map((file) => ({
      id: `img2pdf-${++counterRef.current}`,
      file,
      previewUrl: registryRef.current.create(file),
    }));
    setItems((prev) => [...prev, ...created]);
  }

  function moveItem(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  }

  function removeItem(id: string) {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) registryRef.current.revoke(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  }

  async function handleBuildPdf() {
    if (items.length === 0 || busy) return;
    setBusy(true);
    setError(null);
    const caps = processingManager.getCapabilities();

    try {
      const prepared: ImageToPdfEntry[] = [];

      for (const item of items) {
        const rawBuf = await item.file.arrayBuffer();
        const isNativePng = item.file.type === 'image/png';
        const isNativeJpeg = item.file.type === 'image/jpeg';

        if (!optimizeForSize && (isNativePng || isNativeJpeg)) {
          prepared.push({
            buffer: rawBuf,
            mimeType: isNativePng ? 'image/png' : 'image/jpeg',
          });
          continue;
        }

        // Convert/compress (or normalize WebP/AVIF -> JPEG) inside image worker
        const processed = await processingManager.runJob<
          {
            buffer: ArrayBuffer;
            sourceMimeType: string;
            options: ImageTransformOptions;
            maxSafePixels: number;
          },
          ImageProcessResult
        >(
          'image',
          'processImage',
          {
            buffer: rawBuf,
            sourceMimeType: item.file.type,
            options: {
              format: 'jpeg',
              quality: jpegQuality,
              maxWidth: optimizeForSize ? 2000 : undefined,
              stripMetadata: true,
              backgroundColor: '#ffffff',
            },
            maxSafePixels: caps.maxSafeCanvasPixels,
          },
          { transfer: [rawBuf] },
        );

        prepared.push({ buffer: processed.buffer, mimeType: 'image/jpeg' });
      }

      const result = await processingManager.runJob<
        { images: ImageToPdfEntry[]; preset: PdfPagePreset; marginPt: number },
        { buffer: ArrayBuffer; byteLength: number }
      >(
        'pdf',
        'imagesToPdf',
        { images: prepared, preset, marginPt },
        { transfer: prepared.map((p) => p.buffer) },
      );

      setLastOutputBytes(result.byteLength);
      triggerBlobDownload(new Blob([result.buffer], { type: 'application/pdf' }), 'images.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PDF.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        acceptedLabels={['JPG', 'PNG', 'WebP']}
        maxRecommendedMB={30}
        disabled={busy}
        helperText="Arrange photos in order and combine them into one local PDF document."
        onFilesSelected={handleAddFiles}
      />

      {error && (
        <NoticeBanner tone="error" title="PDF creation failed">
          {error}
        </NoticeBanner>
      )}

      {items.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-panel min-w-0 overflow-hidden lg:col-span-8">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Page Order ({items.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  registryRef.current.revokeAll();
                  setItems([]);
                }}
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Clear all
              </button>
            </div>

            <ul className="divide-y divide-[var(--border-subtle)]">
              {items.map((item, idx) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="mono-data w-6 text-xs text-[var(--text-muted)]">
                      {idx + 1}.
                    </span>
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-11 w-11 shrink-0 rounded border border-[var(--border-subtle)] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {item.file.name}
                      </p>
                      <p className="mono-data text-xs text-[var(--text-muted)]">
                        {formatByteSize(item.file.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label={`Move ${item.file.name} up`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label={`Move ${item.file.name} down`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="surface-panel h-fit space-y-5 p-5 lg:col-span-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">PDF Layout</h2>

            <div>
              <label
                htmlFor={presetId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Page size
              </label>
              <select
                id={presetId}
                value={preset}
                onChange={(e) => setPreset(e.target.value as PdfPagePreset)}
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="a4">A4 (Auto orientation)</option>
                <option value="letter">US Letter (Auto orientation)</option>
                <option value="fit">Fit page to each image</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor={marginId}
                  className="text-xs font-medium text-[var(--text-secondary)]"
                >
                  Page margin
                </label>
                <span className="mono-data text-xs text-[var(--text-primary)]">{marginPt} pt</span>
              </div>
              <input
                id={marginId}
                type="range"
                min={0}
                max={48}
                step={4}
                value={marginPt}
                onChange={(e) => setMarginPt(Number(e.target.value))}
                className="mt-2 h-2 w-full accent-[var(--accent)]"
              />
            </div>

            <div className="space-y-2.5">
              <label className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={optimizeForSize}
                  onChange={(e) => setOptimizeForSize(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                />
                <span>Optimize & strip EXIF before embedding (prevents oversized photo PDFs)</span>
              </label>

              {optimizeForSize && (
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={qualityId}
                      className="text-xs text-[var(--text-secondary)]"
                    >
                      Image quality
                    </label>
                    <span className="mono-data text-xs text-[var(--text-primary)]">
                      {jpegQuality}%
                    </span>
                  </div>
                  <input
                    id={qualityId}
                    type="range"
                    min={50}
                    max={95}
                    value={jpegQuality}
                    onChange={(e) => setJpegQuality(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full accent-[var(--accent)]"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleBuildPdf}
              className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? 'Building PDF...' : 'Create & Download PDF'}</span>
            </button>

            {lastOutputBytes !== null && (
              <NoticeBanner tone="success" title="PDF created locally">
                <span className="mono-data text-xs">
                  Size: {formatByteSize(lastOutputBytes)}
                </span>
              </NoticeBanner>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
