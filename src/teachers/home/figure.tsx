import type { CSSProperties, ReactNode } from 'react';
import type { Student } from '../sample-data';
import type { Plan } from './plans';
import { landingIn } from './school-rooms';
import './figure.css';

const LAYERS = import.meta.glob<string>('./assets/alunos/*.webp', {
  eager: true,
  import: 'default',
});
/** The cameras the rooms were drawn with: a metre at the middle of the room, and how far down the
 * picture something is twice as near, both in the picture's own points. */
const CAMERAS = {
  side: { file: 'porta', metre: 116.7, near: 1483 },
  behind: { file: 'atras', metre: 116.7, near: 1483 },
  phone: { file: 'celular', metre: 100, near: 2240 },
};
export type FigureSize = keyof typeof CAMERAS;
/** From the door the class is seen from the side or, where the board is ahead, from behind. */
export const sizeIn = ({ room }: Plan, phone: boolean): FigureSize => {
  if (phone) return 'phone';
  const { facing, board } = landingIn(room, false);
  return facing === board ? 'behind' : 'side';
};

/** How many points a metre has at a seat, so that whoever is nearer is larger. */
export function metreAt(plan: Plan, size: FigureSize, y: number) {
  const { metre, near } = CAMERAS[size];
  const middle = plan.seats.reduce((sum, [, at]) => sum + at, 0) / plan.seats.length;
  return (metre / plan.width) * 1000 * (1 + ((y - middle) / 100) * (plan.height / near));
}

/** Shades of skin and the hair that shows round the photo, so that no two look like copies. A boy's
 * short hair is all behind it. */
const SKINS = 4;
const HAIR = { F: ['menina', 8, 8], M: ['menino', 2, 5] } as const;
/** Always the same look for the same student.
 * shortcut: the skin is drawn by lot because nobody here has a photo; with the real ones it is read
 * from each photo as it is shown, and never stored. */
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
export function Figure({
  student,
  size,
  index,
  children,
}: Readonly<{ student: Student; size: FigureSize; index: number; children: ReactNode }>) {
  const { skin, hair } = lookOf(student);
  const layer = (name: string) => (
    <img
      src={LAYERS[`./assets/alunos/${CAMERAS[size].file}-${name}.webp`]}
      alt=""
      draggable={false}
    />
  );
  return (
    <span className="tr-sitting">
      <span
        className="tr-figure"
        data-size={size}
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
}
