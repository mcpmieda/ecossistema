import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { createContext, memo, use, useMemo, useRef, type CSSProperties } from 'react';
import type { ClassAbsencesV1 } from '../../../shared/teachers/portal-v1';
import { MarkField } from '../grades';
import {
  classTerm,
  isLate,
  markOf,
  pointsText,
  SCHOOL,
  takesGrades,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
  type Term,
} from '../school';
import { Face } from '../ui';
import { useCardDeck } from './card-deck';
import { movedLine, stoppedLine } from './changes';
import { VersionsButton } from './history';
import { Line } from './living/one-page';
import { sharesOf, type OfSubject } from './living/one';
import { capital, endTold } from './measures';
import type { SetMark } from './panels';
import {
  inBlocks,
  levelIn,
  MANY_ABSENCES,
  nameIn,
  outlook,
  standingOf,
  type Standing,
} from './standing';
import { steady } from './steady';
import { stateOf } from './year-sheet';
import './student-cards.css';

const inShares = (share: number, least?: number) =>
  ({ '--share': Math.min(1, share), '--least': least }) as CSSProperties;
const pointsOf = (mark: Mark) => (typeof mark === 'number' ? mark : 0);

type Shared = Readonly<{
  group: SchoolClass;
  term: ClassTerm;
  /** From the year, one of its trimesters. */
  onTerm: (term: Term) => void;
  onSetMark: SetMark;
  /** What a grade was before, and who changed it. */
  onVersions: (student: Pick<Student, 'id' | 'name'>, part: Part) => void;
  /** Of each student, once the year was seen. */
  yearAbsences?: ClassAbsencesV1 | null;
}>;

/** The trimesters of a student's year, each a touch away: as full as they are or, with one of them in sight (`now`), in
 * a thin line. */
