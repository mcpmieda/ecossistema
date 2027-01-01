import { openPdf } from '../home/papers/pdf-library';

/** The widest a page is drawn, in points of the screen. */
const WIDEST = 2200;
export type Pdf = {
  readonly pages: readonly {
    readonly number: number;
    /** Its width by its height. */
    readonly ratio: number;
    readonly draw: (canvas: HTMLCanvasElement) => Promise<void>;
  }[];
  readonly close: () => void;
};
export async function openPages(bytes: ArrayBuffer): Promise<Pdf> {
  const task = openPdf(bytes);
  const file = await task.promise;
  const first = (await file.getPage(1)).getViewport({ scale: 1 });
  return {
    pages: Array.from({ length: file.numPages }, (_, index) => ({
      number: index + 1,
      ratio: first.width / first.height,
      async draw(canvas) {
        const page = await file.getPage(index + 1);
        const { width, height } = page.getViewport({ scale: 1 });
        // Each page may have a size of its own.
        canvas.style.aspectRatio = String(width / height);
        const points = Math.min(WIDEST, canvas.clientWidth * Math.max(1, devicePixelRatio));
        const viewport = page.getViewport({ scale: points / width });
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        // It may be closed while it is drawn.
        await page.render({ canvas, viewport }).promise.catch(() => undefined);
      },
    })),
    close: () => void task.destroy(),
  };
}
