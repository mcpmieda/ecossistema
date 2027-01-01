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
import {
  createContext,
  memo,
  use,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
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
import { useAllSaved } from './answered';
import { maxOf, wrongMark, wrongTold, type Shown } from './assistant';
import { movedLine, stoppedLine } from './changes';
import type { SetMark } from './panels';
import {
  blocksOf,
  firstName,
  hasStarted,
  inBlocks,
  levelIn,
  MANY_ABSENCES,
  meanOf,
  partToType,
  passingShare,
  standingOf,
  type Standing,
} from './standing';
import { steady } from './steady';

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
const PENCIL = <Pencil size={10} aria-hidden="true" />;
/** What a column is, in full. */
const about = ({ name, max, from, to }: Part) =>
  [
    name,
    max === null ? 'sem valor ainda' : `vale ${pointsText(max)}`,
    from && (from === to ? shortDay(from) : `${shortDay(from)} a ${shortDay(to!)}`),
  ]
    .filter(Boolean)
    .join(', ');

/** Beside the total: what is missing for it to be enough and, of this year, the absences. */
const SUMS = [
  { id: 'falta', name: 'Falta', of: ({ min }: ClassTerm) => `para ${pointsText(min)}` },
  { id: 'faltas', name: 'Faltas', of: () => 'no mês' },
] as const;

/** The absences come after the page is open: the column is there from the beginning, and nothing moves. Of a year that
 * is over there are none of this month. */
const sumsOn = (phone: boolean) =>
  phone
    ? []
    : SUMS.filter(({ id }) => id === 'falta' || SCHOOL.today.date.getFullYear() === SCHOOL.year);
/** The first column of each block. */
const beginsIn = (term: ClassTerm) => new Set(blocksOf(term).map(({ parts }) => parts[0]!.id));

/** One grade of a line: the others of it are not drawn again with the one that is typed. */
const Grade = memo(function Grade({
  group,
  id,
  name,
  part,
  column,
  line,
  mark,
  phone,
  locked,
  onSetMark,
}: Readonly<{
  group: string;
  id: string;
  name: string;
  part: Part;
  column: number;
  line: number;
  mark: Mark;
  phone: boolean;
  locked: boolean;
  onSetMark: SetMark;
}>) {
  return (
    <MarkField
      student={{ id, name }}
      at={{ column, line }}
      place={{ group, part: part.id, student: id }}
      mark={mark}
      absent={phone ? 'N/F' : undefined}
      max={part.max}
      locked={locked}
      onMark={(who, value) => onSetMark(who, part.id, value)}
    />
  );
});
/** A student and their grades. A grade that is typed draws this line again, and not the other ones. */
const Row = memo(function Row({
  group,
  student,
  index,
  term,
  toCome,
  locked,
  phone,
  isFound,
  shown,
  order,
  onSetMark,
  onStudent,
  onMark,
}: Readonly<{
  group: string;
  student: Student;
  index: number;
  term: ClassTerm;
  toCome: Part | undefined;
  locked: boolean;
  phone: boolean;
  isFound: boolean | undefined;
  /** When one of the grades that wait is of this student, and its place among them. */
  shown: Shown | null;
  order: number;
  onSetMark: SetMark;
  onStudent: (id: string) => void;
  onMark: (part: string) => void;
}>) {
  const standing = standingOf(student, term);
  const begins = beginsIn(term);
  const isGone = student.move?.way === 'to';
  const shut = locked && !isLate(student, term);
  /** The grades that wait for the teacher's yes come in one after the other. */
  const waitOf = (part: string) => {
    if (shown?.part !== part) return {};
    const over = shown.wrong.get(student.id);
    return {
      'data-waiting': over === undefined ? 'new' : 'wrong',
      title: over === undefined ? 'Ainda não gravada' : wrongTold(over, maxOf(shown)),
      style: { '--wait': `${Math.max(0, order - shown.from) * 45}ms` } as CSSProperties,
    };
  };
  const wrongOf = (part: string) => {
    const wrong = shown?.part === part ? shown.wrong.get(student.id) : undefined;
    return wrong === undefined ? undefined : wrongMark(wrong);
  };
  return (
    <tr
      data-student={student.id}
      data-tone={lineTone({ student, standing }, toCome)}
      data-gone={isGone}
      data-found={isFound}
    >
      <td>
        {/* The name, right after it, is the button that is said. */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => onStudent(student.id)}
        >
          <small>{isGone ? '' : student.number}</small>
          <Face student={student} size="sm" />
        </button>
      </td>
      <th scope="row">
        <button type="button" onClick={() => onStudent(student.id)}>
          <span>{student.name}</span>
          {student.move ? (
            <ArrowRightLeft size={12} aria-label="Trocou de turma" role="img" />
          ) : null}
        </button>
      </th>
      {inBlocks(term).map((part, column) => {
        const mark = markOf(student, part.id);
        if (shut && standing.spared && part.kind === 'paralela')
          return (
            <td
              key={part.id}
              className="ts-spared"
              data-begins="true"
              title="Não precisou da prova paralela"
            >
              –
            </td>
          );
        return (
          <td key={part.id} data-begins={begins.has(part.id)} onFocus={() => onMark(part.id)}>
            <label
              className="tr-field"
              data-mark-column={part.id}
              data-level={levelIn(mark, part, term)}
              {...waitOf(part.id)}
            >
              <Grade
                group={group}
                id={student.id}
                name={student.name}
                part={part}
                column={column}
                line={index}
                mark={wrongOf(part.id) ?? mark}
                phone={phone}
                locked={shut}
                onSetMark={onSetMark}
              />
            </label>
          </td>
        );
      })}
      {sumsOn(phone).map(({ id }) =>
        id === 'falta' ? (
          <td key={id} data-quiet="true" data-far={standing.missing > standing.left}>
            {standing.missing === 0 ? '✓' : pointsText(standing.missing)}
          </td>
        ) : (
          <td key={id} data-quiet="true" data-many={(student.absences ?? 0) >= MANY_ABSENCES}>
            {student.absences || '–'}
          </td>
        ),
      )}
      <td data-mark-column="total">
        <b data-level={standing.level} data-both={elsewhereOf(student, term.id).length > 0}>
          {standing.sum === null ? '–' : pointsText(standing.sum)}
        </b>
      </td>
    </tr>
  );
});

/** The class in one table, in blocks. Too wide for the screen it slides sideways: the name goes away and
 * the photo stays, with the colour of how the student is around it, and so does the total. */
const Grades = steady(function Grades({
  group,
  lines,
  students,
  term,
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
  /** The whole class, for the averages over the columns. */
  students: Student[];
  term: ClassTerm;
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
  const blocks = blocksOf(term);
  const columns = inBlocks(term);
  const begins = beginsIn(term);
  /** What each block is worth together. */
  const worthOf = { Avaliações: term.max - term.activities, Atividades: term.activities };
  const sums = sumsOn(phone);
  const toCome = columns.find(({ id, kind }) => kind === 'primeira' && hasStarted(students, id));
  const waiting = [...(shown?.marks.keys() ?? []), ...(shown?.wrong.keys() ?? [])];
  /** Whoever answers what was asked is in the light, and the others are not. */
  const found = shown?.found.size ? shown.found : null;
  const nameOf = (part: Part) => {
    const mean = meanOf(students, part);
    const worth = part.max === null ? 'sem valor' : `de ${pointsText(part.max)}`;
    return (
      <>
        <span>{shortName(part)}</span>
        <small>{mean === null ? worth : `média ${pointsText(mean)}`}</small>
      </>
    );
  };
  return (
    <div
      className="ts-slides"
      style={
        {
          '--columns': columns.length,
          '--blocks': blocks.length,
          '--sums': sums.length + 1,
        } as CSSProperties
      }
    >
      <div
        className="ts-head"
        style={{
          gridTemplateColumns: [
            'var(--lead) minmax(0, 1fr)',
            ...columns.map(({ id }) =>
              begins.has(id) ? 'calc(var(--grade) + var(--gap))' : 'var(--grade)',
            ),
            `repeat(${sums.length + 1}, var(--sum))`,
          ].join(' '),
        }}
      >
        <span aria-hidden="true">Nº</span>
        <span aria-hidden="true">Aluno</span>
        {blocks.map(({ name, parts }) => (
          <strong key={name} aria-hidden="true" style={{ gridColumn: `span ${parts.length}` }}>
            <span>
              {name}
              {name === 'Paralela' ? null : (
                <small>{pointsText(worthOf[name as keyof typeof worthOf])}</small>
              )}
            </span>
          </strong>
        ))}
        {columns.map((part) => (
          <div
            key={part.id}
            title={about(part)}
            data-kind={part.kind}
            data-part={part.id}
            data-begins={begins.has(part.id)}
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
                {nameOf(part)}
                {PENCIL}
              </button>
            ) : (
              <span aria-hidden="true">{nameOf(part)}</span>
            )}
          </div>
        ))}
        {sums.map(({ id, name, of }) => (
          <span key={id} aria-hidden="true">
            {name}
            <small>{of(term)}</small>
          </span>
        ))}
        <span aria-hidden="true">
          Total<small>de {pointsText(term.max)}</small>
        </span>
      </div>
      <table className="ts-grades">
        <colgroup>
          <col />
          <col />
          {columns.map(({ id }) => (
            <col key={id} data-begins={begins.has(id)} />
          ))}
          {[...sums, null].map((sum) => (
            <col key={sum?.id ?? 'total'} data-sum="true" />
          ))}
        </colgroup>
        {/* Said and not seen: what is seen is over the table. */}
        <thead>
          <tr>
            <th scope="col">Nº</th>
            <th scope="col">Aluno</th>
            {columns.map((part) => (
              <th key={part.id} scope="col">
                {about(part)}
              </th>
            ))}
            {sums.map(({ id, name, of }) => (
              <th key={id} scope="col">{`${name} ${of(term)}`}</th>
            ))}
            <th scope="col">Total de {pointsText(term.max)}</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ student }, index) => {
            const order = shown?.part ? waiting.indexOf(student.id) : -1;
            return (
              <Row
                key={student.id}
                group={group}
                student={student}
                index={index}
                term={term}
                toCome={toCome}
                locked={locked}
                phone={phone}
                isFound={found?.has(student.id)}
                // Only who waits for the teacher's yes is drawn again with each one that comes.
                shown={order < 0 ? null : shown}
                order={order}
                onSetMark={onSetMark}
                onStudent={onStudent}
                onMark={onMark}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
});

/** A student who changed class: why the total is of two classes, where it stopped and, for who left,
 * the way out of the list. */
function Moved({
  student,
  term,
  onSettle: settle,
}: Readonly<{ student: Student; term: ClassTerm; onSettle?: () => void }>) {
  const [asking, setAsking] = useState(false);
  // Not while a grade is on its way.
  const onSettle = useAllSaved() ? settle : undefined;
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
const HeadButton = memo(function HeadButton({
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
}>) {
  return (
    <Button size="sm" variant="secondary" isIconOnly={phone} aria-label={name} onPress={onPress}>
      <Icon size={15} aria-hidden="true" />
      {phone ? null : label}
    </Button>
  );
});

/** What is done with the whole sheet; each only when it can be. */
const HeadButtons = steady(function HeadButtons({
  phone,
  onUndo,
  onHistory,
  onNew,
  onOneByOne,
}: Readonly<{
  phone: boolean;
  onUndo?: () => void;
  onHistory: () => void;
  onNew?: () => void;
  onOneByOne?: () => void;
}>) {
  return (
    <>
      {onUndo ? <HeadButton icon={Undo2} label="Desfazer" phone={phone} onPress={onUndo} /> : null}
      <HeadButton
        icon={History}
        label="Histórico"
        name="Histórico da turma"
        phone={phone}
        onPress={onHistory}
      />
      {onNew ? (
        <HeadButton icon={Plus} label="Nova atividade" phone={phone} onPress={onNew} />
      ) : null}
      {onOneByOne ? (
        <Button size="sm" isIconOnly aria-label="Lançar um por um" onPress={onOneByOne}>
          <ListOrdered size={16} aria-hidden="true" />
        </Button>
      ) : null}
    </>
  );
});
/** How many each filter finds. Out of the filters themselves: a grade typed changes a number, and the library draws all of
 * them again for what it is given. */
const Many = createContext<Record<Filter, number>>({ todos: 0, baixo: 0, falta: 0 });
const HowMany = ({ of }: Readonly<{ of: Filter }>) => use(Many)[of];
/** Everyone, who is below and who has no grade yet, with how many they are. */
const Filters = steady(function Filters({
  filter,
  least,
  onFilter,
}: Readonly<{
  filter: Filter;
  /** The least to pass; not told where there is no room. */
  least: string | undefined;
  onFilter: (filter: Filter) => void;
}>) {
  return (
    <FilterTagsV1
      inline
      single
      label="Mostrar"
      selected={new Set([filter])}
      onChange={(keys) => onFilter(([...keys][0] as Filter | undefined) ?? 'todos')}
      options={[
        {
          id: 'todos',
          label: 'Todos',
          icon: <ListChecks size={13} aria-hidden />,
          count: <HowMany of="todos" />,
        },
        {
          id: 'baixo',
          label: least ? `Abaixo de ${least}` : 'Abaixo',
          icon: <CircleAlert size={13} aria-hidden />,
          count: <HowMany of="baixo" />,
        },
        {
          id: 'falta',
          label: 'Falta nota',
          icon: <CircleDashed size={13} aria-hidden />,
          count: <HowMany of="falta" />,
        },
      ]}
    />
  );
});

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
  /** There is no grade left to type for who left. */
  onSettle?: (student: string) => void;
  /** Whether what was typed is saved. */
  saving: ReactNode;
}>) {
  const locked = !takesGrades(term, group);
  const [filter, setFilter] = useState<Filter>('todos');
  // The same lines while no grade changes, for the table not to be drawn again.
  const [all, left] = useMemo(() => {
    const lineOf = (student: Student) => ({ student, standing: standingOf(student, term) });
    return [students.map(lineOf), gone.map(lineOf)];
  }, [students, gone, term]);
  const matching = (wanted: Filter) =>
    all.filter(({ student, standing }) => {
      if (wanted === 'todos') return true;
      if (wanted === 'baixo') return standing.level === 'below';
      return term.parts.some((part) => isMissing(student, part) && hasStarted(students, part.id));
    });
  const [baixo, falta] = [matching('baixo').length, matching('falta').length];
  const many = useMemo(
    () => ({ todos: students.length, baixo, falta }),
    [students.length, baixo, falta],
  );
  // Whoever entered the filter stays until it changes: no line leaves while its mark is typed.
  const kept = useMemo(
    () => new Set(matching(filter).map(({ student }) => student.id)),
    [filter, group.id, term.id],
  );
  /** Whoever answers is there, whatever is filtered. */
  const isWhole = filter === 'todos' || (shown !== null && shown.found.size > 0);
  const lines = useMemo(
    () => (isWhole ? [...all, ...left] : all.filter(({ student }) => kept.has(student.id))),
    [all, left, isWhole, kept],
  );
  const moved = [...students.filter(({ move }) => move), ...gone];
  return (
    <section className="ts-sheet" aria-label={`Notas do ${group.label}`}>
      <header>
        <h1>
          {group.label}
          <small>{subjectName(group.subject)}</small>
        </h1>
        <Many value={many}>
          <Filters
            filter={filter}
            least={phone ? undefined : `${Math.round(passingShare(term))}%`}
            onFilter={setFilter}
          />
        </Many>
        {saving}
        <HeadButtons
          phone={phone}
          onUndo={onUndo}
          onHistory={onHistory}
          onNew={locked ? undefined : () => onPart()}
          onOneByOne={
            phone && !locked && partToType(students, term) ? () => onOneByOne() : undefined
          }
        />
      </header>
      {lines.length ? (
        <Grades
          key={filter}
          group={group.id}
          lines={lines}
          students={students}
          term={term}
          locked={locked}
          shown={shown}
          phone={phone}
          onSetMark={onSetMark}
          onStudent={onStudent}
          onMark={onMark}
          onPart={onPart}
        />
      ) : (
        <p className="ts-none">Ninguém aqui. Tudo em dia.</p>
      )}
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
