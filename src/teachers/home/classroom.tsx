import { Button, Label, Slider } from '@heroui/react';
import { Shuffle } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { MarkId, SchoolClass, Student, Term } from '../sample-data';
import { SUBJECTS } from '../subjects';
import { Face } from '../ui';
import ruler from './assets/regua.webp';
import rulerPhone from './assets/regua-celular.webp';
import { written, type Shown } from './assistant';
import { Figure, metreAt, sizeIn } from './figure';
import { desksOf, planOf, ROOM_VIEW, seatsFor } from './plans';
import { RoomScreen, useStage } from './room';
import { seated as seatedIn, type Seating } from './seating';
import {
  firstName,
  MARK_NAMES,
  reducedMotion,
  short,
  standingOf,
  type Lens,
  type Standing,
} from './standing';

type Seated = { student: Student; standing: Standing };

/** The ruler's picture, its width for its height, and the px between two students of a pile. */
const RULERS = {
  desk: { picture: ruler, ratio: 12.05, rise: 31 },
  phone: { picture: rulerPhone, ratio: 6.08, rise: 23 },
};
const RULER_POINTS = 30;
/** The points of each pile on it. */
const STEP = 2;
/** The spotlight's radius, across and down, in % of the picture. */
const SPOT = [9.6, 8.4] as const;
/** The first name, and the second when another in the class has the same. */
const nameIn = (student: Student, students: readonly Student[]) => {
  const first = firstName(student);
  return students.some((other) => other !== student && firstName(other) === first)
    ? student.name.split(' ').slice(0, 2).join(' ')
    : first;
};

/** Where a number of points is along the ruler's picture, which has a margin at both ends. */
const rulerX = (points: number) => 1.613 + 96.774 * Math.min(1, Math.max(0, points / RULER_POINTS));

/** Each student over the points they have, piled up when several have the same. `guess` is the
 * share of what is still to be graded that everyone would get. */
