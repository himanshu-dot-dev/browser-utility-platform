import type { BrowserCapabilities } from './types';

// Safari / iOS Canvas memory ceiling is ~16.7 million pixels (4096 x 4096)
const MOBILE_SAFE_CANVAS_PIXELS = 16_777_216;
const DESKTOP_SAFE_CANVAS_PIXELS = 67_108_864;

export function detectBrowserCapabilities(): BrowserCapabilities {
  const hasWindow = typeof window !== 'undefined';
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;

  const webAssembly = typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
  const webWorkers = typeof Worker === 'function';
  const offscreenCanvas =
    typeof OffscreenCanvas === 'function' &&
    (() => {
      try {
        return new OffscreenCanvas(1, 1).getContext('2d') !== null;
      } catch {
        return false;
      }
    })();
  const createImageBitmapSupport = typeof createImageBitmap === 'function';

  const ua = nav?.userAgent ?? '';
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const isNarrowViewport = hasWindow ? window.innerWidth < 768 : false;
  const isMobileLikely = isMobileUA || isNarrowViewport;

  const hardwareConcurrency = nav?.hardwareConcurrency ?? 2;
  const rawMemory = (nav as (Navigator & { deviceMemory?: number }) | undefined)?.deviceMemory;
  const deviceMemoryGB = typeof rawMemory === 'number' ? rawMemory : null;

  const lowMemory = deviceMemoryGB !== null && deviceMemoryGB <= 4;
  const recommendedMaxWorkers =
    isMobileLikely || lowMemory ? 1 : Math.min(Math.max(1, hardwareConcurrency - 1), 3);

  return {
    webAssembly,
    webWorkers,
    offscreenCanvas,
    createImageBitmap: createImageBitmapSupport,
    isMobileLikely,
    hardwareConcurrency,
    deviceMemoryGB,
    recommendedMaxWorkers,
    maxSafeCanvasPixels: isMobileLikely ? MOBILE_SAFE_CANVAS_PIXELS : DESKTOP_SAFE_CANVAS_PIXELS,
  };
}

export function validateCanvasDimensions(
  width: number,
  height: number,
  maxSafePixels: number,
): { ok: true } | { ok: false; reason: string } {
  if (width <= 0 || height <= 0) {
    return { ok: false, reason: 'Image dimensions must be greater than zero.' };
  }
  const pixels = width * height;
  if (pixels > maxSafePixels) {
    const mp = (pixels / 1_000_000).toFixed(1);
    const maxMp = (maxSafePixels / 1_000_000).toFixed(1);
    return {
      ok: false,
      reason: `Image pixel area (${mp} MP) exceeds safe browser canvas memory (${maxMp} MP). Resize or downscale first.`,
    };
  }
  return { ok: true };
}
