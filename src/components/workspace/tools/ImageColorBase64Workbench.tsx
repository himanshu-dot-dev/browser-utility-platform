import { useEffect, useId, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { triggerBlobDownload } from '@/engine/clientHelpers';
import { formatByteSize } from '../BatchQueue';
import { FileDropzone } from '../FileDropzone';
import { NoticeBanner } from '../NoticeBanner';

interface SwatchItem {
  readonly hex: string;
  readonly rgb: string;
  readonly sharePct: number;
}

function toHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
  );
}

async function sampleImagePalette(file: File): Promise<{ url: string; swatches: SwatchItem[] }> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image for color extraction.'));
    el.src = url;
  });

  const sampleSize = 96;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas unavailable.');
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);

  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
  let totalVisible = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    totalVisible += 1;
    // Quantize to 24-level RGB buckets to group close shades
    const qr = Math.round(data[i] / 24) * 24;
    const qg = Math.round(data[i + 1] / 24) * 24;
    const qb = Math.round(data[i + 2] / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.r += data[i];
      prev.g += data[i + 1];
      prev.b += data[i + 2];
      prev.count += 1;
    } else {
      buckets.set(key, { r: data[i], g: data[i + 1], b: data[i + 2], count: 1 });
    }
  }

  const sorted = [...buckets.values()].sort((a, b) => b.count - a.count);
  const picked: Array<{ r: number; g: number; b: number; count: number }> = [];

  for (const cand of sorted) {
    const cr = cand.r / cand.count;
    const cg = cand.g / cand.count;
    const cb = cand.b / cand.count;
    const tooClose = picked.some(
      (p) => Math.hypot(p.r - cr, p.g - cg, p.b - cb) < 42,
    );
    if (!tooClose) {
      picked.push({ r: cr, g: cg, b: cb, count: cand.count });
      if (picked.length >= 8) break;
    }
  }

  const swatches: SwatchItem[] = picked.map((p) => {
    const r = Math.round(p.r);
    const g = Math.round(p.g);
    const b = Math.round(p.b);
    return {
      hex: toHex(r, g, b),
      rgb: `rgb(${r}, ${g}, ${b})`,
      sharePct: totalVisible > 0 ? Math.max(1, Math.round((p.count / totalVisible) * 100)) : 0,
    };
  });

  return { url, swatches };
}

