import { useId, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import {
  extensionForImageFormat,
  inferImageOutputFormat,
  replaceFileExtension,
} from '@/engine/clientHelpers';
import type { ImageOutputFormat, ImageProcessResult, ImageTransformOptions } from '@/engine/types';
import { BatchQueue } from '../BatchQueue';
import { BeforeAfterDiff } from '../BeforeAfterDiff';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';
import { useBatchProcessor } from '../useBatchProcessor';

export type ImageWorkbenchMode = 'compress' | 'resize' | 'convert';

interface ImageBatchWorkbenchProps {
  mode: ImageWorkbenchMode;
}

const FORMAT_OPTIONS: Array<{ value: ImageOutputFormat | 'original'; label: string }> = [
  { value: 'original', label: 'Keep original format' },
  { value: 'webp', label: 'WebP (Modern web)' },
  { value: 'jpeg', label: 'JPEG (Universal)' },
  { value: 'png', label: 'PNG (Lossless)' },
  { value: 'avif', label: 'AVIF (Max compression)' },
];

const RESIZE_PRESETS = [
  { label: '1920px HD', width: 1920 },
  { label: '1200px Web', width: 1200 },
  { label: '1080px Social', width: 1080 },
  { label: '800px Thumb', width: 800 },
] as const;

export function ImageBatchWorkbench({ mode }: ImageBatchWorkbenchProps) {
  const qualityId = useId();
  const formatId = useId();
  const widthId = useId();
  const heightId = useId();
  const percentId = useId();
  const bgId = useId();

  const zipName =
    mode === 'compress'
      ? 'compressed-images.zip'
      : mode === 'resize'
        ? 'resized-images.zip'
        : 'converted-images.zip';

  const batch = useBatchProcessor<{ width: number; height: number }>(zipName);

  const [quality, setQuality] = useState(80);
  const [targetFormat, setTargetFormat] = useState<ImageOutputFormat | 'original'>(
    mode === 'convert' ? 'webp' : 'original',
  );
  const [stripMetadata, setStripMetadata] = useState(true);
  const [resizeBy, setResizeBy] = useState<'pixels' | 'percent'>('pixels');
  const [targetWidth, setTargetWidth] = useState<string>('1200');
  const [targetHeight, setTargetHeight] = useState<string>('');
  const [maintainAspect, setMaintainAspect] = useState(true);
  const [scalePercent, setScalePercent] = useState<number>(50);
  const [maxWidthCap, setMaxWidthCap] = useState<string>('');
  const [jpegBackground, setJpegBackground] = useState<string>('#ffffff');

  const activeEntry = useMemo(
    () => batch.entries.find((e) => e.id === batch.activeId) ?? batch.entries[0] ?? null,
    [batch.entries, batch.activeId],
  );

  async function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
    const bitmap = await createImageBitmap(file);
    try {
      return { width: bitmap.width, height: bitmap.height };
    } finally {
      bitmap.close();
    }
  }

  async function handleProcessAll() {
    const caps = processingManager.getCapabilities();

    await batch.runAll(async (entry, signal) => {
      const resolvedFormat: ImageOutputFormat =
        targetFormat === 'original' ? inferImageOutputFormat(entry.file.type) : targetFormat;

      let computedMaxWidth: number | undefined;
      let computedMaxHeight: number | undefined;

      if (mode === 'resize') {
        if (resizeBy === 'percent') {
          const dims = await readImageDimensions(entry.file);
          const factor = Math.max(1, Math.min(200, scalePercent)) / 100;
          computedMaxWidth = Math.max(1, Math.round(dims.width * factor));
          computedMaxHeight = Math.max(1, Math.round(dims.height * factor));
        } else {
          const parsedW = Number.parseInt(targetWidth, 10);
          const parsedH = Number.parseInt(targetHeight, 10);
          if (Number.isFinite(parsedW) && parsedW > 0) computedMaxWidth = parsedW;
          if (Number.isFinite(parsedH) && parsedH > 0) computedMaxHeight = parsedH;
        }
      } else if (mode === 'compress') {
        const parsedCap = Number.parseInt(maxWidthCap, 10);
        if (Number.isFinite(parsedCap) && parsedCap > 0) {
          computedMaxWidth = parsedCap;
        }
      }

      const options: ImageTransformOptions = {
        format: resolvedFormat,
        quality,
        maxWidth: computedMaxWidth,
        maxHeight: computedMaxHeight,
        maintainAspect: mode === 'resize' ? maintainAspect : true,
        stripMetadata,
        backgroundColor: resolvedFormat === 'jpeg' ? jpegBackground : undefined,
      };

      const inputBuffer = await entry.file.arrayBuffer();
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

      const ext = extensionForImageFormat(resolvedFormat);
      const outputName = replaceFileExtension(entry.file.name, ext);
      const outputBlob = new Blob([result.buffer], { type: result.mimeType });

      return {
        output: { width: result.width, height: result.height },
        outputBlob,
        outputName,
      };
    }, mode === 'compress' ? 'Compressing images locally' : mode === 'resize' ? 'Resizing images locally' : 'Converting image formats locally');
  }

  const showLossyQuality = targetFormat !== 'png';
  const actionVerb =
    mode === 'compress' ? 'Compress' : mode === 'resize' ? 'Resize' : 'Convert';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,image/avif"
        acceptedLabels={['JPG', 'PNG', 'WebP', 'AVIF']}
        maxRecommendedMB={30}
        disabled={batch.isProcessing}
        onFilesSelected={batch.addFiles}
      />

      {batch.errorBanner && (
        <NoticeBanner tone="error" title="Processing error">
          {batch.errorBanner}
        </NoticeBanner>
      )}

      {batch.entries.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-8">
            {activeEntry && (
              <BeforeAfterDiff
                originalUrl={activeEntry.inputUrl}
                originalName={activeEntry.file.name}
                originalBytes={activeEntry.file.size}
                outputUrl={activeEntry.outputUrl}
                outputBytes={activeEntry.outputBytes}
                outputDimensions={activeEntry.output}
              />
            )}

            {batch.entries.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Inspect preview:
                </span>
                {batch.entries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => batch.setActiveId(entry.id)}
                    className={`rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs ${
                      activeEntry?.id === entry.id
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] font-medium text-[var(--accent-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {entry.file.name}
                  </button>
                ))}
              </div>
            )}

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
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {actionVerb} Settings
            </h2>

            <div>
              <label
                htmlFor={formatId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Output format
              </label>
              <select
                id={formatId}
                value={targetFormat}
                onChange={(e) =>
                  setTargetFormat(e.target.value as ImageOutputFormat | 'original')
                }
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              >
                {FORMAT_OPTIONS.filter(
                  (opt) => mode !== 'convert' || opt.value !== 'original',
                ).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {showLossyQuality && (
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={qualityId}
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Quality
                  </label>
                  <span className="mono-data text-xs font-medium text-[var(--text-primary)]">
                    {quality}%
                  </span>
                </div>
                <input
                  id={qualityId}
                  type="range"
                  min={15}
                  max={95}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 h-2 w-full accent-[var(--accent)]"
                />
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  75–85% balances sharp details with strong byte savings.
                </p>
              </div>
            )}

            {mode === 'compress' && (
              <div>
                <label
                  htmlFor={widthId}
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Optional max width (px)
                </label>
                <input
                  id={widthId}
                  type="number"
                  min={1}
                  placeholder="Keep original width"
                  value={maxWidthCap}
                  onChange={(e) => setMaxWidthCap(e.target.value)}
                  className="mono-data mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                />
              </div>
            )}

            {mode === 'resize' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setResizeBy('pixels')}
                    aria-pressed={resizeBy === 'pixels'}
                    className={`control-btn flex-1 border ${
                      resizeBy === 'pixels'
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Pixels
                  </button>
                  <button
                    type="button"
                    onClick={() => setResizeBy('percent')}
                    aria-pressed={resizeBy === 'percent'}
                    className={`control-btn flex-1 border ${
                      resizeBy === 'percent'
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Percent
                  </button>
                </div>

                {resizeBy === 'pixels' ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor={widthId}
                          className="block text-xs font-medium text-[var(--text-secondary)]"
                        >
                          Width (px)
                        </label>
                        <input
                          id={widthId}
                          type="number"
                          min={1}
                          value={targetWidth}
                          onChange={(e) => setTargetWidth(e.target.value)}
                          className="mono-data mt-1 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={heightId}
                          className="block text-xs font-medium text-[var(--text-secondary)]"
                        >
                          Height (px)
                        </label>
                        <input
                          id={heightId}
                          type="number"
                          min={1}
                          placeholder="Auto"
                          value={targetHeight}
                          onChange={(e) => setTargetHeight(e.target.value)}
                          className="mono-data mt-1 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {RESIZE_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setTargetWidth(String(preset.width));
                            setTargetHeight('');
                          }}
                          className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <input
                        type="checkbox"
                        checked={maintainAspect}
                        onChange={(e) => setMaintainAspect(e.target.checked)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>Preserve aspect ratio</span>
                    </label>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={percentId}
                        className="text-xs font-medium text-[var(--text-secondary)]"
                      >
                        Scale factor
                      </label>
                      <span className="mono-data text-xs font-medium text-[var(--text-primary)]">
                        {scalePercent}%
                      </span>
                    </div>
                    <input
                      id={percentId}
                      type="range"
                      min={10}
                      max={150}
                      value={scalePercent}
                      onChange={(e) => setScalePercent(Number(e.target.value))}
                      className="mt-2 h-2 w-full accent-[var(--accent)]"
                    />
                  </div>
                )}
              </div>
            )}

            {targetFormat === 'jpeg' && (
              <div>
                <label
                  htmlFor={bgId}
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Transparent background fill (for PNG/WebP → JPG)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id={bgId}
                    type="color"
                    value={jpegBackground}
                    onChange={(e) => setJpegBackground(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
                  />
                  <span className="mono-data text-xs text-[var(--text-secondary)]">
                    {jpegBackground}
                  </span>
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={stripMetadata}
                onChange={(e) => setStripMetadata(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
              />
              <span>Strip EXIF & GPS location metadata from outputs</span>
            </label>

            {targetFormat === 'avif' && (
              <NoticeBanner tone="info" title="AVIF note">
                AVIF achieves smaller files than WebP, though WebAssembly encoding takes longer on
                mobile devices.
              </NoticeBanner>
            )}

            <button
              type="button"
              disabled={batch.isProcessing || batch.entries.length === 0}
              onClick={handleProcessAll}
              className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>
                {batch.isProcessing
                  ? 'Processing...'
                  : `${actionVerb} ${batch.entries.length} ${batch.entries.length === 1 ? 'Image' : 'Images'}`}
              </span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
