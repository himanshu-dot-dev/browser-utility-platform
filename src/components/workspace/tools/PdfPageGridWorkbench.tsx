import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, RotateCw, Trash2 } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { parsePageRangeExpression } from '@/engine/codecs/pdfCodec';
import {
  openPdfForRendering,
  renderPdfPageToCanvas,
  type OpenedPdfSession,
} from '@/engine/pdfRenderer';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { ArchiveEntryInput, ArchivePackResult } from '@/engine/types';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

interface PdfPageGridWorkbenchProps {
  mode: 'split' | 'organize';
}

interface GridPageState {
  readonly id: string;
  readonly sourceIndex: number; // 0-based
  readonly rotation: 0 | 90 | 180 | 270;
  readonly selected: boolean;
}

function LazyPdfPageThumbnail({
  pdfProxy,
  pageNumber,
  rotation,
}: {
  pdfProxy: PDFDocumentProxy;
  pageNumber: number;
  rotation: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [thumbSrc, setThumbSrc] = useState<string | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    let cancelled = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        renderPdfPageToCanvas(pdfProxy, pageNumber, 0.35)
          .then(({ canvas }) => {
            if (!cancelled) setThumbSrc(canvas.toDataURL('image/jpeg', 0.72));
          })
          .catch(() => {
            // Leave fallback placeholder if page fails to thumbnail
          });
      },
      { rootMargin: '180px' },
    );

    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [pdfProxy, pageNumber]);

  return (
    <div
      ref={hostRef}
      className="flex h-36 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-stage)] p-2"
    >
      {thumbSrc ? (
        <img
          src={thumbSrc}
          alt={`Page ${pageNumber}`}
          className="max-h-full max-w-full rounded-sm bg-white object-contain transition-transform duration-150"
          style={{ transform: `rotate(${rotation}deg)` }}
        />
      ) : (
        <span className="mono-data text-xs text-[var(--text-muted)]">p.{pageNumber}</span>
      )}
    </div>
  );
}

