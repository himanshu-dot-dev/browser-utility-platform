import {
  addPdfPageNumbers,
  extractPdfPages,
  imagesToPdf,
  inspectPdf,
  mergePdfs,
  organizePdfPages,
  protectPdfWithPassword,
  splitPdfToSinglePages,
  unlockPdfWithKnownPassword,
  watermarkPdfPages,
  type ImageToPdfEntry,
  type PdfPageOperation,
  type PdfPagePreset,
} from '../codecs/pdfCodec';
import type { PdfPageNumberOptions, PdfWatermarkOptions } from '../types';
import { registerWorkerHandlers } from './workerRuntime';

registerWorkerHandlers({
  inspect: async (payload: { buffer: ArrayBuffer }, progress) => {
    progress(30, 'Inspecting PDF');
    const result = await inspectPdf(payload.buffer);
    progress(100, 'Done');
    return { result };
  },
  merge: async (payload: { buffers: ArrayBuffer[] }, progress) => {
    progress(20, 'Merging PDF pages');
    const buffer = await mergePdfs(payload.buffers);
    progress(100, 'Merged');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
  extractPages: async (payload: { buffer: ArrayBuffer; pageIndices: number[] }, progress) => {
    progress(25, 'Extracting selected pages');
    const buffer = await extractPdfPages(payload.buffer, payload.pageIndices);
    progress(100, 'Extracted');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
  splitAll: async (payload: { buffer: ArrayBuffer }, progress) => {
    progress(20, 'Splitting pages');
    const buffers = await splitPdfToSinglePages(payload.buffer);
    progress(100, 'Split complete');
    return { result: { buffers }, transfer: buffers };
  },
  organize: async (payload: { buffer: ArrayBuffer; operations: PdfPageOperation[] }, progress) => {
    progress(25, 'Reordering & rotating pages');
    const buffer = await organizePdfPages(payload.buffer, payload.operations);
    progress(100, 'Saved');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
  imagesToPdf: async (
    payload: { images: ImageToPdfEntry[]; preset: PdfPagePreset; marginPt?: number },
    progress,
  ) => {
    progress(20, 'Building PDF from images');
    const buffer = await imagesToPdf(payload.images, {
      preset: payload.preset,
      marginPt: payload.marginPt,
    });
    progress(100, 'PDF ready');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
  protect: async (
    payload: { buffer: ArrayBuffer; userPassword: string; ownerPassword?: string },
    progress,
  ) => {
    progress(30, 'Encrypting PDF (AES-256)');
    const buffer = await protectPdfWithPassword(
      payload.buffer,
      payload.userPassword,
      payload.ownerPassword,
    );
    progress(100, 'Protected');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
  unlock: async (payload: { buffer: ArrayBuffer; password: string }, progress) => {
    progress(30, 'Decrypting PDF');
    const buffer = await unlockPdfWithKnownPassword(payload.buffer, payload.password);
    progress(100, 'Unlocked');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
  watermarkPdf: async (
    payload: { buffer: ArrayBuffer; options: PdfWatermarkOptions },
    progress,
  ) => {
    progress(30, 'Stamping PDF watermark');
    const buffer = await watermarkPdfPages(payload.buffer, payload.options);
    progress(100, 'Watermark applied');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
  addPageNumbers: async (
    payload: { buffer: ArrayBuffer; options: PdfPageNumberOptions },
    progress,
  ) => {
    progress(30, 'Adding page numbers');
    const buffer = await addPdfPageNumbers(payload.buffer, payload.options);
    progress(100, 'Page numbers added');
    return { result: { buffer, byteLength: buffer.byteLength }, transfer: [buffer] };
  },
});
