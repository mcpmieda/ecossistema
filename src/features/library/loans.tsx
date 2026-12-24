import { useMemo, useState } from 'react';
import { CircleX, Clock3, TriangleAlert, UsersRound } from 'lucide-react';
import type { OpenLoan } from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskMoreV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../shared/ui/desk-v1';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import { useLoad } from './api';
import { LoanBar } from './circulation';
import { Choices } from './find';
import { ReaderLine } from './person';
import { DataTable } from './table';
import { CopyLine, formatDate, plural, Problem, todayIso, useLibrary } from './ui';

const DAY = 24 * 60 * 60 * 1000;
/** Whole days from one date to the other. */
const daysTo = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** When a literary book comes back: a late one says for how long, a near one stands out. */
export function DueDate({ dueOn }: Readonly<{ dueOn: string | null }>) {
  if (!dueOn) return <DeskValueV1>—</DeskValueV1>;
  const left = daysTo(todayIso(), dueOn);
  if (left < 0)
    return (
      <span title={formatDate(dueOn)}>
        <DeskValueV1 tone="danger">{plural(-left, 'dia', 'dias')} de atraso</DeskValueV1>
      </span>
    );
  return (
    <DeskValueV1 tone={left <= 2 ? 'warning' : undefined}>
      {left === 0 ? 'hoje' : formatDate(dueOn)}
    </DeskValueV1>
  );
}

type State = 'atrasado' | 'no-prazo' | 'perdido';
const STATES: { id: State; label: string; icon: typeof Clock3; tone?: DeskToneV1 }[] = [
  { id: 'atrasado', label: 'Atrasados', icon: TriangleAlert, tone: 'danger' },
  { id: 'no-prazo', label: 'No prazo', icon: Clock3 },
  { id: 'perdido', label: 'Perdidos', icon: CircleX, tone: 'warning' },
];
const stateOf = (loan: OpenLoan): State => {
  if (loan.status === 'perdido') return 'perdido';
  return loan.overdue ? 'atrasado' : 'no-prazo';
};
const groupOf = (loan: OpenLoan) => loan.reader.group ?? 'Sem turma';
/** How many loans of the others' choice each option has. */
const countBy = <Key,>(loans: readonly OpenLoan[], key: (loan: OpenLoan) => Key) => {
  const counts = new Map<Key, number>();
  for (const loan of loans) counts.set(key(loan), (counts.get(key(loan)) ?? 0) + 1);
  return counts;
};

/** What each number of the Início counts here: a lost book is another number. */
const COUNTED: Partial<Record<string, State[]>> = {
  emprestados: ['atrasado', 'no-prazo'],
  atrasados: ['atrasado'],
};

/** Every literary book out: the late ones first, narrowed by class. `only`: the number of the
 * Início it was opened by. */
export function LoanList({ only }: Readonly<{ only: string | null }>) {
  const { version, openCopy } = useLibrary();
  const { data, error, loading } = useLoad<OpenLoan[]>('loans', version, true);
  const [states, setStates] = useState<ReadonlySet<string>>(() => new Set(COUNTED[only ?? '']));
  const [groups, setGroups] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const view = useMemo(() => {
    const all = data ?? [];
    const inState = all.filter((loan) => !states.size || states.has(stateOf(loan)));
    const inGroup = all.filter((loan) => !groups.size || groups.has(groupOf(loan)));
    const byGroup = countBy(inState, groupOf);
    // One chosen is never out of sight, even with no loan in the other choice.
    for (const group of groups) if (!byGroup.has(group)) byGroup.set(group, 0);
    return {
      states: countBy(inGroup, stateOf),
      groups: [...byGroup].sort(([a], [b]) => a.localeCompare(b, 'pt-BR')),
      // By due date, as they come; the late ones, then the ones on time, then the lost ones.
      rows: STATES.flatMap(({ id }) =>
        inGroup.filter((loan) => stateOf(loan) === id && (!states.size || states.has(id))),
      ),
    };
  }, [data, states, groups]);
  return (
    <>
      <Choices>
        <DeskMoreV1 label="Filtros" active={states.size + groups.size}>
          <DeskGroupV1>
            <FilterTagsV1
              label="Prazo"
              selected={states}
              onChange={setStates}
              options={STATES.map(({ id, label, icon: Icon }) => ({
                id,
                label,
                icon: <Icon size={13} aria-hidden />,
                count: data && (view.states.get(id) ?? 0),
              }))}
            />
          </DeskGroupV1>
          {(view.groups.length > 1 || groups.size > 0) && (
            <DeskGroupV1>
              <FilterTagsV1
                label="Turma"
                selected={groups}
                onChange={setGroups}
                options={view.groups.map(([id, count]) => ({ id, label: id, count }))}
              />
            </DeskGroupV1>
          )}
        </DeskMoreV1>
      </Choices>
      <Problem message={error} retry />
      <DeskCardV1
        icon={UsersRound}
        title="Emprestados"
        count={data && view.rows.length}
        reading={loading}
      >
        {loading && <DeskLinesSkeletonV1 lines={10} />}
        {data && (
          <DataTable
            label="Livros emprestados"
            rows={view.rows}
            rowKey={(loan) => loan.loanId}
            tone={(loan) => STATES.find(({ id }) => id === stateOf(loan))?.tone}
            selected={selected}
            onSelect={setSelected}
            onOpen={(loan) => openCopy(loan.code)}
            empty="Nenhum livro emprestado."
            columns={[
              {
                id: 'reader',
                label: 'Leitor',
                render: (loan) => <ReaderLine reader={loan.reader} narrow={loan.title} />,
              },
              {
                id: 'title',
                label: 'Livro',
                className: 'lib-wide',
                render: (loan) => <CopyLine title={loan.title} code={loan.code} />,
              },
              {
                id: 'out',
                label: 'Saída',
                className: 'desk-extra',
                render: (loan) => formatDate(loan.outOn),
              },
              {
                id: 'due',
                label: 'Prazo',
                render: (loan) =>
                  loan.status === 'perdido' ? (
                    <DeskValueV1 tone="warning">PERDIDO</DeskValueV1>
                  ) : (
                    <DueDate dueOn={loan.dueOn} />
                  ),
              },
            ]}
          />
        )}
      </DeskCardV1>
      <LoanBar
        loans={view.rows
          .filter((loan) => selected.has(String(loan.loanId)))
          .map((loan) => ({ ...loan, kind: 'lit' as const }))}
        onClear={() => setSelected(new Set())}
      />
    </>
  );
}
