import { useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { openPdfForRendering, renderPdfPageToCanvas } from '@/engine/pdfRenderer';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { ImageToPdfEntry, PdfPagePreset } from '@/engine/codecs/pdfCodec';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';

export function PdfTextGrayscaleWorkbench({ mode }: { mode: 'text' | 'grayscale' }) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef(false);

  // Text Extractor state
  const [pagesText, setPagesText] = useState<string[]>([]);
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [copied, setCopied] = useState(false);

  // Grayscale state
  const [scale, setScale] = useState<1 | 2>(2);
  const [doneNote, setDoneNote] = useState<string | null>(null);

  async function handleSelectPdf(files: File[]) {
    const selected = files[0];
    if (!selected) return;
    setError(null);
    setDoneNote(null);
    setPagesText([]);

    let session: Awaited<ReturnType<typeof openPdfForRendering>> | null = null;
    try {
      const buf = await selected.arrayBuffer();
      session = await openPdfForRendering(buf);
      setFile(selected);
      setPageCount(session.pdf.numPages);

      if (mode === 'text') {
        cancelRef.current = false;
        setBusy(true);
        setProgress({ completed: 0, total: session.pdf.numPages });
        const extracted: string[] = [];
        for (let p = 1; p <= session.pdf.numPages; p++) {
          if (cancelRef.current) throw new Error('Text extraction cancelled.');
          const page = await session.pdf.getPage(p);
          const textContent = await page.getTextContent();
          const line = textContent.items
            .map((item) => ('str' in item ? item.str : ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          extracted.push(line);
          setProgress({ completed: p, total: session.pdf.numPages });
        }
        setPagesText(extracted);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process this PDF file.');
    } finally {
      await session?.dispose();
      setBusy(false);
    }
  }

  async function handleConvertGrayscale() {
    if (!file || busy) return;
    cancelRef.current = false;
    setBusy(true);
    setError(null);
    setDoneNote(null);

    let session: Awaited<ReturnType<typeof openPdfForRendering>> | null = null;
    try {
      const buf = await file.arrayBuffer();
      session = await openPdfForRendering(buf);
      const total = session.pdf.numPages;
      setProgress({ completed: 0, total });

      const images: ImageToPdfEntry[] = [];
      for (let p = 1; p <= total; p++) {
        if (cancelRef.current) throw new Error('Grayscale conversion cancelled.');
        const { canvas } = await renderPdfPageToCanvas(session.pdf, p, scale);
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Canvas 2D context unavailable.');
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const px = imgData.data;
        for (let i = 0; i < px.length; i += 4) {
          const gray = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
          px[i] = gray;
          px[i + 1] = gray;
          px[i + 2] = gray;
        }
        ctx.putImageData(imgData, 0, 0);

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to encode grayscale page.'))),
            'image/jpeg',
            0.88,
          );
        });
        images.push({ buffer: await blob.arrayBuffer(), mimeType: 'image/jpeg' });
        setProgress({ completed: p, total });
      }

      const res = await processingManager.runJob<
        { images: ImageToPdfEntry[]; preset: PdfPagePreset; marginPt: number },
        { buffer: ArrayBuffer; byteLength: number }
      >(
        'pdf',
        'imagesToPdf',
        { images, preset: 'fit', marginPt: 0 },
        { transfer: images.map((item) => item.buffer) },
      );

      const outName = file.name.replace(/\.pdf$/i, '-grayscale.pdf');
      triggerBlobDownload(new Blob([res.buffer], { type: 'application/pdf' }), outName);
      setDoneNote(`Saved ${outName} (${formatByteSize(res.byteLength)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert PDF to grayscale.');
    } finally {
      await session?.dispose();
      setBusy(false);
    }
  }

  const combinedText = pagesText
    .map((body, idx) => (includeHeaders ? `--- Page ${idx + 1} ---\n${body}` : body))
    .join('\n\n');
  const wordCount = combinedText.trim() ? combinedText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        acceptedLabels={['PDF']}
        maxRecommendedMB={100}
        disabled={busy}
        helperText={
          mode === 'text'
            ? 'Drop a PDF to read its selectable text page by page right inside your browser.'
            : 'Drop a color PDF to convert pages into crisp black-and-white printable PDFs.'
        }
        onFilesSelected={(f) => void handleSelectPdf(f)}
      />

      {error && (
        <NoticeBanner tone="error" title="PDF processing error">
          {error}
        </NoticeBanner>
      )}

      {busy && (
        <ProgressPanel
          label={mode === 'text' ? 'Extracting text from PDF pages' : 'Converting pages to grayscale'}
          completed={progress.completed}
          total={progress.total}
          percentage={progress.total > 0 ? (progress.completed / progress.total) * 100 : 0}
          onCancel={() => {
            cancelRef.current = true;
          }}
        />
      )}

      {mode === 'text' && file && !busy && (
        <div className="surface-panel space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{file.name}</p>
              <p className="mono-data text-xs text-[var(--text-muted)]">
                {pageCount} {pageCount === 1 ? 'page' : 'pages'} · {wordCount.toLocaleString()} words · {combinedText.length.toLocaleString()} chars
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!combinedText.trim()}
                onClick={async () => {
                  await navigator.clipboard.writeText(combinedText);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
                className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-50"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied!' : 'Copy Text'}</span>
              </button>
              <button
                type="button"
                disabled={!combinedText.trim()}
                onClick={() =>
                  triggerBlobDownload(
                    new Blob([combinedText], { type: 'text/plain;charset=utf-8' }),
                    file.name.replace(/\.pdf$/i, '.txt'),
                  )
                }
                className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download .txt</span>
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={includeHeaders}
              onChange={(e) => setIncludeHeaders(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Include page break headers (--- Page N ---)</span>
          </label>

          {combinedText.trim() ? (
            <textarea
              readOnly
              value={combinedText}
              rows={12}
              className="mono-data w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)]"
            />
          ) : (
            <NoticeBanner tone="warning" title="No selectable text found">
              This PDF appears to consist of scanned page images with no digital text layer.
            </NoticeBanner>
          )}
        </div>
      )}

      {mode === 'grayscale' && file && pageCount > 0 && (
        <div className="surface-panel space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{file.name}</p>
              <p className="mono-data text-xs text-[var(--text-muted)]">
                {pageCount} {pageCount === 1 ? 'page' : 'pages'} • {formatByteSize(file.size)}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleConvertGrayscale()}
              className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? 'Converting...' : 'Convert to Grayscale PDF'}</span>
            </button>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">Print clarity</p>
            <div className="mt-1.5 grid max-w-sm grid-cols-2 gap-2">
              {([1, 2] as const).map((factor) => (
                <button
                  key={factor}
                  type="button"
                  onClick={() => setScale(factor)}
                  aria-pressed={scale === factor}
                  className={`control-btn border ${
                    scale === factor
                      ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {factor === 1 ? '1x Standard (Faster)' : '2x Crisp Print'}
                </button>
              ))}
            </div>
          </div>

          {doneNote && (
            <NoticeBanner tone="success" title="Grayscale PDF ready">
              <span className="mono-data text-xs">{doneNote}</span>
            </NoticeBanner>
          )}
        </div>
      )}
    </div>
  );
}
