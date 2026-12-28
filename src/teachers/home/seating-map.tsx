import { Button } from '@heroui/react';
import { Armchair, LayoutGrid, ListOrdered, Undo2, UsersRound } from 'lucide-react';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import {
  DeskGroupV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatsV1,
  DeskStatV1,
} from '../../shared/ui/desk-v1';
import type { SchoolClass, Student } from '../sample-data';
import { SUBJECTS } from '../subjects';
import { Face } from '../ui';
import mapDesk from './assets/mapa-computador.webp';
import mapPhone from './assets/mapa-celular.webp';
import { RoomScreen, useStage } from './room';
import { PER_ROW, seatName, type Seating } from './seating';
import { MAP_SEATS, type Point } from './seats';
import { firstName } from './standing';

/** From this many px a press on a student is a drag. */
const DRAG_FROM = 6;
const ARROWS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -PER_ROW,
  ArrowDown: PER_ROW,
};
type Drag = { seat: number; at: Point; over: number | null };

/** The seat nearest to a point of the stage, both in %; none well outside the room. */
function seatAt([x, y]: Point, seats: readonly Point[], ratio: number): number | null {
  if (x < -6 || x > 106 || y < -6 || y > 106) return null;
  const far = seats.map(([left, top]) => Math.hypot(left - x, (top - y) * ratio));
  return far.indexOf(Math.min(...far));
}

/**
 * Where each student sits, arranged by the teacher: dragged with the finger or the mouse, or by
 * choosing a student and then a seat, which also works from the keyboard. No grade is shown here.
 */
export function SeatingMap({
  group,
  students,
  phone,
  seating,
  onMove,
  onUndo,
  onCallOrder,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  phone: boolean;
  seating: Seating;
  onMove: (from: number, to: number) => void;
  onUndo?: () => void;
  onCallOrder?: () => void;
}>) {
  const view = MAP_SEATS[phone ? 'phone' : 'desk'];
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
    onMove(from, to);
    setNews(
      other
        ? `${firstName(student)} e ${firstName(other)} trocaram de lugar.`
        : `${firstName(student)} foi para a ${seatName(to)}.`,
    );
  };
  const choose = (seat: number) => {
    if (held !== null) move(held, seat);
    else if (studentAt(seat)) setHeld(seat);
  };

  const pointerDown = (event: PointerEvent<HTMLButtonElement>, seat: number) => {
    dragEnded.current = false;
    if (event.button !== 0 || !studentAt(seat)) return;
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
    setDrag({ seat: start.seat, at, over: seatAt(at, view.seats, view.height / view.width) });
  };
  const pointerEnd = (drop: boolean) => {
    pressed.current = null;
    if (!drag) return;
    dragEnded.current = true;
    setDrag(null);
    if (drop && drag.over !== null) move(drag.seat, drag.over);
  };
  const keyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      setHeld(null);
      pressed.current = null;
      setDrag(null);
      return;
    }
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = reached + step;
    // Left and right stop at the end of the row.
    const sameRow = Math.floor(next / PER_ROW) === Math.floor(reached / PER_ROW);
    if (Math.abs(step) === 1 && !sameRow) return;
    event.currentTarget.querySelectorAll('button')[next]?.focus();
  };

  const heldStudent = held === null ? undefined : studentAt(held);
  const moving = drag?.seat ?? held;
  const hint = phone
    ? 'Arraste um aluno, ou toque nele e depois na carteira.'
    : 'Arraste um aluno, ou clique nele e depois na carteira.';
  const text = heldStudent
    ? `Agora escolha a carteira de ${firstName(heldStudent)}.`
    : news || hint;
  return (
    <section className="tr-hero desk">
      <div className="tr-scene">
        <header>
          <div>
            <h1 key={group.id}>
              {group.label} <span>Mapa de Sala</span>
            </h1>
          </div>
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
              isDisabled={!onCallOrder}
              onPress={() => {
                setHeld(null);
                setNews('Todos na ordem da chamada.');
                onCallOrder?.();
              }}
            >
              <ListOrdered size={15} aria-hidden="true" />
              Ordem da chamada
            </Button>
          </div>
        </header>
        <div
          className="tr-stage tm-stage"
          ref={stage}
          data-moving={moving !== null}
          style={
            { aspectRatio: `${view.width} / ${view.height}`, '--scale': scale } as CSSProperties
          }
        >
          <img className="tr-picture" src={phone ? mapPhone : mapDesk} alt="" draggable={false} />
          <RoomScreen
            view={view}
            group={group}
            headline={group.label}
            detail={SUBJECTS[group.subject].name}
          />
          <ol className="tm-seats" aria-label={`Carteiras do ${group.label}`} onKeyDown={keyDown}>
            {view.seats.map(([x, y], seat) => {
              const student = studentAt(seat);
              return (
                <li key={seatName(seat)} style={{ left: `${x}%`, top: `${y}%` }}>
                  <button
                    type="button"
                    tabIndex={seat === reached ? 0 : -1}
                    title={student?.name}
                    aria-label={`${seatName(seat)}: ${student?.name ?? 'vazia'}`}
                    aria-pressed={seat === held}
                    data-taken={student !== undefined}
                    data-over={drag?.over === seat && drag.seat !== seat}
                    onFocus={() => setReached(seat)}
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
            {students.map((student) => {
              const seat = seating.indexOf(student.id);
              const dragged = drag?.seat === seat;
              const [x, y] = dragged ? drag.at : view.seats[seat]!;
              return (
                <li
                  key={student.id}
                  data-moving={seat === moving}
                  data-dragged={dragged}
                  style={{ left: `${x}%`, top: `${y}%`, zIndex: seat === moving ? 50 : seat }}
                >
                  <Face name={student.name} tint={student.number} size="sm" />
                  <span>{firstName(student)}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="tr-foot">
          <p className="tr-caption" role="status">
            {text}
          </p>
          {heldStudent ? (
            <Button size="sm" variant="secondary" onPress={() => setHeld(null)}>
              Cancelar
            </Button>
          ) : null}
        </div>
      </div>
      {phone ? null : (
        <div className="tr-side">
          <DeskPanelV1
            icon={LayoutGrid}
            title="Mapa de Sala"
            note={`${group.label}, visto do fundo da sala`}
          >
            <DeskStatsV1 label="A turma na sala">
              <DeskStatV1 icon={UsersRound} label="Alunos" value={students.length} />
              <DeskStatV1
                icon={Armchair}
                label="Carteiras livres"
                value={seating.length - students.length}
              />
            </DeskStatsV1>
            <DeskGroupV1 label="Onde cada um senta">
              <ul className="tr-list">
                {students.map((student) => {
                  const seat = seating.indexOf(student.id);
                  return (
                    <li key={student.id}>
                      <button
                        type="button"
                        aria-pressed={seat === held}
                        onClick={() => setHeld(seat === held ? null : seat)}
                      >
                        <DeskPersonV1
                          photo={<Face name={student.name} tint={student.number} size="sm" />}
                          name={student.name}
                          note={seatName(seat)}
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
