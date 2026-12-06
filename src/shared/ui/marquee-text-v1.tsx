import { useEffect, useRef, type ReactNode } from 'react';

/**
 * One line of text in a box of fixed width. When it does not fit it slides to its end and back,
 * resting at each side, like a sign; a text that fits stays still. For a person who asked for
 * less motion it does not move and ends in an ellipsis.
 */
export function MarqueeTextV1({
  children,
  className = '',
}: Readonly<{
  children: ReactNode;
  className?: string;
}>) {
  const box = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const element = box.current;
    const text = element?.firstElementChild as HTMLElement | null | undefined;
    if (!element || !text) return;
    let hidden = 0;
    let slide: Animation | undefined;
    const measure = () => {
      const next = Math.max(0, element.scrollWidth - element.clientWidth);
      if (Math.abs(next - hidden) < 1) return;
      hidden = next;
      slide?.cancel();
      slide = undefined;
      delete element.dataset.moving;
      if (
        hidden <= 1 ||
        typeof text.animate !== 'function' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      )
        return;
      const end = `translateX(${-hidden}px)`;
      element.dataset.moving = '';
      slide = text.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(0)', offset: 0.2, easing: 'ease-in-out' },
          { transform: end, offset: 0.8 },
          { transform: end },
        ],
        { duration: 5000, direction: 'alternate', iterations: Infinity },
      );
    };
    measure();
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      slide?.cancel();
    };
  }, [children]);
  return (
    <span ref={box} className={`marquee-text-v1${className ? ' ' + className : ''}`}>
      <span>{children}</span>
    </span>
  );
}
