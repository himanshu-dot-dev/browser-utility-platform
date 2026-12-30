import { useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import type { MetadataCleanResult, MetadataInspectResult } from '@/engine/types';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

export function PdfMetadataWorkbench() {
  const [file, setFile] = useState<File | null>(null);
  const [inspectResult, setInspectResult] = useState<MetadataInspectResult | null>(null);
  const [cleanResult, setCleanResult] = useState<MetadataCleanResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(files: File[]) {
    const selected = files[0];
    if (!selected) return;
    setFile(selected);
    setInspectResult(null);
    setCleanResult(null);
    setError(null);
    setBusy(true);

    try {
      const buffer = await selected.arrayBuffer();
      const result = await processingManager.runJob<
        { buffer: ArrayBuffer },
        MetadataInspectResult
      >('metadata', 'inspectPdf', { buffer }, { transfer: [buffer] });
      setInspectResult(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read PDF properties. If encrypted, unlock it first.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleWipeMetadata() {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const result = await processingManager.runJob<
        { buffer: ArrayBuffer },
        MetadataCleanResult
      >('metadata', 'wipePdf', { buffer }, { transfer: [buffer] });

      setCleanResult(result);
      const outName = file.name.replace(/\.pdf$/i, '') + '-cleaned.pdf';
      triggerBlobDownload(new Blob([result.buffer], { type: 'application/pdf' }), outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scrub PDF metadata.');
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
        helperText="Inspect and wipe hidden Author, Creator, Producer, Title, and XMP document properties."
        onFilesSelected={handleFileSelect}
      />

      {error && (
        <NoticeBanner tone="error" title="PDF metadata error">
          {error}
        </NoticeBanner>
      )}

      {inspectResult && file && (
        <div className="space-y-4">
          <NoticeBanner tone="info" title="Metadata removal vs. document redaction">
            Scrubbing metadata clears hidden document properties and XMP XML streams; it does not
            alter visible text or images inside PDF pages.
          </NoticeBanner>

          <div className="surface-panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {file.name}
                </p>
                <p className="mono-data text-xs text-[var(--text-secondary)]">
                  {inspectResult.totalCount} properties found ({inspectResult.sensitiveCount} sensitive)
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleWipeMetadata}
                className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                {cleanResult ? (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Cleaned PDF Again</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{busy ? 'Scrubbing...' : 'Wipe Metadata & Download'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="px-4 py-2.5 font-semibold">Property</th>
                    <th className="px-4 py-2.5 font-semibold">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {inspectResult.fields.map((field) => (
                    <tr key={field.key}>
                      <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                        <span>{field.key}</span>
                        {field.sensitive && (
                          <span className="ml-2 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--warning)]">
                            sensitive
                          </span>
                        )}
                      </td>
                      <td className="mono-data break-all px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                        {field.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {cleanResult && (
            <NoticeBanner tone="success" title="PDF metadata wiped locally">
              <span className="mono-data text-xs">
                Remaining metadata fields: {cleanResult.remainingTags}
              </span>
            </NoticeBanner>
          )}
        </div>
      )}
    </div>
  );
}
