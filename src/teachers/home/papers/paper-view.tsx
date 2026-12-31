import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { lightOver, linesOf } from './light';
import type { Picture } from './photo';
import type { Place } from './where';
import { zoomOver } from './zoom';
import './paper-view.css';

/** The paper the grades came from, in the place of the room while they are checked: whole or, where it is touched,
 * from near. */
export function PaperView({
  pictures,
  places,
  asked,
}: Readonly<{
  pictures: readonly Picture[];
  /** Where each student is in it. */
  places: ReadonlyMap<string, Place>;
  /** Where the name is that nobody knows of whom it is. */
  asked: Place | undefined;
}>) {
  const frame = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => linesOf(places, asked), [places, asked]);
  useEffect(() => {
    const paper = frame.current!;
    const control = new AbortController();
    const { signal } = control;
    const pointFrom = lightOver(paper, lines, signal);
    const touch = zoomOver(paper, signal);
    paper.addEventListener(
      'pointermove',
      (event) => {
        // A finger that moves is taking the paper somewhere.
        if (event.pointerType !== 'touch') pointFrom(event)();
      },
      { signal },
    );
    paper.addEventListener(
      'click',
      (event) => {
        const point = pointFrom(event);
        touch(event);
        point();
      },
      { signal },
    );
    return () => control.abort();
  }, [lines]);
  return (
    <div
      className="tp-paper"
      ref={frame}
      style={
        {
          '--tall': pictures.reduce((sum, { width, height }) => sum + height / width, 0),
        } as CSSProperties
      }
    >
      <button type="button" aria-label="Ver a folha de perto ou inteira">
        {pictures.map(({ whole, width, height }) => (
          <span
            key={whole}
            className="tp-page"
            style={{ '--wide': width / height } as CSSProperties}
          >
            <img src={whole} alt="A lista que você mandou" draggable={false} />
            <i className="tp-light" aria-hidden="true" />
          </span>
        ))}
      </button>
    </div>
  );
}
