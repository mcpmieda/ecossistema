import { useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import roomDark from './assets/sala-computador-escura.webp';
import roomLight from './assets/sala-computador.webp';
import { SEATS } from './seats';
import type { Student, Term } from '../sample-data';
import { standingOf } from './standing';

/** A few giant letters behind an object, and at the side what they mean. */
export type Scene = {
  id: 'aula' | 'ajuda' | 'trimestre';
  big: string;
  /** Under the letters, on the button that brings the scene in. */
  name: string;
  picture: ReactNode;
  children: ReactNode;
};

/** How wide the letters are, in ems of their own size: a class has a narrow "º" and a space. */
const emsOf = (text: string) =>
  Array.from(text).reduce((sum, letter) => {
    if (letter === ' ') return sum + 0.16;
    return sum + (letter === 'º' ? 0.42 : 0.62);
  }, 0);

/** The largest live tile of the portal: its scenes take turns, each over the one before like a
 * curtain, until the teacher chooses one. The pointer moves the letters and the object apart, and
 * holds the turn. */
export function Stage({
  scenes,
  light,
  chosen,
  children,
}: Readonly<{
  scenes: Scene[];
  light: string;
  /** Opened by the teacher, the first scene stays. */
  chosen: boolean;
  children: ReactNode;
}>) {
  const [turn, setTurn] = useState(0);
  const [still, setStill] = useState(chosen);
  const at = turn % scenes.length;
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const { style } = event.currentTarget;
    const box = event.currentTarget.getBoundingClientRect();
    style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5));
    style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5));
  };
  return (
    <section className="th-stage" data-light={light} onPointerMove={follow}>
      {scenes.map(({ id, big, picture, children: words }, index) => (
        <div
          key={id}
          className="th-scene"
          data-scene={id}
          data-shown={index === at}
          inert={index !== at}
        >
          <div
            className="th-set"
            aria-hidden="true"
            style={{ '--ems': emsOf(big) } as CSSProperties}
          >
            <b className="th-big">{big}</b>
            {picture}
          </div>
          <div className="th-info">{words}</div>
        </div>
      ))}
      <header className="th-hello">{children}</header>
      <nav className="th-acts" aria-label="Em cena">
        {scenes.map(({ id, big, name }, index) => (
          <button
            key={id}
            type="button"
            aria-pressed={index === at}
            onClick={() => {
              setTurn(index);
              setStill(true);
            }}
          >
            <strong>{big}</strong>
            <span>{name}</span>
            {index === at && !still ? <i onAnimationEnd={() => setTurn(at + 1)} /> : null}
          </button>
        ))}
      </nav>
    </section>
  );
}

/** The class in its room: the lights go down and stay only on who needs help. */
export function LitRoom({ students, term }: Readonly<{ students: Student[]; term: Term }>) {
  const seated = students.map((student, index) => {
    const [x, y] = SEATS.desk.seats[index]!;
    return { id: student.id, standing: standingOf(student, term), x, y };
  });
  const holes = seated
    .filter(({ standing }) => standing.needsHelp)
    .map(({ x, y }) => `radial-gradient(4.8% 8% at ${x}% ${y + 1}%, transparent 40%, #000 100%)`)
    .join(',');
  return (
    <span className="th-object th-room">
      <img src={roomLight} alt="" />
      <img src={roomDark} alt="" style={{ maskImage: holes || undefined }} />
      {seated.map(({ id, standing, x, y }) => (
        <i
          key={id}
          data-level={standing.level}
          data-help={standing.needsHelp}
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      ))}
    </span>
  );
}
