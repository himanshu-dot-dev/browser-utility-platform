import { degrees, PageSizes, PDFDocument, rgb, StandardFonts } from '@cantoo/pdf-lib';
import type { PdfPageNumberOptions, PdfWatermarkOptions } from '../types';

export interface PdfInspectSummary {
  readonly pageCount: number;
  readonly isEncrypted: boolean;
}

export interface PdfPageOperation {
  readonly sourcePageIndex: number; // 0-based
  readonly rotationDegrees?: 0 | 90 | 180 | 270;
}

export interface ImageToPdfEntry {
  readonly buffer: ArrayBuffer;
  readonly mimeType: 'image/jpeg' | 'image/png';
}

export type PdfPagePreset = 'fit' | 'a4' | 'letter';

function copyToFreshBuffer(bytes: Uint8Array): ArrayBuffer {
  const out = new Uint8Array(bytes.byteLength);
  out.set(bytes);
  return out.buffer;
}

/**
 * Parses human page range syntax like "1-3, 5, 8-10" into sorted, unique 0-based indices.
 */
export function parsePageRangeExpression(expression: string, totalPages: number): number[] {
  const cleaned = expression.trim();
  if (!cleaned) {
    throw new Error('Enter at least one page number or range (for example: 1-3, 5).');
  }

  const indices = new Set<number>();
  const parts = cleaned.split(',');

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;

    if (part.includes('-')) {
      const bounds = part.split('-').map((s) => s.trim());
      if (bounds.length !== 2 || !/^\d+$/.test(bounds[0]) || !/^\d+$/.test(bounds[1])) {
        throw new Error(`Invalid page range "${part}". Use format like 2-5.`);
      }
      const start = Number.parseInt(bounds[0], 10);
      const end = Number.parseInt(bounds[1], 10);
      if (start < 1 || end < start || end > totalPages) {
        throw new Error(`Page range "${part}" is out of bounds (1-${totalPages}).`);
      }
      for (let p = start; p <= end; p++) {
        indices.add(p - 1);
      }
    } else {
      if (!/^\d+$/.test(part)) {
        throw new Error(`Invalid page number "${part}".`);
      }
      const pageNum = Number.parseInt(part, 10);
      if (pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page ${pageNum} is out of bounds (1-${totalPages}).`);
      }
      indices.add(pageNum - 1);
    }
  }

  if (indices.size === 0) {
    throw new Error('No valid pages matched that range.');
  }

  return Array.from(indices).sort((a, b) => a - b);
}

export async function inspectPdf(buffer: ArrayBuffer): Promise<PdfInspectSummary> {
  try {
    const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
    return { pageCount: doc.getPageCount(), isEncrypted: doc.isEncrypted };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/encrypt|password/i.test(msg)) {
      const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      return { pageCount: doc.getPageCount(), isEncrypted: true };
    }
    throw err;
  }
}

export async function mergePdfs(buffers: readonly ArrayBuffer[]): Promise<ArrayBuffer> {
  if (buffers.length < 2) {
    throw new Error('Select at least two PDF files to merge.');
  }

  const merged = await PDFDocument.create();
  for (let i = 0; i < buffers.length; i++) {
    const src = await PDFDocument.load(buffers[i], { ignoreEncryption: false });
    const copied = await merged.copyPages(src, src.getPageIndices());
    for (const page of copied) {
      merged.addPage(page);
    }
  }

  return copyToFreshBuffer(await merged.save());
}

export async function extractPdfPages(
  buffer: ArrayBuffer,
  pageIndices: readonly number[],
): Promise<ArrayBuffer> {
  const src = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, [...pageIndices]);
  for (const page of copied) {
    out.addPage(page);
  }
  return copyToFreshBuffer(await out.save());
}

export async function splitPdfToSinglePages(buffer: ArrayBuffer): Promise<ArrayBuffer[]> {
  const src = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const total = src.getPageCount();
  const outputs: ArrayBuffer[] = [];

  for (let idx = 0; idx < total; idx++) {
    const single = await PDFDocument.create();
    const [copied] = await single.copyPages(src, [idx]);
    single.addPage(copied);
    outputs.push(copyToFreshBuffer(await single.save()));
  }

  return outputs;
}

export async function organizePdfPages(
  buffer: ArrayBuffer,
  operations: readonly PdfPageOperation[],
): Promise<ArrayBuffer> {
  if (operations.length === 0) {
    throw new Error('At least one page must remain in the output PDF.');
  }

  const src = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(
    src,
    operations.map((op) => op.sourcePageIndex),
  );

  copied.forEach((page, idx) => {
    const extraRotation = operations[idx].rotationDegrees ?? 0;
    if (extraRotation !== 0) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + extraRotation) % 360));
    }
    out.addPage(page);
  });

  return copyToFreshBuffer(await out.save());
}

export async function imagesToPdf(
  images: readonly ImageToPdfEntry[],
  options: {
    readonly preset: PdfPagePreset;
    readonly marginPt?: number;
  },
): Promise<ArrayBuffer> {
  if (images.length === 0) {
    throw new Error('Add at least one image to build a PDF.');
  }

  const doc = await PDFDocument.create();
  const margin = Math.max(0, options.marginPt ?? 24);

  for (const item of images) {
    const embedded =
      item.mimeType === 'image/png'
        ? await doc.embedPng(item.buffer)
        : await doc.embedJpg(item.buffer);

    const imgW = embedded.width;
    const imgH = embedded.height;

    if (options.preset === 'fit') {
      const page = doc.addPage([imgW + margin * 2, imgH + margin * 2]);
      page.drawImage(embedded, { x: margin, y: margin, width: imgW, height: imgH });
      continue;
    }

    const baseSize = options.preset === 'a4' ? PageSizes.A4 : PageSizes.Letter;
    const isLandscapeImage = imgW > imgH;
    const pageW = isLandscapeImage ? baseSize[1] : baseSize[0];
    const pageH = isLandscapeImage ? baseSize[0] : baseSize[1];
    const availW = Math.max(10, pageW - margin * 2);
    const availH = Math.max(10, pageH - margin * 2);
    const scale = Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;

    const page = doc.addPage([pageW, pageH]);
    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return copyToFreshBuffer(await doc.save());
}

export async function protectPdfWithPassword(
  buffer: ArrayBuffer,
  userPassword: string,
  ownerPassword?: string,
): Promise<ArrayBuffer> {
  if (!userPassword) {
    throw new Error('Enter a password to protect the PDF.');
  }

  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  doc.encrypt({
    userPassword,
    ownerPassword: ownerPassword || userPassword,
    algorithm: 'AES-256',
    permissions: {
      printing: 'highResolution',
      copying: true,
      modifying: false,
      annotating: true,
      fillingForms: true,
      contentAccessibility: true,
      documentAssembly: false,
    },
  });

  return copyToFreshBuffer(await doc.save({ useObjectStreams: false }));
}

export async function unlockPdfWithKnownPassword(
  buffer: ArrayBuffer,
  password: string,
): Promise<ArrayBuffer> {
  if (!password) {
    throw new Error('Enter the current PDF password to unlock it.');
  }

  const doc = await PDFDocument.load(buffer, { password });
  return copyToFreshBuffer(await doc.save());
}

function parseHexToPdfRgb(hex: string) {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return rgb(0.4, 0.4, 0.45);
  }
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

export async function watermarkPdfPages(
  buffer: ArrayBuffer,
  options: PdfWatermarkOptions,
): Promise<ArrayBuffer> {
  const label = options.text.trim();
  if (!label) {
    throw new Error('Enter watermark text to stamp onto PDF pages.');
  }

  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const color = parseHexToPdfRgb(options.colorHex);
  const size = Math.max(12, Math.min(120, options.fontSize));
  const opacity = Math.max(0.05, Math.min(0.95, options.opacity));
  const rad = (options.angleDegrees * Math.PI) / 180;

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(label, size);
    const textHeight = font.heightAtSize(size);
    // Center rotated text cleanly around page midpoint
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const x = width / 2 - (textWidth / 2) * cos + (textHeight / 2) * sin;
    const y = height / 2 - (textWidth / 2) * sin - (textHeight / 2) * cos;

    page.drawText(label, {
      x,
      y,
      size,
      font,
      color,
      opacity,
      rotate: degrees(options.angleDegrees),
    });
  }

  return copyToFreshBuffer(await doc.save());
}

export async function addPdfPageNumbers(
  buffer: ArrayBuffer,
  options: PdfPageNumberOptions,
): Promise<ArrayBuffer> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const totalPages = pages.length;
  const fontSize = Math.max(8, Math.min(28, options.fontSize));
  const margin = 28;

  pages.forEach((page, idx) => {
    if (options.skipFirstPage && idx === 0) return;

    const displayNum = options.startNumber + (options.skipFirstPage ? idx - 1 : idx);
    const displayTotal = options.skipFirstPage ? Math.max(1, totalPages - 1) : totalPages;
    const label =
      options.format === 'page-x-of-y'
        ? `Page ${displayNum} of ${displayTotal}`
        : options.format === 'x-of-y'
          ? `${displayNum} / ${displayTotal}`
          : String(displayNum);

    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(label, fontSize);
    const isTop = options.position.startsWith('top');
    const y = isTop ? height - margin - fontSize : margin;

    let x = (width - textWidth) / 2;
    if (options.position.endsWith('left')) x = margin;
    if (options.position.endsWith('right')) x = width - margin - textWidth;

    page.drawText(label, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.22, 0.25, 0.31),
    });
  });

  return copyToFreshBuffer(await doc.save());
}
