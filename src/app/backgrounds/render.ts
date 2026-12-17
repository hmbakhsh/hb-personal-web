import { paint } from "./gradient";
import type { Job } from "./render.worker";

export function createQueue() {
  let worker: Worker | undefined;
  const pending = new Set<(cancelled: boolean) => void>();
  function stop(cancelled: boolean) {
    worker?.terminate();
    worker = undefined;
    for (const cancel of pending) cancel(cancelled);
  }
  async function run(job: Job) {
    if (
      typeof OffscreenCanvas !== "undefined" &&
      typeof Worker !== "undefined"
    ) {
      try {
        worker ??= new Worker(new URL("./render.worker.ts", import.meta.url), {
          type: "module",
        });
        worker.onerror = () => stop(false);
        const { port1, port2 } = new MessageChannel();
        const result = await new Promise<Blob | ImageBitmap | null | undefined>(
          (resolve) => {
            function finish(value: Blob | ImageBitmap | null | undefined) {
              pending.delete(cancel);
              port1.close();
              resolve(value);
            }
            const cancel = (cancelled: boolean) =>
              finish(cancelled ? undefined : null);
            pending.add(cancel);
            port1.onmessage = (e) => finish(e.data);
            port1.onmessageerror = () => cancel(false);
            worker!.postMessage(job, [port2]);
          },
        );
        if (result !== null) return result;
      } catch {
        stop(false);
      }
    }
    const canvas = document.createElement("canvas");
    paint(canvas, job.width, job.height, job.version);
    if (!job.png) return canvas;
    return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
  }
  return { run, dispose: () => stop(true) };
}
export type Queue = ReturnType<typeof createQueue>;
