import { Button, Label, Slider } from '@heroui/react';
import { Shuffle } from 'lucide-react';
import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  isMissing,
  pointsText,
  takesGrades,
  type ClassTerm,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { subjectName } from '../subjects';
import { Face } from '../ui';
import wood from './assets/madeira.webp';
import { written, type Shown } from './assistant';
import { Figure, figuresIn } from './figure';
import { desksOf, roomOn, seatsFor, type Plan } from './plans';
import { RoomPicture, RoomScreen, useStage } from './room';
import { freeDesks, seated as seatedIn, type Seating } from './seating';
import { reducedMotion } from './device';
import { firstName, nameIn, passingShare, standingOf, type Lens, type Standing } from './standing';
import { steady } from './steady';

type Seated = { student: Student; standing: Standing };

/** The ruler, its width for its height, the px between two students of a pile, into how many steps it
 * can be numbered without a 30,0 touching the one before and how far from its ends one is still whole,
 * in thousandths of its width. */
const RULERS = {
  desk: { ratio: 12.05, rise: 31, steps: 12, edge: 31, ticks: 10 },
  phone: { ratio: 6.08, rise: 23, steps: 6, edge: 58, ticks: 5 },
};
/** How many piles there is room for on it. */
const PILES = 15;
/** The spotlight's radius, across and down, in % of the picture. */
const SPOT = [9.6, 8.4] as const;

/** Where a number of points is along the ruler, in %, with a margin at both ends. */
const rulerX = (points: number, max: number) =>
  1.613 + 96.774 * Math.min(1, Math.max(0, points / max));

/** The trimester's own ruler: the points it is worth and, in red, the least to pass. */
const Ruler = memo(function Ruler({
  term: { max, min },
  size,
}: Readonly<{ term: ClassTerm; size: 'desk' | 'phone' }>) {
  const { ratio, steps, edge, ticks } = RULERS[size];
  const height = 1000 / ratio;
  const step = [1, 2, 5, 10, 20, 50, 100].find((each) => max / each <= steps)!;
  const at = (points: number) => rulerX(points, max) * 10;
  const marks = Array.from({ length: Math.floor((max * ticks) / step) + 1 }, (_, tick) => tick);
  const line = (points: number, long: number) => `M${at(points).toFixed(2)} 0v${height * long}`;
  const labels = Array.from({ length: Math.floor(max / step) + 1 }, (_, each) => each * step)
    // The least to pass is always there, and the numbers that would touch it are not.
    .filter((points) => Math.abs(points - min) >= step * 0.75);
  return (
    <svg viewBox={`0 0 1000 ${height}`} data-size={size} aria-hidden="true">
      <image href={wood} width="1000" height={height} preserveAspectRatio="none" />
      <path
        d={marks
          .map((tick) => {
            if (tick % ticks === 0) return line((tick * step) / ticks, 0.4);
            return line((tick * step) / ticks, (tick * 2) % ticks === 0 ? 0.26 : 0.18);
          })
          .join('')}
      />
      <path data-least="true" d={line(min, 0.42)} />
      {[...labels, min].map((points) => {
        const text = pointsText(points);
        // A 100,0 is wider than a 30,0.
        const end = (edge * Math.max(4, text.length)) / 4;
        return (
          <text
            key={points}
            x={Math.min(1000 - end, Math.max(end, at(points)))}
            y={height * 0.78}
            data-least={points === min}
          >
            {text}
          </text>
        );
      })}
    </svg>
  );
});

/** Each student over the points they have, piled up when several have the same. `guess` is the
 * share of what is still to be graded that everyone would get. */
function onRuler(seated: readonly Seated[], guess: number, { max }: ClassTerm) {
  const piles = new Map<number, number>();
  const places = new Map<string, { x: number; pile: number; points: number }>();
  const ordered = [...seated].sort((a, b) => (a.standing.sum ?? 0) - (b.standing.sum ?? 0));
  for (const { student, standing } of ordered) {
    const points = (standing.sum ?? 0) + (standing.left * guess) / 100;
    const column = Math.min(PILES - 1, Math.floor((points / max) * PILES));
    const pile = piles.get(column) ?? 0;
    piles.set(column, pile + 1);
    places.set(student.id, { x: rulerX(((column + 0.5) * max) / PILES, max), pile, points });
  }
  return places;
}

