import { useEffect, useRef } from 'react';
import type { MadeV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { drawnOn } from './drawing';
import { shapesOf } from './made';

const WIDE = 1000;
/** How a chart or a map is to be, as it is changed; a touch on it says where it was. */
export function MadePreview({
  made,
  label,
  onTouch,
}: Readonly<{
  made: MadeV1;
  label: string;
  onTouch?: (at: readonly number[]) => void;
}>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const placeOf = useRef<ReturnType<typeof drawnOn> | null>(null);
  const what = JSON.stringify(made);
  useEffect(() => {
    let isHere = true;
    void shapesOf(made).then((drawn) => {
      if (isHere && canvas.current) placeOf.current = drawnOn(canvas.current, drawn, WIDE);
    });
    return () => {
      isHere = false;
    };
  }, [what]);
  return (
    <canvas
      ref={canvas}
      className="ls-preview"
      role="img"
      aria-label={label}
      data-touch={onTouch !== undefined}
      onClick={({ clientX, clientY, currentTarget }) => {
        const { left, top, width, height } = currentTarget.getBoundingClientRect();
        const at = placeOf.current?.((clientX - left) / width, (clientY - top) / height);
        if (at) onTouch?.(at);
      }}
    />
  );
}