export function PdfPageGridWorkbench({ mode }: PdfPageGridWorkbenchProps) {
  const rangeId = useId();

  const [file, setFile] = useState<File | null>(null);
  const [pdfSession, setPdfSession] = useState<OpenedPdfSession | null>(null);
  const [pages, setPages] = useState<GridPageState[]>([]);
  const [splitMode, setSplitMode] = useState<'extract' | 'all-zip'>('extract');
  const [rangeInput, setRangeInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultNote, setResultNote] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      void pdfSession?.dispose();
    };
  }, [pdfSession]);

  async function handleSelectPdf(files: File[]) {
    const selected = files[0];
    if (!selected) return;

    setError(null);
    setResultNote(null);
    setBusy(true);
    await pdfSession?.dispose();
    setPdfSession(null);
    setPages([]);

    try {
      const buffer = await selected.arrayBuffer();
      const session = await openPdfForRendering(buffer);
      setFile(selected);
      setPdfSession(session);
      setPages(
        Array.from({ length: session.pdf.numPages }, (_, idx) => ({
          id: `page-${idx}`,
          sourceIndex: idx,
          rotation: 0,
          selected: mode === 'split' ? idx === 0 : true,
        })),
      );
      setRangeInput(session.pdf.numPages > 0 ? '1' : '');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to open PDF. If password-protected, unlock it first.',
      );
    } finally {
      setBusy(false);
    }
  }

  function togglePageSelect(idx: number) {
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, selected: !p.selected } : p)),
    );
  }

  function movePage(idx: number, delta: -1 | 1) {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    setPages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  }

  function rotatePage(idx: number) {
    setPages((prev) =>
      prev.map((p, i) =>
        i === idx ? { ...p, rotation: ((p.rotation + 90) % 360) as 0 | 90 | 180 | 270 } : p,
      ),
    );
  }

  function deletePage(idx: number) {
    if (pages.length <= 1) {
      setError('A PDF must keep at least 1 page.');
      return;
    }
    setPages((prev) => prev.filter((_, i) => i !== idx));
  }

  function applyRangeToSelection() {
    if (!pdfSession) return;
    setError(null);
    try {
      const indices = new Set(parsePageRangeExpression(rangeInput, pdfSession.pdf.numPages));
      setPages((prev) => prev.map((p) => ({ ...p, selected: indices.has(p.sourceIndex) })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid page range.');
    }
  }

  async function handleExport() {
    if (!file || !pdfSession || busy) return;
    setBusy(true);
    setError(null);
    setResultNote(null);

    try {
      const rawBuffer = await file.arrayBuffer();
      const baseName = file.name.replace(/\.pdf$/i, '');

      if (mode === 'organize') {
        const operations = pages.map((p) => ({
          sourcePageIndex: p.sourceIndex,
          rotationDegrees: p.rotation,
        }));
        const res = await processingManager.runJob<
          { buffer: ArrayBuffer; operations: typeof operations },
          { buffer: ArrayBuffer; byteLength: number }
        >('pdf', 'organize', { buffer: rawBuffer, operations }, { transfer: [rawBuffer] });

        triggerBlobDownload(
          new Blob([res.buffer], { type: 'application/pdf' }),
          `${baseName}-organized.pdf`,
        );
        setResultNote(`Saved ${pages.length} pages (${formatByteSize(res.byteLength)}).`);
        return;
      }

      if (splitMode === 'extract') {
        const selectedIndices = pages.filter((p) => p.selected).map((p) => p.sourceIndex);
        if (selectedIndices.length === 0) {
          throw new Error('Select at least one page to extract.');
        }

        const res = await processingManager.runJob<
          { buffer: ArrayBuffer; pageIndices: number[] },
          { buffer: ArrayBuffer; byteLength: number }
        >(
          'pdf',
          'extractPages',
          { buffer: rawBuffer, pageIndices: selectedIndices },
          { transfer: [rawBuffer] },
        );

        triggerBlobDownload(
          new Blob([res.buffer], { type: 'application/pdf' }),
          `${baseName}-extracted.pdf`,
        );
        setResultNote(`Extracted ${selectedIndices.length} pages (${formatByteSize(res.byteLength)}).`);
        return;
      }

      // Split every page into separate PDFs packed into ZIP
      const splitRes = await processingManager.runJob<
        { buffer: ArrayBuffer },
        { buffers: ArrayBuffer[] }
      >('pdf', 'splitAll', { buffer: rawBuffer }, { transfer: [rawBuffer] });

      const archiveEntries: ArchiveEntryInput[] = splitRes.buffers.map((buf, idx) => ({
        name: `${baseName}-page-${String(idx + 1).padStart(3, '0')}.pdf`,
        data: buf,
      }));

      const packed = await processingManager.runJob<
        { entries: ArchiveEntryInput[] },
        ArchivePackResult
      >('archive', 'packZip', { entries: archiveEntries }, {
        transfer: archiveEntries.map((e) => e.data),
      });

      triggerBlobDownload(
        new Blob([packed.buffer], { type: 'application/zip' }),
        `${baseName}-pages.zip`,
      );
      setResultNote(`Split into ${archiveEntries.length} PDFs (${formatByteSize(packed.byteLength)} ZIP).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF operation failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        acceptedLabels={['PDF']}
        maxRecommendedMB={100}
        disabled={busy}
        helperText={
          mode === 'split'
            ? 'Select pages or enter ranges to extract, or split every page into a ZIP.'
            : 'Reorder, rotate, or delete individual pages visually in your browser.'
        }
        onFilesSelected={handleSelectPdf}
      />

      {error && (
        <NoticeBanner tone="error" title="PDF operation error">
          {error}
        </NoticeBanner>
      )}

      {resultNote && (
        <NoticeBanner tone="success" title="Export complete">
          <span className="mono-data text-xs">{resultNote}</span>
        </NoticeBanner>
      )}

      {pdfSession && file && (
        <div className="space-y-5">
          <div className="surface-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
            {mode === 'split' ? (
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSplitMode('extract')}
                    aria-pressed={splitMode === 'extract'}
                    className={`control-btn border ${
                      splitMode === 'extract'
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Extract Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitMode('all-zip')}
                    aria-pressed={splitMode === 'all-zip'}
                    className={`control-btn border ${
                      splitMode === 'all-zip'
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Split All (ZIP)
                  </button>
                </div>

                {splitMode === 'extract' && (
                  <div className="flex items-end gap-2">
                    <div>
                      <label
                        htmlFor={rangeId}
                        className="block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        Page ranges (e.g. 1-3, 5)
                      </label>
                      <input
                        id={rangeId}
                        type="text"
                        value={rangeInput}
                        onChange={(e) => setRangeInput(e.target.value)}
                        className="mono-data mt-1 min-h-[44px] w-44 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyRangeToSelection}
                      className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {file.name} ({pages.length} pages)
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Use controls on each page card to move, rotate 90°, or delete pages.
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleExport}
              className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {busy
                  ? 'Exporting...'
                  : mode === 'organize'
                    ? 'Save Organized PDF'
                    : splitMode === 'extract'
                      ? 'Download Extracted PDF'
                      : 'Split All to ZIP'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((page, idx) => (
              <div
                key={page.id}
                className={`surface-panel flex flex-col gap-2 p-2.5 ${
                  mode === 'split' && splitMode === 'extract' && page.selected
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
                    : ''
                }`}
              >
                <LazyPdfPageThumbnail
                  pdfProxy={pdfSession.pdf}
                  pageNumber={page.sourceIndex + 1}
                  rotation={page.rotation}
                />

                <div className="flex items-center justify-between gap-1">
                  <span className="mono-data text-xs font-medium text-[var(--text-secondary)]">
                    Page {page.sourceIndex + 1}
                  </span>

                  {mode === 'split' && splitMode === 'extract' && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--text-primary)]">
                      <input
                        type="checkbox"
                        checked={page.selected}
                        onChange={() => togglePageSelect(idx)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>Keep</span>
                    </label>
                  )}
                </div>

                {mode === 'organize' && (
                  <div className="flex items-center justify-between gap-1 border-t border-[var(--border-subtle)] pt-2">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => movePage(idx, -1)}
                      aria-label={`Move page ${page.sourceIndex + 1} left`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => rotatePage(idx)}
                      aria-label={`Rotate page ${page.sourceIndex + 1}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePage(idx)}
                      aria-label={`Delete page ${page.sourceIndex + 1}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === pages.length - 1}
                      onClick={() => movePage(idx, 1)}
                      aria-label={`Move page ${page.sourceIndex + 1} right`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
