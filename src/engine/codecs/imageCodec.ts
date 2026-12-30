import type {
  ImageOutputFormat,
  ImageProcessResult,
  ImageTransformOptions,
  ImageWatermarkOptions,
} from '../types';
import { validateCanvasDimensions } from '../capabilities';

const MIME_BY_FORMAT: Record<ImageOutputFormat, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
};

function computeTargetDimensions(
  srcWidth: number,
  srcHeight: number,
  options: ImageTransformOptions,
): { width: number; height: number } {
  const maxW = options.maxWidth && options.maxWidth > 0 ? options.maxWidth : srcWidth;
  const maxH = options.maxHeight && options.maxHeight > 0 ? options.maxHeight : srcHeight;

  if (options.maintainAspect === false) {
    return { width: Math.round(maxW), height: Math.round(maxH) };
  }

  const ratio = Math.min(maxW / srcWidth, maxH / srcHeight, 1);
  if (options.maxWidth && !options.maxHeight) {
    const scale = options.maxWidth / srcWidth;
    return {
      width: Math.max(1, Math.round(options.maxWidth)),
      height: Math.max(1, Math.round(srcHeight * scale)),
    };
  }
  if (options.maxHeight && !options.maxWidth) {
    const scale = options.maxHeight / srcHeight;
    return {
      width: Math.max(1, Math.round(srcWidth * scale)),
      height: Math.max(1, Math.round(options.maxHeight)),
    };
  }

  return {
    width: Math.max(1, Math.round(srcWidth * ratio)),
    height: Math.max(1, Math.round(srcHeight * ratio)),
  };
}

async function encodeImageData(
  imageData: ImageData,
  format: ImageOutputFormat,
  quality: number,
): Promise<ArrayBuffer> {
  const clampedQuality = Math.max(1, Math.min(100, Math.round(quality)));

  switch (format) {
    case 'jpeg': {
      const { default: encodeJpeg } = await import('@jsquash/jpeg/encode.js');
      return encodeJpeg(imageData, { quality: clampedQuality });
    }
    case 'webp': {
      const { default: encodeWebp } = await import('@jsquash/webp/encode.js');
      return encodeWebp(imageData, { quality: clampedQuality });
    }
    case 'avif': {
      const { default: encodeAvif } = await import('@jsquash/avif/encode.js');
      return encodeAvif(imageData, { quality: clampedQuality });
    }
    case 'png': {
      const { default: encodePng } = await import('@jsquash/png/encode.js');
      return encodePng(imageData);
    }
  }
}

/**
 * Decodes, crops, rotates/flips, resizes, and encodes an image inside a Web Worker
 * using OffscreenCanvas + single-threaded @jsquash/* WASM encoders.
 */