/** Draws a student: the light jumps from seat to seat, slower and slower, and stops on one. */
function useDraw(students: Student[], onStudent: (id: string | null) => void) {
  const [spotlight, setSpotlight] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const any = () => students[Math.floor(Math.random() * students.length)]!.id;
  const draw = () => {
    clearTimeout(timer.current);
    const winner = any();
    if (reducedMotion()) {
      onStudent(winner);
      return;
    }
    onStudent(null);
    const jump = (count: number) => {
      if (count > 15) {
        setSpotlight(winner);
        timer.current = window.setTimeout(() => {
          setSpotlight(null);
          onStudent(winner);
        }, 900);
        return;
      }
      setSpotlight(any());
      timer.current = window.setTimeout(() => jump(count + 1), 70 + count * count * 1.6);
    };
    jump(1);
  };
  return { spotlight, draw };
}

/** The number over a student's face, for what the lens is about. */
function badgeOf(lens: Lens, part: Part | undefined, { student, standing }: Seated): string {
  if (lens === 'falta') return part && isMissing(student, part) ? '+' : '';
  if (lens !== 'ajuda' || !standing.needsHelp) return '';
  return standing.level === 'below'
    ? `−${pointsText(standing.missing)}`
    : `${student.absences} faltas`;
}

/** What the assistant shows over a student, and how long it waits for the ones before. */
type Spot = { tone: 'new' | 'wrong' | 'doubt' | 'found'; text: string; wait: number };
function spotsOf({ marks, wrong, doubts, found, from }: Shown): Map<string, Spot> {
  const spots = new Map<string, Spot>();
  const put = (id: string, tone: Spot['tone'], text: string) =>
    spots.set(id, { tone, text, wait: Math.max(0, spots.size - from) * 45 });
  for (const [id, value] of marks) put(id, 'new', written(value));
  for (const [id, value] of wrong)
    put(id, 'wrong', typeof value === 'number' ? written(value) : '?');
  // In the order in which they may be said: "o segundo".
  for (const [at, id] of (doubts[0]?.students ?? []).entries()) put(id, 'doubt', `${at + 1}º`);
  for (const [id, text] of found) put(id, 'found', text);
  return spots;
}
/** What the room's screen says of it. */
function headlineOf({ marks, wrong, doubts, found }: Shown): [string, string] {
  if (doubts.length) return ['Qual?', ''];
  if (marks.size) return [String(marks.size), marks.size === 1 ? 'nota nova' : 'notas novas'];
  if (wrong.size) return [String(wrong.size), 'para corrigir'];
  return [String(found.size), found.size === 1 ? 'aluno' : 'alunos'];
}

/** A face that turns as a coin to the grade it was given, and back when the grade is saved. */
function TurningFace({ student, grade }: Readonly<{ student: Student; grade?: Spot }>) {
  const last = useRef(grade);
  if (grade) last.current = grade;
  return (
    <span className="ta-turn" data-turned={grade !== undefined}>
      <Face student={student} size="sm" />
      {last.current ? <em data-tone={last.current.tone}>{last.current.text}</em> : null}
    </span>
  );
}

