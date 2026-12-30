import { Button } from '@heroui/react';
import {
  ArrowRightLeft,
  CircleAlert,
  CircleDashed,
  History,
  ListChecks,
  ListOrdered,
  Pencil,
  Plus,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import { MarkField } from '../grades';
import {
  elsewhereOf,
  isLate,
  isMissing,
  markOf,
  pointsText,
  SCHOOL,
  shortDay,
  shortName,
  takesGrades,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { subjectName } from '../subjects';
import { Face } from '../ui';
import { written, type Shown } from './assistant';
import { movedLine, stoppedLine } from './changes';
import type { SetMark } from './panels';
import {
  firstName,
  hasStarted,
  levelIn,
  MANY_ABSENCES,
  meanOf,
  parallelOf,
  partToType,
  passingShare,
  standingOf,
  type Standing,
} from './standing';

/** With more students than this, a wide screen shows the class in two halves, side by side: all in
 * sight. With more columns than this there is no room for two. */
const ONE_COLUMN = 16;
const HALF_COLUMNS = 6;
/** On a phone, more columns than these leave room for the name alone, and then slide under it. */
const TIGHT_COLUMNS = 3;
const PHONE_COLUMNS = 6;

type Filter = 'todos' | 'baixo' | 'falta';
type Line = { student: Student; standing: Standing };
/** The colour of a line, as in the Centro: red below, yellow with a mark to come, green passing. */
const lineTone = ({ student, standing: { level } }: Line, waiting: Part | undefined) => {
  if (level === 'none') return undefined;
  if (level === 'below') return 'below';
  return waiting && isMissing(student, waiting) ? 'waiting' : 'passing';
};
/** Whether the teacher says what it is worth: an activity or, when the school leaves them to the
 * teachers, one of the two assessments. */
export const isTeachers = ({ kind }: Part) =>
  kind === 'atividade' || (kind !== 'paralela' && !SCHOOL.assessmentsBySchool);
/** What a column is, in full. */
const about = ({ name, max, from, to }: Part) =>
  [
    name,
    max === null ? 'sem valor ainda' : `vale ${pointsText(max)}`,
    from && (from === to ? shortDay(from) : `${shortDay(from)} a ${shortDay(to!)}`),
  ]
    .filter(Boolean)
    .join(', ');

function Half({
  group,
  lines,
  from,
  students,
  term,
  columns,
  locked,
  shown,
  phone,
  onSetMark,
  onStudent,
  onMark,
  onPart,
}: Readonly<{
  /** The class, by its id. */
  group: string;
  lines: Line[];
  /** How many lines are in the half before it. */
  from: number;
  /** The whole class, for the averages over the columns. */
  students: Student[];
  term: ClassTerm;
  columns: readonly Part[];
  /** The trimester does not take grades now. */
  locked: boolean;
  shown: Shown | null;
  phone: boolean;
  onSetMark: SetMark;
  onStudent: (id: string) => void;
  onMark: (part: string) => void;
  /** Opens what is the teacher's to change in a column. */
  onPart: (part: Part) => void;
}>) {
  /** They come after the page is open: the column is there from the beginning, and nothing moves. Of a
   * year that is over there are none of this month. */
  const hasAbsences = SCHOOL.today.date.getFullYear() === SCHOOL.year;
  const toCome = columns.find(({ id, kind }) => kind === 'primeira' && hasStarted(students, id));
  const waiting = [...(shown?.marks.keys() ?? []), ...(shown?.wrong.keys() ?? [])];
  /** The grades that wait for the teacher's yes come in one after the other. */
  const waitOf = (student: string, part: string) => {
    const order = shown?.part === part ? waiting.indexOf(student) : -1;
    if (!shown || order < 0) return {};
    const over = shown.wrong.get(student);
    return {
      'data-waiting': over === undefined ? 'new' : 'wrong',
      title: over === undefined ? 'Ainda não gravada' : `${written(over)} passa do máximo`,
      style: { '--wait': `${Math.max(0, order - shown.from) * 45}ms` } as CSSProperties,
    };
  };
  return (
    <table className="ts-half">
      <thead>
        <tr>
          <th scope="col">Nº</th>
          <th scope="col">Aluno</th>
          {columns.map((part) => {
            const mean = meanOf(students, part);
            const worth = part.max === null ? 'sem valor' : `de ${pointsText(part.max)}`;
            const words = (
              <>
                <span>{shortName(part)}</span>
                <small>
                  {mean === null ? (
                    worth
                  ) : (
                    <>
                      <i>{phone ? 'méd ' : 'média '}</i>
                      {pointsText(mean)}
                    </>
                  )}
                </small>
              </>
            );
            return (
              <th
                key={part.id}
                scope="col"
                title={about(part)}
                data-kind={part.kind}
                data-part={part.id}
              >
                {!locked && isTeachers(part) ? (
                  <button
                    type="button"
                    aria-label={
                      part.kind === 'atividade'
                        ? `Mudar a atividade ${part.name}`
                        : `Mudar o valor de ${part.name}`
                    }
                    onClick={() => onPart(part)}
                  >
                    {words}
                    <Pencil size={10} aria-hidden="true" />
                  </button>
                ) : (
                  words
                )}
              </th>
            );
          })}
          <th scope="col">
            Total<small>de {pointsText(term.max)}</small>
          </th>
          <th
            scope="col"
            data-quiet="true"
            title={`Pontos que faltam para ${pointsText(term.min)}`}
          >
            Falta<small>para {pointsText(term.min)}</small>
          </th>
          {hasAbsences ? (
            <th scope="col" data-quiet="true" title="Faltas no mês">
              Faltas<small>no mês</small>
            </th>
          ) : null}
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => {
          const { student, standing } = line;
          const isGone = student.move?.way === 'to';
          const shut = locked && !isLate(student, term);
          return (
            <tr
              key={student.id}
              data-student={student.id}
              data-tone={lineTone(line, toCome)}
              data-gone={isGone}
            >
              <td>{isGone ? '' : student.number}</td>
              <th scope="row">
                <button type="button" onClick={() => onStudent(student.id)}>
                  <Face student={student} size="sm" />
                  <span>{student.name}</span>
                  {student.move ? (
                    <ArrowRightLeft size={12} aria-label="Trocou de turma" role="img" />
                  ) : null}
                </button>
              </th>
              {columns.map((part, column) => {
                const mark = markOf(student, part.id);
                if (shut && standing.spared && part.kind === 'paralela')
                  return (
                    <td key={part.id} className="ts-spared" title="Não precisou da prova paralela">
                      –
                    </td>
                  );
                return (
                  <td key={part.id} onFocus={() => onMark(part.id)}>
                    <label
                      className="tr-field"
                      data-mark-column={part.id}
                      data-level={levelIn(mark, part, term)}
                      {...waitOf(student.id, part.id)}
                    >
                      <MarkField
                        student={student}
                        at={{ column, line: from + index }}
                        place={{ group, part: part.id, student: student.id }}
                        mark={(shown?.part === part.id && shown.wrong.get(student.id)) || mark}
                        absent={phone && columns.length > TIGHT_COLUMNS ? 'N/F' : undefined}
                        max={part.max}
                        locked={shut}
                        onMark={(who: string, value: Mark) => onSetMark(who, part.id, value)}
                      />
                    </label>
                  </td>
                );
              })}
              <td>
                <b data-level={standing.level} data-both={elsewhereOf(student, term.id).length > 0}>
                  {standing.sum === null ? '–' : pointsText(standing.sum)}
                </b>
              </td>
              <td data-quiet="true" data-far={standing.missing > standing.left}>
                {standing.missing === 0 ? '✓' : pointsText(standing.missing)}
              </td>
              {hasAbsences ? (
                <td data-quiet="true" data-many={(student.absences ?? 0) >= MANY_ABSENCES}>
                  {student.absences || '–'}
                </td>
              ) : null}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** A student who changed class: why the total is of two classes, where it stopped and, for who left,
 * the way out of the list. */
function Moved({
  student,
  term,
  onSettle,
}: Readonly<{ student: Student; term: ClassTerm; onSettle?: () => void }>) {
  const [asking, setAsking] = useState(false);
  const stopped = stoppedLine(student, term);
  return (
    <li>
      <ArrowRightLeft size={14} aria-hidden="true" />
      <p>
        {movedLine(student, term)} {stopped ? <strong>{stopped}</strong> : null}
      </p>
      {onSettle && !asking ? (
        <Button size="sm" variant="secondary" onPress={() => setAsking(true)}>
          Não tenho mais nota
        </Button>
      ) : null}
      {onSettle && asking ? (
        <>
          <Button size="sm" onPress={onSettle}>
            Tirar {firstName(student)} da lista
          </Button>
          <Button size="sm" variant="ghost" onPress={() => setAsking(false)}>
            Cancelar
          </Button>
        </>
      ) : null}
    </li>
  );
}

/** Something to do with the whole sheet: on a phone, by its picture alone. */
const HeadButton = ({
  icon: Icon,
  label,
  name = label,
  phone,
  onPress,
}: Readonly<{
  icon: LucideIcon;
  label: string;
  /** What it is read as. */
  name?: string;
  phone: boolean;
  onPress: () => void;
}>) => (
  <Button size="sm" variant="secondary" isIconOnly={phone} aria-label={name} onPress={onPress}>
    <Icon size={15} aria-hidden="true" />
    {phone ? null : label}
  </Button>
);

/** The class's grades with every student in sight, each grade in a chip of its colour as in the
 * Centro's Desempenho, and typed right there. */
export function Sheet({
  group,
  students,
  gone,
  term,
  phone,
  onSetMark,
  onStudent,
  onMark,
  onUndo,
  onHistory,
  onOneByOne,
  onPart,
  onSettle,
  saving,
  shown,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  /** Who left the class in this trimester: after the others, and out of its numbers. */
  gone: Student[];
  /** The grades that wait for the teacher's yes, each in its cell. */
  shown: Shown | null;
  term: ClassTerm;
  phone: boolean;
  onSetMark: SetMark;
  onStudent: (id: string) => void;
  onMark: (part: string) => void;
  onUndo?: () => void;
  /** Who changed what in the class. */
  onHistory: () => void;
  /** On a phone, one student at a time. */
  onOneByOne: () => void;
  /** Opens what is the teacher's to change in a column or, without one, a new activity. */
  onPart: (part?: Part) => void;
  /** There is no grade left to type for who left; not while one is on its way. */
  onSettle?: (student: string) => void;
  /** Whether what was typed is saved. */
  saving: ReactNode;
}>) {
  const locked = !takesGrades(term, group);
  const parallel = parallelOf([...students, ...gone], term);
  const columns = parallel ? [...term.parts, parallel] : term.parts;
  const least = `${Math.round(passingShare(term))}%`;
  const [filter, setFilter] = useState<Filter>('todos');
  const lineOf = (student: Student) => ({ student, standing: standingOf(student, term) });
  const all = students.map(lineOf);
  const matching = (wanted: Filter) =>
    all.filter(({ student, standing }) => {
      if (wanted === 'todos') return true;
      if (wanted === 'baixo') return standing.level === 'below';
      return term.parts.some((part) => isMissing(student, part) && hasStarted(students, part.id));
    });
  // Whoever entered the filter stays until it changes: no line leaves while its mark is typed.
  const kept = useMemo(
    () => new Set(matching(filter).map(({ student }) => student.id)),
    [filter, group.id, term.id],
  );
  const lines = [
    ...all.filter(({ student }) => filter === 'todos' || kept.has(student.id)),
    ...(filter === 'todos' ? gone.map(lineOf) : []),
  ];
  const moved = [...students.filter(({ move }) => move), ...gone];
  // Counting the parallel test before anybody needs it: a field never changes tables as it is typed in.
  const most = term.parts.length + (term.parallel ? 1 : 0);
  const halved = !phone && students.length > ONE_COLUMN && most <= HALF_COLUMNS;
  const split = halved ? Math.ceil(lines.length / 2) : lines.length;
  const halves = { left: lines.slice(0, split), right: lines.slice(split) };
  return (
    <section
      className="ts-sheet"
      aria-label={`Notas do ${group.label}`}
      data-tight={columns.length > TIGHT_COLUMNS}
      data-wide={columns.length > PHONE_COLUMNS}
      style={
        {
          '--lines': Math.max(split, 12),
          '--all': Math.max(lines.length, 12),
          '--moved': moved.length,
          '--columns': columns.length,
        } as CSSProperties
      }
    >
      <header>
        <h1>
          {group.label}
          <small>{subjectName(group.subject)}</small>
        </h1>
        <FilterTagsV1
          inline
          single
          label="Mostrar"
          selected={new Set([filter])}
          onChange={(keys) => setFilter(([...keys][0] as Filter | undefined) ?? 'todos')}
          options={[
            {
              id: 'todos',
              label: 'Todos',
              icon: <ListChecks size={13} aria-hidden />,
              count: students.length,
            },
            {
              id: 'baixo',
              label: phone ? 'Abaixo' : `Abaixo de ${least}`,
              icon: <CircleAlert size={13} aria-hidden />,
              count: matching('baixo').length,
            },
            {
              id: 'falta',
              label: 'Falta nota',
              icon: <CircleDashed size={13} aria-hidden />,
              count: matching('falta').length,
            },
          ]}
        />
        {saving}
        {onUndo ? (
          <HeadButton icon={Undo2} label="Desfazer" phone={phone} onPress={onUndo} />
        ) : null}
        <HeadButton
          icon={History}
          label="Histórico"
          name="Histórico da turma"
          phone={phone}
          onPress={onHistory}
        />
        {locked ? null : (
          <HeadButton icon={Plus} label="Nova atividade" phone={phone} onPress={() => onPart()} />
        )}
        {phone && !locked && partToType(students, term) ? (
          <Button size="sm" isIconOnly aria-label="Lançar um por um" onPress={onOneByOne}>
            <ListOrdered size={16} aria-hidden="true" />
          </Button>
        ) : null}
      </header>
      <div className="ts-halves" key={filter}>
        {Object.entries(halves).map(([side, half]) =>
          half.length ? (
            <Half
              key={side}
              group={group.id}
              lines={half}
              from={side === 'left' ? 0 : split}
              students={students}
              term={term}
              columns={columns}
              locked={locked}
              shown={shown}
              phone={phone}
              onSetMark={onSetMark}
              onStudent={onStudent}
              onMark={onMark}
              onPart={onPart}
            />
          ) : null,
        )}
        {lines.length ? null : <p>Ninguém aqui. Tudo em dia.</p>}
      </div>
      {moved.length ? (
        <ul className="ts-moved" aria-label="Trocas de turma">
          {moved.map((student) => (
            <Moved
              key={student.id}
              student={student}
              term={term}
              onSettle={
                student.move?.way === 'to' && onSettle ? () => onSettle(student.id) : undefined
              }
            />
          ))}
        </ul>
      ) : null}
    </section>
  );
}
