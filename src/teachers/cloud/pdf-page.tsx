import { useEffect, useRef } from 'react';
import type { Pdf } from './pdf-pages';

/** A page of a PDF, drawn as it comes near. */
export function PdfPage({ page }: Readonly<{ page: Pdf['pages'][number] }>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watch.disconnect();
        void page.draw(element);
      },
      { rootMargin: '800px' },
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, [page]);
  return (
    <canvas ref={canvas} style={{ aspectRatio: page.ratio }} aria-label={`Página ${page.number}`} />
  );
}
