import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Download, FlipHorizontal2, FlipVertical2, Play, RotateCcw, RotateCw } from 'lucide-react';
import { processingManager } from '@/engine/ProcessingManager';
import {
  extensionForImageFormat,
  inferImageOutputFormat,
  replaceFileExtension,
  triggerBlobDownload,
} from '@/engine/clientHelpers';
import { ObjectUrlRegistry } from '@/engine/objectUrlRegistry';
import type { ImageOutputFormat, ImageProcessResult, ImageTransformOptions } from '@/engine/types';
import { BatchQueue } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';
import { useBatchProcessor } from '../useBatchProcessor';

interface ImageCanvasEditorWorkbenchProps {
  mode: 'crop' | 'transform';
}

type AspectPreset = 'free' | '1:1' | '16:9' | '4:3' | '4:5';

interface NormalizedCrop {
  x: number; // 0..1
  y: number; // 0..1
  w: number; // 0..1
  h: number; // 0..1
}

const ASPECT_RATIOS: Record<AspectPreset, number | null> = {
  free: null,
  '1:1': 1,
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '4:5': 4 / 5,
};

function clampCrop(c: NormalizedCrop): NormalizedCrop {
  const w = Math.max(0.05, Math.min(1, c.w));
  const h = Math.max(0.05, Math.min(1, c.h));
  const x = Math.max(0, Math.min(1 - w, c.x));
  const y = Math.max(0, Math.min(1 - h, c.y));
  return { x, y, w, h };
}

