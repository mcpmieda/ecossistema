import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Pdf } from './pdf-pages';

/** A page of a PDF, drawn as it comes near, with what goes over it. */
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
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watch.disconnect();
        void page.draw(element).then(setRatio);
      },
      { rootMargin: '800px' },
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, [page, isLarge]);
  return (
    <div className="nv-page" style={{ aspectRatio: ratio }}>
      <canvas ref={canvas} aria-label={`Página ${page.number}`} />
      {children}
    </div>
  );
}
