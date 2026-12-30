export type EngineKind = 'archive' | 'image' | 'metadata' | 'pdf';

export interface BrowserCapabilities {
  readonly webAssembly: boolean;
  readonly webWorkers: boolean;
  readonly offscreenCanvas: boolean;
  readonly createImageBitmap: boolean;
  readonly isMobileLikely: boolean;
  readonly hardwareConcurrency: number;
  readonly deviceMemoryGB: number | null;
  readonly recommendedMaxWorkers: number;
  readonly maxSafeCanvasPixels: number;
}

export interface ProgressPayload {
  readonly jobId: string;
  readonly progress: number; // 0..100
  readonly stage?: string;
}

export type WorkerInboundMessage<TPayload = unknown> = {
  readonly jobId: string;
  readonly action: string;
  readonly payload: TPayload;
};

export type WorkerOutboundMessage<TResult = unknown> =
  | {
      readonly type: 'progress';
      readonly jobId: string;
      readonly progress: number;
      readonly stage?: string;
    }
  | {
      readonly type: 'result';
      readonly jobId: string;
      readonly result: TResult;
    }
  | {
      readonly type: 'error';
      readonly jobId: string;
      readonly message: string;
      readonly code?: string;
    };

export interface ArchiveEntryInput {
  readonly name: string;
  readonly data: ArrayBuffer;
}

export interface ArchivePackResult {
  readonly buffer: ArrayBuffer;
  readonly fileCount: number;
  readonly byteLength: number;
}

export type ImageOutputFormat = 'jpeg' | 'png' | 'webp' | 'avif';

export interface ImageTransformOptions {
  readonly format: ImageOutputFormat;
  readonly quality: number; // 1..100
  readonly maxWidth?: number;
  readonly maxHeight?: number;
  readonly maintainAspect?: boolean;
  readonly stripMetadata?: boolean;
  readonly rotateDegrees?: 0 | 90 | 180 | 270;
  readonly flipHorizontal?: boolean;
  readonly flipVertical?: boolean;
  readonly crop?: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
  readonly backgroundColor?: string;
}

export interface ImageProcessResult {
  readonly buffer: ArrayBuffer;
  readonly mimeType: string;
  readonly width: number;
  readonly height: number;
  readonly byteLength: number;
}

export interface MetadataField {
  readonly group: 'camera' | 'gps' | 'file' | 'document' | 'other';
  readonly key: string;
  readonly value: string;
  readonly sensitive: boolean;
}

export interface MetadataInspectResult {
  readonly fields: readonly MetadataField[];
  readonly hasGps: boolean;
  readonly sensitiveCount: number;
  readonly totalCount: number;
}

export interface MetadataCleanResult {
  readonly buffer: ArrayBuffer;
  readonly mimeType: string;
  readonly method: 'lossless-segment-strip' | 'canvas-reencode' | 'pdf-metadata-wipe';
  readonly remainingTags: number;
  readonly remainingGps: boolean;
}

export type WatermarkPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'
  | 'center'
  | 'tiled';

export interface ImageWatermarkOptions {
  readonly text: string;
  readonly position: WatermarkPosition;
  readonly opacity: number; // 0.1..1
  readonly fontScale: number; // percentage of min dimension (2..10)
  readonly color: string;
  readonly format: ImageOutputFormat;
  readonly quality: number;
}

export type PdfPageNumberPosition =
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'top-right'
  | 'top-left';

export type PdfPageNumberFormat = 'number' | 'x-of-y' | 'page-x-of-y';

export interface PdfWatermarkOptions {
  readonly text: string;
  readonly opacity: number; // 0.08..0.8
  readonly fontSize: number;
  readonly angleDegrees: number;
  readonly colorHex: string;
}

export interface PdfPageNumberOptions {
  readonly position: PdfPageNumberPosition;
  readonly format: PdfPageNumberFormat;
  readonly startNumber: number;
  readonly skipFirstPage: boolean;
  readonly fontSize: number;
}