export async function processImageInWorker(
  inputBuffer: ArrayBuffer,
  sourceMimeType: string,
  options: ImageTransformOptions,
  maxSafePixels: number,
): Promise<ImageProcessResult> {
  if (typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function') {
    throw new Error('OffscreenCanvas or createImageBitmap is unavailable in this browser worker.');
  }

  const inputBlob = new Blob([inputBuffer], { type: sourceMimeType || 'application/octet-stream' });
  const bitmap = await createImageBitmap(inputBlob);

  try {
    const cropX = options.crop ? Math.max(0, Math.floor(options.crop.x)) : 0;
    const cropY = options.crop ? Math.max(0, Math.floor(options.crop.y)) : 0;
    const cropW = options.crop
      ? Math.min(bitmap.width - cropX, Math.max(1, Math.floor(options.crop.width)))
      : bitmap.width;
    const cropH = options.crop
      ? Math.min(bitmap.height - cropY, Math.max(1, Math.floor(options.crop.height)))
      : bitmap.height;

    const rotate = options.rotateDegrees ?? 0;
    const swapAxes = rotate === 90 || rotate === 270;
    const rotatedW = swapAxes ? cropH : cropW;
    const rotatedH = swapAxes ? cropW : cropH;

    const target = computeTargetDimensions(rotatedW, rotatedH, options);
    const dimCheck = validateCanvasDimensions(target.width, target.height, maxSafePixels);
    if (!dimCheck.ok) {
      throw new Error(dimCheck.reason);
    }

    const canvas = new OffscreenCanvas(target.width, target.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Failed to initialize 2D OffscreenCanvas context.');
    }

    if (options.format === 'jpeg' || options.backgroundColor) {
      ctx.fillStyle = options.backgroundColor ?? '#ffffff';
      ctx.fillRect(0, 0, target.width, target.height);
    }

    ctx.save();
    ctx.translate(target.width / 2, target.height / 2);
    if (rotate !== 0) {
      ctx.rotate((rotate * Math.PI) / 180);
    }
    ctx.scale(options.flipHorizontal ? -1 : 1, options.flipVertical ? -1 : 1);

    const drawW = swapAxes ? target.height : target.width;
    const drawH = swapAxes ? target.width : target.height;
    ctx.drawImage(bitmap, cropX, cropY, cropW, cropH, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    const imageData = ctx.getImageData(0, 0, target.width, target.height);
    const outputBuffer = await encodeImageData(imageData, options.format, options.quality);

    return {
      buffer: outputBuffer,
      mimeType: MIME_BY_FORMAT[options.format],
      width: target.width,
      height: target.height,
      byteLength: outputBuffer.byteLength,
    };
  } finally {
    bitmap.close();
  }
}

/**
 * Stamps a text watermark onto an image inside an OffscreenCanvas worker and re-encodes it.
 */
export async function watermarkImageInWorker(
  inputBuffer: ArrayBuffer,
  sourceMimeType: string,
  options: ImageWatermarkOptions,
  maxSafePixels: number,
): Promise<ImageProcessResult> {
  if (typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function') {
    throw new Error('OffscreenCanvas or createImageBitmap is unavailable in this browser worker.');
  }

  const label = options.text.trim();
  if (!label) {
    throw new Error('Enter watermark text before processing.');
  }

  const inputBlob = new Blob([inputBuffer], { type: sourceMimeType || 'application/octet-stream' });
  const bitmap = await createImageBitmap(inputBlob);

  try {
    const dimCheck = validateCanvasDimensions(bitmap.width, bitmap.height, maxSafePixels);
    if (!dimCheck.ok) {
      throw new Error(dimCheck.reason);
    }

    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Failed to initialize 2D OffscreenCanvas context.');
    }

    if (options.format === 'jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, bitmap.width, bitmap.height);
    }
    ctx.drawImage(bitmap, 0, 0);

    const minDim = Math.min(bitmap.width, bitmap.height);
    const fontPx = Math.max(14, Math.round((minDim * options.fontScale) / 100));
    const pad = Math.max(16, Math.round(minDim * 0.04));

    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, options.opacity));
    ctx.font = `600 ${fontPx}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillStyle = options.color || '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = Math.max(2, Math.round(fontPx * 0.14));

    if (options.position === 'tiled') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const stepX = Math.max(fontPx * 5, Math.round(ctx.measureText(label).width * 1.45));
      const stepY = Math.max(fontPx * 3, Math.round(fontPx * 3.5));
      ctx.translate(bitmap.width / 2, bitmap.height / 2);
      ctx.rotate((-30 * Math.PI) / 180);
      const bound = Math.hypot(bitmap.width, bitmap.height);
      for (let y = -bound; y <= bound; y += stepY) {
        for (let x = -bound; x <= bound; x += stepX) {
          ctx.fillText(label, x, y);
        }
      }
    } else if (options.position === 'center') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bitmap.width / 2, bitmap.height / 2);
    } else {
      const isRight = options.position.endsWith('right');
      const isBottom = options.position.startsWith('bottom');
      ctx.textAlign = isRight ? 'right' : 'left';
      ctx.textBaseline = isBottom ? 'bottom' : 'top';
      const x = isRight ? bitmap.width - pad : pad;
      const y = isBottom ? bitmap.height - pad : pad;
      ctx.fillText(label, x, y);
    }
    ctx.restore();

    const imageData = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    const outputBuffer = await encodeImageData(imageData, options.format, options.quality);

    return {
      buffer: outputBuffer,
      mimeType: MIME_BY_FORMAT[options.format],
      width: bitmap.width,
      height: bitmap.height,
      byteLength: outputBuffer.byteLength,
    };
  } finally {
    bitmap.close();
  }
}

/**
 * Packages PNG frames into a standard multi-resolution .ico binary (PNG-in-ICO).
 */
export function buildIcoFromPngBuffers(
  frames: readonly { readonly size: number; readonly data: Uint8Array }[],
): ArrayBuffer {
  const count = frames.length;
  const headerSize = 6 + count * 16;
  const totalDataSize = frames.reduce((sum, f) => sum + f.data.byteLength, 0);
  const out = new Uint8Array(headerSize + totalDataSize);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = ICO
  view.setUint16(4, count, true);

  let dataOffset = headerSize;
  frames.forEach((frame, idx) => {
    const dirOffset = 6 + idx * 16;
    const dimByte = frame.size >= 256 ? 0 : frame.size;
    out[dirOffset] = dimByte;
    out[dirOffset + 1] = dimByte;
    out[dirOffset + 2] = 0; // palette
    out[dirOffset + 3] = 0; // reserved
    view.setUint16(dirOffset + 4, 1, true); // color planes
    view.setUint16(dirOffset + 6, 32, true); // bits per pixel
    view.setUint32(dirOffset + 8, frame.data.byteLength, true);
    view.setUint32(dirOffset + 12, dataOffset, true);
    out.set(frame.data, dataOffset);
    dataOffset += frame.data.byteLength;
  });

  return out.buffer;
}

/**
 * Generates crisp square PNGs for standard web/app icon sizes plus a combined favicon.ico.
 */
export async function generateFaviconAssetsInWorker(
  inputBuffer: ArrayBuffer,
  sourceMimeType: string,
  options: { readonly paddingPercent?: number; readonly backgroundHex?: string },
): Promise<{
  readonly icoBuffer: ArrayBuffer;
  readonly pngs: ReadonlyArray<{ readonly size: number; readonly buffer: ArrayBuffer }>;
}> {
  if (typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function') {
    throw new Error('OffscreenCanvas or createImageBitmap is unavailable in this browser worker.');
  }

  const sizes = [16, 32, 48, 180, 192, 512] as const;
  const inputBlob = new Blob([inputBuffer], { type: sourceMimeType || 'application/octet-stream' });
  const bitmap = await createImageBitmap(inputBlob);
  const padRatio = Math.max(0, Math.min(25, options.paddingPercent ?? 0)) / 100;

  try {
    const pngs: Array<{ readonly size: number; readonly buffer: ArrayBuffer }> = [];
    for (const size of sizes) {
      const canvas = new OffscreenCanvas(size, size);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Failed to initialize icon canvas.');

      if (options.backgroundHex) {
        ctx.fillStyle = options.backgroundHex;
        ctx.fillRect(0, 0, size, size);
      }

      const inset = Math.round(size * padRatio);
      const inner = Math.max(1, size - inset * 2);
      const scale = Math.min(inner / bitmap.width, inner / bitmap.height);
      const drawW = bitmap.width * scale;
      const drawH = bitmap.height * scale;
      ctx.drawImage(bitmap, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);

      const imageData = ctx.getImageData(0, 0, size, size);
      const buffer = await encodeImageData(imageData, 'png', 100);
      pngs.push({ size, buffer });
    }

    const icoFrames = pngs
      .filter((entry) => entry.size <= 48)
      .map((entry) => ({ size: entry.size, data: new Uint8Array(entry.buffer) }));
    const icoBuffer = buildIcoFromPngBuffers(icoFrames);

    return { icoBuffer, pngs };
  } finally {
    bitmap.close();
  }
}
