import { Util } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { openPdf } from '../home/papers/pdf-library';
import type { Drawn } from './editor/places';

/** The widest a page is drawn, in points of the screen. */
const WIDEST = 2200;
export type Pdf = {
  readonly pages: readonly {
    readonly number: number;
    /** Its width by its height. */
    readonly ratio: number;
    /** Each page may have a size of its own: it tells which. `gone`: nobody waits for it any more. */
    readonly draw: (canvas: HTMLCanvasElement, gone: AbortSignal) => Promise<number>;
  }[];
  /** The letters of each page, and where each piece of them is: looked for once. */
  readonly drawn: () => Promise<Drawn[][]>;
  readonly close: () => void;
};
export async function openPages(bytes: ArrayBuffer): Promise<Pdf> {
  const task = openPdf(bytes);
  const file = await task.promise;
  const first = (await file.getPage(1)).getViewport({ scale: 1 });
  let all: Promise<Drawn[][]> | null = null;
  return {
    pages: Array.from({ length: file.numPages }, (_, index) => ({
      number: index + 1,
      ratio: first.width / first.height,
      async draw(canvas, gone) {
        const page = await file.getPage(index + 1);
        const { width, height } = page.getViewport({ scale: 1 });
        if (gone.aborted) return width / height;
        const points = Math.min(WIDEST, canvas.clientWidth * Math.max(1, devicePixelRatio));
        const viewport = page.getViewport({ scale: points / width });
        // Out of sight, and seen when it is done: until then the page of before is there.
        const drawn = document.createElement('canvas');
        drawn.width = Math.round(viewport.width);
        drawn.height = Math.round(viewport.height);
        const drawing = page.render({ canvas: drawn, viewport });
        const stop = () => drawing.cancel();
        gone.addEventListener('abort', stop);
        try {
          await drawing.promise;
          canvas.width = drawn.width;
          canvas.height = drawn.height;
          canvas.getContext('2d')!.drawImage(drawn, 0, 0);
        } catch {
          // It went away, or was closed, while it was drawn.
        } finally {
          gone.removeEventListener('abort', stop);
          // A phone has little room for them, nor for the pictures that the library keeps of each.
          drawn.width = 0;
          page.cleanup();
        }
        return width / height;
      },
    })),
    drawn: () =>
      (all ??= Promise.all(
        Array.from({ length: file.numPages }, async (_, index) => {
          const page = await file.getPage(index + 1);
          const { width, height, transform } = page.getViewport({ scale: 1 });
          const { items } = await page.getTextContent();
          return items.flatMap((item): Drawn[] => {
            if (!('str' in item) || !item.str.trim()) return [];
            const [, , c, d, x, y] = Util.transform(transform, item.transform) as number[];
            const tall = Math.hypot(c!, d!);
            return [
              {
                text: item.str,
                left: x! / width,
                // A letter goes a little under its line.
                top: (y! - tall) / height,
                width: item.width / width,
                height: (tall * 1.22) / height,
              },
            ];
          });
        }),
      )),
    close: () => void task.destroy(),
  };
}
