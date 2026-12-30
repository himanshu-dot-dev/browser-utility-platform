import { useState } from 'react';
import { ArrowDown, ArrowUp, Download, FileText, Trash2 } from 'lucide-react';
import { openPdfForRendering, renderPdfPageToCanvas } from '@/engine/pdfRenderer';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { PdfInspectSummary } from '@/engine/codecs/pdfCodec';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

interface PdfMergeEntry {
  readonly id: string;
  readonly file: File;
  readonly pageCount: number;
  readonly isEncrypted: boolean;
  readonly thumbDataUrl?: string;
}

export function PdfMergerWorkbench() {
  const [entries, setEntries] = useState<PdfMergeEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mergedBytes, setMergedBytes] = useState<number | null>(null);

  async function handleAddFiles(files: File[]) {
    setError(null);
    setMergedBytes(null);

    const added: PdfMergeEntry[] = [];
    for (const file of files) {
      try {
        const raw = await file.arrayBuffer();
        const inspectCopy = raw.slice(0);
        const info = await processingManager.runJob<{ buffer: ArrayBuffer }, PdfInspectSummary>(
          'pdf',
          'inspect',
          { buffer: inspectCopy },
          { transfer: [inspectCopy] },
        );

        let thumbDataUrl: string | undefined;
        if (!info.isEncrypted && info.pageCount > 0) {
          try {
            const session = await openPdfForRendering(raw);
            try {
              const rendered = await renderPdfPageToCanvas(session.pdf, 1, 0.35);
              thumbDataUrl = rendered.canvas.toDataURL('image/jpeg', 0.75);
            } finally {
              await session.dispose();
            }
          } catch {
            // Thumbnail preview is optional; merging still works cleanly
          }
        }

        added.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          pageCount: info.pageCount,
          isEncrypted: info.isEncrypted,
          thumbDataUrl,
        });
      } catch (err) {
        setError(
          `Could not inspect "${file.name}": ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    if (added.length > 0) {
      setEntries((prev) => [...prev, ...added]);
    }
  }

  function moveEntry(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= entries.length) return;
    setEntries((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleMerge() {
    if (entries.length < 2 || busy) return;
    if (entries.some((e) => e.isEncrypted)) {
      setError('One or more PDFs are password-protected. Unlock them first before merging.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const buffers = await Promise.all(entries.map((entry) => entry.file.arrayBuffer()));
      const result = await processingManager.runJob<
        { buffers: ArrayBuffer[] },
        { buffer: ArrayBuffer; byteLength: number }
      >('pdf', 'merge', { buffers }, { transfer: buffers });

      setMergedBytes(result.byteLength);
      triggerBlobDownload(new Blob([result.buffer], { type: 'application/pdf' }), 'merged.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF documents.');
    } finally {
      setBusy(false);
    }
  }

  const totalPages = entries.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        acceptedLabels={['PDF']}
        maxRecommendedMB={100}
        disabled={busy}
        helperText="Combine multiple PDFs locally in the exact order shown below."
        onFilesSelected={handleAddFiles}
      />

      {error && (
        <NoticeBanner tone="error" title="PDF merge error">
          {error}
        </NoticeBanner>
      )}

      {entries.length > 0 && (
        <div className="surface-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Merge Sequence ({entries.length} files • {totalPages} pages)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEntries([])}
                className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={busy || entries.length < 2}
                onClick={handleMerge}
                className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{busy ? 'Merging...' : 'Merge & Download PDF'}</span>
              </button>
            </div>
          </div>

          <ul className="divide-y divide-[var(--border-subtle)]">
            {entries.map((entry, idx) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="mono-data w-6 text-xs text-[var(--text-muted)]">
                    {idx + 1}.
                  </span>
                  {entry.thumbDataUrl ? (
                    <img
                      src={entry.thumbDataUrl}
                      alt={`Page 1 of ${entry.file.name}`}
                      className="h-14 w-11 shrink-0 rounded border border-[var(--border-subtle)] bg-white object-contain"
                    />
                  ) : (
                    <div className="flex h-14 w-11 shrink-0 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {entry.file.name}
                    </p>
                    <p className="mono-data text-xs text-[var(--text-secondary)]">
                      {entry.pageCount} {entry.pageCount === 1 ? 'page' : 'pages'} •{' '}
                      {formatByteSize(entry.file.size)}
                      {entry.isEncrypted && (
                        <span className="ml-2 text-[var(--danger)]">• Password-locked</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveEntry(idx, -1)}
                    aria-label={`Move ${entry.file.name} up`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === entries.length - 1}
                    onClick={() => moveEntry(idx, 1)}
                    aria-label={`Move ${entry.file.name} down`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.id)}
                    aria-label={`Remove ${entry.file.name}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {mergedBytes !== null && (
        <NoticeBanner tone="success" title="Merged PDF downloaded">
          <span className="mono-data text-xs">
            Combined size: {formatByteSize(mergedBytes)}
          </span>
        </NoticeBanner>
      )}
    </div>
  );
}
