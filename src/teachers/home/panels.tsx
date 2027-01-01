import { Button } from '@heroui/react';
import type { CSSProperties, PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Gauge, Table2, UserRound, UserX, X } from 'lucide-react';
import {
  DeskBarV1,
  DeskChoiceV1,
  DeskGroupV1,
  DeskPanelV1,
  DeskStatsV1,
  DeskStatV1,
} from '../../shared/ui/desk-v1';
import { MarkField } from '../grades';
import {
  isLate,
  isMissing,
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
import { movedLine, stoppedLine } from './changes';
import { VersionsButton } from './history';
import { capital, endTold } from './measures';
import {
  averageShare,
  byShare,
  inBlocks,
  MANY_ABSENCES,
  markItems,
  passingShare,
  standingOf,
  type Lens,
  type Level,
  type Standing,
} from './standing';
import { stateOf } from './year-sheet';

export type SetMark = (student: string, part: string, value: Mark) => void;
const TONES = { none: 'neutral', below: 'danger', passing: 'success' } as const satisfies Record<
  Level,
  string
>;

type Listed = { student: Student; standing: Standing };
/** Pointing at a student, wherever the name is, has the light on them in the room. */
type Point = (id: string | null) => void;
const pointing = (onPoint: Point, id: string) => ({
  onPointerEnter: (event: PointerEvent) => event.pointerType === 'mouse' && onPoint(id),
  onPointerLeave: () => onPoint(null),
});

/** The whole class in one line: each student as high as what they got of what was graded, from the
 * furthest behind to the best, over the least to pass. */
function Skyline({
  all,
  least,
  onPoint,
  onStudent,
}: Readonly<{
  all: Listed[];
  /** The least to pass, in %. */
  least: number;
  onPoint: Point;
  onStudent: (id: string) => void;
}>) {
  return (
    <div
      className="tr-skyline"
      aria-hidden="true"
      style={{ '--least': `${least}%` } as CSSProperties}
    >
      {[...all]
        .sort((a, b) => (a.standing.share ?? -1) - (b.standing.share ?? -1))
        .map(({ student, standing: { level, share } }) => (
          <button
            key={student.id}
            type="button"
            tabIndex={-1}
            title={[student.name, share === null ? 'sem nota' : `${Math.round(share)}%`].join(': ')}
            data-level={level}
            style={{ '--share': `${share ?? 0}%` } as CSSProperties}
            onClick={() => onStudent(student.id)}
            {...pointing(onPoint, student.id)}
          />
        ))}
    </div>
  );
}

/** Beside the room: how the class is, and who to look at first. */
export function ClassPanel({
  group,
  students,
  term,
  part,
  onMark,
  lens,
  onLens,
  onPoint,
  onStudent,
  onSheet,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: ClassTerm;
  part: Part | undefined;
  onMark: (part: string) => void;
  lens: Lens;
  onLens: (lens: Lens) => void;
  onPoint: Point;
  onStudent: (id: string) => void;
  onSheet: () => void;
}>) {
  const all = students.map((student) => ({ student, standing: standingOf(student, term) }));
  const count = (level: Level) => all.filter(({ standing }) => standing.level === level).length;
  const average = averageShare(all.map(({ standing }) => standing));
  const typing = lens === 'falta';
  const listed = typing
    ? all.filter(({ student }) => part && isMissing(student, part))
    : all
        .filter(({ standing }) => standing.needsHelp)
        .sort((a, b) => byShare(a.standing, b.standing));
  const marks = markItems(students, term);
  const tally = [
    { level: 'passing', text: `com ${Math.round(passingShare(term))}% ou mais` },
    { level: 'below', text: 'abaixo' },
    { level: 'none', text: 'sem nota' },
  ] as const;
  return (
    <aside className="desk-panel" aria-label={`Como está o ${group.label}`}>
      <header className="tr-score">
        <p>
          <strong>{average === null ? '–' : `${Math.round(average)}%`}</strong> aproveitamento
        </p>
        <Skyline all={all} least={passingShare(term)} onPoint={onPoint} onStudent={onStudent} />
        <ul>
          {tally.map(({ level, text }) =>
            count(level) ? (
              <li key={level} data-level={level}>
                <b>{count(level)}</b> {text}
              </li>
            ) : null,
          )}
        </ul>
      </header>
      {typing && part ? (
        <div className="tr-lenses">
          <DeskChoiceV1
            label="Avaliação"
            strong
            vertical
            items={marks.map(({ id, label }) => ({ id, label }))}
            value={part.id}
            onChange={onMark}
          />
        </div>
      ) : null}
      <section className="tr-need">
        <h2>
          {typing ? 'Sem nota' : 'Precisam de ajuda'}
          <b>{listed.length}</b>
          {typing || !listed.length ? null : <small>falta para {pointsText(term.min)}</small>}
        </h2>
        {listed.length ? (
          <ul className="tr-list">
            {listed.map(({ student, standing }) => (
              <li key={student.id} data-student={student.id}>
                <button
                  type="button"
                  aria-label={[student.name, standing.reason].filter(Boolean).join(', ')}
                  onClick={() => onStudent(student.id)}
                  onFocus={(event) =>
                    event.currentTarget.matches(':focus-visible') && onPoint(student.id)
                  }
                  onBlur={() => onPoint(null)}
                  {...pointing(onPoint, student.id)}
                >
                  <Face student={student} size="sm" />
                  <span>{student.name}</span>
                  {typing ? null : (
                    <b data-level={standing.level}>
                      {standing.level === 'below'
                        ? `−${pointsText(standing.missing)}`
                        : `${student.absences} faltas`}
                    </b>
                  )}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{typing ? 'Tudo lançado.' : 'Ninguém por enquanto.'}</p>
        )}
      </section>
      {typing
        ? null
        : marks
            .filter(({ count: waiting }) => waiting)
            .map(({ id, label, count: waiting }) => (
              <button
                key={id}
                type="button"
                className="tr-waiting"
                onClick={() => {
                  onMark(id);
                  onLens('falta');
                }}
              >
                {label}
                <b>{waiting} sem nota</b>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            ))}
      <Button fullWidth size="sm" onPress={onSheet}>
        <Table2 size={15} aria-hidden="true" />
        {takesGrades(term, group) ? 'Digitar na tabela' : 'Ver a tabela'}
      </Button>
    </aside>
  );
}

/** What the student still needs, in one sentence. */
export function outlook({ sum, missing, left }: Standing, term: ClassTerm): string {
  if (sum === null) return `Ainda sem nota neste ${term.year ? 'ano' : 'trimestre'}.`;
  if (missing === 0) return `Já tem os ${pointsText(term.min)} pontos.`;
  if (left === 0) return `Fechou com ${pointsText(sum)} de ${pointsText(term.max)}.`;
  return missing <= left
    ? `Precisa de ${pointsText(missing)} dos ${pointsText(left)} pontos que ainda vai fazer.`
    : `Faltam ${pointsText(missing)} pontos e só restam ${pointsText(left)}.`;
}

/** The trimesters of a student's year, each a touch away. */
function TermsOf({
  student,
  terms,
  onTerm,
}: Readonly<{ student: Student; terms: readonly ClassTerm[]; onTerm: (term: Term) => void }>) {
  return (
    <ul className="tr-marks">
      {terms.map((term) => {
        const { sum, level } = standingOf(student, term);
        return (
          <li key={term.id}>
            <button type="button" disabled={term.state === 'ahead'} onClick={() => onTerm(term)}>
              <span>
                {term.name}
                <small>
                  de {pointsText(term.max)}, {stateOf(term)}
                </small>
              </span>
              <b data-level={level}>{sum === null ? '–' : pointsText(sum)}</b>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** One student: the marks, typed right there, and what is missing to pass; of the year, its trimesters. */
export function StudentPanel({
  group,
  student,
  students,
  term,
  onTerm,
  onSetMark,
  onVersions,
  onStudent,
  onClose,
}: Readonly<{
  group: SchoolClass;
  student: Student;
  students: Student[];
  term: ClassTerm;
  /** From the year, one of its trimesters. */
  onTerm: (term: Term) => void;
  onSetMark: SetMark;
  /** What a grade was before, and who changed it. */
  onVersions: (student: Student, part: Part) => void;
  onStudent: (id: string) => void;
  onClose?: () => void;
}>) {
  const standing = standingOf(student, term);
  const locked = !takesGrades(term, group) && !isLate(student, term);
  const points = standing.sum ?? 0;
  const { year } = term;
  const end = year?.ends?.[student.id];
  const absences = (year ? year.absences?.[student.id] : student.absences) ?? null;
  const isGone = student.move?.way === 'to';
  const at = students.indexOf(student);
  const step = (by: number) =>
    onStudent(students[(at + by + students.length) % students.length]!.id);
  return (
    <DeskPanelV1
      icon={UserRound}
      photo={<Face student={student} />}
      title={student.name}
      note={isGone ? `Foi do ${group.label}` : `${group.label}, número ${student.number}`}
      action={
        onClose ? (
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Voltar para a turma"
            onPress={onClose}
          >
            <X size={17} />
          </Button>
        ) : undefined
      }
    >
      <DeskStatsV1 label="Como está o aluno">
        <DeskStatV1
          icon={Gauge}
          tone={TONES[standing.level]}
          label="Total"
          value={standing.sum === null ? '–' : pointsText(standing.sum)}
          note={`de ${pointsText(term.max)}`}
          share={points / term.max}
        />
        <DeskStatV1
          icon={UserX}
          tone={!year && (absences ?? 0) >= MANY_ABSENCES ? 'danger' : 'neutral'}
          label="Faltas"
          value={absences ?? '–'}
          note={year ? 'no ano' : 'no mês'}
        />
      </DeskStatsV1>
      <DeskGroupV1 label={year ? 'Trimestres' : 'Notas'}>
        {year ? (
          <TermsOf student={student} terms={year.terms} onTerm={onTerm} />
        ) : (
          <ul className="tr-marks">
            {inBlocks(term).map((part) => (
              <li key={part.id} data-mark-column="ficha">
                <span>
                  {part.name}
                  <small>{part.max === null ? 'sem valor' : `vale ${pointsText(part.max)}`}</small>
                </span>
                {locked && standing.spared && part.kind === 'paralela' ? (
                  <em>Não precisou</em>
                ) : (
                  <div data-part={part.id}>
                    <MarkField
                      key={student.id}
                      student={student}
                      place={{ group: group.id, part: part.id, student: student.id }}
                      mark={markOf(student, part.id)}
                      max={part.max}
                      locked={locked}
                      onMark={(who, value) => onSetMark(who, part.id, value)}
                    />
                  </div>
                )}
                <VersionsButton name={part.name} onPress={() => onVersions(student, part)} />
              </li>
            ))}
          </ul>
        )}
      </DeskGroupV1>
      {student.move && !year ? (
        <DeskGroupV1 label="Troca de turma">
          <p className="tr-moved">
            {[movedLine(student, term), stoppedLine(student, term)].filter(Boolean).join(' ')}
          </p>
        </DeskGroupV1>
      ) : null}
      <DeskGroupV1 label={`Para chegar a ${pointsText(term.min)}`}>
        <div className="tr-target" data-tone={standing.level === 'below' ? 'danger' : 'success'}>
          <p>{end ? `${capital(endTold(end))}.` : outlook(standing, term)}</p>
          <DeskBarV1 share={points / term.min} />
        </div>
      </DeskGroupV1>
      <div className="tr-steps">
        <Button variant="secondary" size="sm" onPress={() => step(-1)}>
          <ChevronLeft size={15} aria-hidden="true" />
          Anterior
        </Button>
        <Button variant="secondary" size="sm" onPress={() => step(1)}>
          Próximo
          <ChevronRight size={15} aria-hidden="true" />
        </Button>
      </div>
    </DeskPanelV1>
  );
}
