import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { MarkField } from '../grades';
import {
  isLate,
  markOf,
  pointsText,
  takesGrades,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
  type Term,
} from '../school';
import { Face } from '../ui';
import { UNDER, useCardDeck } from './card-deck';
import { movedLine, stoppedLine } from './changes';
import { VersionsButton } from './history';
import { capital, endTold } from './measures';
import type { SetMark } from './panels';
import { inBlocks, levelIn, MANY_ABSENCES, nameIn, outlook, standingOf } from './standing';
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
  onClose?: () => void;
}>;

/** The trimesters of a student's year, each a touch away. */
function TermsOf({
  student,
  terms,
  onTerm,
}: Readonly<{ student: Student; terms: readonly ClassTerm[]; onTerm: (term: Term) => void }>) {
  return (
    <ul className="la-year sc-year" aria-label="Trimestres">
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
        return (
          <li
            key={part.id}
            data-level={levelIn(mark, part, term)}
            // The arrows and the robot go only to the card that is in sight.
            data-mark-column={isNow ? 'ficha' : undefined}
            style={inShares(part.max ? pointsOf(mark) / part.max : 0)}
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

/** One student: who they are, where they stand, the marks and what is missing to pass; of the year, its trimesters. */
function StudentCard({
  student,
  role,
  ...shared
}: Shared & Readonly<{ student: Student; role: 'now' | 'next' | 'before' | 'gone' }>) {
  const { group, term, onTerm, onClose } = shared;
  const isNow = role === 'now';
  const standing = standingOf(student, term);
  const { year } = term;
  const end = year?.ends?.[student.id];
  const absences = (year ? year.absences?.[student.id] : student.absences) ?? null;
  const isGone = student.move?.way === 'to';
  const moved = student.move && !year;
  return (
    <aside
      className="sc-card light"
      data-card={student.id}
      data-at={role}
      data-level={standing.level}
      aria-label={`Ficha de ${student.name}`}
      aria-hidden={isNow ? undefined : true}
      inert={!isNow}
    >
      <header>
        <Face student={student} size="lg" isEager />
        <ul aria-label={isNow ? 'Como está o aluno' : undefined}>
          <li>
            <strong>{standing.sum === null ? '–' : pointsText(standing.sum)}</strong>
            <small>de {pointsText(term.max)}</small>
            <span
              className="la-way"
              style={inShares((standing.sum ?? 0) / term.max, term.min / term.max)}
            >
              <i />
            </span>
          </li>
          <li data-many={!year && (absences ?? 0) >= MANY_ABSENCES}>
            <b>{absences ?? '–'}</b> {absences === 1 ? 'falta' : 'faltas'}{' '}
            {year ? 'no ano' : 'no mês'}
          </li>
        </ul>
        {onClose ? (
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Voltar para a turma"
            onPress={onClose}
          >
            <X size={17} />
          </Button>
        ) : null}
      </header>
      {/* By this name the drawer leaves it to slide, and is not pulled down with it. */}
      <div className="sc-body" data-slot="drawer-body">
        <div className="sc-who">
          <h2>{student.name}</h2>
          <p>{isGone ? `Foi do ${group.label}` : `${group.label}, número ${student.number}`}</p>
        </div>
        <p className="sc-target">
          <b>Para chegar a {pointsText(term.min)}</b>
          {end ? `${capital(endTold(end))}.` : outlook(standing, term)}
        </p>
        {year ? (
          <TermsOf student={student} terms={year.terms} onTerm={onTerm} />
        ) : (
          <MarksOf {...shared} student={student} isNow={isNow} isSpared={standing.spared} />
        )}
        {moved ? (
          <p className="sc-target">
            <b>Troca de turma</b>
            {[movedLine(student, term), stoppedLine(student, term)].filter(Boolean).join(' ')}
          </p>
        ) : null}
      </div>
    </aside>
  );
}

/** The open student on the top of the pile of the class: pushed aside, the next one is there already. */
export function StudentCards({
  student,
  students,
  onStudent,
  ...shared
}: Shared & Readonly<{ student: Student; students: Student[]; onStudent: (id: string) => void }>) {
  const order = students.map(({ id }) => id);
  const { deck, cards, roleOf, step, hands } = useCardDeck(order, student.id, onStudent);
  const at = students.indexOf(student);
  const stepTo = (by: 1 | -1) => {
    const label = by > 0 ? 'Próximo' : 'Anterior';
    const who = students[at + by];
    const Arrow = by > 0 ? ChevronRight : ChevronLeft;
    return (
      <Button
        className="sc-step"
        variant={by > 0 ? 'primary' : 'secondary'}
        aria-label={who ? `${label}: ${who.name}` : label}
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
      <div
        ref={deck}
        className="sc-deck"
        tabIndex={-1}
        style={{ '--behind': UNDER } as CSSProperties}
        {...hands}
      >
        {cards.map((id) => (
          <StudentCard
            key={id}
            {...shared}
            student={students.find((one) => one.id === id)!}
            role={roleOf(id)}
          />
        ))}
      </div>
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
