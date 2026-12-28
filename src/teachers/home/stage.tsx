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

/** The scenes of one lesson. */
export type Act = { id: string; scenes: Scene[] };

/** How wide the letters are, in ems of their own size: a class has a narrow "º" and a space. */
const emsOf = (text: string) =>
  Array.from(text).reduce((sum, letter) => {
    if (letter === ' ') return sum + 0.16;
    return sum + (letter === 'º' ? 0.42 : 0.62);
  }, 0);
const keyOf = (act: string, scene: string) => `${act}/${scene}`;
/** A finger cannot rest over the stage to hold it: there, what the teacher chooses stays. */
const FINGER = matchMedia('(hover: none)');
/** On stage, leaving it or waiting. */
const stateOf = (key: string, shown: string, left: string) => {
  if (key === shown) return 'in';
  return key === left ? 'out' : undefined;
};

/** The largest live tile of the portal. Its scenes take turns, the time of each drawn round its
 * button: the one on stage fades out a step to the right and the next fades in from the left. While
 * the mouse is over it nothing changes, and the letters and the object move apart. */
export function Stage({
  act,
  past,
  light,
  chosen,
  children,
}: Readonly<{
  act: Act;
  /** The lesson that was on stage before this one, for its scene to leave. */
  past?: Act;
  light: string;
  /** The teacher put this lesson on stage. */
  chosen: boolean;
  children: ReactNode;
}>) {
  const [first] = act.scenes as [Scene];
  const [onStage, setOnStage] = useState({
    act: act.id,
    scene: first.id,
    left: '',
    still: chosen && FINGER.matches,
  });
  const { scene: shown, left, still } = onStage;
  // Another lesson opens on its first scene.
  if (onStage.act !== act.id)
    setOnStage({
      act: act.id,
      scene: first.id,
      left: keyOf(onStage.act, shown),
      still: chosen && FINGER.matches,
    });
  const show = (scene: Scene['id'], still: boolean) =>
    setOnStage({
      act: act.id,
      scene,
      left: scene === shown ? left : keyOf(act.id, shown),
      still,
    });
  const at = act.scenes.findIndex(({ id }) => id === shown);
  const played = [
    ...(past && past.id !== act.id ? past.scenes : [])
      .map((scene) => ({ ...scene, key: keyOf(past!.id, scene.id) }))
      .filter(({ key }) => key === left),
    ...act.scenes.map((scene) => ({ ...scene, key: keyOf(act.id, scene.id) })),
  ];
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const { style } = event.currentTarget;
    const box = event.currentTarget.getBoundingClientRect();
    style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5));
    style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5));
  };
  return (
    <section className="th-stage" data-light={light} onPointerMove={follow}>
      {played.map(({ key, id, big, picture, children: words }) => (
        <div
          key={key}
          className="th-scene"
          data-scene={id}
          data-state={stateOf(key, keyOf(act.id, shown), left)}
          inert={key !== keyOf(act.id, shown)}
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
        {act.scenes.map(({ id, big, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === shown}
            onClick={() => show(id, FINGER.matches)}
          >
            <strong>{big}</strong>
            <span>{name}</span>
            {id === shown && !still ? (
              <svg aria-hidden="true">
                <rect
                  width="100%"
                  height="100%"
                  rx="11"
                  pathLength="100"
                  onAnimationEnd={() => show(act.scenes[(at + 1) % act.scenes.length]!.id, false)}
                />
              </svg>
            ) : null}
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
