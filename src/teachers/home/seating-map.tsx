import { Button } from '@heroui/react';
import { ArrowDownAZ, Armchair, LayoutGrid, Undo2, UsersRound } from 'lucide-react';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import {
  DeskGroupV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatsV1,
  DeskStatV1,
} from '../../shared/ui/desk-v1';
import type { SchoolClass, Student } from '../school';
import { subjectName } from '../subjects';
import { Face } from '../ui';
import { RoomPicture, RoomScreen, useStage } from './room';
import star from './assets/estrela-xerife.webp';
import { besideSeats, roomOn, seatsFor, type Point } from './plans';
import {
  arranges,
  freeDesks,
  MOST_ON_SEAT,
  onSeat,
  seatName,
  seatOf,
  whoArranges,
  type Arrangement,
  type Desks,
} from './seating';
import { together } from './measures';
import { nameIn } from './standing';

/** From this many px a press on a student is a drag. */
const DRAG_FROM = 6;
type Drag = { student: string; at: Point; over: number | null };

/** The seat nearest to a point of the stage, both in %; none well outside the room. */
function seatAt([x, y]: Point, seats: readonly Point[], ratio: number): number | null {
  if (x < -6 || x > 106 || y < -6 || y > 106) return null;
  const far = seats.map(([left, top]) => Math.hypot(left - x, (top - y) * ratio));
  return far.indexOf(Math.min(...far));
}

/** What is to be done with the seats that are shared; nothing when none is. */
function sharedTold([first, ...more]: readonly (readonly string[])[]): string {
  if (!first) return '';
  const going = first.length > 2 ? 'dois para outras' : 'um para outra';
  const what = more.length
    ? `${more.length + 1} carteiras têm mais de um aluno: leve cada um para a sua`
    : `${together.format(first)} na mesma carteira: leve ${going}`;
  return `${what}. O mapa ainda não foi gravado.`;
}

/**
 * Where each student sits, arranged by the godparents of the class: dragged with the finger or the mouse, or
 * by choosing a student and then a seat, which also works from the keyboard. On a seat with somebody both stay, and
 * the floor is yellow until one of them goes to another. Every other teacher only looks at it. The room is the class's
 * own, seen from its door as in the Sala (owner request of 01/01/2027), and whoever enrols shows up on a free seat. No
 * grade is shown here.
 */
