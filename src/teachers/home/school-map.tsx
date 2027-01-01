import { Button } from '@heroui/react';
import { Hand, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import type { SchoolClass } from '../school';
import { subjectName } from '../subjects';
import { landingIn, SCHOOL_MODEL, SCHOOL_ROOMS, type Floor } from './school-rooms';
import type { ClassPlan, Plan, Point } from './plans';
import { projection, SCREEN_WIDTH } from './room';
import { theSchool, type Picture, type SchoolScene, type Sign } from './school-scene';
import './school-map.css';

export { isSchoolReady } from './school-scene';
/** Has the school made and the pictures of the room it may leave from at hand, and those of the rooms
 * it may go to on the device, before anybody asks for them. */
export const prepareSchool = async (here: ClassPlan | null, others: readonly ClassPlan[]) => {
  const school = await theSchool(SCHOOL_MODEL);
  if (here) await school.bring(here);
  for (const { light, bare, school: around } of others)
    for (const picture of [light, bare, around])
      if (picture) await fetch(picture).then((it) => it.blob());
};

/** The school by day and, over it, with the lamp of a room on; where the sign of the room goes in them. */
export const takeSchool = async (
  room: number,
  onto: () => readonly [day: HTMLCanvasElement, lit: HTMLCanvasElement] | null,
): Promise<Point | null> => {
  const school = await theSchool(SCHOOL_MODEL);
  const both = onto();
  if (!both) return null;
  school.take(room, false, both[0]);
  return school.take(room, true, both[1]);
};

/** On its way into a room from the whole school, out of one to it, or across it from one to another,
 * chosen at that moment (`since`). */
export type Flying = { phone: boolean } & (
  | { way: 'in'; to: ClassPlan }
  | { way: 'out'; from: ClassPlan }
  | { way: 'across'; from: ClassPlan; to: ClassPlan; since: number }
);
/** Whoever is in the room it leaves for another goes first. */
const LEAVE_MS = 160;
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
/** Whether the page of a room is here: it comes right after a flight is asked for. */
async function hasPicture(): Promise<boolean> {
  const asked = performance.now();
  while (!document.querySelector('.tr-picture')) {
    if (performance.now() - asked > 1000) return false;
    await new Promise(requestAnimationFrame);
  }
  return true;
}
const SHIFTS = { matutino: 'manhã', vespertino: 'tarde' } as const;
const FLOORS: { id: Floor; label: string }[] = [
  { id: 'cima', label: 'Em cima' },
  { id: 'baixo', label: 'Embaixo' },
];
/** Between two signs, so that none is over another. */
const GAP = 5;
/** And from the side of the screen. */
const EDGE = 6;

/** Where a sign may be on its pole, and how far the pole stays from its ends. */
const SIDES = [0, 1, -1];
const POLE_IN = 16;

type Box = { left: number; right: number; top: number; bottom: number };
/** How high a sign goes up from `from` to be over none of the others. */
function clearOf(
  put: readonly Box[],
  { left, right, height }: { left: number; right: number; height: number },
  from: number,
): number {
  let bottom = from;
  const under = () =>
    put.find(
      (other) =>
        left < other.right + GAP &&
        right > other.left - GAP &&
        bottom - height < other.bottom + GAP &&
        bottom > other.top - GAP,
    );
  // Always further up: it ends over the last of them.
  for (let over = under(); over; over = under()) bottom = over.top - GAP;
  return bottom;
}

/** The signs over their rooms. The nearer one keeps its place, and one it would cover goes higher. */
function putSigns(
  found: ReadonlyMap<number, Sign>,
  signs: Map<number, HTMLElement>,
  poles: Map<number, SVGGElement>,
  { wide, low }: { wide: number; low: number },
) {
  const put: Box[] = [];
  for (const [id, element] of signs) {
    const seen = found.has(id);
    element.hidden = !seen;
    const pole = poles.get(id);
    if (pole) pole.style.visibility = seen ? 'visible' : 'hidden';
  }
  const near = [...found].sort(([, a], [, b]) => a.depth - b.depth);
  for (const [id, { foot, head }] of near) {
    const element = signs.get(id);
    if (!element) continue;
    const { offsetWidth: width, offsetHeight: height } = element;
    /** Right over its pole, or with the pole near one of its ends. */
    const at = (side: number) => {
      const left = Math.min(
        wide - width - EDGE,
        Math.max(EDGE, head.x - width / 2 + side * (width / 2 - POLE_IN)),
      );
      const from = Math.min(low, head.y);
      return { side, left, bottom: clearOf(put, { left, right: left + width, height }, from) };
    };
    // It keeps the side it is on, unless another spares it a good climb: it would jump as it turns.
    const kept = at(Number(element.dataset.side ?? 0));
    const [best] = SIDES.map(at).sort((a, b) => b.bottom - a.bottom);
    const { side, left, bottom } = best!.bottom - kept.bottom > height / 2 ? best! : kept;
    element.dataset.side = String(side);
    put.push({ left, right: left + width, top: bottom - height, bottom });
    element.style.transform = `translate(${left.toFixed(1)}px, ${(bottom - height).toFixed(1)}px)`;
    const pole = poles.get(id);
    if (!pole) continue;
    const [line, dot] = pole.children;
    line!.setAttribute(
      'd',
      `M${foot.x} ${foot.y}L${Math.min(left + width - POLE_IN, Math.max(left + POLE_IN, head.x))} ${bottom - 2}`,
    );
    dot!.setAttribute('cx', String(foot.x));
    dot!.setAttribute('cy', String(foot.y));
  }
}

/** The room's students and the words on its screen, which are the page's own, go with the room from
 * the moment the flight leaves, each in its place. */
function goingAlong(canvas: HTMLCanvasElement, plan: ClassPlan): Picture & { leave: () => void } {
  const picture = document.querySelector('.tr-picture')!;
  /** The page may be drawn smaller than it is measured (`zoom`): everything here is in its own px. */
  const own = canvas.clientWidth / canvas.getBoundingClientRect().width;
  const students = [...document.querySelectorAll<HTMLElement>('.tr-students li')];
  const places = students.map(({ style }): Point => [
    Number.parseFloat(style.left),
    Number.parseFloat(style.top),
  ]);
  const screen = document.querySelector<HTMLElement>('.tr-screen');
  const still = screen?.style.transform ?? '';
  const high = Math.round(SCREEN_WIDTH * plan.screenRatio);
  return {
    plan,
    places,
    box: () => {
      const { left, top, width, height } = picture.getBoundingClientRect();
      return new DOMRect(left * own, top * own, width * own, height * own);
    },
    follow: (box, seats, corners) => {
      const inFrame = ({ x, y }: { x: number; y: number }): Point => [
        ((x - box.left) / box.width) * SCREEN_WIDTH,
        ((y - box.top) / box.width) * SCREEN_WIDTH,
      ];
      students.forEach((student, index) => {
        const [left, top] = places[index]!;
        const { x, y, scale } = seats[index]!;
        const [dx, dy] = [
          x - box.left - (left / 100) * box.width,
          y - box.top - (top / 100) * box.height,
        ];
        student.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      });
      const [a, b, c, d] = corners.map(inFrame);
      if (screen) screen.style.transform = projection(SCREEN_WIDTH, high, [a!, b!, c!, d!]);
    },
    leave: () => {
      for (const student of students) student.style.transform = '';
      if (screen) screen.style.transform = still;
    },
  };
}

/** The school with its classrooms open, to turn with a finger or the mouse: a sign over each room says
 * whose it is, and a touch on the sign or on the room itself goes in. */
export default function SchoolMap({
  classes,
  open,
  asked,
  current,
  subjects,
  onClass,
  onAway,
  flying,
  risesFrom,
  onFly,
  onTakeOff,
  onLanded,
  onClose,
}: Readonly<{
  classes: SchoolClass[];
  /** The class the other pages are on. */
  open: SchoolClass;
  /** The ones the robot was asked about: their rooms are lit. */
  asked: readonly string[];
  /** The class in a lesson now. */
  current?: string;
  subjects?: ReactNode;
  onClass: (id: string) => void;
  /** A touch out of the school. */
  onAway: () => void;
  /** The way it is flying, with a room's page under it. */
  flying: Flying | null;
  /** A room with no flight of its own, to rise from. */
  risesFrom?: number;
  /** Asks for the class's room to be put under it, to land there; false when it has none. */
  onFly: (group: SchoolClass) => boolean;
  /** The school is where the room's picture was, and leaves: to another room, whose page it is from
   * now on. */
  onTakeOff: () => void;
  /** The room is where its picture is, with everybody in it, or the whole school is in sight. */
  onLanded: () => void;
  onClose: () => void;
}>) {
  const [floor, setFloor] = useState<Floor>('cima');
  const [lit, setLit] = useState<number | null>(null);
  const [state, setState] = useState<'coming' | 'ready' | 'failed'>('coming');
  /** It opened with a flight, and is not brought to sight once more after it. */
  const [flew] = useState(flying !== null);
  /** Until it is turned for the first time, how to is said. */
  const [turned, setTurned] = useState(false);
  const section = useRef<HTMLElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const scene = useRef<SchoolScene>(null);
  const signs = useRef(new Map<number, HTMLElement>());
  const poles = useRef(new Map<number, SVGGElement>());
  /** The classes of each room, the morning's first. */
  const here = new Map<number, SchoolClass[]>();
  for (const group of [...classes].sort((a, b) => a.shift.localeCompare(b.shift)))
    if (group.room !== undefined) here.set(group.room, [...(here.get(group.room) ?? []), group]);
  const pick = (group: SchoolClass | undefined) => {
    if (!group || flying) return;
    if (onFly(group)) return;
    if (scene.current) scene.current.enter(group.room!, () => onClass(group.id));
    else onClass(group.id);
  };
  /** A touch on the room itself, which has two classes, is for the one of the shift in sight. */
  const pickRoom = (room: number | null) => {
    if (room === null) return onAway();
    const both = here.get(room) ?? [];
    pick(both.find(({ shift }) => shift === open.shift) ?? both[0]);
  };
  const latest = useRef(pickRoom);
  latest.current = pickRoom;

  const leaving = useRef(false);
  leaving.current = flying?.way === 'out' && !flying.phone;

  useEffect(() => {
    let leave: (() => void) | undefined;
    let isGone = false;
    theSchool(SCHOOL_MODEL).then(
      (school) => {
        if (isGone) return;
        const { canvas } = school;
        canvas.ariaHidden = 'true';
        section.current!.insertBefore(canvas, section.current!.firstChild);
        scene.current = school;
        leave = school.appear(
          {
            // On a tall screen the school goes under the page's name, and on a wide one it leaves room for a sign.
            taken: () => ({
              over:
                Number.parseFloat(getComputedStyle(canvas).getPropertyValue('--bars')) -
                // The room's own bar, on a computer, goes when the school is reached.
                (leaving.current
                  ? (document.querySelector<HTMLElement>('.tp-where')?.offsetHeight ?? 0)
                  : 0) +
                (matchMedia('(max-width: 759px)').matches ? 92 : 34),
              under: foot.current?.offsetHeight ?? 0,
            }),
            onHover: setLit,
            onPick: (room) => latest.current(room),
            onSigns: (found) =>
              putSigns(found, signs.current, poles.current, {
                wide: canvas.clientWidth,
                low: canvas.clientHeight - (foot.current?.offsetHeight ?? 0),
              }),
          },
          risesFrom,
        );
        setState('ready');
      },
      () => isGone || setState('failed'),
    );
    return () => {
      isGone = true;
      leave?.();
      scene.current = null;
    };
  }, []);
  const told = useRef({ onTakeOff, onLanded });
  told.current = { onTakeOff, onLanded };
  useEffect(() => {
    if (!flying || state === 'coming') return;
    let isOver = false;
    const { dataset } = section.current!.closest<HTMLElement>('.tr')!;
    if (flying.way !== 'out') void scene.current?.bring(flying.to);
    const travel = async (school: SchoolScene) => {
      const landing = ({ room }: Plan) => landingIn(room, flying.phone);
      if (flying.way !== 'in') {
        const { from } = flying;
        const hasGone =
          flying.way === 'across' && sleep(flying.since + LEAVE_MS - performance.now());
        const isThere = await school.stand(landing(from), goingAlong(school.canvas, from));
        await hasGone;
        if (!isThere || isOver) return;
        flushSync(() => told.current.onTakeOff());
      }
      // Gone up, whoever was in the room goes with its page.
      if (flying.way === 'out') await school.leave();
      else {
        const { follow, ...along } = goingAlong(school.canvas, flying.to);
        await school.fly(landing(flying.to), {
          ...along,
          follow: (...where) => {
            dataset.near = 'true';
            follow(...where);
          },
        });
        along.leave();
      }
    };
    void hasPicture().then(async (isHere) => {
      if (isOver) return;
      if (scene.current && isHere) await travel(scene.current);
      if (!isOver) told.current.onLanded();
    });
    return () => {
      isOver = true;
      delete dataset.near;
    };
  }, [flying, state]);
  const rooms = [...here.keys()].join();
  const openRoom = open.room;
  useEffect(() => {
    scene.current?.offer(rooms ? rooms.split(',').map(Number) : [], openRoom);
  }, [rooms, openRoom, state]);
  useEffect(() => scene.current?.light(lit), [lit, state]);
  const isAsked = (group: SchoolClass) => asked.includes(group.label);
  const shining = [...here]
    .filter(([, both]) => both.some(isAsked))
    .map(([room]) => room)
    .join();
  useEffect(() => {
    const its = shining ? shining.split(',').map(Number) : [];
    scene.current?.shine(its);
    if (!its.length) return;
    // The two rooms below are only seen without the floor over them.
    setFloor(its.every((room) => SCHOOL_ROOMS[room]!.floor === 'baixo') ? 'baixo' : 'cima');
  }, [shining, state]);
  // Not on the way: a flight has the floors as it needs them.
  useEffect(() => {
    if (!flying) scene.current?.show(floor);
  }, [floor, state, flying]);

  return (
    <section
      ref={section}
      className="sm"
      aria-label="Turmas na escola"
      data-state={state}
      data-room={lit !== null}
      data-flying={flying?.way}
      data-flew={flew}
      data-asked={shining !== ''}
      inert={flying !== null}
      onPointerDown={({ target }) => target instanceof HTMLCanvasElement && setTurned(true)}
    >
      <h1 className="tr-letters">Turmas</h1>
      <div className="sm-view">
        <svg aria-hidden="true">
          {[...here].map(([room, both]) => (
            <g
              key={room}
              data-lit={room === lit}
              data-open={room === openRoom}
              data-asked={both.some(isAsked)}
              ref={(element) => {
                if (element) poles.current.set(room, element);
                else poles.current.delete(room);
              }}
            >
              <path />
              <circle r="4" />
            </g>
          ))}
        </svg>
        <ul>
          {[...here].map(([room, both]) => (
            <li
              key={room}
              ref={(element) => {
                if (element) signs.current.set(room, element);
                else signs.current.delete(room);
              }}
            >
              <div
                className="sm-sign"
                data-lit={room === lit}
                data-asked={both.some(isAsked)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setLit(room)}
                onPointerLeave={() => setLit(null)}
              >
                {both.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    data-open={group.id === open.id}
                    data-asked={isAsked(group)}
                    aria-label={`${group.label}, ${SHIFTS[group.shift]}, ${subjectName(group.subject)}, sala ${room}`}
                    onClick={() => pick(group)}
                    onFocus={() => setLit(room)}
                    onBlur={() => setLit(null)}
                  >
                    {group.label}
                    {group.id === current ? <i aria-label="Em aula agora" /> : null}
                  </button>
                ))}
                <span>
                  Sala {room}
                  {SCHOOL_ROOMS[room]!.floor === 'baixo' && floor === 'cima' ? ', embaixo' : ''}
                </span>
              </div>
            </li>
          ))}
        </ul>
        {state === 'coming' ? <output>Abrindo a escola</output> : null}
        {state === 'failed' ? (
          <p role="alert">Este aparelho não abriu a escola em 3D. Escolha a turma nos botões.</p>
        ) : null}
        {state === 'ready' && !turned ? (
          <p className="sm-hint">
            <Hand size={15} aria-hidden="true" />
            Arraste para girar, toque na sala para entrar
          </p>
        ) : null}
      </div>
      <Button
        isIconOnly
        variant="secondary"
        className="sm-close"
        aria-label="Fechar a escola"
        onPress={onClose}
      >
        <X size={19} />
      </Button>
      <div className="sm-foot" ref={foot}>
        {subjects}
        <div className="tr-lenses">
          <DeskChoiceV1 label="Andar" strong items={FLOORS} value={floor} onChange={setFloor} />
        </div>
      </div>
    </section>
  );
}
