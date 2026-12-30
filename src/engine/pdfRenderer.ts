import type * as pdfjsLib from 'pdfjs-dist';

let workerConfigured = false;

async function getPdfJs(): Promise<typeof pdfjsLib> {
  const [lib, workerUrlMod] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  if (!workerConfigured) {
    lib.GlobalWorkerOptions.workerSrc = workerUrlMod.default;
    workerConfigured = true;
  }
  return lib;
}

export interface OpenedPdfSession {
  readonly pdf: pdfjsLib.PDFDocumentProxy;
  readonly dispose: () => Promise<void>;
}

export async function openPdfForRendering(buffer: ArrayBuffer): Promise<OpenedPdfSession> {
  const lib = await getPdfJs();
  const loadingTask = lib.getDocument({
    data: new Uint8Array(buffer.slice(0)),
  });
  const pdf = await loadingTask.promise;
  return {
    pdf,
    dispose: async () => {
      await pdf.cleanup().catch(() => {});
      await loadingTask.destroy().catch(() => {});
    },
  };
}

export async function renderPdfPageToCanvas(
  pdf: pdfjsLib.PDFDocumentProxy,
  pageNumber: number, // 1-based
  scale = 1.5,
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const page = await pdf.getPage(pageNumber);
  try {
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to obtain 2D canvas context for PDF page rendering.');
    }

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    return { canvas, width: canvas.width, height: canvas.height };
  } finally {
    page.cleanup();
  }
}
