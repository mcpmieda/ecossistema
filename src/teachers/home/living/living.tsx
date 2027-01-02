import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Student } from '../../school';
import type { Light } from '../../school-picture';
import { Face } from '../../ui';
import './living.css';

/** An answer as it is shown: on the stage of the page of the day, with its sky and its hour, and under it. */
export type Act = {
  /** Two answers with the same one are the same page. */
  id: string;
  /** A scene of the page of the day: of who needs help, of what goes well and of anything else. */
  look: 'ajuda' | 'aula' | 'escola';
  /** In giant letters behind the picture. */
  big: string;
  picture: ReactNode;
  title: string;
  line: string;
  /** Claude wrote the line. */
  isTold?: boolean;
  under: ReactNode;
};
/** How wide each of the giant letters is, in ems of its own size: of a digit, of a comma and of any other. */
const emsIn = (letter: string) => {
  if (/\d/u.test(letter)) return 0.6;
  return letter === ',' ? 0.3 : 0.74;
};
/** Who stands before the letters, from the middle to the sides. */
const IN_FRONT = 5;
const ORDER = [3, 2, 4, 1, 5];

/** Who it is about, as on a podium: the first in the middle, by their 3x4, and the others a step lower to each side. */
export function Portraits({ students }: Readonly<{ students: readonly Student[] }>) {
  const shown = [...new Map(students.map((one) => [one.id, one])).values()].slice(0, IN_FRONT);
  return (
    <span className="th-object la-group" data-many={shown.length}>
      {shown.map((student, at) => (
        <span key={student.id} style={{ order: ORDER[at], '--at': at } as CSSProperties}>
          <Face student={student} size="lg" isEager isTall={at === 0 && shown.length > 1} />
        </span>
      ))}
    </span>
  );
}

/** An answer with no page of its own. Another may take its place at any moment: what was there leaves as the new
 * one comes. */
export function Living({ act, light }: Readonly<{ act: Act; light: Light }>) {
  /** The one before this, while it leaves. */
  const [{ shown, gone }, setShown] = useState<{ shown: Act; gone: Act | null }>({
    shown: act,
    gone: null,
  });
  // The same page with other numbers stays where it is.
  if (shown !== act) setShown({ shown: act, gone: shown.id === act.id ? gone : shown });
  const both = gone && gone.id !== act.id ? [gone, act] : [act];
  return (
    <section className="th-page la" aria-label={act.title}>
      <div className="th-stage" data-light={light}>
        {both.map((one) => (
          <div
            key={one.id}
            className="th-scene"
            data-scene={one.look}
            data-state={one === act ? 'in' : 'out'}
            inert={one !== act}
            onAnimationEnd={({ currentTarget, target }) => {
              if (one !== act && target === currentTarget) setShown({ shown, gone: null });
            }}
          >
            <div
              className="th-set"
              style={
                {
                  '--ems': [...one.big].reduce((all, letter) => all + emsIn(letter), 0),
                } as CSSProperties
              }
            >
              <b className="th-big" aria-hidden="true">
                {one.big}
              </b>
              {one.picture}
            </div>
            <div className="th-info" data-told={one.isTold}>
              <h2>{one.title}</h2>
              <p>{one.line}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="la-under">
        {both.map((one) => (
          <div
            key={one.id}
            className="la-blocks"
            data-state={one === act ? 'in' : 'out'}
            inert={one !== act}
          >
            {one.under}
          </div>
        ))}
      </div>
    </section>
  );
}
