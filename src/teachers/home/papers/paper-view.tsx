import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import './paper-view.css';

/** The paper the grades came from, in the place of the room while they are checked: whole or, where it is touched,
 * from near. */
export function PaperView({ pictures }: Readonly<{ pictures: readonly string[] }>) {
  const [near, setNear] = useState<readonly [across: number, down: number] | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const { current } = frame;
    if (!current || !near) return;
    const [across, down] = near;
    current.scrollLeft = current.scrollWidth * across - current.clientWidth / 2;
    current.scrollTop = current.scrollHeight * down - current.clientHeight / 2;
  }, [near]);
  const touch = ({ clientX, clientY, currentTarget }: MouseEvent) => {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    setNear(near ? null : [(clientX - left) / width, (clientY - top) / height]);
  };
  return (
    <div className="tp-paper" ref={frame} data-near={near !== null}>
      <button
        type="button"
        aria-label={near ? 'Ver a folha inteira' : 'Ver de perto'}
        onClick={touch}
      >
        {pictures.map((picture) => (
          <img key={picture} src={picture} alt="A lista que você mandou" draggable={false} />
        ))}
      </button>
    </div>
  );
}
