import { useId, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Lock, Unlock } from 'lucide-react';
import { openPdfForRendering, renderPdfPageToCanvas } from '@/engine/pdfRenderer';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { ArchiveEntryInput, ArchivePackResult } from '@/engine/types';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';

interface PdfExportSecurityWorkbenchProps {
  mode: 'to-image' | 'security';
}

export function PdfExportSecurityWorkbench({ mode }: PdfExportSecurityWorkbenchProps) {
  const formatId = useId();
  const passwordId = useId();

  // --- PDF to Image state ---
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [imgFormat, setImgFormat] = useState<'png' | 'jpeg' | 'webp'>('png');
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [renderProgress, setRenderProgress] = useState({ completed: 0, total: 0 });
  const [renderBusy, setRenderBusy] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [renderDoneNote, setRenderDoneNote] = useState<string | null>(null);
  const cancelRef = useRef(false);

  // --- PDF Security (Protect / Unlock) state ---
  const [secMode, setSecMode] = useState<'protect' | 'unlock'>('protect');
  const [secFile, setSecFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [secBusy, setSecBusy] = useState(false);
  const [secError, setSecError] = useState<string | null>(null);
  const [secDoneNote, setSecDoneNote] = useState<string | null>(null);

  async function handleSelectForImage(files: File[]) {
    const selected = files[0];
    if (!selected) return;
    setRenderError(null);
    setRenderDoneNote(null);

    try {
      const buf = await selected.arrayBuffer();
      const session = await openPdfForRendering(buf);
      try {
        setPdfFile(selected);
        setPageCount(session.pdf.numPages);
      } finally {
        await session.dispose();
      }
    } catch (err) {
      setRenderError(
        err instanceof Error ? err.message : 'Unable to open PDF for image rendering.',
      );
    }
  }

  async function handleRenderPages() {
    if (!pdfFile || renderBusy) return;
    cancelRef.current = false;
    setRenderBusy(true);
    setRenderError(null);
    setRenderDoneNote(null);

    let session: Awaited<ReturnType<typeof openPdfForRendering>> | null = null;
    try {
      const buf = await pdfFile.arrayBuffer();
      session = await openPdfForRendering(buf);
      const total = session.pdf.numPages;
      setRenderProgress({ completed: 0, total });

      const mime =
        imgFormat === 'png' ? 'image/png' : imgFormat === 'webp' ? 'image/webp' : 'image/jpeg';
      const ext = imgFormat === 'jpeg' ? 'jpg' : imgFormat;
      const baseName = pdfFile.name.replace(/\.pdf$/i, '');

      const entries: ArchiveEntryInput[] = [];
      for (let pageNum = 1; pageNum <= total; pageNum++) {
        if (cancelRef.current) {
          throw new Error('Rendering cancelled.');
        }

        const { canvas } = await renderPdfPageToCanvas(session.pdf, pageNum, scale);
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to encode page image.'))),
            mime,
            0.9,
          );
        });
        const arrayBuf = await blob.arrayBuffer();
        entries.push({
          name: `${baseName}-page-${String(pageNum).padStart(3, '0')}.${ext}`,
          data: arrayBuf,
        });
        setRenderProgress({ completed: pageNum, total });
      }

      if (entries.length === 1) {
        const singleBlob = new Blob([entries[0].data], { type: mime });
        triggerBlobDownload(singleBlob, entries[0].name);
        setRenderDoneNote(`Exported 1 page (${formatByteSize(singleBlob.size)}).`);
      } else {
        const packed = await processingManager.runJob<
          { entries: ArchiveEntryInput[] },
          ArchivePackResult
        >('archive', 'packZip', { entries }, { transfer: entries.map((e) => e.data) });
        triggerBlobDownload(
          new Blob([packed.buffer], { type: 'application/zip' }),
          `${baseName}-images.zip`,
        );
        setRenderDoneNote(
          `Exported ${entries.length} pages into ZIP (${formatByteSize(packed.byteLength)}).`,
        );
      }
    } catch (err) {
      setRenderError(err instanceof Error ? err.message : 'PDF rendering failed.');
    } finally {
      await session?.dispose();
      setRenderBusy(false);
    }
  }

  async function handleSecurityAction() {
    if (!secFile || secBusy) return;
    setSecBusy(true);
    setSecError(null);
    setSecDoneNote(null);

    try {
      const buffer = await secFile.arrayBuffer();
      const action = secMode === 'protect' ? 'protect' : 'unlock';
      const payload =
        secMode === 'protect'
          ? { buffer, userPassword: password, ownerPassword: password }
          : { buffer, password };

      const res = await processingManager.runJob<
        typeof payload,
        { buffer: ArrayBuffer; byteLength: number }
      >('pdf', action, payload, { transfer: [buffer] });

      const suffix = secMode === 'protect' ? '-protected.pdf' : '-unlocked.pdf';
      const outName = secFile.name.replace(/\.pdf$/i, '') + suffix;
      triggerBlobDownload(new Blob([res.buffer], { type: 'application/pdf' }), outName);
      setSecDoneNote(
        secMode === 'protect'
          ? `Encrypted with AES-256 (${formatByteSize(res.byteLength)}).`
          : `Unlocked PDF saved (${formatByteSize(res.byteLength)}).`,
      );
    } catch (err) {
      setSecError(
        err instanceof Error
          ? err.message
          : secMode === 'unlock'
            ? 'Failed to unlock PDF. Verify the password is correct.'
            : 'Failed to encrypt PDF.',
      );
    } finally {
      setSecBusy(false);
    }
  }

  if (mode === 'to-image') {
    return (
      <div className="space-y-6">
        <FileDropzone
          accept="application/pdf,.pdf"
          multiple={false}
          acceptedLabels={['PDF']}
          maxRecommendedMB={100}
          disabled={renderBusy}
          helperText="Render PDF pages sequentially into PNG, JPG, or WebP images inside your browser."
          onFilesSelected={handleSelectForImage}
        />

        {renderError && (
          <NoticeBanner tone="error" title="PDF rendering error">
            {renderError}
          </NoticeBanner>
        )}

        {pdfFile && pageCount > 0 && (
          <div className="surface-panel space-y-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{pdfFile.name}</p>
                <p className="mono-data text-xs text-[var(--text-secondary)]">
                  {pageCount} {pageCount === 1 ? 'page' : 'pages'} •{' '}
                  {formatByteSize(pdfFile.size)}
                </p>
              </div>
              <button
                type="button"
                disabled={renderBusy}
                onClick={handleRenderPages}
                className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>
                  {renderBusy
                    ? 'Rendering...'
                    : pageCount === 1
                      ? 'Export Page Image'
                      : 'Export All Pages (ZIP)'}
                </span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={formatId}
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Image format
                </label>
                <select
                  id={formatId}
                  value={imgFormat}
                  onChange={(e) => setImgFormat(e.target.value as 'png' | 'jpeg' | 'webp')}
                  className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="png">PNG (Sharp text & diagrams)</option>
                  <option value="jpeg">JPG (Smaller photo pages)</option>
                  <option value="webp">WebP (Modern balanced)</option>
                </select>
              </div>

              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  Render resolution scale
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {([1, 2, 3] as const).map((factor) => (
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
                      {factor}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {scale === 3 && (
              <NoticeBanner tone="warning" title="High-memory scale selected">
                3x print scale allocates large pixel buffers. For 30+ page PDFs on mobile devices, 1x
                or 2x is much safer.
              </NoticeBanner>
            )}

            {renderBusy && (
              <ProgressPanel
                label="Rendering PDF pages locally"
                completed={renderProgress.completed}
                total={renderProgress.total}
                percentage={
                  renderProgress.total > 0
                    ? (renderProgress.completed / renderProgress.total) * 100
                    : 0
                }
                onCancel={() => {
                  cancelRef.current = true;
                }}
              />
            )}

            {renderDoneNote && (
              <NoticeBanner tone="success" title="Images exported locally">
                <span className="mono-data text-xs">{renderDoneNote}</span>
              </NoticeBanner>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSecMode('protect');
            setSecError(null);
            setSecDoneNote(null);
          }}
          aria-pressed={secMode === 'protect'}
          className={`control-btn border ${
            secMode === 'protect'
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
              : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>Protect PDF (AES-256)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setSecMode('unlock');
            setSecError(null);
            setSecDoneNote(null);
          }}
          aria-pressed={secMode === 'unlock'}
          className={`control-btn border ${
            secMode === 'unlock'
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
              : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          <Unlock className="h-4 w-4" aria-hidden="true" />
          <span>Unlock PDF (Known Password)</span>
        </button>
      </div>

      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        acceptedLabels={['PDF']}
        maxRecommendedMB={100}
        disabled={secBusy}
        helperText={
          secMode === 'protect'
            ? 'Encrypt a PDF locally using AES-256. Your password never leaves browser memory.'
            : 'Remove password protection from a PDF whose current password you already know.'
        }
        onFilesSelected={(files) => {
          setSecFile(files[0] ?? null);
          setSecError(null);
          setSecDoneNote(null);
        }}
      />

      {secMode === 'unlock' && (
        <NoticeBanner tone="info" title="Known-password unlocking only">
          This utility removes encryption only when you enter the valid password. Password cracking
          or brute-force recovery is not supported.
        </NoticeBanner>
      )}

      {secError && (
        <NoticeBanner tone="error" title="PDF security error">
          {secError}
        </NoticeBanner>
      )}

      {secFile && (
        <div className="surface-panel space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {secFile.name}
            </p>
            <span className="mono-data text-xs text-[var(--text-muted)]">
              {formatByteSize(secFile.size)}
            </span>
          </div>

          <div>
            <label
              htmlFor={passwordId}
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {secMode === 'protect' ? 'Set PDF password' : 'Current PDF password'}
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id={passwordId}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="min-h-[44px] flex-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={secBusy || password.length === 0}
            onClick={handleSecurityAction}
            className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {secMode === 'protect' ? (
              <Lock className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Unlock className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {secBusy
                ? 'Processing...'
                : secMode === 'protect'
                  ? 'Encrypt & Download PDF'
                  : 'Unlock & Download PDF'}
            </span>
          </button>

          {secDoneNote && (
            <NoticeBanner tone="success" title="PDF saved locally">
              <span className="mono-data text-xs">{secDoneNote}</span>
            </NoticeBanner>
          )}
        </div>
      )}
    </div>
  );
}
