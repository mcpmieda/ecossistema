import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './record-print-v1.css';

/**
 * What goes to paper, laid out apart from the screen and alone in the print, which opens once every
 * photo is in place (or after a while, without the ones that did not come). `kind` names its page
 * in the stylesheet (`record-print--<kind>`); `onDone` runs when the print closes.
 */
export function RecordPrintV1({
  kind,
  onDone,
  children,
}: Readonly<{ kind: 'sheets' | 'reports' | 'roll'; onDone: () => void; children: ReactNode }>) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const deadline = Date.now() + 15_000;
    let timer = 0;
    // The letterhead still being read has no picture yet: its place is empty.
    const waiting = () =>
      root.current?.querySelector('.record-sheet__letterhead:empty') != null ||
      [...(root.current?.querySelectorAll('.student-photo-avatar[data-photo], img') ?? [])].some(
        (node) => {
          const image = node instanceof HTMLImageElement ? node : node.querySelector('img');
          return !image?.complete;
        },
      );
    const print = () => {
      if (waiting() && Date.now() < deadline) {
        timer = window.setTimeout(print, 120);
        return;
      }
      document.documentElement.classList.add('record-printing');
      window.print();
    };
    const done = () => {
      document.documentElement.classList.remove('record-printing');
      onDone();
    };
    window.addEventListener('afterprint', done);
    timer = window.setTimeout(print, 120);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', done);
      document.documentElement.classList.remove('record-printing');
    };
  }, [onDone]);
  return createPortal(
    <div ref={root} className={`record-print record-print--${kind}`}>
      {children}
    </div>,
    document.body,
  );
}
