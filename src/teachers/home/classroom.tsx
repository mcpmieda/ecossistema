import { Button, Label, Slider } from '@heroui/react';
import { Shuffle } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { MarkId, SchoolClass, Student, Term } from '../sample-data';
import { SUBJECTS } from '../subjects';
import { Face } from '../ui';
import roomDesk from './assets/sala-computador.webp';
import roomDeskDark from './assets/sala-computador-escura.webp';
import roomPhone from './assets/sala-celular.webp';
import roomPhoneDark from './assets/sala-celular-escura.webp';
import ruler from './assets/regua.webp';
import rulerPhone from './assets/regua-celular.webp';
import { planOf, ROOM_VIEW, type Plan } from './plans';
import { RoomScreen, useStage } from './room';
import { SEATS } from './seats';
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

/** A desk and a phone have their own picture of the room, with the place of each seat in it. */
const VIEWS = {
  desk: {
    ...SEATS.desk,
    light: roomDesk,
    dark: roomDeskDark,
    ruler,
    rulerRatio: 12.05,
    /** The spotlight's radius, across and down, in % of the picture. */
    spot: [5.6, 8.4],
    /** On the ruler: points per pile, px between two of a pile and where it stands. */
    step: 1,
    rise: 31,
    floor: 84,
  },
  phone: {
    ...SEATS.phone,
    light: roomPhone,
    dark: roomPhoneDark,
    ruler: rulerPhone,
    rulerRatio: 6.08,
    spot: [9, 5.2],
    step: 2,
    rise: 23,
    floor: 82,
  },
} as const;
/** A real room is narrower than the drawn one: its ruler has half the piles and ends with the room. */
const inRoom = (plan: Plan, size: keyof typeof VIEWS) => ({
  ...VIEWS[size],
  spot: [9.6, 8.4],
  step: 2,
  floor: 100 - (100 * plan.width) / plan.height / VIEWS[size].rulerRatio,
  ...plan,
  dark: plan.light,
});
const RULER_POINTS = 30;

/** Where a number of points is along the ruler's picture, which has a margin at both ends. */
const rulerX = (points: number) => 1.613 + 96.774 * Math.min(1, Math.max(0, points / RULER_POINTS));

/** Each student over the points they have, piled up when several have the same. `guess` is the
 * share of what is still to be graded that everyone would get. */