const TermsOf = memo(function TermsOf({
  student,
  terms,
  now,
  onTerm,
}: Readonly<{
  student: Student;
  terms: readonly ClassTerm[];
  now?: number;
  /** Without it they are only seen. */
  onTerm?: (term: Term) => void;
}>) {
  return (
    <ul className={now ? 'sc-terms' : 'la-year sc-year'} aria-label="Trimestres">
      {terms.map((term) => {
        const { sum, level } = standingOf(student, term);
        const has = sum === null ? '–' : pointsText(sum);
        const isAhead = term.state === 'ahead';
        return (
          <li
            key={term.id}
            data-level={level}
            data-ahead={isAhead}
            style={inShares((sum ?? 0) / term.max, term.min / term.max)}
          >
            <b>{has}</b>
            <i />
            <span>{term.id}º tri</span>
            <small>de {pointsText(term.max)}</small>
            {onTerm ? (
              <button
                type="button"
                disabled={isAhead}
                aria-current={term.id === now || undefined}
                aria-label={`${term.name}: ${has} de ${pointsText(term.max)}, ${stateOf(term)}`}
                onClick={() => onTerm(term)}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
});

type OfMark = Pick<Shared, 'term' | 'onSetMark' | 'onVersions'> &
  Readonly<{
    /** The class and the student, by their ids. */
    group: string;
    id: string;
    name: string;
    part: Part;
    mark: Mark;
    isNow: boolean;
    locked: boolean;
    /** Who had enough did not need the parallel test. */
    isSpared: boolean;
  }>;
/** A grade, typed right there, with the ones that it was before. */
const MarkTile = memo(function MarkTile({
  group,
  id,
  name,
  term,
  part,
  mark,
  isNow,
  locked,
  isSpared,
  onSetMark,
  onVersions,
}: OfMark) {
  const share = part.max ? pointsOf(mark) / part.max : 0;
  return (
    <li
      data-full={share ? share >= 1 : 'none'}
      data-level={levelIn(mark, part, term)}
      // The arrows and the robot go only to the card that is in sight.
      data-mark-column={isNow ? 'ficha' : undefined}
      style={inShares(share)}
    >
      <span>{part.name}</span>
      <Versions name={part.name} onPress={() => onVersions({ id, name }, part)} />
      {isSpared ? (
        <em>Não precisou</em>
      ) : (
        <div data-part={isNow ? part.id : undefined}>
          <MarkField
            student={{ id, name }}
            of={part.name}
            place={isNow ? { group, part: part.id, student: id } : undefined}
            mark={mark}
            max={part.max}
            locked={locked}
            onMark={(who, value) => onSetMark(who, part.id, value)}
          />
        </div>
      )}
      <small>{part.max === null ? 'sem valor' : `de ${pointsText(part.max)}`}</small>
      <i />
    </li>
  );
});
const Versions = steady(VersionsButton);

/** The grades of the trimester. */
function MarksOf({
  group,
  student,
  term,
  isNow,
  isSpared,
  onSetMark,
  onVersions,
}: Shared & Readonly<{ student: Student; isNow: boolean; isSpared: boolean }>) {
  const locked = !takesGrades(term, group) && !isLate(student, term);
  return (
    <ul className="tr-marks" aria-label="Notas">
      {inBlocks(term).map((part) => (
        <MarkTile
          key={part.id}
          group={group.id}
          id={student.id}
          name={student.name}
          term={term}
          part={part}
          mark={markOf(student, part.id)}
          isNow={isNow}
          locked={locked}
          isSpared={locked && isSpared && part.kind === 'paralela'}
          onSetMark={onSetMark}
          onVersions={onVersions}
        />
      ))}
    </ul>
  );
}

type OfOne = Readonly<{
  group: SchoolClass;
  student: Student;
  term: ClassTerm;
  standing: Standing;
  /** Where the robot points to, on the card in sight. */
  fact: '' | undefined;
}>;
/** Who it is and the sum, in the colour of how they are. */
function CardHead({ group, student, term, standing, fact }: OfOne) {
  const { sum } = standing;
  const isGone = student.move?.way === 'to';
  return (
    <header>
      <Face student={student} size="lg" isEager />
      <div>
        <h2>{student.name}</h2>
        <p>{isGone ? `Foi do ${group.label}` : `${group.label}, número ${student.number}`}</p>
        <p className="sc-sum" data-fact={fact}>
          <strong>{sum === null ? '–' : pointsText(sum)}</strong>
          <small>de {pointsText(term.max)}</small>
          <span className="la-way" style={inShares((sum ?? 0) / term.max, term.min / term.max)}>
            <i />
          </span>
        </p>
      </div>
    </header>
  );
}
/** What is missing to pass, and the absences that the page has read. */
function Facts({
  student,
  term,
  standing,
  fact,
  yearAbsences,
}: OfOne & Pick<Shared, 'yearAbsences'>) {
  const { year } = term;
  const end = year?.ends?.[student.id];
  const ofYear = yearAbsences?.[student.id] ?? null;
  const ofMonth = year ? null : student.absences;
  return (
    <div className="sc-facts">
      <p>
        <b>Para chegar a {pointsText(term.min)}</b>
        {end ? `${capital(endTold(end))}.` : outlook(standing, term)}
      </p>
      <p data-fact={fact} data-many={(ofMonth ?? 0) >= MANY_ABSENCES}>
        <b>Faltas</b>
        {year ? null : <span>{ofMonth ?? '–'} no mês</span>}
        {year || ofYear !== null ? <span>{ofYear ?? '–'} no ano</span> : null}
      </p>
    </div>
  );
}

type Shares = NonNullable<OfSubject['line']>['shares'];
/** The class by what each one got, in the trimester in sight or, before it has a grade, in the last one that had. */
type InClass = { shares: Shares; name: string | null };
/** It is another one with each grade of anybody: what shows it is drawn again, and not the cards it is in. */
const AroundNow = createContext<ReturnType<typeof inClassOf>>({ now: null, before: null });
/** As many assessments leave room for the year too. */
const FEW = 4;
function inClassOf(
  students: readonly Student[],
  { group, term }: Pick<Shared, 'group' | 'term'>,
): { now: InClass | null; before: InClass | null } {
  const shares = sharesOf(students, term);
  const now = shares.length ? { shares, name: null } : null;
  if (term.year || (now && inBlocks(term).length > FEW)) return { now, before: null };
  const graded = SCHOOL.terms
    .filter(({ id }) => id < term.id)
    .map((one) => ({ shares: sharesOf(students, classTerm(one, group.parts)), name: one.name }))
    .filter((one) => one.shares.length > 0);
  return { now, before: graded.at(-1) ?? null };
}

/** What fills the card under the marks: how the year went until now, and where the student is in the class. */
function Around({ student, terms }: Readonly<{ student: Student; terms: readonly ClassTerm[] }>) {
  const { now, before } = use(AroundNow);
  const inClass = now ?? before;
  return (
    <>
      {before ? (
        // Said already in the line of the trimesters.
        <section className="sc-line" aria-hidden="true">
          <h3>No ano</h3>
          <TermsOf student={student} terms={terms} />
        </section>
      ) : null}
      {inClass ? (
        <section className="sc-line">
          <h3>Na turma{inClass.name ? `, no ${inClass.name}` : ''}</h3>
          <Line
            line={{
              shares: inClass.shares,
              at: inClass.shares.findIndex(({ id }) => id === student.id),
            }}
          />
        </section>
      ) : null}
    </>
  );
}

type Inside = Shared &
  Readonly<{
    student: Student;
    /** The trimesters of the year, as the class has them. */
    terms: readonly ClassTerm[];
    isNow: boolean;
    isWhole: boolean;
  }>;
/** One student: who they are, where they stand, the marks, what is missing to pass and where they are in the class; of the
 * year, its trimesters. */
const CardInside = memo(function CardInside({ student, terms, isNow, isWhole, ...shared }: Inside) {
  const { group, term, yearAbsences, onTerm } = shared;
  const standing = standingOf(student, term);
  const { year } = term;
  const own: OfOne = { group, student, term, standing, fact: isNow ? '' : undefined };
  const toEach = (
    <TermsOf student={student} terms={terms} now={year ? undefined : term.id} onTerm={onTerm} />
  );
  return (
    <>
      <CardHead {...own} />
      {/* By this name the drawer leaves it to slide, and is not pulled down with it. */}
      {isWhole ? (
        <div className="sc-body" data-slot="drawer-body">
          {year ? null : toEach}
          <Facts {...own} yearAbsences={yearAbsences} />
          {year ? (
            toEach
          ) : (
            <MarksOf {...shared} student={student} isNow={isNow} isSpared={standing.spared} />
          )}
          {student.move && !year ? (
            <p className="sc-moved">
              <b>Troca de turma</b>
              {[movedLine(student, term), stoppedLine(student, term)].filter(Boolean).join(' ')}
            </p>
          ) : null}
          <Around student={student} terms={terms} />
        </div>
      ) : null}
    </>
  );
});
/** The card itself, which only goes up and down in the pile. */
const StudentCard = memo(function StudentCard({
  deep,
  ...inside
}: Omit<Inside, 'isNow' | 'isWhole'> &
  Readonly<{
    /** In the pile: nought is in front, and below it went by. */
    deep: number;
  }>) {
  const { student, term } = inside;
  const isNow = deep === 0;
  /** Further behind only its top is seen. */
  const isWhole = useRef(false);
  isWhole.current ||= Math.abs(deep) < 2;
  return (
    <aside
      className="sc-card light"
      data-card={student.id}
      data-at={isNow ? 'now' : deep}
      style={{ '--deep': deep } as CSSProperties}
      data-level={standingOf(student, term).level}
      aria-label={`Ficha de ${student.name}`}
      aria-hidden={isNow ? undefined : true}
      inert={!isNow}
    >
      <CardInside {...inside} isNow={isNow} isWhole={isWhole.current} />
    </aside>
  );
});

/** Who comes, under the thumb. */
const Step = steady(function Step({
  by,
  student,
  name,
  onStep,
}: Readonly<{
  by: 1 | -1;
  /** None at the ends of the class. */
  student: Student | undefined;
  /** As the others in the class do not have it. */
  name: string | null;
  onStep: (by: 1 | -1) => void;
}>) {
  const [label, told] = by > 0 ? ['Próximo', 'Próximo aluno'] : ['Anterior', 'Aluno anterior'];
  const Arrow = by > 0 ? ChevronRight : ChevronLeft;
  return (
    <Button
      className="sc-step"
      variant={by > 0 ? 'primary' : 'secondary'}
      aria-label={student ? `${told}: ${student.name}` : told}
      isDisabled={!student}
      onPress={() => onStep(by)}
    >
      {student ? <Face key={student.id} student={student} size="sm" isEager /> : null}
      <span>
        <small>{label}</small>
        {name}
      </span>
      <Arrow size={18} aria-hidden="true" />
    </Button>
  );
});
const Close = steady(function Close({ onClose }: Readonly<{ onClose: () => void }>) {
  return (
    <Button isIconOnly className="sc-close" aria-label="Fechar" onPress={onClose}>
      <X size={24} strokeWidth={2.75} aria-hidden="true" />
    </Button>
  );
});

/** The open student on the top of the pile of the class: pushed aside, the next one is there already. */
export const StudentCards = steady(function StudentCards({
  student,
  students,
  onStudent,
  onClose,
  ...shared
}: Shared &
  Readonly<{
    student: Student;
    students: Student[];
    onStudent: (id: string) => void;
    onClose: () => void;
  }>) {
  const order = students.map(({ id }) => id);
  const { deck, cards, step, hands } = useCardDeck(order, student.id, onStudent);
  const at = students.indexOf(student);
  const { group, term } = shared;
  const inClass = useMemo(() => inClassOf(students, { group, term }), [students, group, term]);
  const terms = useMemo(
    () => term.year?.terms ?? SCHOOL.terms.map((one) => classTerm(one, group.parts)),
    [term, group.parts],
  );
  const stepTo = (by: 1 | -1) => {
    const who = students[at + by];
    return <Step by={by} student={who} name={who ? nameIn(who, students) : null} onStep={step} />;
  };
  return (
    <div className="sc" data-low={!inClass.now && !inClass.before}>
      <div ref={deck} className="sc-deck" tabIndex={-1} {...hands}>
        <AroundNow value={inClass}>
          {cards.map(({ id, deep }) => (
            <StudentCard
              key={id}
              {...shared}
              student={students.find((one) => one.id === id)!}
              terms={terms}
              deep={deep}
            />
          ))}
        </AroundNow>
      </div>
      <Close onClose={onClose} />
      <nav className="sc-steps" aria-label="Alunos da turma">
        {stepTo(-1)}
        <p>
          <b>{at + 1}</b> de {students.length}
        </p>
        {stepTo(1)}
      </nav>
      <p className="sr-only" aria-live="polite">
        {`${student.name}, ${at + 1} de ${students.length}`}
      </p>
    </div>
  );
});
