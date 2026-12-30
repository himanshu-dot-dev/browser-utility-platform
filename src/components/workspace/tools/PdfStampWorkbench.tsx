import { useId, useState } from 'react';
import { Download } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { PdfInspectSummary } from '@/engine/codecs/pdfCodec';
import type {
  PdfPageNumberFormat,
  PdfPageNumberOptions,
  PdfPageNumberPosition,
  PdfWatermarkOptions,
} from '@/engine/types';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

const NUMBER_POSITIONS: ReadonlyArray<{ value: PdfPageNumberPosition; label: string }> = [
  { value: 'top-left', label: 'Top Left' },
  { value: 'top-center', label: 'Top Center' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'bottom-center', label: 'Bottom Center' },
  { value: 'bottom-right', label: 'Bottom Right' },
];

export function PdfStampWorkbench({ mode }: { mode: 'watermark' | 'page-numbers' }) {
  const wmTextId = useId();
  const wmAngleId = useId();
  const wmOpacityId = useId();
  const wmSizeId = useId();
  const wmColorId = useId();
  const numFormatId = useId();
  const numStartId = useId();
  const numSizeId = useId();

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneNote, setDoneNote] = useState<string | null>(null);

  // Watermark options
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmAngle, setWmAngle] = useState<45 | 0>(45);
  const [wmOpacityPct, setWmOpacityPct] = useState(22);
  const [wmSize, setWmSize] = useState(48);
  const [wmColor, setWmColor] = useState('#64748b');

  // Page number options
  const [numPosition, setNumPosition] = useState<PdfPageNumberPosition>('bottom-center');
  const [numFormat, setNumFormat] = useState<PdfPageNumberFormat>('x-of-y');
  const [numStart, setNumStart] = useState(1);
  const [numSize, setNumSize] = useState(11);
  const [skipFirstPage, setSkipFirstPage] = useState(false);

  async function handleSelectPdf(files: File[]) {
    const selected = files[0];
    if (!selected) return;
    setError(null);
    setDoneNote(null);
    try {
      const buf = await selected.arrayBuffer();
      const summary = await processingManager.runJob<{ buffer: ArrayBuffer }, PdfInspectSummary>(
        'pdf',
        'inspect',
        { buffer: buf },
        { transfer: [buf] },
      );
      if (summary.isEncrypted) {
        setError('This PDF is password-protected. Unlock it first before modifying pages.');
        setFile(null);
        return;
      }
      setFile(selected);
      setPageCount(summary.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this PDF file.');
    }
  }

  async function handleApply() {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    setDoneNote(null);

    try {
      const buffer = await file.arrayBuffer();
      const outName = file.name.replace(
        /\.pdf$/i,
        mode === 'watermark' ? '-watermarked.pdf' : '-numbered.pdf',
      );

      if (mode === 'watermark') {
        const options: PdfWatermarkOptions = {
          text: wmText,
          opacity: wmOpacityPct / 100,
          fontSize: wmSize,
          angleDegrees: wmAngle,
          colorHex: wmColor,
        };
        const res = await processingManager.runJob<
          { buffer: ArrayBuffer; options: PdfWatermarkOptions },
          { buffer: ArrayBuffer; byteLength: number }
        >('pdf', 'watermarkPdf', { buffer, options }, { transfer: [buffer] });
        triggerBlobDownload(new Blob([res.buffer], { type: 'application/pdf' }), outName);
        setDoneNote(`Saved ${outName} (${formatByteSize(res.byteLength)}).`);
      } else {
        const options: PdfPageNumberOptions = {
          position: numPosition,
          format: numFormat,
          startNumber: Math.max(1, numStart),
          skipFirstPage,
          fontSize: numSize,
        };
        const res = await processingManager.runJob<
          { buffer: ArrayBuffer; options: PdfPageNumberOptions },
          { buffer: ArrayBuffer; byteLength: number }
        >('pdf', 'addPageNumbers', { buffer, options }, { transfer: [buffer] });
        triggerBlobDownload(new Blob([res.buffer], { type: 'application/pdf' }), outName);
        setDoneNote(`Saved ${outName} (${formatByteSize(res.byteLength)}).`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update PDF.');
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
          mode === 'watermark'
            ? 'Drop a PDF to stamp a custom watermark across every page locally.'
            : 'Drop a PDF to add vector page numbers locally.'
        }
        onFilesSelected={(f) => void handleSelectPdf(f)}
      />

      {error && (
        <NoticeBanner tone="error" title="PDF error">
          {error}
        </NoticeBanner>
      )}

      {file && pageCount > 0 && (
        <div className="surface-panel space-y-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{file.name}</p>
              <p className="mono-data text-xs text-[var(--text-muted)]">
                {pageCount} {pageCount === 1 ? 'page' : 'pages'} • {formatByteSize(file.size)}
              </p>
            </div>
            <button
              type="button"
              disabled={busy || (mode === 'watermark' && wmText.trim().length === 0)}
              onClick={() => void handleApply()}
              className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {busy
                  ? 'Saving PDF...'
                  : mode === 'watermark'
                    ? 'Apply Watermark & Download'
                    : 'Add Page Numbers & Download'}
              </span>
            </button>
          </div>

          {mode === 'watermark' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={wmTextId} className="block text-xs font-medium text-[var(--text-secondary)]">
                  Watermark text
                </label>
                <input
                  id={wmTextId}
                  type="text"
                  value={wmText}
                  onChange={(e) => setWmText(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label htmlFor={wmAngleId} className="block text-xs font-medium text-[var(--text-secondary)]">
                  Orientation
                </label>
                <select
                  id={wmAngleId}
                  value={wmAngle}
                  onChange={(e) => setWmAngle(Number(e.target.value) as 45 | 0)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value={45}>45° Diagonal</option>
                  <option value={0}>0° Horizontal</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                  <label htmlFor={wmOpacityId}>Opacity</label>
                  <span className="mono-data text-[var(--text-primary)]">{wmOpacityPct}%</span>
                </div>
                <input
                  id={wmOpacityId}
                  type="range"
                  min={8}
                  max={80}
                  value={wmOpacityPct}
                  onChange={(e) => setWmOpacityPct(Number(e.target.value))}
                  className="mt-2 h-2 w-full accent-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                    <label htmlFor={wmSizeId}>Font size</label>
                    <span className="mono-data text-[var(--text-primary)]">{wmSize}pt</span>
                  </div>
                  <input
                    id={wmSizeId}
                    type="range"
                    min={18}
                    max={96}
                    value={wmSize}
                    onChange={(e) => setWmSize(Number(e.target.value))}
                    className="mt-2 h-2 w-full accent-[var(--accent)]"
                  />
                </div>

                <div>
                  <label htmlFor={wmColorId} className="block text-xs font-medium text-[var(--text-secondary)]">
                    Color
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      id={wmColorId}
                      type="color"
                      value={wmColor}
                      onChange={(e) => setWmColor(e.target.value)}
                      className="h-10 w-12 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
                    />
                    <span className="mono-data text-xs text-[var(--text-secondary)]">{wmColor}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                  Page number position
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {NUMBER_POSITIONS.map((pos) => (
                    <button
                      key={pos.value}
                      type="button"
                      onClick={() => setNumPosition(pos.value)}
                      aria-pressed={numPosition === pos.value}
                      className={`control-btn border text-xs ${
                        numPosition === pos.value
                          ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={numFormatId} className="block text-xs font-medium text-[var(--text-secondary)]">
                    Label format
                  </label>
                  <select
                    id={numFormatId}
                    value={numFormat}
                    onChange={(e) => setNumFormat(e.target.value as PdfPageNumberFormat)}
                    className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="number">1, 2, 3</option>
                    <option value="x-of-y">1 / {pageCount}</option>
                    <option value="page-x-of-y">Page 1 of {pageCount}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={numStartId} className="block text-xs font-medium text-[var(--text-secondary)]">
                    Start number
                  </label>
                  <input
                    id={numStartId}
                    type="number"
                    min={1}
                    value={numStart}
                    onChange={(e) => setNumStart(Math.max(1, Number(e.target.value) || 1))}
                    className="mono-data mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label htmlFor={numSizeId} className="block text-xs font-medium text-[var(--text-secondary)]">
                    Font size (pt)
                  </label>
                  <input
                    id={numSizeId}
                    type="number"
                    min={8}
                    max={24}
                    value={numSize}
                    onChange={(e) => setNumSize(Math.max(8, Math.min(24, Number(e.target.value) || 11)))}
                    className="mono-data mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={skipFirstPage}
                  onChange={(e) => setSkipFirstPage(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Skip page 1 (leave cover sheet unnumbered)</span>
              </label>
            </div>
          )}

          {doneNote && (
            <NoticeBanner tone="success" title="PDF updated locally">
              <span className="mono-data text-xs">{doneNote}</span>
            </NoticeBanner>
          )}
        </div>
      )}
    </div>
  );
}