type OfSeat = Readonly<{
  student: Student;
  /** In words: with a grade typed the whole class is counted again, and only what is said tells who changed. */
  level: Standing['level'];
  points: string;
  reason: Standing['reason'];
  index: number;
  /** As the others in the class do not have it. */
  name: string;
  /** Which figures the room has; none where nobody is drawn sitting. */
  drawn: string | null;
  /** Where they are, in % of the picture, and on the ruler how high in the pile. */
  left: number;
  top: string;
  near: number;
  /** Of the whole picture (`--scale` is what there is of it): measured again, nobody is drawn for it. */
  metre: number;
  isPicked: boolean;
  isLit: boolean | undefined;
  badge: string;
  spot: Spot | undefined;
  onStudent: (id: string | null) => void;
}>;
/** A student at their desk, or over the ruler. Of a class only the ones that change are drawn again. */
const Seat = memo(function Seat({
  student,
  level,
  points,
  reason,
  index,
  name,
  drawn,
  left,
  top,
  near,
  metre,
  isPicked,
  isLit,
  badge,
  spot,
  onStudent,
}: OfSeat) {
  const graded = spot?.tone === 'new' || spot?.tone === 'wrong' ? spot : undefined;
  const face = useMemo(() => <TurningFace student={student} grade={graded} />, [student, graded]);
  return (
    <li
      data-student={student.id}
      data-level={level}
      data-lit={isLit}
      data-picked={isPicked}
      style={
        {
          '--m': `calc(var(--scale) * ${metre})`,
          '--wait': `${spot?.wait ?? (index % 9) * 15}ms`,
          left: `${left}%`,
          top,
          transitionDelay: `${(index % 9) * 15}ms`,
          '--near': near,
        } as CSSProperties
      }
    >
      <button
        type="button"
        title={student.name}
        aria-pressed={isPicked}
        aria-label={[student.name, points, reason].filter(Boolean).join(', ')}
        onClick={() => onStudent(isPicked ? null : student.id)}
      >
        {drawn === null ? (
          face
        ) : (
          <Figure student={student} drawn={drawn} index={index}>
            {face}
          </Figure>
        )}
        <span>{name}</span>
        {badge ? (
          <b data-missing={badge === '+'} data-spot={spot?.tone}>
            {badge}
          </b>
        ) : null}
      </button>
    </li>
  );
});

const Caption = memo(function Caption({
  lens,
  part,
  term,
  locked,
  shown,
}: Readonly<{
  lens: Lens;
  part: Part | undefined;
  term: ClassTerm;
  /** The trimester does not take grades now. */
  locked: boolean;
  shown: Shown | null;
}>) {
  const least = `${Math.round(passingShare(term))}%`;
  if (shown?.doubts.length) return <p className="tr-caption">Toque no aluno certo.</p>;
  if (shown && shown.marks.size + shown.wrong.size > 0)
    return <p className="tr-caption">Toque num aluno para corrigir a nota dele.</p>;
  if (lens === 'ajuda')
    return (
      <p className="tr-caption">
        O número é quanto falta para {pointsText(term.min)}. Toque no aluno para ver as notas.
      </p>
    );
  if (lens === 'falta') {
    const asked = locked ? 'Quem ficou sem nota' : 'Toque no aluno para lançar';
    return (
      <p className="tr-caption">
        {part ? `${asked}: ${part.name}.` : 'Nenhuma avaliação neste trimestre.'}
      </p>
    );
  }
  return (
    <p className="tr-caption">
      <span data-level="passing">{least} ou mais</span>
      <span data-level="below">Abaixo de {least}</span>
      <span data-level="none">Sem nota</span>
    </p>
  );
});

/** Under the ruler: where each one would be with this share, in %, of what is still to be graded. */
function Guess({ share, onShare }: Readonly<{ share: number; onShare: (share: number) => void }>) {
  return (
    <Slider
      className="tr-guess"
      value={share}
      minValue={0}
      maxValue={100}
      step={5}
      onChange={(value) => onShare(Number(value))}
    >
      <Label>
        {share
          ? `Se cada um fizer ${share}% do que ainda vale`
          : 'Hoje. Arraste para ver se cada um for bem no que ainda vale'}
      </Label>
      <Slider.Track>
        <Slider.Fill />
        <Slider.Thumb aria-label="Quanto cada um faz do que ainda vale" />
      </Slider.Track>
    </Slider>
  );
}

/** The school around the room, where the picture of the room ends. */
const SchoolAround = memo(function SchoolAround({
  plan,
  isDark,
}: Readonly<{ plan: Plan; isDark: boolean }>) {
  if (!plan.school) return null;
  const [left, top, width] = plan.around;
  return (
    <img
      key={plan.school}
      className="tr-school"
      src={plan.school}
      alt=""
      decoding="sync"
      draggable={false}
      data-on={isDark}
      style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}
    />
  );
});

