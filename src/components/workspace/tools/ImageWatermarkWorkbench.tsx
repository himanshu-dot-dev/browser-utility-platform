import { useId, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import {
  extensionForImageFormat,
  inferImageOutputFormat,
  replaceFileExtension,
} from '@/engine/clientHelpers';
import type {
  ImageOutputFormat,
  ImageProcessResult,
  ImageWatermarkOptions,
  WatermarkPosition,
} from '@/engine/types';
import { BatchQueue } from '../BatchQueue';
import { BeforeAfterDiff } from '../BeforeAfterDiff';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';
import { useBatchProcessor } from '../useBatchProcessor';

const POSITIONS: ReadonlyArray<{ value: WatermarkPosition; label: string }> = [
  { value: 'bottom-right', label: 'Bottom Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'top-left', label: 'Top Left' },
  { value: 'center', label: 'Center' },
  { value: 'tiled', label: 'Tiled Grid' },
];

export function ImageWatermarkWorkbench() {
  const textId = useId();
  const posId = useId();
  const opacityId = useId();
  const sizeId = useId();
  const colorId = useId();
  const formatId = useId();

  const batch = useBatchProcessor<{ width: number; height: number }>('watermarked-images.zip');

  const [text, setText] = useState('© Utility Lab');
  const [position, setPosition] = useState<WatermarkPosition>('bottom-right');
  const [opacityPct, setOpacityPct] = useState(40);
  const [fontScale, setFontScale] = useState(4);
  const [color, setColor] = useState('#ffffff');
  const [format, setFormat] = useState<ImageOutputFormat | 'original'>('original');

  const activeEntry = useMemo(
    () => batch.entries.find((e) => e.id === batch.activeId) ?? batch.entries[0] ?? null,
    [batch.entries, batch.activeId],
  );

  async function handleRunAll() {
    const caps = processingManager.getCapabilities();

    await batch.runAll(async (entry, signal) => {
      const resolvedFormat: ImageOutputFormat =
        format === 'original' ? inferImageOutputFormat(entry.file.type) : format;
      const options: ImageWatermarkOptions = {
        text,
        position,
        opacity: opacityPct / 100,
        fontScale,
        color,
        format: resolvedFormat,
        quality: 88,
      };

      const buffer = await entry.file.arrayBuffer();
      const result = await processingManager.runJob<
        {
          buffer: ArrayBuffer;
          sourceMimeType: string;
          options: ImageWatermarkOptions;
          maxSafePixels: number;
        },
        ImageProcessResult
      >(
        'image',
        'watermarkImage',
        {
          buffer,
          sourceMimeType: entry.file.type,
          options,
          maxSafePixels: caps.maxSafeCanvasPixels,
        },
        { transfer: [buffer], signal },
      );

      const ext = extensionForImageFormat(resolvedFormat);
      const outputName = replaceFileExtension(entry.file.name, ext);
      return {
        output: { width: result.width, height: result.height },
        outputBlob: new Blob([result.buffer], { type: result.mimeType }),
        outputName,
      };
    }, 'Stamping image watermarks locally');
  }

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,image/avif"
        acceptedLabels={['JPG', 'PNG', 'WebP', 'AVIF']}
        maxRecommendedMB={30}
        disabled={batch.isProcessing}
        helperText="Stamp custom text watermarks onto one photo or a whole batch locally."
        onFilesSelected={batch.addFiles}
      />

      {batch.errorBanner && (
        <NoticeBanner tone="error" title="Watermark error">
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

          <aside className="surface-panel h-fit space-y-4 p-5 lg:col-span-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Watermark Settings</h2>

            <div>
              <label htmlFor={textId} className="block text-xs font-medium text-[var(--text-secondary)]">
                Watermark text
              </label>
              <input
                id={textId}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="© Your Name"
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor={posId} className="block text-xs font-medium text-[var(--text-secondary)]">
                Placement
              </label>
              <select
                id={posId}
                value={position}
                onChange={(e) => setPosition(e.target.value as WatermarkPosition)}
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              >
                {POSITIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                <label htmlFor={opacityId}>Opacity</label>
                <span className="mono-data text-[var(--text-primary)]">{opacityPct}%</span>
              </div>
              <input
                id={opacityId}
                type="range"
                min={10}
                max={100}
                value={opacityPct}
                onChange={(e) => setOpacityPct(Number(e.target.value))}
                className="mt-2 h-2 w-full accent-[var(--accent)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)]">
                <label htmlFor={sizeId}>Text size</label>
                <span className="mono-data text-[var(--text-primary)]">{fontScale}%</span>
              </div>
              <input
                id={sizeId}
                type="range"
                min={2}
                max={9}
                value={fontScale}
                onChange={(e) => setFontScale(Number(e.target.value))}
                className="mt-2 h-2 w-full accent-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={colorId} className="block text-xs font-medium text-[var(--text-secondary)]">
                  Text color
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id={colorId}
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
                  />
                  <span className="mono-data text-xs text-[var(--text-secondary)]">{color}</span>
                </div>
              </div>

              <div>
                <label htmlFor={formatId} className="block text-xs font-medium text-[var(--text-secondary)]">
                  Output format
                </label>
                <select
                  id={formatId}
                  value={format}
                  onChange={(e) => setFormat(e.target.value as ImageOutputFormat | 'original')}
                  className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)]"
                >
                  <option value="original">Original</option>
                  <option value="webp">WebP</option>
                  <option value="jpeg">JPG</option>
                  <option value="png">PNG</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={batch.isProcessing || text.trim().length === 0}
              onClick={handleRunAll}
              className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>
                {batch.isProcessing
                  ? 'Applying...'
                  : `Watermark ${batch.entries.length} ${batch.entries.length === 1 ? 'Image' : 'Images'}`}
              </span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
