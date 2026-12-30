import type { WorkerInboundMessage, WorkerOutboundMessage } from '../types';

export type WorkerActionHandler<TPayload = unknown, TResult = unknown> = (
  payload: TPayload,
  reportProgress: (progress: number, stage?: string) => void,
) => Promise<TResult> | TResult;

export interface WorkerHandlerResult<TResult> {
  readonly result: TResult;
  readonly transfer?: Transferable[];
}

export function registerWorkerHandlers(
  handlers: Record<string, (payload: any, progress: (pct: number, stage?: string) => void) => Promise<WorkerHandlerResult<any>> | WorkerHandlerResult<any>>,
): void {
  self.onmessage = async (event: MessageEvent<WorkerInboundMessage>) => {
    const { jobId, action, payload } = event.data;

    const postProgress = (progress: number, stage?: string) => {
      const msg: WorkerOutboundMessage = {
        type: 'progress',
        jobId,
        progress: Math.max(0, Math.min(100, progress)),
        stage,
      };
      self.postMessage(msg);
    };

    try {
      const handler = handlers[action];
      if (!handler) {
        throw new Error(`Unsupported worker action "${action}".`);
      }

      const { result, transfer } = await handler(payload, postProgress);
      const response: WorkerOutboundMessage = {
        type: 'result',
        jobId,
        result,
      };
      const workerSelf = self as unknown as {
        postMessage: (message: unknown, transfer: Transferable[]) => void;
      };
      workerSelf.postMessage(response, transfer ?? []);
    } catch (err) {
      const response: WorkerOutboundMessage = {
        type: 'error',
        jobId,
        message: err instanceof Error ? err.message : String(err),
      };
      self.postMessage(response);
    }
  };
}
