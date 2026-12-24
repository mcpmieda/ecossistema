import { useState } from 'react';
import { Button } from '@heroui/react';
import { BookMarked, BookOpen, BookUp, History, ScanLine, X } from 'lucide-react';
import {
  CONDITION_LABELS,
  type CopyDetail,
  type HistoryRow,
  type PersonRef,
  type ReaderDetail,
} from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { api, useLoad } from './api';
import { LendBox, LoanBar } from './circulation';
import { DueDate } from './loans';
import { ReaderPhoto } from './person';
import { Scanner, type ScanNote } from './scanner';
import { DataTable, type Column } from './table';
import {
  AwayChip,
  Done,
  formatDate,
  Panel,
  plural,
  Problem,
  StatusChip,
  useAction,
  useLibrary,
} from './ui';

/** Books gathered by camera or typed code, lent together. */
function LendBooks({ reader }: Readonly<{ reader: ReaderDetail }>) {
  const [books, setBooks] = useState<readonly CopyDetail[]>([]);
  const [scanning, setScanning] = useState(false);
  const { done, report } = useAction();
  const add = async (code: string): Promise<ScanNote> => {
    const copy = await api<CopyDetail>('copies/' + encodeURIComponent(code));
    if (copy.title.kind === 'did' && reader.person.type === 'teacher')
      return { tone: 'danger', text: 'Didático é só para aluno.' };
    if (copy.holder?.person.id === reader.person.id)
      return { tone: 'warning', text: `${copy.code} já está com este leitor.` };
    // Functional: two quick readings must not overwrite each other.
    setBooks((all) => (all.some((book) => book.id === copy.id) ? all : [...all, copy]));
    return { tone: 'success', text: `${copy.code} · ${copy.title.name}` };
  };
  return (
    <DeskCardV1
      icon={BookUp}
      title="Emprestar livros"
      count={books.length || null}
      actions={
        <Button size="sm" variant="primary" onPress={() => setScanning(true)}>
          <ScanLine className="size-4" /> Ler códigos
        </Button>
      }
    >
      <Done message={done} />
      {books.length > 0 && (
        <>
          <ul className="lib-lines">
            {books.map((book) => (
              <li key={book.id}>
                <DeskPersonV1
                  name={book.title.name}
                  note={<span className="lib-code">{book.code}</span>}
                />
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  aria-label={`Tirar ${book.code}`}
                  onPress={() => setBooks((all) => all.filter((item) => item.id !== book.id))}
                >
                  <X className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
          <LendBox
            codes={books.map((book) => book.code)}
            literary={books.some((book) => book.title.kind === 'lit')}
            stateless={books.some((book) => book.condition === null)}
            person={reader}
            onDone={(loans) => {
              report(`Emprestado: ${plural(loans.length, 'livro', 'livros')}.`);
              setBooks([]);
            }}
          />
        </>
      )}
      <Scanner
        open={scanning}
        onClose={() => setScanning(false)}
        onCode={add}
        title={`Livros para ${reader.name}`}
      />
    </DeskCardV1>
  );
}

const HISTORY_COLUMNS: Column<HistoryRow>[] = [
  {
    id: 'title',
    label: 'Livro',
    render: (row) => (
      <DeskPersonV1 name={row.title} note={<span className="lib-code">{row.code}</span>} />
    ),
  },
  { id: 'out', label: 'Saída', className: 'desk-extra', render: (row) => formatDate(row.outOn) },
  { id: 'back', label: 'Volta', render: (row) => formatDate(row.returnedOn) },
  {
    id: 'state',
    label: 'Estado',
    render: (row) =>
      (row.condition ? CONDITION_LABELS[row.condition] : '—') + (row.note ? ` · ${row.note}` : ''),
  },
];

type OpenRow = ReaderDetail['open'][number];
const OPEN_COLUMNS: Column<OpenRow>[] = [
  {
    id: 'title',
    label: 'Livro',
    render: (row) => (
      <DeskPersonV1 name={row.title} note={<span className="lib-code">{row.code}</span>} />
    ),
  },
  { id: 'out', label: 'Saída', className: 'desk-extra', render: (row) => formatDate(row.outOn) },
];
const DUE: Column<OpenRow> = {
  id: 'due',
  label: 'Prazo',
  render: (row) =>
    row.status === 'perdido' ? (
      <DeskValueV1 tone="danger">PERDIDO</DeskValueV1>
    ) : (
      <DueDate dueOn={row.dueOn} />
    ),
};
const STATUS: Column<OpenRow> = {
  id: 'status',
  label: 'Situação',
  render: (row) => <StatusChip status={row.status} kind={row.kind} />,
};

/** A reader's page: books with them now (literary and textbooks apart), lending and history. */
export function ReaderDrawer({
  person,
  onClose,
}: Readonly<{ person: PersonRef; onClose: () => void }>) {
  const { version, openCopy } = useLibrary();
  const { data, error } = useLoad<ReaderDetail>(`people/${person.type}/${person.id}`, version);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  if (!data)
    return (
      <Panel title="Leitor" onClose={onClose}>
        {error ? <Problem message={error} retry /> : <DeskLinesSkeletonV1 lines={8} />}
      </Panel>
    );
  const shelf = (kind: OpenRow['kind']) => {
    const rows = data.open.filter((row) => row.kind === kind);
    const literary = kind === 'lit';
    return (
      rows.length > 0 && (
        <DeskCardV1
          icon={literary ? BookOpen : BookMarked}
          title={literary ? 'Literários com o leitor' : 'Didáticos com o aluno'}
          count={rows.length}
        >
          <DataTable
            label={literary ? 'Literários' : 'Didáticos'}
            rows={rows}
            rowKey={(row) => row.copyId}
            tone={(row) => (row.status === 'perdido' ? 'danger' : undefined)}
            selected={selected}
            onSelect={setSelected}
            onOpen={(row) => openCopy(row.code)}
            columns={[...OPEN_COLUMNS, literary ? DUE : STATUS]}
          />
        </DeskCardV1>
      )
    );
  };
  return (
    <Panel
      lead={<ReaderPhoto reader={data} size="lg" />}
      title={data.name}
      note={
        <>
          {data.group && <span>{data.group}</span>}
          <AwayChip reader={data} />
        </>
      }
      onClose={onClose}
    >
      <Problem message={error} retry />
      {shelf('lit')}
      {shelf('did')}
      {data.open.length === 0 && (
        <DeskEmptyV1 icon={BookOpen}>Nenhum livro com este leitor.</DeskEmptyV1>
      )}
      <LendBooks reader={data} />
      {data.history.length > 0 && (
        <DeskCardV1 icon={History} title="Já devolvidos" count={data.history.length}>
          <DataTable
            label="Já devolvidos"
            rows={data.history}
            rowKey={(row) => row.loanId}
            columns={HISTORY_COLUMNS}
          />
        </DeskCardV1>
      )}
      <LoanBar
        loans={data.open.filter((row) => selected.has(String(row.copyId)))}
        onClear={() => setSelected(new Set())}
      />
    </Panel>
  );
}