function onRuler(seated: Seated[], guess: number) {
  const piles = new Map<number, number>();
  const places = new Map<string, { x: number; pile: number; points: number }>();
  const ordered = [...seated].sort((a, b) => (a.standing.sum ?? 0) - (b.standing.sum ?? 0));
  for (const { student, standing } of ordered) {
    const points = (standing.sum ?? 0) + (standing.left * guess) / 100;
    const slot = Math.min(RULER_POINTS / STEP - 1, Math.floor(points / STEP));
    const pile = piles.get(slot) ?? 0;
    piles.set(slot, pile + 1);
    places.set(student.id, { x: rulerX((slot + 0.5) * STEP), pile, points });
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
function badgeOf(lens: Lens, mark: MarkId, { student, standing }: Seated): string {
  if (lens === 'falta') return student.marks[mark] === null ? '+' : '';
  if (lens !== 'ajuda' || !standing.needsHelp) return '';
  return standing.level === 'below' ? `−${short(standing.missing)}` : `${student.absences} faltas`;
}

/** What the assistant shows over a student, and how long it waits for the ones before. */
type Spot = { tone: 'new' | 'wrong' | 'doubt' | 'found'; text: string; wait: number };
function spotsOf({ marks, wrong, doubt, found, from }: Shown): Map<string, Spot> {
  const spots = new Map<string, Spot>();
  const put = (id: string, tone: Spot['tone'], text: string) =>
    spots.set(id, { tone, text, wait: Math.max(0, spots.size - from) * 45 });
  for (const [id, value] of marks) put(id, 'new', written(value));
  for (const [id, value] of wrong) put(id, 'wrong', written(value));
  for (const id of doubt?.students ?? []) put(id, 'doubt', '?');
  for (const [id, text] of found) put(id, 'found', text);
  return spots;
}
/** What the room's screen says of it. */
function headlineOf({ marks, wrong, doubt, found }: Shown): [string, string] {
  if (doubt) return ['Qual?', ''];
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
      <Face name={student.name} tint={student.number} size="sm" />
      {last.current ? <em data-tone={last.current.tone}>{last.current.text}</em> : null}
    </span>
  );
}

function Caption({
  lens,
  mark,
  term,
  shown,
}: Readonly<{ lens: Lens; mark: MarkId; term: Term; shown: Shown | null }>) {
  if (shown?.doubt) return <p className="tr-caption">Toque no aluno certo.</p>;
  if (shown && shown.marks.size + shown.wrong.size > 0)
    return <p className="tr-caption">Toque num aluno para corrigir a nota dele.</p>;
  if (lens === 'ajuda')
    return (
      <p className="tr-caption">
        O número é quanto falta para {term.min}. Toque no aluno para ver as notas.
      </p>
    );
  if (lens === 'falta')
    return (
      <p className="tr-caption">Toque no aluno para lançar: {MARK_NAMES[mark].toLowerCase()}.</p>
    );
  return (
    <p className="tr-caption">
      <span data-level="passing">60% ou mais</span>
      <span data-level="below">Abaixo de 60%</span>
      <span data-level="none">Sem nota</span>
    </p>
  );
}

/** The class at its desks, in a model of the room, with the subject's photo on the screen. */
export function Classroom({
  group,
  students,
  seating,
  term,
  lens,
  mark,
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
  term: Term;
  lens: Lens;
  mark: MarkId;
  chosen: string | null;
  /** Pointed at in the panel: the light is on them until the mouse leaves. */
  pointed: string | null;
  /** What the assistant understood, over the students it is about. */
  shown: Shown | null;
  onStudent: (id: string | null) => void;
  phone: boolean;
}>) {
  const size = phone ? 'phone' : 'desk';
  const plan = planOf(group.room, phone ? 'phone' : ROOM_VIEW);
  const { picture: rule, ratio, rise } = RULERS[size];
  const floor = 100 - (100 * plan.width) / plan.height / ratio;
  const order = seatedIn(seating, students, desksOf(group.room));
  const seats = seatsFor(plan, order.length);
  const seatOf = (student: Student) => order.indexOf(student.id);
  /** The students are drawn at the desks from the cameras they were drawn for. */
  const figures = phone || ROOM_VIEW === 'door';
  const figureSize = sizeIn(plan, phone);
  const { stage, scale } = useStage(phone ? 0.38 : 0.9);
  const [guess, setGuess] = useState(0);
  /** The picture that has come: until it is the room's own, nobody sits in the air. */
  const [come, setCome] = useState('');
  const picture = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    if (picture.current?.complete) setCome(plan.light);
  }, [plan.light]);
  const { spotlight, draw } = useDraw(students, onStudent);
  const seated = students.map((student) => ({ student, standing: standingOf(student, term) }));
  const spots = shown ? spotsOf(shown) : null;
  const places = lens === 'regua' && !spots ? onRuler(seated, guess) : null;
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
    return lens === 'falta' && student.marks[mark] === null;
  };
  const lit = new Set(seated.filter(isLit).map(({ student }) => student.id));
  /** On the ruler nobody is at a desk for the light to fall on. */
  const litSeats = places
    ? []
    : students.filter(({ id }) => lit.has(id)).map((student) => seats[seatOf(student)]!);

  const screen = (): [string, string] => {
    if (spotlight) return ['Quem será?', ''];
    if (shown) return headlineOf(shown);
    const one = seated.find(({ student }) => student.id === alone);
    if (one) {
      const { sum } = one.standing;
      return [
        firstName(one.student),
        sum === null ? 'sem nota' : `${short(sum)} de ${term.max} pontos`,
      ];
    }
    if (lens === 'ajuda')
      return [String(lit.size), lit.size === 1 ? 'precisa de ajuda' : 'precisam de ajuda'];
    if (lens === 'falta') return [String(lit.size), 'sem nota'];
    if (!places) return [group.label, SUBJECTS[group.subject].name];
    const enough = [...places.values()].filter(({ points }) => points >= term.min).length;
    return [String(enough), `de ${students.length} com ${term.min} ou mais`];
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
    <div
      className="tr-room"
      data-lens={state}
      data-figures={figures && !places}
      data-view={phone ? undefined : ROOM_VIEW}
    >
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
        {plan.school ? (
          <img
            key={plan.school}
            className="tr-school"
            src={plan.school}
            alt=""
            decoding="sync"
            draggable={false}
            data-on={dark}
            style={{
              left: `${plan.around[0]}%`,
              top: `${plan.around[1]}%`,
              width: `${plan.around[2]}%`,
            }}
          />
        ) : null}
        <div
          className="tr-stage"
          ref={stage}
          style={{ '--scale': scale, '--row': plan.row } as CSSProperties}
        >
          <img
            ref={picture}
            className="tr-picture"
            src={plan.light}
            alt=""
            draggable={false}
            decoding="sync"
            onLoad={() => setCome(plan.light)}
          />
          <img
            className="tr-picture tr-dark"
            src={plan.light}
            alt=""
            draggable={false}
            data-on={dark}
            style={{ maskImage: holes || undefined }}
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
          <div
            className="tr-ruler"
            data-on={places !== null}
            style={{ top: `${floor}%` }}
            aria-hidden="true"
          >
            <img src={rule} alt="" />
          </div>
          <ul className="tr-students" aria-label={`Alunos do ${group.label}, nas carteiras`}>
            {seated.map((item, index) => {
              const { student, standing } = item;
              const seat = seatOf(student);
              const [x, y] = seats[seat]!;
              /** Whoever is over the room's desks has no chair to be drawn on. */
              const figure = figures && !places && seat < plan.seats.length;
              const place = places?.get(student.id);
              const spot = spots?.get(student.id);
              const graded = spot?.tone === 'new' || spot?.tone === 'wrong' ? spot : undefined;
              let badge = spots ? (spot?.text ?? '') : badgeOf(lens, mark, item);
              if (graded) badge = '';
              const picked = student.id === chosen;
              const points = standing.sum === null ? 'sem nota' : `${short(standing.sum)} pontos`;
              return (
                <li
                  key={student.id}
                  data-level={standing.level}
                  data-lit={dark || alone ? lit.has(student.id) : undefined}
                  data-picked={picked}
                  style={
                    {
                      '--m': figures ? metreAt(plan, figureSize, y) * scale : undefined,
                      '--wait': `${spot?.wait ?? (index % 9) * 15}ms`,
                      left: `${place?.x ?? x}%`,
                      top: place ? `calc(${floor}% - ${(place.pile + 0.5) * rise + 3}px)` : `${y}%`,
                      transitionDelay: `${(index % 9) * 15}ms`,
                      // Who is nearer goes over who is behind.
                      zIndex: Math.round(y) + (picked || lit.has(student.id) ? 100 : 1),
                    } as CSSProperties
                  }
                >
                  <button
                    type="button"
                    title={student.name}
                    aria-pressed={picked}
                    aria-label={[student.name, points, standing.reason].filter(Boolean).join(', ')}
                    onClick={() => onStudent(picked ? null : student.id)}
                  >
                    {figure ? (
                      <Figure student={student} size={figureSize} index={index}>
                        <TurningFace student={student} grade={graded} />
                      </Figure>
                    ) : (
                      <TurningFace student={student} grade={graded} />
                    )}
                    <span>{nameIn(student, students)}</span>
                    {badge ? (
                      <b data-missing={badge === '+'} data-spot={spot?.tone}>
                        {badge}
                      </b>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="tr-foot">
        {places ? (
          <Slider
            className="tr-guess"
            value={guess}
            minValue={0}
            maxValue={100}
            step={5}
            onChange={(value) => setGuess(Number(value))}
          >
            <Label>
              {guess
                ? `Se cada um fizer ${guess}% do que ainda vale`
                : 'Hoje. Arraste para ver se cada um for bem no que ainda vale'}
            </Label>
            <Slider.Track>
              <Slider.Fill />
              <Slider.Thumb aria-label="Quanto cada um faz do que ainda vale" />
            </Slider.Track>
          </Slider>
        ) : (
          <Caption lens={lens} mark={mark} term={term} shown={shown} />
        )}
        <Button size="sm" variant="secondary" onPress={draw} isDisabled={spotlight !== null}>
          <Shuffle size={15} aria-hidden="true" />
          Sortear aluno
        </Button>
      </div>
    </div>
  );
}