function onRuler(seated: Seated[], step: number, guess: number) {
  const piles = new Map<number, number>();
  const places = new Map<string, { x: number; pile: number; points: number }>();
  const ordered = [...seated].sort((a, b) => (a.standing.sum ?? 0) - (b.standing.sum ?? 0));
  for (const { student, standing } of ordered) {
    const points = (standing.sum ?? 0) + (standing.left * guess) / 100;
    const slot = Math.min(RULER_POINTS / step - 1, Math.floor(points / step));
    const pile = piles.get(slot) ?? 0;
    piles.set(slot, pile + 1);
    places.set(student.id, { x: rulerX((slot + 0.5) * step), pile, points });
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

function Caption({ lens, mark, term }: Readonly<{ lens: Lens; mark: MarkId; term: Term }>) {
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
  term,
  lens,
  mark,
  chosen,
  onStudent,
  phone,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: Term;
  lens: Lens;
  mark: MarkId;
  chosen: string | null;
  onStudent: (id: string | null) => void;
  phone: boolean;
}>) {
  const size = phone ? 'phone' : 'desk';
  const plan = planOf(group.room, phone ? 'phone' : ROOM_VIEW);
  /** Its own room, when the class fits the desks drawn in it. */
  const real = plan && students.length <= plan.seats.length ? plan : null;
  const view = real ? inRoom(real, size) : VIEWS[size];
  const { stage, scale } = useStage(phone ? 0.38 : 0.9);
  const [guess, setGuess] = useState(0);
  const { spotlight, draw } = useDraw(students, onStudent);
  const seated = students.map((student) => ({ student, standing: standingOf(student, term) }));
  const dark = spotlight !== null || lens === 'ajuda' || lens === 'falta';
  const isLit = ({ student, standing }: Seated) => {
    if (spotlight) return student.id === spotlight;
    if (lens === 'ajuda') return standing.needsHelp;
    return lens === 'falta' && student.marks[mark] === null;
  };
  const lit = new Set(seated.filter(isLit).map(({ student }) => student.id));
  const litSeats = view.seats.filter((_, index) => lit.has(students[index]?.id ?? ''));
  const places = lens === 'regua' ? onRuler(seated, view.step, guess) : null;

  const screen = (): [string, string] => {
    if (spotlight) return ['Quem será?', ''];
    if (lens === 'ajuda')
      return [String(lit.size), lit.size === 1 ? 'precisa de ajuda' : 'precisam de ajuda'];
    if (lens === 'falta') return [String(lit.size), 'sem nota'];
    if (!places) return [group.label, SUBJECTS[group.subject].name];
    const enough = [...places.values()].filter(({ points }) => points >= term.min).length;
    return [String(enough), `de ${students.length} com ${term.min} ou mais`];
  };
  const [headline, detail] = screen();
  const [across, down] = view.spot;
  const holes = litSeats
    .map(
      ([x, y]) =>
        `radial-gradient(${across}% ${down}% at ${x}% ${y + 1}%, transparent 45%, #000 100%)`,
    )
    .join(',');
  const ray = across * 0.72;

  return (
    <div
      className="tr-room"
      data-lens={spotlight ? 'sorteio' : lens}
      data-real={real !== null}
      data-view={real && !phone ? ROOM_VIEW : undefined}
    >
      <div
        className="tr-place"
        style={
          {
            aspectRatio: `${view.width} / ${view.height}`,
            '--ratio': view.width / view.height,
          } as CSSProperties
        }
      >
        {real?.around ? (
          <img
            key={real.school}
            className="tr-school"
            src={real.school}
            alt=""
            draggable={false}
            data-on={dark}
            style={{
              left: `${real.around[0]}%`,
              top: `${real.around[1]}%`,
              width: `${real.around[2]}%`,
            }}
          />
        ) : null}
        <div
          className="tr-stage"
          ref={stage}
          style={{ '--scale': scale, '--row': real?.row } as CSSProperties}
        >
          <img className="tr-picture" src={view.light} alt="" draggable={false} />
          <img
            className="tr-picture tr-dark"
            src={view.dark}
            alt=""
            draggable={false}
            data-on={dark}
            data-dim={real !== null}
            style={{ maskImage: holes || undefined }}
          />
          <RoomScreen view={view} group={group} headline={headline} detail={detail} />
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
              {/* A real room with the lights down: the same picture, darker, bluer and with less colour. */}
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
            style={{ top: `${view.floor}%` }}
            aria-hidden="true"
          >
            <img src={view.ruler} alt="" />
          </div>
          <ul className="tr-students" aria-label={`Alunos do ${group.label}, nas carteiras`}>
            {seated.map((item, index) => {
              const { student, standing } = item;
              const [x, y] = view.seats[index]!;
              const place = places?.get(student.id);
              const badge = badgeOf(lens, mark, item);
              const picked = student.id === chosen;
              const points = standing.sum === null ? 'sem nota' : `${short(standing.sum)} pontos`;
              return (
                <li
                  key={student.id}
                  data-level={standing.level}
                  data-lit={dark ? lit.has(student.id) : undefined}
                  data-picked={picked}
                  style={{
                    left: `${place?.x ?? x}%`,
                    top: place
                      ? `calc(${view.floor}% - ${(place.pile + 0.5) * view.rise + 3}px)`
                      : `${y}%`,
                    transitionDelay: `${(index % 9) * 15}ms`,
                    // Who is nearer goes over who is behind.
                    zIndex: Math.round(y) + (picked || lit.has(student.id) ? 100 : 1),
                  }}
                >
                  <button
                    type="button"
                    title={student.name}
                    aria-pressed={picked}
                    aria-label={[student.name, points, standing.reason].filter(Boolean).join(', ')}
                    onClick={() => onStudent(picked ? null : student.id)}
                  >
                    <Face name={student.name} tint={student.number} size="sm" />
                    <span>{firstName(student)}</span>
                    {badge ? <b data-missing={badge === '+'}>{badge}</b> : null}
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
          <Caption lens={lens} mark={mark} term={term} />
        )}
        <Button size="sm" variant="secondary" onPress={draw} isDisabled={spotlight !== null}>
          <Shuffle size={15} aria-hidden="true" />
          Sortear aluno
        </Button>
      </div>
    </div>
  );
}