export function ImageCanvasEditorWorkbench({ mode }: ImageCanvasEditorWorkbenchProps) {
  const formatId = useId();

  // --- Cropper single-image state ---
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropPreviewUrl, setCropPreviewUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [aspectPreset, setAspectPreset] = useState<AspectPreset>('free');
  const [cropBox, setCropBox] = useState<NormalizedCrop>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [cropFormat, setCropFormat] = useState<ImageOutputFormat | 'original'>('original');
  const [cropBusy, setCropBusy] = useState(false);
  const [cropError, setCropError] = useState<string | null>(null);
  const [cropResultUrl, setCropResultUrl] = useState<string | null>(null);
  const [cropResultBytes, setCropResultBytes] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    type: 'move' | 'se';
    startX: number;
    startY: number;
    initial: NormalizedCrop;
  } | null>(null);
  const cropUrlRegistryRef = useRef(new ObjectUrlRegistry());

  // --- Transform (Rotate & Flip) batch state ---
  const batch = useBatchProcessor<{ width: number; height: number }>('transformed-images.zip');
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [transformFormat, setTransformFormat] = useState<ImageOutputFormat | 'original'>('original');

  useEffect(() => {
    const registry = cropUrlRegistryRef.current;
    return () => registry.revokeAll();
  }, []);

  async function handleCropFileSelect(files: File[]) {
    const file = files[0];
    if (!file) return;
    setCropError(null);
    cropUrlRegistryRef.current.revoke(cropPreviewUrl);
    cropUrlRegistryRef.current.revoke(cropResultUrl);
    setCropResultUrl(null);
    setCropResultBytes(null);

    const url = cropUrlRegistryRef.current.create(file);
    setCropFile(file);
    setCropPreviewUrl(url);

    try {
      const bitmap = await createImageBitmap(file);
      try {
        setNaturalSize({ width: bitmap.width, height: bitmap.height });
        setCropBox({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
      } finally {
        bitmap.close();
      }
    } catch {
      setCropError('Unable to decode image dimensions.');
    }
  }

  function applyAspectPreset(preset: AspectPreset) {
    setAspectPreset(preset);
    const targetRatio = ASPECT_RATIOS[preset];
    if (!targetRatio || !naturalSize) return;

    const imgRatio = naturalSize.width / naturalSize.height;
    let w = 0.8;
    let h = (w * imgRatio) / targetRatio;
    if (h > 0.85) {
      h = 0.85;
      w = (h * targetRatio) / imgRatio;
    }
    setCropBox(clampCrop({ x: (1 - w) / 2, y: (1 - h) / 2, w, h }));
  }

  function onStagePointerDown(e: ReactPointerEvent, type: 'move' | 'se') {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type,
      startX: e.clientX,
      startY: e.clientY,
      initial: cropBox,
    };
  }

  function onStagePointerMove(e: ReactPointerEvent) {
    if (!dragRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (e.clientX - dragRef.current.startX) / rect.width;
    const dy = (e.clientY - dragRef.current.startY) / rect.height;
    const init = dragRef.current.initial;

    if (dragRef.current.type === 'move') {
      setCropBox(clampCrop({ ...init, x: init.x + dx, y: init.y + dy }));
      return;
    }

    let nextW = Math.max(0.08, Math.min(1 - init.x, init.w + dx));
    let nextH = Math.max(0.08, Math.min(1 - init.y, init.h + dy));
    const ratio = ASPECT_RATIOS[aspectPreset];
    if (ratio && naturalSize) {
      const imgRatio = naturalSize.width / naturalSize.height;
      nextH = (nextW * imgRatio) / ratio;
      if (init.y + nextH > 1) {
        nextH = 1 - init.y;
        nextW = (nextH * ratio) / imgRatio;
      }
    }
    setCropBox(clampCrop({ x: init.x, y: init.y, w: nextW, h: nextH }));
  }

  function onStagePointerUp() {
    dragRef.current = null;
  }

  const pixelCrop = useMemo(() => {
    if (!naturalSize) return null;
    return {
      x: Math.round(cropBox.x * naturalSize.width),
      y: Math.round(cropBox.y * naturalSize.height),
      width: Math.max(1, Math.round(cropBox.w * naturalSize.width)),
      height: Math.max(1, Math.round(cropBox.h * naturalSize.height)),
    };
  }, [cropBox, naturalSize]);

  async function handleExportCrop() {
    if (!cropFile || !pixelCrop || cropBusy) return;
    setCropBusy(true);
    setCropError(null);
    const caps = processingManager.getCapabilities();

    try {
      const resolvedFormat: ImageOutputFormat =
        cropFormat === 'original' ? inferImageOutputFormat(cropFile.type) : cropFormat;
      const inputBuffer = await cropFile.arrayBuffer();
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
          sourceMimeType: cropFile.type,
          options: {
            format: resolvedFormat,
            quality: 90,
            crop: pixelCrop,
            stripMetadata: true,
          },
          maxSafePixels: caps.maxSafeCanvasPixels,
        },
        { transfer: [inputBuffer] },
      );

      cropUrlRegistryRef.current.revoke(cropResultUrl);
      const outBlob = new Blob([result.buffer], { type: result.mimeType });
      const url = cropUrlRegistryRef.current.create(outBlob);
      setCropResultUrl(url);
      setCropResultBytes(outBlob.size);

      const ext = extensionForImageFormat(resolvedFormat);
      triggerBlobDownload(outBlob, replaceFileExtension(cropFile.name, `cropped.${ext}`));
    } catch (err) {
      setCropError(err instanceof Error ? err.message : 'Failed to crop image.');
    } finally {
      setCropBusy(false);
    }
  }

  async function handleTransformAll() {
    const caps = processingManager.getCapabilities();
    await batch.runAll(async (entry, signal) => {
      const resolvedFormat: ImageOutputFormat =
        transformFormat === 'original'
          ? inferImageOutputFormat(entry.file.type)
          : transformFormat;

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
          options: {
            format: resolvedFormat,
            quality: 90,
            rotateDegrees: rotateDeg,
            flipHorizontal: flipH,
            flipVertical: flipV,
            stripMetadata: true,
          },
          maxSafePixels: caps.maxSafeCanvasPixels,
        },
        { transfer: [inputBuffer], signal },
      );

      const ext = extensionForImageFormat(resolvedFormat);
      return {
        output: { width: result.width, height: result.height },
        outputBlob: new Blob([result.buffer], { type: result.mimeType }),
        outputName: replaceFileExtension(entry.file.name, ext),
      };
    }, 'Rotating & flipping images locally');
  }

  if (mode === 'crop') {
    return (
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={false}
          acceptedLabels={['JPG', 'PNG', 'WebP', 'AVIF']}
          maxRecommendedMB={30}
          disabled={cropBusy}
          helperText="Drag the crop box or corner handle directly over your image."
          onFilesSelected={handleCropFileSelect}
        />

        {cropError && (
          <NoticeBanner tone="error" title="Crop error">
            {cropError}
          </NoticeBanner>
        )}

        {cropPreviewUrl && naturalSize && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-panel overflow-hidden lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs">
                <span className="truncate font-medium text-[var(--text-primary)]">
                  {cropFile?.name}
                </span>
                {pixelCrop && (
                  <span className="mono-data text-[var(--text-secondary)]">
                    Crop: {pixelCrop.width}×{pixelCrop.height}px (x:{pixelCrop.x}, y:{pixelCrop.y})
                  </span>
                )}
              </div>

              <div className="flex min-h-[300px] items-center justify-center bg-[var(--bg-stage)] p-4">
                <div
                  ref={stageRef}
                  onPointerMove={onStagePointerMove}
                  onPointerUp={onStagePointerUp}
                  onPointerCancel={onStagePointerUp}
                  onLostPointerCapture={onStagePointerUp}
                  className="relative inline-block max-h-[460px] max-w-full select-none touch-none"
                >
                  <img
                    src={cropPreviewUrl}
                    alt="Crop stage"
                    draggable={false}
                    className="block max-h-[460px] w-auto max-w-full object-contain"
                  />

                  <div
                    role="region"
                    aria-label="Crop selection"
                    onPointerDown={(e) => onStagePointerDown(e, 'move')}
                    className="absolute cursor-move border-2 border-[var(--accent)] bg-[var(--accent)]/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                    style={{
                      left: `${cropBox.x * 100}%`,
                      top: `${cropBox.y * 100}%`,
                      width: `${cropBox.w * 100}%`,
                      height: `${cropBox.h * 100}%`,
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Resize crop area"
                      onPointerDown={(e) => onStagePointerDown(e, 'se')}
                      className="absolute -bottom-2.5 -right-2.5 h-6 w-6 cursor-nwse-resize rounded-full border-2 border-white bg-[var(--accent)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <aside className="surface-panel h-fit space-y-5 p-5 lg:col-span-4">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Crop Settings</h2>

              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">Aspect ratio</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(['free', '1:1', '16:9', '4:3', '4:5'] as const).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => applyAspectPreset(preset)}
                      aria-pressed={aspectPreset === preset}
                      className={`rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                        aspectPreset === preset
                          ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                          : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {preset === 'free' ? 'Free' : preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor={formatId}
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Output format
                </label>
                <select
                  id={formatId}
                  value={cropFormat}
                  onChange={(e) =>
                    setCropFormat(e.target.value as ImageOutputFormat | 'original')
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="original">Keep original</option>
                  <option value="png">PNG</option>
                  <option value="jpeg">JPEG</option>
                  <option value="webp">WebP</option>
                </select>
              </div>

              <button
                type="button"
                disabled={cropBusy}
                onClick={handleExportCrop}
                className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{cropBusy ? 'Cropping...' : 'Crop & Download'}</span>
              </button>

              {cropResultUrl && cropResultBytes !== null && (
                <NoticeBanner tone="success" title="Cropped image downloaded">
                  <span className="mono-data text-xs">
                    Output size: {(cropResultBytes / 1024).toFixed(1)} KB
                  </span>
                </NoticeBanner>
              )}
            </aside>
          </div>
        )}
      </div>
    );
  }

  const activeEntry = batch.entries.find((e) => e.id === batch.activeId) ?? batch.entries[0] ?? null;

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
        <NoticeBanner tone="error" title="Transform error">
          {batch.errorBanner}
        </NoticeBanner>
      )}

      {batch.entries.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-8">
            {activeEntry && (
              <div className="surface-panel overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs">
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    Live preview: {activeEntry.file.name}
                  </span>
                  <span className="mono-data text-[var(--text-secondary)]">
                    {rotateDeg}° {flipH ? '• Flip H' : ''} {flipV ? '• Flip V' : ''}
                  </span>
                </div>
                <div className="flex min-h-[260px] items-center justify-center overflow-hidden bg-[var(--bg-stage)] p-6">
                  <img
                    src={activeEntry.inputUrl}
                    alt={activeEntry.file.name}
                    className="max-h-[340px] w-auto max-w-full rounded-[var(--radius-sm)] object-contain transition-transform duration-150"
                    style={{
                      transform: `rotate(${rotateDeg}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`,
                    }}
                  />
                </div>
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
              Rotate & Flip Controls
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRotateDeg((d) => (((d + 270) % 360) as 0 | 90 | 180 | 270))}
                className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>90° Left</span>
              </button>
              <button
                type="button"
                onClick={() => setRotateDeg((d) => (((d + 90) % 360) as 0 | 90 | 180 | 270))}
                className="control-btn border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                <span>90° Right</span>
              </button>
              <button
                type="button"
                onClick={() => setFlipH((v) => !v)}
                aria-pressed={flipH}
                className={`control-btn border ${
                  flipH
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
                <span>Flip H</span>
              </button>
              <button
                type="button"
                onClick={() => setFlipV((v) => !v)}
                aria-pressed={flipV}
                className={`control-btn border ${
                  flipV
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                <FlipVertical2 className="h-4 w-4" aria-hidden="true" />
                <span>Flip V</span>
              </button>
            </div>

            <div>
              <label
                htmlFor={formatId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Output format
              </label>
              <select
                id={formatId}
                value={transformFormat}
                onChange={(e) =>
                  setTransformFormat(e.target.value as ImageOutputFormat | 'original')
                }
                className="mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="original">Keep original</option>
                <option value="jpeg">JPEG</option>
                <option value="png">PNG</option>
                <option value="webp">WebP</option>
              </select>
            </div>

            <button
              type="button"
              disabled={batch.isProcessing}
              onClick={handleTransformAll}
              className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{batch.isProcessing ? 'Processing...' : 'Apply & Export'}</span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
