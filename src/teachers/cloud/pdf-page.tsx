import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Pdf } from './pdf-pages';

/** A page of a PDF, with what goes over it: drawn as it comes near and let go of as it goes away. An iPhone has room for
 * some dozens of them, and takes the page away from who has more. */
export function PdfPage({
  page,
  isLarge,
  children,
}: Readonly<{
  page: Pdf['pages'][number];
  /** It is seen larger by now, and has to be drawn again. */
  isLarge: boolean;
  children?: ReactNode;
}>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(page.ratio);
  useEffect(() => {
    const element = canvas.current!;
    let stay = new AbortController();
    const watch = new IntersectionObserver(
      (entries) => {
        stay.abort();
        if (!entries.at(-1)!.isIntersecting) {
          element.width = 0;
          return;
        }
        stay = new AbortController();
        void page.draw(element, stay.signal).then(setRatio);
      },
      // Near is of what slides: the window only counts what is already in sight in it.
      { root: element.closest('.nv-content'), rootMargin: '800px' },
    );
    watch.observe(element);
    return () => {
      watch.disconnect();
      stay.abort();
    };
  }, [page, isLarge]);
  useEffect(() => {
    const element = canvas.current!;
    // Safari keeps what is drawn for long after it is off the page.
    return () => {
      element.width = 0;
    };
  }, []);
  return (
    <div className="nv-page" style={{ aspectRatio: ratio }}>
      <canvas ref={canvas} aria-label={`Página ${page.number}`} />
      {children}
    </div>
  );
}
