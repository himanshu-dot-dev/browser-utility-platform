import type { ImageOutputFormat, ImageProcessResult, ImageTransformOptions } from '../types';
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