const Draw = steady(function Draw({
  isOn,
  onDraw,
}: Readonly<{ isOn: boolean; onDraw: () => void }>) {
  return (
    <Button size="sm" variant="secondary" onPress={onDraw} isDisabled={isOn}>
      <Shuffle size={15} aria-hidden="true" />
      Sortear aluno
    </Button>
  );
});

/** The class at its desks, in a model of the room, with the subject's photo on the screen. */
export const Classroom = steady(function Classroom({
  group,
  students,
  seating,
  term,
  lens,
  part,
  chosen,
  pointed,
  onStudent,
  phone,
  shown,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  /** As the teacher arranged them in the Mapa de Sala. */
  seating: Seating;
  term: ClassTerm;
  lens: Lens;
  part: Part | undefined;
  chosen: string | null;
  /** Pointed at in the panel: the light is on them until the mouse leaves. */
  pointed: string | null;
  /** What the assistant understood, over the students it is about. */
  shown: Shown | null;
  onStudent: (id: string | null) => void;
  phone: boolean;
}>) {
  const size = phone ? 'phone' : 'desk';
  const plan = useMemo(() => roomOn(phone, group.room), [phone, group.room]);
  const { ratio, rise } = RULERS[size];
  const floor = 100 - (100 * plan.width) / plan.height / ratio;
  const order = seatedIn(seating, students, desksOf(group.room));
  const seats = seatsFor(plan, order.length);
  /** In the same list while nobody moves, for the picture not to be drawn again. */
  const free = useMemo(() => freeDesks(order), [order.join()]);
  const seatOf = (student: Student) => order.indexOf(student.id);
  const { drawn, metreAt } = figuresIn(plan, phone);
  const { stage, scale } = useStage(phone ? 0.38 : 0.9);
  /** Of this trimester: in another one the guess begins again. */
  const [guessed, setGuessed] = useState({ of: term.name, share: 0 });
  const guess = guessed.of === term.name ? guessed.share : 0;
  /** The picture that has come: until it is the room's own, nobody sits in the air. */
  const [come, setCome] = useState('');
  const { spotlight, draw } = useDraw(students, onStudent);
  // The same ones while no grade changes, for the students not to be drawn again.
  const seated = useMemo(
    () => students.map((student) => ({ student, standing: standingOf(student, term) })),
    [students, term],
  );
  const spots = useMemo(() => (shown ? spotsOf(shown) : null), [shown]);
  const places = lens === 'regua' && !spots ? onRuler(seated, guess, term) : null;
  const alone = spotlight ?? (spots ? null : pointed);
  const dark =
    spotlight !== null ||
    (alone !== null && !places) ||
    spots !== null ||
    lens === 'ajuda' ||
    lens === 'falta';
  const isLit = ({ student, standing }: Seated) => {
    if (alone) return student.id === alone;
    if (spots) return spots.has(student.id);
    if (lens === 'ajuda') return standing.needsHelp;
    return lens === 'falta' && part !== undefined && isMissing(student, part);
  };
  const lit = new Set(seated.filter(isLit).map(({ student }) => student.id));
  /** On the ruler nobody is at a desk for the light to fall on. */
  const litSeats = places
    ? []
    : students.filter(({ id }) => lit.has(id)).map((student) => seats[seatOf(student)]!);

  const screen = (): [string, string] => {
    if (spotlight) return ['Quem será?', ''];
    const [only] = shown?.found.size === 1 ? shown.found.keys() : [];
    if (shown && !only) return headlineOf(shown);
    const one = seated.find(({ student }) => student.id === (only ?? alone));
    if (one) {
      const { sum } = one.standing;
      return [
        firstName(one.student),
        sum === null ? 'sem nota' : `${pointsText(sum)} de ${pointsText(term.max)} pontos`,
      ];
    }
    if (lens === 'ajuda')
      return [String(lit.size), lit.size === 1 ? 'precisa de ajuda' : 'precisam de ajuda'];
    if (lens === 'falta') return [String(lit.size), 'sem nota'];
    if (!places) return [group.label, subjectName(group.subject)];
    const enough = [...places.values()].filter(({ points }) => points >= term.min).length;
    return [String(enough), `de ${students.length} com ${pointsText(term.min)} ou mais`];
  };
  const [headline, detail] = screen();
  const [across, down] = SPOT;
  const holes = litSeats
    .map(
      ([x, y]) =>
        `radial-gradient(${across}% ${down}% at ${x}% ${y + 1}%, transparent 45%, #000 100%)`,
    )
    .join(',');
  const ray = across * 0.72;
  let state: string = spots ? 'pedido' : lens;
  if (spotlight) state = 'sorteio';

  return (
    <div className="tr-room" data-lens={state} data-figures={!places} data-drawn={drawn}>
      <div
        className="tr-place"
        data-come={come === plan.light}
        style={
          {
            aspectRatio: `${plan.width} / ${plan.height}`,
            '--ratio': plan.width / plan.height,
          } as CSSProperties
        }
      >
        <SchoolAround plan={plan} isDark={dark} />
        <div className="tr-stage" ref={stage} style={{ '--scale': scale } as CSSProperties}>
          <RoomPicture className="tr-picture" plan={plan} free={free} onCome={setCome} />
          <RoomPicture
            className="tr-picture tr-dark"
            plan={plan}
            free={free}
            isOn={dark}
            mask={holes}
          />
          <RoomScreen view={plan} group={group} headline={headline} detail={detail} />
          <svg
            className="tr-rays"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            data-on={dark}
          >
            <defs>
              <linearGradient id="tr-ray" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff3d0" stopOpacity="0" />
                <stop offset="1" stopColor="#ffe9b0" stopOpacity=".3" />
              </linearGradient>
              {/* The room with the lights down: the same picture, darker, bluer and with less colour. */}
              <filter id="tr-dim" colorInterpolationFilters="sRGB">
                <feColorMatrix values=".129 .064 .007 0 .012 .022 .196 .007 0 .014 .034 .116 .21 0 .035 0 0 0 1 0" />
              </filter>
            </defs>
            {litSeats.map(([x, y]) => (
              <polygon
                key={`${x}-${y}`}
                fill="url(#tr-ray)"
                points={`${x - 0.4},${y - 34} ${x + 0.4},${y - 34} ${x + ray},${y + 2} ${x - ray},${y + 2}`}
              />
            ))}
          </svg>
          <div className="tr-ruler" data-on={places !== null} style={{ top: `${floor}%` }}>
            <Ruler term={term} size={size} />
          </div>
          <ul className="tr-students" aria-label={`Alunos do ${group.label}, nas carteiras`}>
            {seated.map((item, index) => {
              const { student, standing } = item;
              const seat = seatOf(student);
              const [x, y] = seats[seat]!;
              const place = places?.get(student.id);
              const spot = spots?.get(student.id);
              const isGraded = spot?.tone === 'new' || spot?.tone === 'wrong';
              const told = spots ? (spot?.text ?? '') : badgeOf(lens, part, item);
              return (
                <Seat
                  key={student.id}
                  student={student}
                  level={standing.level}
                  points={standing.sum === null ? 'sem nota' : `${pointsText(standing.sum)} pontos`}
                  reason={standing.reason}
                  index={index}
                  name={nameIn(student, students)}
                  // Whoever is over the room's desks has no chair to be drawn on.
                  drawn={!places && seat < plan.seats.length ? drawn : null}
                  left={place?.x ?? x}
                  top={place ? `calc(${floor}% - ${(place.pile + 0.5) * rise + 3}px)` : `${y}%`}
                  near={Math.round(y)}
                  metre={metreAt(y)}
                  isPicked={student.id === chosen}
                  isLit={dark || alone ? lit.has(student.id) : undefined}
                  badge={isGraded ? '' : told}
                  spot={spot}
                  onStudent={onStudent}
                />
              );
            })}
          </ul>
        </div>
      </div>
      <div className="tr-foot">
        {places && term.state !== 'closed' ? (
          <Guess share={guess} onShare={(share) => setGuessed({ of: term.name, share })} />
        ) : (
          <Caption
            lens={lens}
            part={part}
            term={term}
            locked={!takesGrades(term, group)}
            shown={shown}
          />
        )}
        <Draw isOn={spotlight !== null} onDraw={draw} />
      </div>
    </div>
  );
});
