import { useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import type { ClassTerm, SchoolClass, Student } from '../school';
import { desksOf, planOf, seatsFor } from './plans';
import { RoomPicture } from './room';
import { freeDesks, seated as seatedIn } from './seating';
import { FINGER } from './device';
import { standingOf } from './standing';
import { TimeLeft } from './time-left';

/** A few giant letters behind an object, and at the side what they mean. */
export type Scene = {
  id: string;
  /** Its colours, one for each place on stage. */
  look: 'aula' | 'ajuda' | 'escola';
  big: string;
  /** Under the letters, on the button that brings the scene in. */
  name: string;
  picture: ReactNode;
  children: ReactNode;
};

/** The scenes of one lesson. The facts share the last place: each time the school comes in, it tells
 * the next one. */
export type Act = { id: string; scenes: Scene[]; facts: Scene[] };

/** How wide each giant letter is, in ems of its own size. */
const LETTER_EMS = 0.65;
const keyOf = (act: string, scene: string) => `${act}/${scene}`;
const keyed = ({ id: act, scenes, facts }: Act) =>
  [...scenes, ...facts].map((scene) => ({ ...scene, key: keyOf(act, scene.id) }));
/** What is in each place once some of the facts have been told. */
const placesOf = ({ scenes, facts }: Act, told: number) => [...scenes, facts[told % facts.length]!];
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
  // Without a lesson ahead there is only what the school has to tell.
  const [first] = [...act.scenes, ...act.facts] as [Scene];
  const [onStage, setOnStage] = useState({
    act: act.id,
    scene: first.id,
    left: '',
    told: 0,
    still: chosen && FINGER.matches,
  });
  const { scene: shown, left, told, still } = onStage;
  const places = placesOf(act, told);
  const at = places.findIndex(({ id }) => id === shown);
  /** Once the fact on stage leaves, its place already has the next one. */
  const toldThen = act.scenes.some(({ id }) => id === shown) ? told : told + 1;
  // Another lesson opens on its first scene, and so does the school when what it was telling is no more: with the
  // absences read, it has other things to tell.
  if (onStage.act !== act.id || at < 0)
    setOnStage({
      act: act.id,
      scene: placesOf(act, toldThen)[0]!.id,
      left: keyOf(onStage.act, shown),
      told: toldThen,
      still: chosen && FINGER.matches,
    });
  const show = (place: number, still: boolean) => {
    const scene = placesOf(act, toldThen)[place]!.id;
    setOnStage({
      act: act.id,
      scene,
      left: scene === shown ? left : keyOf(act.id, shown),
      told: toldThen,
      still,
    });
  };
  const played = [...(past && past.id !== act.id ? keyed(past) : []), ...keyed(act)].filter(
    ({ key }) => key === left || places.some(({ id }) => key === keyOf(act.id, id)),
  );
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const { style } = event.currentTarget;
    const box = event.currentTarget.getBoundingClientRect();
    style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5));
    style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5));
  };
  return (
    <section className="th-stage" data-light={light} onPointerMove={follow}>
      {played.map(({ key, look, big, picture, children: words }) => (
        <div
          key={key}
          className="th-scene"
          data-scene={look}
          data-state={stateOf(key, keyOf(act.id, shown), left)}
          inert={key !== keyOf(act.id, shown)}
        >
          <div
            className="th-set"
            style={{ '--ems': big.length * LETTER_EMS } as CSSProperties}
            // A finger on the object holds the scene, as the mouse does.
            onPointerDown={() => FINGER.matches && setOnStage({ ...onStage, still: true })}
          >
            <b className="th-big" aria-hidden="true">
              {big}
            </b>
            {picture}
          </div>
          <div className="th-info">{words}</div>
        </div>
      ))}
      <header className="th-hello">{children}</header>
      <nav className="th-acts" aria-label="Em cena">
        {places.map(({ look, big, name }, place) => (
          <button
            key={look}
            type="button"
            aria-pressed={place === at}
            onClick={() => show(place, FINGER.matches)}
          >
            <strong key={big}>{big}</strong>
            <span key={name}>{name}</span>
            {place === at && !still ? (
              <TimeLeft
                key={keyOf(act.id, shown)}
                onEnd={() => show((at + 1) % places.length, false)}
              />
            ) : null}
          </button>
        ))}
      </nav>
    </section>
  );
}

/** The class in its room: the lights go down and stay only on who needs help. */
export function LitRoom({
  group,
  students,
  term,
}: Readonly<{ group: SchoolClass; students: Student[]; term: ClassTerm }>) {
  const plan = planOf(group.room, 'door');
  const order = seatedIn(group.seats, students, desksOf(group.room));
  const free = freeDesks(order);
  const seats = seatsFor(plan, order.length);
  const seated = students.map((student) => {
    const [x, y] = seats[order.indexOf(student.id)]!;
    return { id: student.id, standing: standingOf(student, term), x, y };
  });
  const holes = seated
    .filter(({ standing }) => standing.needsHelp)
    .map(({ x, y }) => `radial-gradient(7.5% 11% at ${x}% ${y + 1}%, transparent 40%, #000 100%)`)
    .join(',');
  return (
    <span
      className="th-object th-room"
      style={{ '--ratio': plan.width / plan.height } as CSSProperties}
    >
      <RoomPicture plan={plan} free={free} />
      <RoomPicture plan={plan} free={free} mask={holes} />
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
