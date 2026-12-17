import { paint, type Version } from "./gradient";
import { createPreview } from "./preview";

export type Job = {
  width: number;
  height: number;
  version: Version;
  png: boolean;
};
const surface = new OffscreenCanvas(1, 1);
const render = createPreview(surface);

self.onmessage = async ({ data, ports }: MessageEvent<Job>) => {
  const port = ports[0];
  const { width, height, version, png } = data;
  try {
    let canvas = surface;
    if (!render || render(width, height, version) === null) {
      canvas = new OffscreenCanvas(width, height);
      paint(canvas, width, height, version);
    }
    if (png) {
      const blob = await canvas.convertToBlob();
      port.postMessage(blob);
    } else {
      const bitmap = canvas.transferToImageBitmap();
      port.postMessage(bitmap, [bitmap]);
    }
  } catch {
    port.postMessage(null);
  } finally {
    port.close();
  }
};
