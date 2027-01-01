import { memo, type CSSProperties, type ReactNode } from 'react';
import { usePhoto, useShade } from '../photo';
import type { Student } from '../school';
import type { Plan } from './plans';
import { CAMERA, landingIn } from './school-rooms';
import './figure.css';

const LAYERS = import.meta.glob<string>('./assets/alunos/*.webp', {
  eager: true,
  import: 'default',
});
/** How the students of a room are drawn, in the camera of its picture: from the side or, where the
 * board is across from the door, from behind. */
export function figuresIn(plan: Plan, phone: boolean) {
  const { facing, board, across, over } = landingIn(plan.room, phone);
  /** Of the picture's own points: a metre at the middle of the room, and how far down something is
   * twice as near. */
  const metre = (plan.around[2] / 100) * (plan.width / across);
  const near = metre * CAMERA.away * Math.tan((over * Math.PI) / 180);
  const middle = plan.desks.reduce((sum, [, y]) => sum + y, 0) / plan.desks.length;
  return {
    drawn: `${phone ? 'celular' : 'porta'}-${facing === board ? 'atras' : 'lado'}`,
    /** How many points a metre has at a seat, so that whoever is nearer is larger. */
    metreAt: (y: number) =>
      (metre / plan.width) * 1000 * (1 + ((y - middle) / 100) * (plan.height / near)),
  };
}

/** Shades of skin and the hair that shows round the photo, so that no two look like copies. A boy's
 * short hair is all behind it. */
const SKINS = 4;
const HAIR = { F: ['menina', 8, 8], M: ['menino', 2, 5] } as const;
/** Always the same look for the same student. The shade is of the photo; by lot, only without one. */
function lookOf({ id, sex }: Student) {
  const mixed = [...id].reduce(
    (sum, letter) => Math.imul(sum ^ letter.codePointAt(0)!, 16777619),
    1,
  );
  const lot = Math.imul(mixed ^ (mixed >>> 15), 0x2c1b3c6d);
  const [who, drawn, chances] = HAIR[sex];
  const hair = ((lot >>> 9) % 997) % chances;
  return { skin: ((lot >>> 20) % 499) % SKINS, hair: hair < drawn ? `${who}-${hair}` : null };
}

/** A student sitting at the desk, in the school's uniform, with the photo for a face. The layers
 * move on their own, slowly and out of step with the others. */
export const Figure = memo(function Figure({
  student,
  drawn,
  index,
  children,
}: Readonly<{ student: Student; drawn: string; index: number; children: ReactNode }>) {
  const { skin: lot, hair } = lookOf(student);
  const skin = useShade(usePhoto(student)) ?? lot;
  const layer = (name: string) => (
    <img src={LAYERS[`./assets/alunos/${drawn}-${name}.webp`]} alt="" draggable={false} />
  );
  return (
    <span className="tr-sitting">
      <span
        className="tr-figure"
        data-way={index % 3}
        style={{ '--late': `${-((index * 2.7) % 11)}s` } as CSSProperties}
      >
        {layer('pernas')}
        <span className="tr-body">
          <span className="tr-arm">{layer(`braco-${skin}`)}</span>
          {layer(`tronco-${skin}`)}
          {hair ? layer(hair) : null}
          <span className="tr-head">{children}</span>
        </span>
      </span>
    </span>
  );
});
