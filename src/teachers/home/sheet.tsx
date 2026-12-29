import { Button } from '@heroui/react';
import { CircleAlert, CircleDashed, ListChecks, ListOrdered, Undo2 } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import { MarkField } from '../grades';
import {
  MARKS,
  type Mark,
  type MarkId,
  type SchoolClass,
  type Student,
  type Term,
} from '../sample-data';
import { SUBJECTS } from '../subjects';
import { Face } from '../ui';
import { written, type Shown } from './assistant';
import type { SetMark } from './panels';
import {
  hasStarted,
  levelIn,
  MANY_ABSENCES,
  MARK_NAMES,
  meanOf,
  short,
  standingOf,
  type Standing,
} from './standing';

const SHORT_NAMES: Record<MarkId, string> = {
  atividades: 'Ativ.',
  avaliacao: 'Aval.',
  simulado: 'Simul.',
};
/** With more than this, a wide screen shows the class in two halves, side by side: all in sight. */
const ONE_COLUMN = 16;

type Filter = 'todos' | 'baixo' | 'falta';
type Line = { student: Student; standing: Standing };
/** The colour of a line, as in the Centro: red below, yellow with a mark to come, green passing. */
const lineTone = ({ student: { marks }, standing: { level, left } }: Line) => {
  if (level === 'none') return undefined;
  if (level === 'below') return 'below';
  return left > 0 && marks.avaliacao === null ? 'waiting' : 'passing';
};

function Half({
  lines,
  students,
  term,
  shown,
  onSetMark,
  onStudent,
  onMark,
}: Readonly<{
  lines: Line[];
  /** The whole class, for the averages over the columns. */
  students: Student[];
  term: Term;
  shown: Shown | null;
  onSetMark: SetMark;
  onStudent: (id: string) => void;
  onMark: (mark: MarkId) => void;
}>) {
  const waiting = [...(shown?.marks.keys() ?? []), ...(shown?.wrong.keys() ?? [])];
  /** The grades that wait for the teacher's yes come in one after the other. */
  const waitOf = (student: string, mark: MarkId) => {
    const order = shown?.mark === mark ? waiting.indexOf(student) : -1;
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
          {MARKS.map(({ id, max }) => {
            const mean = meanOf(students, id);
            return (
              <th key={id} scope="col" title={`${MARK_NAMES[id]}, vale ${short(max)}`}>
                {SHORT_NAMES[id]}
                <small>{mean === null ? `de ${short(max)}` : `média ${short(mean)}`}</small>
              </th>
            );
          })}
          <th scope="col">
            Total<small>de {term.max}</small>
          </th>
          <th scope="col" title={`Pontos que faltam para ${term.min}`}>
            Falta<small>para {term.min}</small>
          </th>
          <th scope="col" title="Faltas no mês">
            Faltas<small>no mês</small>
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => {
          const { student, standing } = line;
          return (
            <tr key={student.id} data-tone={lineTone(line)}>
              <td>{student.number}</td>
              <th scope="row">
                <button type="button" onClick={() => onStudent(student.id)}>
                  <Face name={student.name} tint={student.number} size="sm" />
                  <span>{student.name}</span>
                </button>
              </th>
              {MARKS.map(({ id, max }) => (
                <td key={id} onFocus={() => onMark(id)}>
                  <span
                    className="tr-field"
                    data-mark-column={id}
                    data-level={levelIn(student.marks[id], max)}
                    {...waitOf(student.id, id)}
                  >
                    <MarkField
                      student={student}
                      mark={
                        (shown?.mark === id && shown.wrong.get(student.id)) || student.marks[id]
                      }
                      max={max}
                      onMark={(who: string, value: Mark) => onSetMark(who, id, value)}
                    />
                  </span>
                </td>
              ))}
              <td>
                <b data-level={standing.level}>
                  {standing.sum === null ? '–' : short(standing.sum)}
                </b>
              </td>
              <td data-far={standing.missing > standing.left}>
                {standing.missing === 0 ? '✓' : short(standing.missing)}
              </td>
              <td data-many={student.absences >= MANY_ABSENCES}>{student.absences || '–'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** The class's grades with every student in sight, each grade in a chip of its colour as in the
 * Centro's Desempenho, and typed right there. */
export function Sheet({
  group,
  students,
  term,
  phone,
  onSetMark,
  onStudent,
  onMark,
  onUndo,
  onOneByOne,
  shown,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  /** The grades that wait for the teacher's yes, each in its cell. */
  shown: Shown | null;
  term: Term;
  phone: boolean;
  onSetMark: SetMark;
  onStudent: (id: string) => void;
  onMark: (mark: MarkId) => void;
  onUndo?: () => void;
  /** On a phone, one student at a time. */
  onOneByOne: () => void;
}>) {
  const [filter, setFilter] = useState<Filter>('todos');
  const all = students.map((student) => ({ student, standing: standingOf(student, term) }));
  const matching = (wanted: Filter) =>
    all.filter(({ student, standing }) => {
      if (wanted === 'todos') return true;
      if (wanted === 'baixo') return standing.level === 'below';
      return MARKS.some(({ id }) => student.marks[id] === null && hasStarted(students, id));
    });
  // Whoever entered the filter stays until it changes: no line leaves while its mark is typed.
  const kept = useMemo(
    () => new Set(matching(filter).map(({ student }) => student.id)),
    [filter, group.id, term],
  );
  const lines = all.filter(({ student }) => kept.has(student.id));
  const split = !phone && students.length > ONE_COLUMN ? Math.ceil(lines.length / 2) : lines.length;
  const halves = [lines.slice(0, split), lines.slice(split)].filter((half) => half.length);
  return (
    <section
      className="ts-sheet"
      aria-label={`Notas do ${group.label}`}
      style={
        { '--lines': Math.max(split, 12), '--all': Math.max(lines.length, 12) } as CSSProperties
      }
    >
      <header>
        <h1>
          {group.label}
          <small>{SUBJECTS[group.subject].name}</small>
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
              label: phone ? 'Abaixo' : 'Abaixo de 60%',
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
        {onUndo ? (
          <Button
            size="sm"
            variant="secondary"
            isIconOnly={phone}
            aria-label="Desfazer"
            onPress={onUndo}
          >
            <Undo2 size={14} aria-hidden="true" />
            {phone ? null : 'Desfazer'}
          </Button>
        ) : null}
        {phone ? (
          <Button size="sm" isIconOnly aria-label="Lançar um por um" onPress={onOneByOne}>
            <ListOrdered size={16} aria-hidden="true" />
          </Button>
        ) : null}
      </header>
      <div className="ts-halves" key={filter}>
        {halves.map((half) => (
          <Half
            key={half[0]!.student.id}
            lines={half}
            students={students}
            term={term}
            shown={shown}
            onSetMark={onSetMark}
            onStudent={onStudent}
            onMark={onMark}
          />
        ))}
        {halves.length ? null : <p>Ninguém aqui. Tudo em dia.</p>}
      </div>
    </section>
  );
}
