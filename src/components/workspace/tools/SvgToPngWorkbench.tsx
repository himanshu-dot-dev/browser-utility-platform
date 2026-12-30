import { useId, useState } from 'react';
import { Play } from 'lucide-react';
import { replaceFileExtension } from '@/engine/clientHelpers';
import { validateCanvasDimensions } from '@/engine/capabilities';
import { processingManager } from '@/engine/ProcessingManager';
import { BatchQueue } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';
import { ProgressPanel } from '../ProgressPanel';
import { useBatchProcessor } from '../useBatchProcessor';

function parseSvgIntrinsicDimensions(svgText: string): { width: number; height: number } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  if (!svg || doc.querySelector('parsererror')) {
    throw new Error('Invalid SVG file.');
  }

  const widthAttr = Number.parseFloat(svg.getAttribute('width') ?? '');
  const heightAttr = Number.parseFloat(svg.getAttribute('height') ?? '');
  if (Number.isFinite(widthAttr) && widthAttr > 0 && Number.isFinite(heightAttr) && heightAttr > 0) {
    return { width: widthAttr, height: heightAttr };
  }

  const viewBox = svg.getAttribute('viewBox');
  if (viewBox) {
    const parts = viewBox
      .trim()
      .split(/[\s,]+/)
      .map(Number.parseFloat);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { width: parts[2], height: parts[3] };
    }
  }

  return { width: 512, height: 512 };
}

async function rasterizeSvgToPng(
  svgFile: File,
  scale: number,
  customWidth: number | undefined,
  transparentBg: boolean,
  bgColor: string,
  maxSafePixels: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const svgText = await svgFile.text();
  const baseDims = parseSvgIntrinsicDimensions(svgText);

  const targetWidth =
    customWidth && customWidth > 0
      ? Math.round(customWidth)
      : Math.max(1, Math.round(baseDims.width * scale));
  const targetHeight = Math.max(
    1,
    Math.round((targetWidth / baseDims.width) * baseDims.height),
  );

  const check = validateCanvasDimensions(targetWidth, targetHeight, maxSafePixels);
  if (!check.ok) {
    throw new Error(check.reason);
  }

  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Failed to render SVG. External linked images may be blocked by CORS.'));
      el.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable.');

    if (!transparentBg) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG output.'));
      }, 'image/png');
    });

    return { blob: pngBlob, width: targetWidth, height: targetHeight };
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

export function SvgToPngWorkbench() {
  const customWidthId = useId();
  const bgId = useId();

  const batch = useBatchProcessor<{ width: number; height: number }>('svg-to-png.zip');
  const [scale, setScale] = useState<1 | 2 | 4>(2);
  const [customWidth, setCustomWidth] = useState<string>('');
  const [transparentBg, setTransparentBg] = useState(true);
  const [bgColor, setBgColor] = useState('#ffffff');

  async function handleConvertAll() {
    const caps = processingManager.getCapabilities();
    const parsedW = Number.parseInt(customWidth, 10);
    const widthOverride = Number.isFinite(parsedW) && parsedW > 0 ? parsedW : undefined;

    await batch.runAll(async (entry) => {
      const rendered = await rasterizeSvgToPng(
        entry.file,
        scale,
        widthOverride,
        transparentBg,
        bgColor,
        caps.maxSafeCanvasPixels,
      );

      return {
        output: { width: rendered.width, height: rendered.height },
        outputBlob: rendered.blob,
        outputName: replaceFileExtension(entry.file.name, 'png'),
      };
    }, 'Rasterizing SVG files to PNG locally');
  }

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/svg+xml,.svg"
        acceptedLabels={['SVG']}
        maxRecommendedMB={10}
        disabled={batch.isProcessing}
        helperText="Renders vector SVG files directly to crisp PNG images inside your browser."
        onFilesSelected={batch.addFiles}
      />

      {batch.errorBanner && (
        <NoticeBanner tone="error" title="SVG conversion error">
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
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">PNG Export Settings</h2>

            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">Resolution scale</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {([1, 2, 4] as const).map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => {
                      setScale(factor);
                      setCustomWidth('');
                    }}
                    aria-pressed={scale === factor && !customWidth}
                    className={`control-btn border ${
                      scale === factor && !customWidth
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {factor}x
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor={customWidthId}
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Or exact width (px)
              </label>
              <input
                id={customWidthId}
                type="number"
                min={1}
                placeholder="Use scale multiplier"
                value={customWidth}
                onChange={(e) => setCustomWidth(e.target.value)}
                className="mono-data mt-1.5 min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="space-y-2.5">
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={transparentBg}
                  onChange={(e) => setTransparentBg(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Transparent background</span>
              </label>

              {!transparentBg && (
                <div className="flex items-center gap-2">
                  <label htmlFor={bgId} className="text-xs text-[var(--text-secondary)]">
                    Fill color:
                  </label>
                  <input
                    id={bgId}
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={batch.isProcessing}
              onClick={handleConvertAll}
              className="control-btn w-full bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{batch.isProcessing ? 'Rendering...' : 'Convert to PNG'}</span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
