import { Button } from '@heroui/react';
import { Hand, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import type { SchoolClass } from '../sample-data';
import { SUBJECTS } from '../subjects';
import { LANDINGS, SCHOOL_MODEL, SCHOOL_ROOMS, type Floor } from './school-rooms';
import { mountSchool, type SchoolScene, type Sign } from './school-scene';
import './school-map.css';

type Shift = SchoolClass['shift'];
const SHIFTS: { id: Shift; label: string }[] = [
  { id: 'matutino', label: 'Manhã' },
  { id: 'vespertino', label: 'Tarde' },
];
const FLOORS: { id: Floor; label: string }[] = [
  { id: 'cima', label: 'Em cima' },
  { id: 'baixo', label: 'Embaixo' },
];
/** Between two signs, so that none is over another. */
const GAP = 5;
/** And from the side of the screen. */
const EDGE = 6;

/** The signs over their rooms. The nearer one keeps its place, and one it would cover goes higher. */
function putSigns(
  found: ReadonlyMap<number, Sign>,
  signs: Map<number, HTMLElement>,
  poles: Map<number, SVGGElement>,
  { wide, low }: { wide: number; low: number },
) {
  const put: { left: number; right: number; top: number; bottom: number }[] = [];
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
    const left = Math.min(wide - width - EDGE, Math.max(EDGE, head.x - width / 2));
    let bottom = Math.min(low, head.y);
    for (let turn = 0; turn < put.length; turn += 1) {
      const over = put.find(
        (other) =>
          left < other.right + GAP &&
          left + width > other.left - GAP &&
          bottom - height < other.bottom + GAP &&
          bottom > other.top - GAP,
      );
      if (!over) break;
      bottom = over.top - GAP;
    }
    put.push({ left, right: left + width, top: bottom - height, bottom });
    element.style.transform = `translate(${left.toFixed(1)}px, ${(bottom - height).toFixed(1)}px)`;
    const pole = poles.get(id);
    if (!pole) continue;
    const [line, dot] = pole.children;
    line!.setAttribute('d', `M${foot.x} ${foot.y}L${left + width / 2} ${bottom - 2}`);
    dot!.setAttribute('cx', String(foot.x));
    dot!.setAttribute('cy', String(foot.y));
  }
}

/** The school without its roofs, to turn with a finger or the mouse: a sign over each room says
 * whose it is, and a touch on the sign or on the room itself goes in. */
export default function SchoolMap({
  classes,
  open,
  current,
  subjects,
  onClass,
  flying,
  onFly,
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
  /** The room it is flying to, already on the page under it, and how wide its picture is. */
  flying: { room: number; points: number; phone: boolean } | null;
  /** Asks for the class's room to be put under it, to land there; false when it has none. */
  onFly: (group: SchoolClass) => boolean;
  /** `over`: the room is where its picture is. Then, once it has faded, there is nothing to see. */
  onLanded: (over: boolean) => void;
  onClose: () => void;
}>) {
  const [shift, setShift] = useState<Shift>(open.shift);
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
  const here = new Map(
    classes
      .filter((group) => group.room !== undefined && group.shift === shift)
      .map((group) => [group.room!, group]),
  );
  const pick = (room: number) => {
    const group = here.get(room);
    if (!group || flying) return;
    if (!LANDINGS[room] || !onFly(group)) scene.current?.enter(room, () => onClass(group.id));
  };
  const latest = useRef(pick);
  latest.current = pick;

  useEffect(() => {
    let gone = false;
    mountSchool(canvas.current!, SCHOOL_MODEL!, {
      // On a tall screen the school goes under the page's name.
      taken: () => ({
        over:
          parseFloat(getComputedStyle(canvas.current!).getPropertyValue('--bars')) +
          (matchMedia('(max-width: 759px)').matches ? 92 : 0),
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
        if (gone) return mounted.dispose();
        scene.current = mounted;
        setState('ready');
      },
      () => gone || setState('failed'),
    );
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);
  const landed = useRef(onLanded);
  landed.current = onLanded;
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (!flying) return;
    const { room, points, phone } = flying;
    // The page under it takes a moment to be measured: its bar grows with the classes.
    const wait = window.setTimeout(() => {
      const picture = document.querySelector('.tr-picture');
      if (!picture) return landed.current(false);
      const box = picture.getBoundingClientRect();
      scene.current!.land(room, LANDINGS[room]![phone ? 'phone' : 'desk'], box, points, () => {
        setArrived(true);
        landed.current(true);
      });
    }, 90);
    return () => clearTimeout(wait);
  }, [flying]);
  const rooms = [...here.keys()].join();
  const openRoom = open.shift === shift ? open.room : undefined;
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
      data-arrived={arrived}
      inert={flying !== null}
      onTransitionEnd={(event) => {
        if (arrived && event.target === canvas.current) onLanded(false);
      }}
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
          {[...here].map(([room, group]) => (
            <li
              key={room}
              ref={(element) => {
                if (element) signs.current.set(room, element);
                else signs.current.delete(room);
              }}
            >
              <button
                type="button"
                data-lit={room === lit}
                data-open={room === openRoom}
                aria-label={`${group.label}, ${SUBJECTS[group.subject].name}, sala ${room}`}
                onClick={() => pick(room)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setLit(room)}
                onPointerLeave={() => setLit(null)}
                onFocus={() => setLit(room)}
                onBlur={() => setLit(null)}
              >
                <strong>{group.label}</strong>
                <span>
                  {group.id === current ? <i aria-label="Em aula agora" /> : null}
                  Sala {room}
                  {SCHOOL_ROOMS[room]!.floor === 'baixo' && floor === 'cima' ? ', embaixo' : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {state === 'coming' ? <p role="status">Abrindo a escola</p> : null}
        {state === 'failed' ? (
          <p role="alert">Este aparelho não abriu a escola em 3D. Escolha a turma nos botões.</p>
        ) : null}
        {state === 'ready' && !here.size ? <p>Nenhuma turma sua neste turno.</p> : null}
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
          <DeskChoiceV1 label="Turno" strong items={SHIFTS} value={shift} onChange={setShift} />
        </div>
        <div className="tr-lenses">
          <DeskChoiceV1 label="Andar" strong items={FLOORS} value={floor} onChange={setFloor} />
        </div>
      </div>
    </section>
  );
}
