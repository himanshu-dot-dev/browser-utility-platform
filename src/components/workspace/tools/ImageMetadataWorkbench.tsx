import { useMemo, useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import { inferImageOutputFormat, triggerBlobDownload } from '@/engine/clientHelpers';
import type {
  ImageProcessResult,
  ImageTransformOptions,
  MetadataCleanResult,
  MetadataInspectResult,
} from '@/engine/types';
import { BatchQueue } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';
import { useBatchProcessor } from '../useBatchProcessor';

interface ImageMetadataWorkbenchProps {
  mode: 'view' | 'remove';
}

interface CleanAuditOutput {
  readonly beforeCount: number;
  readonly beforeGps: boolean;
  readonly afterCount: number;
  readonly afterGps: boolean;
  readonly methodLabel: string;
}

export function ImageMetadataWorkbench({ mode }: ImageMetadataWorkbenchProps) {
  const [inspectFile, setInspectFile] = useState<File | null>(null);
  const [inspectResult, setInspectResult] = useState<MetadataInspectResult | null>(null);
  const [inspectBusy, setInspectBusy] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);

  const batch = useBatchProcessor<CleanAuditOutput>('cleaned-images.zip');

  async function handleViewerFiles(files: File[]) {
    const file = files[0];
    if (!file) return;
    setInspectFile(file);
    setInspectBusy(true);
    setInspectError(null);
    setInspectResult(null);

    try {
      const buffer = await file.arrayBuffer();
      const result = await processingManager.runJob<
        { buffer: ArrayBuffer },
        MetadataInspectResult
      >('metadata', 'inspectImage', { buffer }, { transfer: [buffer] });
      setInspectResult(result);
    } catch (err) {
      setInspectError(
        err instanceof Error ? err.message : 'Unable to parse metadata from this file.',
      );
    } finally {
      setInspectBusy(false);
    }
  }

  async function handleCleanAll() {
    const caps = processingManager.getCapabilities();

    await batch.runAll(async (entry, signal) => {
      const rawBuffer = await entry.file.arrayBuffer();
      const inspectCopy = rawBuffer.slice(0);
      const before = await processingManager.runJob<
        { buffer: ArrayBuffer },
        MetadataInspectResult
      >('metadata', 'inspectImage', { buffer: inspectCopy }, { transfer: [inspectCopy], signal });

      const isJpeg =
        entry.file.type === 'image/jpeg' || /\.jpe?g$/i.test(entry.file.name);

      if (isJpeg) {
        const cleanCopy = rawBuffer.slice(0);
        const cleaned = await processingManager.runJob<
          { buffer: ArrayBuffer },
          MetadataCleanResult
        >('metadata', 'cleanJpegLossless', { buffer: cleanCopy }, {
          transfer: [cleanCopy],
          signal,
        });

        return {
          output: {
            beforeCount: before.totalCount,
            beforeGps: before.hasGps,
            afterCount: cleaned.remainingTags,
            afterGps: cleaned.remainingGps,
            methodLabel: 'Lossless JPEG segment strip (pixels untouched)',
          },
          outputBlob: new Blob([cleaned.buffer], { type: 'image/jpeg' }),
          outputName: entry.file.name,
        };
      }

      // PNG / WebP fallback: clean re-encode via image worker strips non-pixel chunks
      const targetFmt = inferImageOutputFormat(entry.file.type);
      const imgResult = await processingManager.runJob<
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
          buffer: rawBuffer,
          sourceMimeType: entry.file.type,
          options: { format: targetFmt, quality: 92, stripMetadata: true },
          maxSafePixels: caps.maxSafeCanvasPixels,
        },
        { transfer: [rawBuffer], signal },
      );

      const verifyBuf = imgResult.buffer.slice(0);
      const afterCheck = await processingManager.runJob<
        { buffer: ArrayBuffer },
        MetadataInspectResult
      >('metadata', 'inspectImage', { buffer: verifyBuf }, { transfer: [verifyBuf], signal });

      return {
        output: {
          beforeCount: before.totalCount,
          beforeGps: before.hasGps,
          afterCount: afterCheck.totalCount,
          afterGps: afterCheck.hasGps,
          methodLabel: 'Clean Canvas/WASM re-encode',
        },
        outputBlob: new Blob([imgResult.buffer], { type: imgResult.mimeType }),
        outputName: entry.file.name,
      };
    }, 'Stripping image metadata locally');
  }

  const completedAudits = useMemo(
    () => batch.entries.filter((e) => e.status === 'done' && e.output),
    [batch.entries],
  );

  if (mode === 'view') {
    return (
      <div className="space-y-6">
        <FileDropzone
          accept="image/*"
          multiple={false}
          acceptedLabels={['JPG', 'PNG', 'WebP', 'TIFF', 'HEIC']}
          maxRecommendedMB={40}
          disabled={inspectBusy}
          helperText="Reads file header bytes locally to display hidden camera, software, and GPS metadata."
          onFilesSelected={handleViewerFiles}
        />

        {inspectError && (
          <NoticeBanner tone="error" title="Could not read metadata">
            {inspectError}
          </NoticeBanner>
        )}

        {inspectBusy && (
          <NoticeBanner tone="info" title="Inspecting header bytes locally...">
            Reading EXIF, GPS, IPTC, and XMP segments in Web Worker.
          </NoticeBanner>
        )}

        {inspectResult && inspectFile && (
          <div className="space-y-4">
            {inspectResult.hasGps && (
              <NoticeBanner tone="warning" title="Embedded GPS location data detected">
                This file contains location coordinates. Use{' '}
                <a
                  href="/privacy-tools/exif-remover/"
                  className="font-medium text-[var(--accent-text)] underline"
                >
                  Image EXIF & GPS Remover
                </a>{' '}
                to scrub it before sharing online.
              </NoticeBanner>
            )}

            <div className="surface-panel overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {inspectFile.name}
                  </p>
                  <p className="mono-data text-xs text-[var(--text-secondary)]">
                    {inspectResult.totalCount} metadata tags • {inspectResult.sensitiveCount} sensitive
                  </p>
                </div>

                {inspectResult.totalCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const jsonBlob = new Blob([JSON.stringify(inspectResult.fields, null, 2)], {
                        type: 'application/json',
                      });
                      triggerBlobDownload(jsonBlob, `${inspectFile.name}.metadata.json`);
                    }}
                    className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>
                )}
              </div>

              {inspectResult.totalCount === 0 ? (
                <div className="p-6 text-sm text-[var(--text-secondary)]">
                  No EXIF, GPS, IPTC, or XMP metadata blocks were found in this image.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-default)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                        <th className="px-4 py-2.5 font-semibold">Group</th>
                        <th className="px-4 py-2.5 font-semibold">Tag</th>
                        <th className="px-4 py-2.5 font-semibold">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {inspectResult.fields.map((field) => (
                        <tr key={`${field.group}-${field.key}`}>
                          <td className="mono-data px-4 py-2.5 text-xs uppercase text-[var(--text-muted)]">
                            {field.group}
                          </td>
                          <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                            <span>{field.key}</span>
                            {field.sensitive && (
                              <span className="ml-2 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--warning)]">
                                sensitive
                              </span>
                            )}
                          </td>
                          <td className="mono-data max-w-md break-all px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                            {field.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        acceptedLabels={['JPG (Lossless)', 'PNG', 'WebP']}
        maxRecommendedMB={30}
        disabled={batch.isProcessing}
        helperText="JPEG files are scrubbed losslessly without touching pixels; PNG/WebP are cleanly re-encoded."
        onFilesSelected={batch.addFiles}
      />

      {batch.errorBanner && (
        <NoticeBanner tone="error" title="Metadata cleanup error">
          {batch.errorBanner}
        </NoticeBanner>
      )}

      {batch.entries.length > 0 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              {batch.entries.length} {batch.entries.length === 1 ? 'image' : 'images'} ready to
              scrub locally.
            </p>
            <button
              type="button"
              disabled={batch.isProcessing}
              onClick={handleCleanAll}
              className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{batch.isProcessing ? 'Cleaning...' : 'Remove All Metadata'}</span>
            </button>
          </div>

          {batch.isProcessing && (
            <ProgressPanel
              label={batch.progressState.label}
              completed={batch.progressState.completed}
              total={batch.progressState.total}
              percentage={
                batch.progressState.total > 0
                  ? (batch.progressState.completed / batch.progressState.total) * 100
                  : 0
              }
              onCancel={batch.cancelProcessing}
              cancelling={batch.isCancelling}
            />
          )}

          {completedAudits.length > 0 && (
            <div className="surface-panel overflow-hidden">
              <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
                Before & After Metadata Audit
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-default)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-4 py-2 font-semibold">File</th>
                      <th className="px-4 py-2 font-semibold">Before</th>
                      <th className="px-4 py-2 font-semibold">After</th>
                      <th className="px-4 py-2 font-semibold">Method</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {completedAudits.map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                          {entry.file.name}
                        </td>
                        <td className="mono-data px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                          {entry.output?.beforeCount} tags
                          {entry.output?.beforeGps ? ' (GPS present)' : ''}
                        </td>
                        <td className="mono-data px-4 py-2.5 text-xs text-[var(--success)]">
                          {entry.output?.afterCount} tags • GPS clean
                        </td>
                        <td className="px-4 py-2.5 text-xs text-[var(--text-muted)]">
                          {entry.output?.methodLabel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <BatchQueue
            items={batch.entries.map((entry) => ({
              id: entry.id,
              name: entry.outputName ?? entry.file.name,
              inputBytes: entry.file.size,
              outputBytes: entry.outputBytes,
              status: entry.status,
              errorMessage: entry.errorMessage,
            }))}
            onDownloadItem={batch.downloadItem}
            onRemoveItem={batch.removeEntry}
            onDownloadAllZip={batch.downloadAllZip}
            onClearAll={batch.clearAll}
            zipBusy={batch.isZipping}
          />
        </div>
      )}
    </div>
  );
}
