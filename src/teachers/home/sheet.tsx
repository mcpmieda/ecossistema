import { Button, Chip, Surface } from '@heroui/react';
import { CircleAlert, CircleDashed, ListChecks, Table2, Undo2 } from 'lucide-react';
import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import type { PerformanceCellV2 } from '../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { GradeMark } from '../../features/gradebook/performance/performance-display-v2';
import { PerformanceGridV2 } from '../../features/gradebook/performance/performance-grid-v2';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import { MarkField } from '../grades';
import { MARKS, type MarkId, type SchoolClass, type Student, type Term } from '../sample-data';
import { SUBJECTS } from '../subjects';
import { Face } from '../ui';
import { written, type Shown } from './assistant';
import type { SetMark } from './panels';
import { hasStarted, MARK_NAMES, short, standingOf, type Level, type Standing } from './standing';

const SHORT_NAMES: Record<MarkId, string> = {
  atividades: 'Ativ.',
  avaliacao: 'Aval.',
  simulado: 'Sim.',
};
const LEVELS = {
  none: { status: null, label: 'Sem nota', cell: 'not-classified' },
  below: { status: 3, label: 'Abaixo de 60%', cell: 'below' },
  passing: { status: null, label: '60% ou mais', cell: 'at-or-above' },
} as const satisfies Record<Level, object>;
/** The offers the Centro's grid counts its columns by: the marks first, then what they add up to. */
const TOTAL = MARKS.length + 1;
const MISSING = TOTAL + 1;

type Filter = 'todos' | 'baixo' | 'falta';
/** The school's photo takes this place in the real site. */
const faceOf = ({ id, name }: { readonly id: number; readonly name: string }) => (
  <span className="performance-grid__photo tr-face">
    <Face name={name} tint={id} size="sm" />
  </span>
);
/** The colour of the line, as in the Centro: red below, yellow with a mark to come, green passing. */
const lineTone = ({ marks }: Student, { level, left }: Standing) => {
  if (level === 'none') return null;
  if (level === 'below') return 'withdrawn';
  return left > 0 && marks.avaliacao === null ? 'recovery' : 'regular';
};
const totalCell = ({ sum, level }: Standing, term: Term): PerformanceCellV2 => ({
  offerId: TOTAL,
  state: sum === null ? 'not-recorded' : 'complete',
  level: LEVELS[level].cell,
  valueMilli: sum === null ? null : Math.round(sum * 1000),
  maximumMilli: term.max * 1000,
  sourceReferenceMilli: null,
  sourceComparison: 'unavailable',
  recoveryApplicable: null,
});

/** The Desempenho's grade matrix with the teacher's fields in its cells. */
export function Sheet({
  group,
  students,
  term,
  phone,
  onSetMark,
  onStudent,
  onMark,
  onUndo,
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
  const columns = useMemo(
    () => [
      ...MARKS.map(({ id, max }, index) => ({
        key: id,
        label: phone ? SHORT_NAMES[id] : MARK_NAMES[id],
        title: `${MARK_NAMES[id]}, vale ${short(max)}`,
        offerId: index + 1,
        field: true,
      })),
      { key: 'total', label: 'Total', title: `Total de ${term.max}`, offerId: TOTAL },
      ...(phone
        ? []
        : [
            {
              key: 'missing',
              label: 'Falta',
              title: `Pontos que faltam para ${term.min}`,
              offerId: MISSING,
            },
          ]),
    ],
    [phone, term],
  );
  const waiting = [...(shown?.marks.keys() ?? []), ...(shown?.wrong.keys() ?? [])];
  const cellOf = (student: string, mark: MarkId) => {
    if (shown?.mark !== mark) return {};
    const order = waiting.indexOf(student);
    const over = shown.wrong.get(student);
    if (order < 0) return {};
    return {
      'data-waiting': over === undefined ? 'new' : 'wrong',
      title: over === undefined ? 'Ainda não gravada' : `${written(over)} passa do máximo`,
      style: { '--wait': `${Math.max(0, order - shown.from) * 45}ms` } as CSSProperties,
    };
  };
  const rows = all
    .filter(({ student }) => kept.has(student.id))
    .map(({ student, standing }) => {
      const { status, label } = LEVELS[standing.level];
      return {
        student: {
          id: student.number,
          number: student.number,
          name: student.name,
          status,
          statusLabel: label,
          indicatorEligible: true,
        },
        tone: lineTone(student, standing),
        values: [
          ...MARKS.map(({ id, max }) => (
            <span key={id} className="tr-field" data-mark-column={id} {...cellOf(student.id, id)}>
              <MarkField
                key={student.id}
                student={student}
                mark={(shown?.mark === id && shown.wrong.get(student.id)) || student.marks[id]}
                max={max}
                onMark={(who, value) => onSetMark(who, id, value)}
              />
            </span>
          )),
          <GradeMark key="total" cell={totalCell(standing, term)} />,
          ...(phone
            ? []
            : [
                <span
                  key="missing"
                  className="tr-missing"
                  data-far={standing.missing > standing.left}
                >
                  {standing.missing === 0 ? 'chegou' : short(standing.missing)}
                </span>,
              ]),
        ],
      };
    });
  const open = useCallback(
    (number: number) => {
      const student = students.find((item) => item.number === number);
      if (student) onStudent(student.id);
    },
    [students, onStudent],
  );
  const chooseColumn = useCallback(
    (offer: number) => {
      const mark = MARKS[offer - 1];
      if (mark) onMark(mark.id);
    },
    [onMark],
  );
  return (
    <Surface
      variant="default"
      className="gradebook-workspace performance-widget tr-sheet grid min-w-0 gap-2"
    >
      <header className="performance-widget__header performance-matrix-header">
        <span className="performance-widget__icon performance-widget__icon--accent">
          <Table2 size={18} />
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <h3 className="text-sm font-semibold">
            {group.label}, {SUBJECTS[group.subject].name}
          </h3>
          <Chip size="sm" variant="soft">
            {rows.length}
          </Chip>
        </span>
        <div className="performance-matrix-filters">
          <FilterTagsV1
            inline
            single
            label="Mostrar"
            selected={new Set([filter])}
            onChange={(keys) => setFilter(([...keys][0] as Filter | undefined) ?? 'todos')}
            options={[
              { id: 'todos', label: 'Todos', icon: <ListChecks size={13} aria-hidden /> },
              {
                id: 'baixo',
                label: 'Abaixo de 60%',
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
        </div>
        {onUndo ? (
          <Button size="sm" variant="secondary" onPress={onUndo}>
            <Undo2 size={14} aria-hidden="true" />
            Desfazer
          </Button>
        ) : null}
      </header>
      <PerformanceGridV2
        key={`${group.id}-${phone}`}
        label={`Notas do ${group.label}`}
        columns={columns}
        rows={rows}
        open={open}
        focusOffer={chooseColumn}
        photo={faceOf}
      />
    </Surface>
  );
}
