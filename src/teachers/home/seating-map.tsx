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
import { together } from './measures';
import { planOf, seatsFor, type Point } from './plans';
import { arranges, freeDesks, seatName, type Desks, type Seating } from './seating';
import { nameIn } from './standing';

/** From this many px a press on a student is a drag. */
const DRAG_FROM = 6;
/** Seats and rows each arrow goes. */
const ARROWS: Record<string, readonly [seats: number, rows: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
type Drag = { seat: number; at: Point; over: number | null };

/** The seat nearest to a point of the stage, both in %; none well outside the room. */
function seatAt([x, y]: Point, seats: readonly Point[], ratio: number): number | null {
  if (x < -6 || x > 106 || y < -6 || y > 106) return null;
  const far = seats.map(([left, top]) => Math.hypot(left - x, (top - y) * ratio));
  return far.indexOf(Math.min(...far));
}

/** Who moves the students of a class, for a teacher who does not. */
const whoArranges = ({ godparents }: SchoolClass) =>
  godparents.length
    ? `Só quem é padrinho da turma muda os lugares: ${together.format(godparents.map(({ name }) => name))}.`
    : 'Esta turma ainda não tem padrinho: ninguém muda os lugares.';

/**
 * Where each student sits, arranged by the godparents of the class: dragged with the finger or the mouse, or
 * by choosing a student and then a seat, which also works from the keyboard. Every other teacher only looks at
 * it. The room is the class's own, and whoever enrols shows up on a free seat. No grade is shown here.
 */
export function SeatingMap({
  group,
  students,
  phone,
  desks,
  seating,
  trouble,
  onMove,
  onUndo,
  onAlphabetical,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  phone: boolean;
  desks: Desks;
  seating: Seating;
  /** Why the last change is not in the school. */
  trouble: string | null;
  onMove: (from: number, to: number) => void;
  onUndo?: () => void;
  onAlphabetical?: () => void;
}>) {
  const isMine = arranges(group);
  const { across, sheriff } = desks;
  const view = planOf(group.room, 'above');
  const seats = seatsFor(view, seating.length);
  const kept = seats[sheriff]!;
  const { stage, scale } = useStage(phone ? 0.39 : 0.9);
  /** The seat of the student chosen to change places. */
  const [held, setHeld] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** The seat the Tab key reaches; the arrows go to the others. */
  const [reached, setReached] = useState(0);
  const [news, setNews] = useState('');
  const pressed = useRef<{ seat: number; x: number; y: number } | null>(null);
  /** The click that ends a drag is not a choice. */
  const dragEnded = useRef(false);

  const studentAt = (seat: number) => students.find(({ id }) => id === seating[seat]);
  const move = (from: number, to: number) => {
    const student = studentAt(from);
    const other = studentAt(to);
    setHeld(null);
    if (!student || from === to) return;
    if (to === sheriff) {
      setNews('Essa carteira é do xerife e fica sempre vazia.');
      return;
    }
    onMove(from, to);
    setNews(
      other
        ? `${nameIn(student, students)} e ${nameIn(other, students)} trocaram de lugar.`
        : `${nameIn(student, students)} foi para a ${seatName(to, desks)}.`,
    );
  };
  const choose = (seat: number) => {
    if (held !== null && isMine) move(held, seat);
    else setHeld(studentAt(seat) ? seat : null);
  };

  const pointerDown = (event: PointerEvent<HTMLButtonElement>, seat: number) => {
    dragEnded.current = false;
    if (!isMine || event.button !== 0 || !studentAt(seat)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pressed.current = { seat, x: event.clientX, y: event.clientY };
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
    setDrag({ seat: start.seat, at, over: seatAt(at, seats, view.height / view.width) });
  };
  const pointerEnd = (drop: boolean) => {
    pressed.current = null;
    if (!drag) return;
    dragEnded.current = true;
    setDrag(null);
    if (drop && drag.over !== null) move(drag.seat, drag.over);
  };
  const keyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setHeld(null);
      pressed.current = null;
      setDrag(null);
      return;
    }
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const [seat, row] = step;
    const next = reached + seat + row * across;
    // Left and right stop at the end of the row.
    if (seat && Math.floor(next / across) !== Math.floor(reached / across)) return;
    event.currentTarget.closest('ol')?.querySelectorAll('button')[next]?.focus();
  };

  const heldStudent = held === null ? undefined : studentAt(held);
  const moving = drag?.seat ?? held;
  const how = phone
    ? 'Arraste um aluno, ou toque nele e depois na carteira.'
    : 'Arraste um aluno, ou clique nele e depois na carteira.';
  const hint = isMine ? how : whoArranges(group);
  let text = trouble ?? (news || hint);
  if (heldStudent)
    text = isMine
      ? `Agora escolha a carteira de ${nameIn(heldStudent, students)}.`
      : `${nameIn(heldStudent, students)}: ${seatName(held!, desks)}.`;
  return (
    <section className="tr-hero desk">
      <div className="tr-scene">
        <header>
          <h1 key={group.id} className="tr-letters">
            {group.label}
          </h1>
          <div className="tr-about">
            <strong>Mapa de Sala</strong>
            <p>visto do fundo da sala</p>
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
              /** From one row to the next, where they are closest. */
              '--row': seats[across]![1] - seats[0]![1],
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
              const student = studentAt(seat);
              const empty = seat === sheriff ? 'do xerife, sempre vazia' : 'vazia';
              const label = student?.name ?? empty;
              return (
                <li
                  key={seatName(seat, desks)}
                  data-student={student?.id}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <button
                    type="button"
                    tabIndex={seat === reached ? 0 : -1}
                    title={student?.name ?? (seat === sheriff ? 'Carteira do xerife' : undefined)}
                    aria-label={`${seatName(seat, desks)}: ${label}`}
                    aria-pressed={seat === held}
                    data-taken={student !== undefined}
                    data-kept={seat === sheriff}
                    data-over={drag?.over === seat && drag.seat !== seat}
                    onFocus={() => setReached(seat)}
                    onKeyDown={keyDown}
                    onPointerDown={(event) => pointerDown(event, seat)}
                    onPointerMove={pointerMove}
                    onPointerUp={() => pointerEnd(true)}
                    onPointerCancel={() => pointerEnd(false)}
                    onClick={(event) => {
                      // From the keyboard a click has no detail.
                      if (dragEnded.current && event.detail) return;
                      choose(seat);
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
            {students.map((student) => {
              const seat = seating.indexOf(student.id);
              const dragged = drag?.seat === seat;
              const [x, y] = dragged ? drag.at : seats[seat]!;
              return (
                <li
                  key={student.id}
                  data-moving={seat === moving}
                  data-dragged={dragged}
                  style={{ left: `${x}%`, top: `${y}%`, zIndex: seat === moving ? 50 : seat }}
                >
                  <Face student={student} size="sm" />
                  <span>{nameIn(student, students)}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="tr-foot">
          <output className="tr-caption">{text}</output>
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
                value={seating.length - 1 - students.length}
              />
            </DeskStatsV1>
            <DeskGroupV1 label="Onde cada um senta">
              <ul className="tr-list">
                {students.map((student) => {
                  const seat = seating.indexOf(student.id);
                  return (
                    <li key={student.id} data-student={student.id}>
                      <button
                        type="button"
                        aria-pressed={seat === held}
                        onClick={() => setHeld(seat === held ? null : seat)}
                      >
                        <DeskPersonV1
                          photo={<Face student={student} size="sm" />}
                          name={student.name}
                          note={seatName(seat, desks)}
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
