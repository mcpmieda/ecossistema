import { useEffect, useRef, useState } from 'react';
import { SchoolPicture, type Light } from '../../school-picture';
import { savesData } from '../device';
import { bringSchool } from '../school-flight';

/** The points it is drawn with: twice the room it has on a large screen. */
const SIZE = { width: 1200, height: 800 };

/** The open school, small, with the lamp of a room going on. Until its 3D is here, or where there is none, it is the
 * photo of the page of the day. */
export function LitSchool({ light, room }: Readonly<{ light: Light; room: number | undefined }>) {
  const day = useRef<HTMLCanvasElement>(null);
  const lit = useRef<HTMLCanvasElement>(null);
  /** Where the sign of the room is, in parts of the picture. */
  const [sign, setSign] = useState<readonly [x: number, y: number] | null>(null);
  useEffect(() => {
    if (room === undefined || savesData()) return;
    let isGone = false;
    bringSchool()
      .then(({ takeSchool }) =>
        takeSchool(room, () => (isGone ? null : [day.current!, lit.current!])),
      )
      .then(
        (at) => isGone || setSign(at),
        // The photo stays.
        () => undefined,
      );
    return () => {
      isGone = true;
    };
  }, [room]);
  return (
    <span className="th-object th-school la-school" data-open={sign !== null}>
      <span className="la-roofs" inert={sign !== null}>
        <SchoolPicture light={light} className="" />
      </span>
      <canvas ref={day} {...SIZE} />
      <canvas ref={lit} {...SIZE} />
      {sign ? (
        <span className="la-sign" style={{ left: `${sign[0] * 100}%`, top: `${sign[1] * 100}%` }}>
          Sala {room}
        </span>
      ) : null}
    </span>
  );
}
