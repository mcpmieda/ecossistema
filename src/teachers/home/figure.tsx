import type { CSSProperties, ReactNode } from 'react';
import type { Student } from '../sample-data';
import type { Plan } from './plans';
import './figure.css';

const LAYERS = import.meta.glob<string>('./assets/alunos/*.webp', {
  eager: true,
  import: 'default',
});
/** The two cameras the rooms were drawn with: a metre at the middle of the room, and how far down the
 * picture something is twice as near, both in the picture's own points. */
const CAMERAS = {
  desk: { file: 'porta', metre: 116.7, near: 1483 },
  phone: { file: 'celular', metre: 100, near: 2240 },
};
export type FigureSize = keyof typeof CAMERAS;

/** How many points a metre has at a seat, so that whoever is nearer is larger. */
export function metreAt(plan: Plan, size: FigureSize, y: number) {
  const { metre, near } = CAMERAS[size];
  const middle = plan.seats.reduce((sum, [, at]) => sum + at, 0) / plan.seats.length;
  return (metre / plan.width) * 1000 * (1 + ((y - middle) / 100) * (plan.height / near));
}

/** A student sitting at the desk, in the school's uniform, with the photo for a face. Three layers
 * that move on their own, slowly and out of step with the others. */
export function Figure({
  student,
  size,
  index,
  children,
}: Readonly<{ student: Student; size: FigureSize; index: number; children: ReactNode }>) {
  const who = `${CAMERAS[size].file}-${student.sex === 'F' ? 'menina' : 'menino'}`;
  const layer = (name: string) => (
    <img src={LAYERS[`./assets/alunos/${who}-${name}.webp`]} alt="" draggable={false} />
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
          <span className="tr-arm">{layer('braco')}</span>
          {layer('tronco')}
          <span className="tr-head">{children}</span>
        </span>
      </span>
    </span>
  );
}
