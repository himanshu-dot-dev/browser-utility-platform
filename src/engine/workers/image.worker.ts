import { processImageInWorker } from '../codecs/imageCodec';
import { stripJpegMetadataLossless } from '../codecs/metadataCodec';
import type { ImageTransformOptions } from '../types';
import { registerWorkerHandlers } from './workerRuntime';

registerWorkerHandlers({
  processImage: async (
    payload: {
      buffer: ArrayBuffer;
      sourceMimeType: string;
      options: ImageTransformOptions;
      maxSafePixels: number;
    },
    progress,
  ) => {
    progress(10, 'Decoding image');
    let workingBuffer = payload.buffer;

    if (
      payload.options.stripMetadata &&
      payload.sourceMimeType === 'image/jpeg' &&
      payload.options.format === 'jpeg'
    ) {
      // Pre-strip metadata cleanly before re-encoding if requested
      const stripped = stripJpegMetadataLossless(workingBuffer);
      const copy = new Uint8Array(stripped.byteLength);
      copy.set(stripped);
      workingBuffer = copy.buffer;
    }

    progress(45, `Encoding ${payload.options.format.toUpperCase()}`);
    const result = await processImageInWorker(
      workingBuffer,
      payload.sourceMimeType,
      payload.options,
      payload.maxSafePixels,
    );
    progress(100, 'Complete');
    return { result, transfer: [result.buffer] };
  },
});
