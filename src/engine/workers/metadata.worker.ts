import {
  cleanJpegMetadataAndVerify,
  inspectImageMetadata,
  inspectPdfMetadata,
  wipePdfMetadata,
} from '../codecs/metadataCodec';
import { registerWorkerHandlers } from './workerRuntime';

registerWorkerHandlers({
  inspectImage: async (payload: { buffer: ArrayBuffer }, progress) => {
    progress(25, 'Parsing metadata headers');
    const result = await inspectImageMetadata(payload.buffer);
    progress(100, 'Done');
    return { result };
  },
  cleanJpegLossless: async (payload: { buffer: ArrayBuffer }, progress) => {
    progress(25, 'Stripping JPEG metadata segments');
    const result = await cleanJpegMetadataAndVerify(payload.buffer);
    progress(100, 'Verified clean');
    return { result, transfer: [result.buffer] };
  },
  inspectPdf: async (payload: { buffer: ArrayBuffer }, progress) => {
    progress(25, 'Reading PDF properties');
    const result = await inspectPdfMetadata(payload.buffer);
    progress(100, 'Done');
    return { result };
  },
  wipePdf: async (payload: { buffer: ArrayBuffer }, progress) => {
    progress(25, 'Clearing PDF metadata & XMP');
    const result = await wipePdfMetadata(payload.buffer);
    progress(100, 'Verified clean');
    return { result, transfer: [result.buffer] };
  },
});