export function SeatingMap({
  group,
  students,
  phone,
  desks,
  arrangement,
  trouble,
  onMove,
  onUndo,
  onAlphabetical,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  phone: boolean;
  desks: Desks;
  arrangement: Arrangement;
  /** Why the last change is not in the school. */
  trouble: string | null;
  onMove: (student: string, to: number) => void;
  onUndo?: () => void;
  onAlphabetical?: () => void;
}>) {
  const isMine = arranges(group);
  const { across, sheriff } = desks;
  const view = roomOn(phone, group.room);
  const { seats: seating } = arrangement;
  const seats = seatsFor(view, seating.length);
  const kept = seats[sheriff]!;
  const { right, down } = besideSeats(seats);
  const { stage, scale } = useStage(phone ? 0.39 : 0.9);
  /** The student chosen to change places. */
  const [held, setHeld] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** The seat the Tab key reaches; the arrows go to the others. */
  const [reached, setReached] = useState(0);
  const [news, setNews] = useState('');
  const pressed = useRef<{ student: string; x: number; y: number } | null>(null);
  /** The click that ends a drag is not a choice. */
  const dragEnded = useRef(false);

  const nameOf = (student: Student) => nameIn(student, students);
  const studentsAt = (seat: number) =>
    onSeat(arrangement, seat).flatMap((id) => students.find((student) => student.id === id) ?? []);
  const move = (id: string, to: number) => {
    const student = students.find((one) => one.id === id);
    const others = studentsAt(to);
    setHeld(null);
    if (!student || others.includes(student)) return;
    if (to === sheriff) return setNews('Essa carteira é do xerife e fica sempre vazia.');
    if (others.length === MOST_ON_SEAT)
      return setNews(`Já são ${MOST_ON_SEAT} nessa carteira. Leve um deles para outro lugar.`);
    onMove(id, to);
    setNews(others.length ? '' : `${nameOf(student)} foi para a ${seatName(to, desks)}.`);
  };
  /** Of those who share a seat, whoever is under the finger; from the keyboard, one after the other. */
  const pointedAt = (seat: number, event: { clientX: number; currentTarget: Element }) => {
    const there = studentsAt(seat);
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const at = Math.floor(((event.clientX - left) / (width || 1)) * there.length);
    return there[Math.min(there.length - 1, Math.max(0, at))]?.id ?? null;
  };
  const choose = (seat: number, pointed: string | null) => {
    const there = studentsAt(seat).map(({ id }) => id);
    const at = there.indexOf(held ?? '');
    if (held !== null && at < 0 && isMine) return move(held, seat);
    const next = pointed ?? there[at + 1] ?? null;
    setHeld(next === held ? null : next);
  };

  const pointerDown = (event: PointerEvent<HTMLButtonElement>, seat: number) => {
    dragEnded.current = false;
    const student = pointedAt(seat, event);
    if (!isMine || event.button !== 0 || !student) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pressed.current = { student, x: event.clientX, y: event.clientY };
  };
  const pointerMove = (event: PointerEvent) => {
    const start = pressed.current;
    const box = stage.current?.getBoundingClientRect();
    if (!start || !box) return;
    const { clientX, clientY } = event;
    if (!drag && Math.hypot(clientX - start.x, clientY - start.y) < DRAG_FROM) return;
    const at: Point = [
      ((clientX - box.left) / box.width) * 100,
      ((clientY - box.top) / box.height) * 100,
    ];
    setHeld(null);
    setDrag({ student: start.student, at, over: seatAt(at, seats, view.height / view.width) });
  };
  const pointerEnd = (drop: boolean) => {
    pressed.current = null;
    if (!drag) return;
    dragEnded.current = true;
    setDrag(null);
    if (drop && drag.over !== null) move(drag.student, drag.over);
  };
  const keyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setHeld(null);
      pressed.current = null;
      setDrag(null);
      return;
    }
    const arrows: Record<string, number> = {
      ArrowLeft: -right.step,
      ArrowRight: right.step,
      ArrowUp: -down.step,
      ArrowDown: down.step,
    };
    const step = arrows[event.key];
    if (!step) return;
    event.preventDefault();
    const next = reached + step;
    // From seat to seat of a row, it stops at the end of it.
    if (Math.abs(step) === 1 && Math.floor(next / across) !== Math.floor(reached / across)) return;
    event.currentTarget.closest('ol')?.querySelectorAll('button')[next]?.focus();
  };

  const heldStudent = students.find(({ id }) => id === held);
  const moving = drag?.student ?? held;
  const shared = seats.flatMap((_, seat) => {
    const there = studentsAt(seat);
    return there.length > 1 ? [there] : [];
  });
  const how = phone
    ? 'Arraste um aluno, ou toque nele e depois na carteira.'
    : 'Arraste um aluno, ou clique nele e depois na carteira.';
  const hint = isMine ? how : whoArranges(group);
  const toShare = sharedTold(shared.map((some) => some.map(nameOf)));
  let text = trouble ?? ([news, toShare].filter(Boolean).join(' ') || hint);
  if (heldStudent)
    text = isMine
      ? `Agora escolha a carteira de ${nameOf(heldStudent)}.`
      : `${nameOf(heldStudent)}: ${seatName(seatOf(arrangement, heldStudent.id), desks)}.`;
  return (
    <section className="tr-hero desk">
      <div className="tr-scene">
        <header>
          <h1 key={group.id} className="tr-letters">
            {group.label}
          </h1>
          <div className="tr-about">
            <strong>Mapa de Sala</strong>
            {group.room ? <p>Sala {group.room}</p> : null}
          </div>
          {isMine ? (
            <div className="tm-actions">
              <Button
                size="sm"
                variant="secondary"
                isDisabled={!onUndo}
                onPress={() => {
                  setHeld(null);
                  setNews('Mudança desfeita.');
                  onUndo?.();
                }}
              >
                <Undo2 size={15} aria-hidden="true" />
                Desfazer
              </Button>
              <Button
                size="sm"
                variant="secondary"
                isDisabled={!onAlphabetical}
                onPress={() => {
                  setHeld(null);
                  setNews('Todos em ordem alfabética.');
                  onAlphabetical?.();
                }}
              >
                <ArrowDownAZ size={15} aria-hidden="true" />
                Ordem alfabética
              </Button>
            </div>
          ) : null}
        </header>
        <div
          className="tr-stage tm-stage"
          ref={stage}
          data-arranges={isMine}
          data-moving={isMine && moving !== null}
          style={
            {
              aspectRatio: `${view.width} / ${view.height}`,
              '--scale': scale,
              '--ratio': view.width / view.height,
              '--near-x': right.near,
              '--near-y': down.near,
            } as CSSProperties
          }
        >
          <RoomPicture className="tr-picture" plan={view} free={freeDesks(seating)} />
          <RoomScreen
            view={view}
            group={group}
            headline={group.label}
            detail={subjectName(group.subject)}
          />
          <ol className="tm-seats" aria-label={`Carteiras do ${group.label}`}>
            {seats.map(([x, y], seat) => {
              const there = studentsAt(seat);
              const empty = seat === sheriff ? 'do xerife, sempre vazia' : 'vazia';
              const names = together.format(there.map(({ name }) => name));
              const many = there.length > 1 ? `, ${there.length} alunos na mesma carteira` : '';
              const label = names ? names + many : empty;
              return (
                <li
                  key={seatName(seat, desks)}
                  data-student={there[0]?.id}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <button
                    type="button"
                    tabIndex={seat === reached ? 0 : -1}
                    title={names || (seat === sheriff ? 'Carteira do xerife' : undefined)}
                    aria-label={`${seatName(seat, desks)}: ${label}`}
                    aria-pressed={there.some(({ id }) => id === held)}
                    data-taken={there.length > 0}
                    data-shared={there.length > 1}
                    data-kept={seat === sheriff}
                    data-over={drag?.over === seat && !there.some(({ id }) => id === drag.student)}
                    onFocus={() => setReached(seat)}
                    onKeyDown={keyDown}
                    onPointerDown={(event) => pointerDown(event, seat)}
                    onPointerMove={pointerMove}
                    onPointerUp={() => pointerEnd(true)}
                    onPointerCancel={() => pointerEnd(false)}
                    onClick={(event) => {
                      // From the keyboard a click has no detail.
                      if (dragEnded.current && event.detail) return;
                      choose(seat, event.detail ? pointedAt(seat, event) : null);
                    }}
                  />
                </li>
              );
            })}
          </ol>
          <ul className="tm-students" aria-hidden="true">
            <li style={{ left: `${kept[0]}%`, top: `${kept[1]}%` }}>
              <img className="tm-star" src={star} alt="" />
            </li>
            {shared.map((there) => {
              const [x, y] = seats[seatOf(arrangement, there[0]!.id)]!;
              return (
                <li
                  key={there[0]!.id}
                  className="tm-together"
                  style={{ left: `${x}%`, top: `${y}%`, zIndex: 101 }}
                >
                  {/* There is no room for the names, which are said under the room. */}
                  <span>{there.length} alunos</span>
                </li>
              );
            })}
            {students.map((student) => {
              const seat = seatOf(arrangement, student.id);
              const there = studentsAt(seat);
              const dragged = drag?.student === student.id;
              const isMoving = student.id === moving;
              const [x, y] = dragged ? drag.at : seats[seat]!;
              const among = {
                '--among': there.length,
                '--from-middle': there.indexOf(student) - (there.length - 1) / 2,
              } as CSSProperties;
              return (
                <li
                  key={student.id}
                  data-moving={isMoving}
                  data-dragged={dragged}
                  data-shares={there.length > 1 && !dragged}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    // Who is nearer is over who is behind.
                    zIndex: isMoving ? 102 : Math.round(y),
                    ...among,
                  }}
                >
                  <Face student={student} size="sm" />
                  <span>{nameOf(student)}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="tr-foot">
          <output className="tr-caption" data-shared={shared.length > 0}>
            {text}
          </output>
          {heldStudent && isMine ? (
            <Button size="sm" variant="secondary" onPress={() => setHeld(null)}>
              Cancelar
            </Button>
          ) : null}
        </div>
      </div>
      {phone ? null : (
        <div className="tr-side dark">
          <DeskPanelV1
            icon={LayoutGrid}
            title="Mapa de Sala"
            note={`${group.label}, ${students.length} alunos`}
          >
            <DeskStatsV1 label="A turma na sala">
              <DeskStatV1 icon={UsersRound} label="Alunos" value={students.length} />
              <DeskStatV1
                icon={Armchair}
                label="Carteiras livres"
                value={freeDesks(seating).length - 1}
              />
            </DeskStatsV1>
            <DeskGroupV1 label="Onde cada um senta">
              <ul className="tr-list">
                {students.map((student) => {
                  const seat = seatOf(arrangement, student.id);
                  const others = studentsAt(seat).filter((one) => one !== student);
                  const where = seatName(seat, desks);
                  return (
                    <li key={student.id} data-student={student.id}>
                      <button
                        type="button"
                        aria-pressed={student.id === held}
                        onClick={() => setHeld(student.id === held ? null : student.id)}
                      >
                        <DeskPersonV1
                          photo={<Face student={student} size="sm" />}
                          name={student.name}
                          note={
                            others.length
                              ? `${where}, com ${together.format(others.map(nameOf))}`
                              : where
                          }
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </DeskGroupV1>
          </DeskPanelV1>
        </div>
      )}
    </section>
  );
}
