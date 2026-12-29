import { Button } from '@heroui/react';
import { Hand, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import type { SchoolClass } from '../sample-data';
import { SUBJECTS } from '../subjects';
import { landingIn, SCHOOL_MODEL, SCHOOL_ROOMS, type Floor } from './school-rooms';
import type { Plan, Point } from './plans';
import { projection, SCREEN_WIDTH } from './room';
import { mountSchool, type Picture, type SchoolScene, type Sign } from './school-scene';
import './school-map.css';

export type Flying = { way: 'in' | 'out'; plan: Plan; phone: boolean };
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
function goingAlong(
  box: DOMRect,
  plan: Plan,
): Pick<Picture, 'places' | 'follow'> & { leave: () => void } {
  const students = [...document.querySelectorAll<HTMLElement>('.tr-students li')];
  const places = students.map(({ style }): Point => [
    Number.parseFloat(style.left),
    Number.parseFloat(style.top),
  ]);
  const screen = document.querySelector<HTMLElement>('.tr-screen');
  const still = screen?.style.transform ?? '';
  const high = Math.round(SCREEN_WIDTH * plan.screenRatio);
  const inFrame = ({ x, y }: { x: number; y: number }): Point => [
    ((x - box.left) / box.width) * SCREEN_WIDTH,
    ((y - box.top) / box.width) * SCREEN_WIDTH,
  ];
  return {
    places,
    follow: (seats, corners) => {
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
  current,
  subjects,
  onClass,
  plans,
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
  /** The class in a lesson now. */
  current?: string;
  subjects?: ReactNode;
  onClass: (id: string) => void;
  /** The rooms it may fly to, and the one it is flying to or from, already on the page. */
  plans: readonly Plan[];
  flying: Flying | null;
  /** A room with no flight of its own, to rise from. */
  risesFrom?: number;
  /** Asks for the class's room to be put under it, to land there; false when it has none. */
  onFly: (group: SchoolClass) => boolean;
  /** The school is where the room's picture was, and leaves. */
  onTakeOff: () => void;
  /** The room is where its picture is, with everybody in it, or the whole school is in sight. */
  onLanded: () => void;
  onClose: () => void;
}>) {
  const [floor, setFloor] = useState<Floor>('cima');
  const [lit, setLit] = useState<number | null>(null);
  const [state, setState] = useState<'coming' | 'ready' | 'failed'>('coming');
  /** Until it is turned for the first time, how to is said. */
  const [turned, setTurned] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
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
    if (!onFly(group)) scene.current?.enter(group.room!, () => onClass(group.id));
  };
  /** A touch on the room itself, which has two classes, is for the one of the shift in sight. */
  const pickRoom = (room: number) => {
    const both = here.get(room) ?? [];
    pick(both.find(({ shift }) => shift === open.shift) ?? both[0]);
  };
  const latest = useRef(pickRoom);
  latest.current = pickRoom;

  const leaving = useRef(false);
  leaving.current = flying?.way === 'out' && !flying.phone;

  useEffect(() => {
    const gone = new AbortController();
    mountSchool(canvas.current!, SCHOOL_MODEL, plans, risesFrom, gone.signal, {
      // On a tall screen the school goes under the page's name, and on a wide one it leaves room for a sign.
      taken: () => ({
        over:
          Number.parseFloat(getComputedStyle(canvas.current!).getPropertyValue('--bars')) -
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
          wide: canvas.current!.clientWidth,
          low: canvas.current!.clientHeight - (foot.current?.offsetHeight ?? 0),
        }),
    }).then(
      (mounted) => {
        if (gone.signal.aborted) return mounted.dispose();
        scene.current = mounted;
        setState('ready');
      },
      () => gone.signal.aborted || setState('failed'),
    );
    return () => {
      gone.abort();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);
  const told = useRef({ onTakeOff, onLanded });
  told.current = { onTakeOff, onLanded };
  useEffect(() => {
    if (!flying || state === 'coming') return;
    const { way, plan, phone } = flying;
    // The page under it takes a moment to be measured: its bar grows with the classes.
    const wait = window.setTimeout(
      () => {
        const picture = document.querySelector('.tr-picture');
        if (!picture || !scene.current) return told.current.onLanded();
        const box = picture.getBoundingClientRect();
        const { places, follow, leave } = goingAlong(box, plan);
        void scene.current.fly(
          way,
          plan.room,
          landingIn(plan.room, phone),
          { box, plan, places, follow },
          {
            begun: () => told.current.onTakeOff(),
            done: () => {
              // Gone up, they go with their page, where they are.
              if (way === 'in') leave();
              told.current.onLanded();
            },
          },
        );
      },
      way === 'in' ? 90 : 0,
    );
    return () => clearTimeout(wait);
  }, [flying, state]);
  const rooms = [...here.keys()].join();
  const openRoom = open.room;
  useEffect(() => {
    scene.current?.offer(rooms ? rooms.split(',').map(Number) : [], openRoom);
  }, [rooms, openRoom, state]);
  useEffect(() => scene.current?.light(lit), [lit, state]);
  useEffect(() => scene.current?.show(floor), [floor, state]);

  return (
    <section
      className="sm"
      aria-label="Turmas na escola"
      data-state={state}
      data-flying={flying !== null}
      inert={flying !== null}
    >
      <canvas
        ref={canvas}
        data-room={lit !== null}
        aria-hidden="true"
        onPointerDown={() => setTurned(true)}
      />
      <h1 className="tr-letters">Turmas</h1>
      <div className="sm-view">
        <svg aria-hidden="true">
          {[...here.keys()].map((room) => (
            <g
              key={room}
              data-lit={room === lit}
              data-open={room === openRoom}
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
                onPointerEnter={(event) => event.pointerType === 'mouse' && setLit(room)}
                onPointerLeave={() => setLit(null)}
              >
                {both.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    data-open={group.id === open.id}
                    aria-label={`${group.label}, ${SHIFTS[group.shift]}, ${SUBJECTS[group.subject].name}, sala ${room}`}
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
        {state === 'coming' ? <p role="status">Abrindo a escola</p> : null}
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
