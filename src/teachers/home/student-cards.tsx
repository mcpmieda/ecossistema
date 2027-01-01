import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useRef, type CSSProperties } from 'react';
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
  onVersions: (student: Student, part: Part) => void;
  /** Of each student, once the year was seen. */
  yearAbsences?: ClassAbsencesV1 | null;
}>;

/** The trimesters of a student's year, each a touch away: as full as they are or, with one of them in sight (`now`), in
 * a thin line. */
function TermsOf({
  student,
  terms,
  now,
  onTerm,
}: Readonly<{
  student: Student;
  terms: readonly ClassTerm[];
  now?: number;
  onTerm: (term: Term) => void;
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
            <button
              type="button"
              disabled={isAhead}
              aria-current={term.id === now || undefined}
              aria-label={`${term.name}: ${has} de ${pointsText(term.max)}, ${stateOf(term)}`}
              onClick={() => onTerm(term)}
            />
          </li>
        );
      })}
    </ul>
  );
}

/** The grades of the trimester, typed right there. */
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
      {inBlocks(term).map((part) => {
        const mark = markOf(student, part.id);
        const share = part.max ? pointsOf(mark) / part.max : 0;
        return (
          <li
            key={part.id}
            data-full={share ? share >= 1 : 'none'}
            data-level={levelIn(mark, part, term)}
            // The arrows and the robot go only to the card that is in sight.
            data-mark-column={isNow ? 'ficha' : undefined}
            style={inShares(share)}
          >
            <span>{part.name}</span>
            <VersionsButton name={part.name} onPress={() => onVersions(student, part)} />
            {locked && isSpared && part.kind === 'paralela' ? (
              <em>Não precisou</em>
            ) : (
              <div data-part={isNow ? part.id : undefined}>
                <MarkField
                  student={student}
                  place={
                    isNow ? { group: group.id, part: part.id, student: student.id } : undefined
                  }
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
      })}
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

/** One student: who they are, where they stand, the marks, what is missing to pass and where they are in the class; of the
 * year, its trimesters. */
function StudentCard({
  student,
  deep,
  shares,
  ...shared
}: Shared &
  Readonly<{
    student: Student;
    /** In the pile: nought is in front, and below it went by. */
    deep: number;
    shares: NonNullable<OfSubject['line']>['shares'];
  }>) {
  const { group, term, yearAbsences, onTerm } = shared;
  const isNow = deep === 0;
  /** Further behind only its top is seen. */
  const isWhole = useRef(false);
  isWhole.current ||= Math.abs(deep) < 2;
  const standing = standingOf(student, term);
  const { year } = term;
  const at = shares.findIndex(({ id }) => id === student.id);
  const own: OfOne = { group, student, term, standing, fact: isNow ? '' : undefined };
  const terms = (
    <TermsOf
      student={student}
      terms={year?.terms ?? SCHOOL.terms.map((one) => classTerm(one, group.parts))}
      now={year ? undefined : term.id}
      onTerm={onTerm}
    />
  );
  return (
    <aside
      className="sc-card light"
      data-card={student.id}
      data-at={isNow ? 'now' : deep}
      style={{ '--deep': deep } as CSSProperties}
      data-level={standing.level}
      aria-label={`Ficha de ${student.name}`}
      aria-hidden={isNow ? undefined : true}
      inert={!isNow}
    >
      <CardHead {...own} />
      {/* By this name the drawer leaves it to slide, and is not pulled down with it. */}
      {isWhole.current ? (
        <div className="sc-body" data-slot="drawer-body">
          {year ? null : terms}
          <Facts {...own} yearAbsences={yearAbsences} />
          {year ? (
            terms
          ) : (
            <MarksOf {...shared} student={student} isNow={isNow} isSpared={standing.spared} />
          )}
          {student.move && !year ? (
            <p className="sc-moved">
              <b>Troca de turma</b>
              {[movedLine(student, term), stoppedLine(student, term)].filter(Boolean).join(' ')}
            </p>
          ) : null}
          {at < 0 ? null : (
            <section className="sc-line">
              <h3>Na turma</h3>
              <Line line={{ shares, at }} />
            </section>
          )}
        </div>
      ) : null}
    </aside>
  );
}

/** The open student on the top of the pile of the class: pushed aside, the next one is there already. */
export function StudentCards({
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
  const shares = sharesOf(students, shared.term);
  const stepTo = (by: 1 | -1) => {
    const [label, name] = by > 0 ? ['Próximo', 'Próximo aluno'] : ['Anterior', 'Aluno anterior'];
    const who = students[at + by];
    const Arrow = by > 0 ? ChevronRight : ChevronLeft;
    return (
      <Button
        className="sc-step"
        variant={by > 0 ? 'primary' : 'secondary'}
        aria-label={who ? `${name}: ${who.name}` : name}
        isDisabled={!who}
        onPress={() => step(by)}
      >
        {who ? <Face key={who.id} student={who} size="sm" isEager /> : null}
        <span>
          <small>{label}</small>
          {who ? nameIn(who, students) : null}
        </span>
        <Arrow size={18} aria-hidden="true" />
      </Button>
    );
  };
  return (
    <div className="sc">
      <div ref={deck} className="sc-deck" tabIndex={-1} {...hands}>
        {cards.map(({ id, deep }) => (
          <StudentCard
            key={id}
            {...shared}
            student={students.find((one) => one.id === id)!}
            deep={deep}
            shares={shares}
          />
        ))}
      </div>
      <Button isIconOnly className="sc-close" aria-label="Fechar" onPress={onClose}>
        <X size={24} strokeWidth={2.75} aria-hidden="true" />
      </Button>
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
}
