import { useId, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import { extensionForImageFormat, replaceFileExtension } from '@/engine/clientHelpers';
import type { ImageOutputFormat, ImageProcessResult, ImageTransformOptions } from '@/engine/types';
import { BatchQueue } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';
import { useBatchProcessor } from '../useBatchProcessor';

export function ImagePipelineWorkbench() {
  const maxWidthId = useId();
  const formatId = useId();
  const qualityId = useId();

  const batch = useBatchProcessor<{ width: number; height: number }>('web-ready-images.zip');

  const [stripExif, setStripExif] = useState(true);
  const [maxWidth, setMaxWidth] = useState<string>('1600');
  const [format, setFormat] = useState<ImageOutputFormat>('webp');
  const [quality, setQuality] = useState(80);

  async function handleRunPipeline() {
    const caps = processingManager.getCapabilities();
    const parsedWidth = Number.parseInt(maxWidth, 10);
    const widthCap = Number.isFinite(parsedWidth) && parsedWidth > 0 ? parsedWidth : undefined;

    await batch.runAll(async (entry, signal) => {
      const inputBuffer = await entry.file.arrayBuffer();
      const options: ImageTransformOptions = {
        format,
        quality,
        maxWidth: widthCap,
        maintainAspect: true,
        stripMetadata: stripExif,
        backgroundColor: format === 'jpeg' ? '#ffffff' : undefined,
      };

      const result = await processingManager.runJob<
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
          buffer: inputBuffer,
          sourceMimeType: entry.file.type,
          options,
          maxSafePixels: caps.maxSafeCanvasPixels,
        },
        { transfer: [inputBuffer], signal },
      );

      const ext = extensionForImageFormat(format);
      return {
        output: { width: result.width, height: result.height },
        outputBlob: new Blob([result.buffer], { type: result.mimeType }),
        outputName: replaceFileExtension(entry.file.name, ext),
      };
    }, 'Running Image Privacy & Web Prep Pipeline');
  }

  return (
    <div className="space-y-6">
      <div className="surface-well flex flex-wrap items-center gap-2 px-4 py-3 text-xs font-medium text-[var(--text-primary)]">
        <span className="rounded bg-[var(--bg-surface)] px-2 py-1">1. Strip EXIF/GPS</span>
        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        <span className="rounded bg-[var(--bg-surface)] px-2 py-1">2. Cap Width</span>
        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        <span className="rounded bg-[var(--bg-surface)] px-2 py-1">3. Convert & Compress</span>
        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
        <span className="rounded bg-[var(--bg-surface)] px-2 py-1">4. Export ZIP</span>
      </div>

      <FileDropzone
        accept="image/jpeg,image/png,image/webp,image/avif"
        acceptedLabels={['JPG', 'PNG', 'WebP', 'AVIF']}
        maxRecommendedMB={30}
        disabled={batch.isProcessing}
        helperText="Run privacy scrubbing, resizing, format conversion, and compression in one local pass."
        onFilesSelected={batch.addFiles}
      />

      {batch.errorBanner && (
        <NoticeBanner tone="error" title="Pipeline error">
          {batch.errorBanner}
        </NoticeBanner>
      )}

      {batch.entries.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-8">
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

          <aside className="surface-panel h-fit space-y-5 p-5 lg:col-span-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Pipeline Steps</h2>

            <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={stripExif}
                onChange={(e) => setStripExif(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
              />
              <span>Step 1: Strip EXIF, camera serials & GPS metadata</span>
            </label>

            <div>
              <label
                htmlFor={maxWidthId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Step 2: Max width cap (px, blank = keep)
              </label>
              <input
                id={maxWidthId}
                type="number"
                min={1}
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
                className="mono-data mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor={formatId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Step 3: Output format
              </label>
              <select
                id={formatId}
                value={format}
                onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="webp">WebP (Recommended)</option>
                <option value="avif">AVIF</option>
                <option value="jpeg">JPEG</option>
                <option value="png">PNG</option>
              </select>
            </div>

            {format !== 'png' && (
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={qualityId}
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Compression quality
                  </label>
                  <span className="mono-data text-xs font-medium text-[var(--text-primary)]">
                    {quality}%
                  </span>
                </div>
                <input
                  id={qualityId}
                  type="range"
                  min={20}
                  max={95}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 h-2 w-full accent-[var(--accent)]"
                />
              </div>
            )}

            <button
              type="button"
              disabled={batch.isProcessing}
              onClick={handleRunPipeline}
              className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{batch.isProcessing ? 'Running pipeline...' : 'Run Pipeline'}</span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