export function ImageColorBase64Workbench({ mode }: { mode: 'colors' | 'base64' }) {
  const outputFmtId = useId();
  const base64InputId = useId();

  // Palette mode
  const [paletteUrl, setPaletteUrl] = useState<string | null>(null);
  const [paletteName, setPaletteName] = useState('');
  const [swatches, setSwatches] = useState<SwatchItem[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Base64 mode
  const [b64Tab, setB64Tab] = useState<'encode' | 'decode'>('encode');
  const [b64Format, setB64Format] = useState<'data-uri' | 'raw' | 'css'>('data-uri');
  const [encodedDataUri, setEncodedDataUri] = useState('');
  const [encodedFileName, setEncodedFileName] = useState('');
  const [encodedFileBytes, setEncodedFileBytes] = useState(0);
  const [decodeText, setDecodeText] = useState('');
  const [decodedUrl, setDecodedUrl] = useState<string | null>(null);
  const [decodedMime, setDecodedMime] = useState('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (paletteUrl) URL.revokeObjectURL(paletteUrl);
      if (decodedUrl) URL.revokeObjectURL(decodedUrl);
    };
  }, [paletteUrl, decodedUrl]);

  async function copyValue(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
  }

  async function handleSelectColorFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const res = await sampleImagePalette(file);
      if (paletteUrl) URL.revokeObjectURL(paletteUrl);
      setPaletteUrl(res.url);
      setPaletteName(file.name);
      setSwatches(res.swatches);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract image colors.');
    }
  }

  function handleSelectEncodeFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setEncodedDataUri(String(reader.result ?? ''));
      setEncodedFileName(file.name);
      setEncodedFileBytes(file.size);
    };
    reader.onerror = () => setError('Could not read file into Base64.');
    reader.readAsDataURL(file);
  }

  function handleDecodeBase64(raw: string) {
    setDecodeText(raw);
    setError(null);
    if (decodedUrl) {
      URL.revokeObjectURL(decodedUrl);
      setDecodedUrl(null);
    }
    const trimmed = raw.trim();
    if (!trimmed) return;

    try {
      let mime = 'image/png';
      let base64Body = trimmed;
      const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/i.exec(trimmed);
      if (match) {
        mime = match[1].toLowerCase();
        base64Body = match[2];
      }
      const binary = atob(base64Body.replace(/\s+/g, ''));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: mime });
      setDecodedMime(mime);
      setDecodedUrl(URL.createObjectURL(blob));
    } catch {
      setError('Invalid Base64 image string. Paste a valid Base64 string or data:image/... URI.');
    }
  }

  if (mode === 'colors') {
    const cssVars = swatches.map((s, idx) => `--color-${idx + 1}: ${s.hex};`).join('\n');
    return (
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,image/svg+xml,.svg"
          multiple={false}
          acceptedLabels={['JPG', 'PNG', 'WebP', 'SVG']}
          maxRecommendedMB={25}
          helperText="Drop any photo, logo, or screenshot to pull dominant HEX & RGB swatches locally."
          onFilesSelected={handleSelectColorFile}
        />

        {error && (
          <NoticeBanner tone="error" title="Extraction error">
            {error}
          </NoticeBanner>
        )}

        {paletteUrl && swatches.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-panel p-5 lg:col-span-5">
              <p className="mb-3 truncate text-sm font-semibold text-[var(--text-primary)]">
                {paletteName}
              </p>
              <div className="alpha-checker-box flex min-h-[240px] items-center justify-center p-4">
                <img
                  src={paletteUrl}
                  alt={paletteName}
                  className="max-h-[300px] w-auto max-w-full rounded-[6px] object-contain"
                />
              </div>
            </div>

            <div className="surface-panel space-y-4 p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Dominant Colors ({swatches.length})
                </h2>
                <button
                  type="button"
                  onClick={() => void copyValue('css-all', cssVars)}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  {copiedKey === 'css-all' ? (
                    <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'css-all' ? 'Copied CSS!' : 'Copy CSS Variables'}</span>
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {swatches.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => void copyValue(swatch.hex, swatch.hex)}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 text-left transition-colors hover:border-[var(--accent)]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-10 w-10 shrink-0 rounded-[7px] border border-[var(--border-default)]"
                        style={{ backgroundColor: swatch.hex }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="mono-data text-sm font-semibold text-[var(--text-primary)]">
                          {swatch.hex}
                        </p>
                        <p className="mono-data text-[11.5px] text-[var(--text-muted)]">
                          {swatch.rgb}
                        </p>
                      </div>
                    </div>
                    <span className="mono-data text-xs font-medium text-[var(--accent-text)]">
                      {copiedKey === swatch.hex ? 'Copied!' : 'Copy'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const formattedOutput = !encodedDataUri
    ? ''
    : b64Format === 'data-uri'
      ? encodedDataUri
      : b64Format === 'css'
        ? `background-image: url("${encodedDataUri}");`
        : encodedDataUri.replace(/^data:[^;]+;base64,/, '');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setB64Tab('encode')}
          aria-pressed={b64Tab === 'encode'}
          className={`control-btn border ${
            b64Tab === 'encode'
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
              : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          Image → Base64
        </button>
        <button
          type="button"
          onClick={() => setB64Tab('decode')}
          aria-pressed={b64Tab === 'decode'}
          className={`control-btn border ${
            b64Tab === 'decode'
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent-text)]'
              : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          Base64 → Image
        </button>
      </div>

      {error && (
        <NoticeBanner tone="error" title="Base64 error">
          {error}
        </NoticeBanner>
      )}

      {b64Tab === 'encode' ? (
        <div className="space-y-5">
          <FileDropzone
            accept="image/*"
            multiple={false}
            acceptedLabels={['PNG', 'JPG', 'WebP', 'SVG', 'GIF']}
            maxRecommendedMB={10}
            helperText="Drop an image (best for small icons or inline assets) to generate Base64 output."
            onFilesSelected={handleSelectEncodeFile}
          />

          {encodedDataUri && (
            <div className="surface-panel space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{encodedFileName}</p>
                  <p className="mono-data text-xs text-[var(--text-muted)]">
                    Original: {formatByteSize(encodedFileBytes)} · String length: {formattedOutput.length.toLocaleString()} chars
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor={outputFmtId} className="sr-only">
                    Base64 output format
                  </label>
                  <select
                    id={outputFmtId}
                    value={b64Format}
                    onChange={(e) => setB64Format(e.target.value as 'data-uri' | 'raw' | 'css')}
                    className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value="data-uri">Data URI (data:image/...)</option>
                    <option value="raw">Raw Base64 only</option>
                    <option value="css">CSS background url()</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void copyValue('b64-out', formattedOutput)}
                    className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
                  >
                    {copiedKey === 'b64-out' ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'b64-out' ? 'Copied!' : 'Copy String'}</span>
                  </button>
                </div>
              </div>

              <textarea
                readOnly
                value={formattedOutput}
                rows={7}
                className="mono-data w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-primary)]"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="surface-panel space-y-4 p-5">
          <div>
            <label htmlFor={base64InputId} className="block text-xs font-semibold text-[var(--text-primary)]">
              Paste Base64 or Data URI string
            </label>
            <textarea
              id={base64InputId}
              rows={6}
              value={decodeText}
              onChange={(e) => handleDecodeBase64(e.target.value)}
              placeholder="data:image/png;base64,iVBORw0KGgo..."
              className="mono-data mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-primary)]"
            />
          </div>

          {decodedUrl && (
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="mono-data text-xs text-[var(--text-secondary)]">
                  Detected MIME: {decodedMime}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const blob = await (await fetch(decodedUrl)).blob();
                    const ext = decodedMime.includes('svg')
                      ? 'svg'
                      : decodedMime.split('/')[1] || 'png';
                    triggerBlobDownload(blob, `decoded-image.${ext}`);
                  }}
                  className="control-btn bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Image</span>
                </button>
              </div>

              <div className="alpha-checker-box flex min-h-[200px] items-center justify-center p-4">
                <img
                  src={decodedUrl}
                  alt="Decoded Base64 preview"
                  className="max-h-[280px] w-auto max-w-full object-contain"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
