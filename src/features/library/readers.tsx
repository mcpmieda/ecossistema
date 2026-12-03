import { useState } from 'react';
import { Button, Card, Chip } from '@heroui/react';
import { ScanLine, X } from 'lucide-react';
import {
  CONDITION_LABELS,
  type CopyDetail,
  type HistoryRow,
  type PersonRef,
  type ReaderDetail,
} from '../../../shared/library/library';
import { api, errorText, useLoad } from './api';
import { LendBox, PersonSearch, ReturnBox } from './circulation';
import { Scanner } from './scanner';
import { DataTable } from './table';
import {
  Done,
  Field,
  formatDate,
  Loading,
  Panel,
  plural,
  Problem,
  StatusChip,
  todayIso,
  useConfirm,
  useLibrary,
} from './ui';

/** Leitores: find a student or teacher and open their page. */
export function ReadersSection() {
  const { openReader } = useLibrary();
  return (
    <Card className="lib-card">
      <Card.Header className="lib-card__head">
        <Card.Title>Leitor</Card.Title>
      </Card.Header>
      <Card.Content>
        <PersonSearch onPick={(reader) => openReader(reader.person)} />
      </Card.Content>
    </Card>
  );
}

type Picked = { id: number; code: string; title: string; literary: boolean };

/** Books gathered by camera or typed code before lending them. */
function GatherBooks({
  onChange,
  books,
}: Readonly<{
  books: Picked[];
  /** Functional: two quick scans must not overwrite each other. */
  onChange: (change: (books: Picked[]) => Picked[]) => void;
}>) {
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const add = async (code: string) => {
    try {
      const copy = await api<CopyDetail>('copies/' + encodeURIComponent(code.toUpperCase()));
      onChange((current) =>
        current.some((book) => book.id === copy.id)
          ? current
          : [
              ...current,
              {
                id: copy.id,
                code: copy.code,
                title: copy.title.name,
                literary: copy.title.kind === 'lit',
              },
            ],
      );
      setStatus(`${copy.code} · ${copy.title.name}`);
    } catch (error) {
      setStatus(errorText(error));
    }
  };
  return (
    <div className="grid gap-1">
      <div className="flex items-end gap-1">
        <form
          className="flex flex-1 items-end gap-1"
          onSubmit={(event) => {
            event.preventDefault();
            if (typed.trim()) void add(typed.trim());
            setTyped('');
          }}
        >
          <Field
            label="Código do livro"
            value={typed}
            onChange={setTyped}
            placeholder="lit42"
            className="flex-1"
          />
          <Button type="submit" variant="secondary">
            Adicionar
          </Button>
        </form>
        <Button variant="primary" onPress={() => setScanning(true)}>
          <ScanLine className="size-4" /> Ler
        </Button>
      </div>
      {status && <p className="text-sm text-muted">{status}</p>}
      {books.map((book) => (
        <p key={book.id} className="lib-row">
          <span className="lib-code">{book.code}</span>
          <span className="flex-1">{book.title}</span>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Tirar"
            onPress={() => onChange((current) => current.filter((item) => item.id !== book.id))}
          >
            <X className="size-4" />
          </Button>
        </p>
      ))}
      <Scanner
        open={scanning}
        onClose={() => setScanning(false)}
        onCode={(code) => void add(code)}
        status={status}
        title="Ler os livros"
      />
    </div>
  );
}

const historyColumns = [
  {
    id: 'code',
    label: 'Código',
    render: (row: HistoryRow) => <span className="lib-code">{row.code}</span>,
  },
  { id: 'title', label: 'Livro', render: (row: HistoryRow) => row.title },
  { id: 'out', label: 'Saída', render: (row: HistoryRow) => formatDate(row.outOn) },
  { id: 'back', label: 'Volta', render: (row: HistoryRow) => formatDate(row.returnedOn) },
  {
    id: 'state',
    label: 'Estado',
    render: (row: HistoryRow) =>
      (row.condition ? CONDITION_LABELS[row.condition] : '—') + (row.note ? ` · ${row.note}` : ''),
  },
];

/** A reader's page: books with them now (literary and textbooks apart), lending and history. */
export function ReaderDrawer({
  person,
  onClose,
}: Readonly<{ person: PersonRef; onClose: () => void }>) {
  const { version, changed, openCopy } = useLibrary();
  const { data, error } = useLoad<ReaderDetail>(`people/${person.type}/${person.id}`, version);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [mode, setMode] = useState<'return' | 'renew' | 'lend' | null>(null);
  const [books, setBooks] = useState<Picked[]>([]);
  const [dueOn, setDueOn] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [dialog, confirm] = useConfirm();
  if (!data)
    return (
      <Panel title="Leitor" onClose={onClose}>
        {error ? <Problem message={error} /> : <Loading />}
      </Panel>
    );
  const open = data.open.filter((row) => selected.has(String(row.copyId)));
  const copyIds = open.map((row) => row.copyId);
  const run = async (work: () => Promise<unknown>, result?: string) => {
    setProblem(null);
    setDone(null);
    try {
      await work();
      changed();
      setSelected(new Set());
      setMode(null);
      setDone(result ?? null);
    } catch (error_) {
      setProblem(errorText(error_));
    }
  };
  const section = (literary: boolean) => {
    const rows = data.open.filter((row) => (row.kind === 'lit') === literary);
    if (!rows.length) return null;
    return (
      <section>
        <h3 className="lib-subtitle">
          {literary ? 'Literários com o leitor' : 'Didáticos com o aluno'}
        </h3>
        <DataTable
          label={literary ? 'Literários' : 'Didáticos'}
          rows={rows}
          rowKey={(row) => row.copyId}
          selected={selected}
          onSelect={setSelected}
          onOpen={(row) => openCopy(row.code)}
          columns={[
            {
              id: 'code',
              label: 'Código',
              render: (row) => <span className="lib-code">{row.code}</span>,
            },
            { id: 'title', label: 'Livro', render: (row) => row.title },
            { id: 'out', label: 'Saída', render: (row) => formatDate(row.outOn) },
            ...(literary
              ? [
                  {
                    id: 'due',
                    label: 'Prazo',
                    render: (row: (typeof rows)[number]) =>
                      row.dueOn && row.dueOn < todayIso() && row.status === 'emprestado' ? (
                        <Chip size="sm" color="danger" variant="soft">
                          {formatDate(row.dueOn)}
                        </Chip>
                      ) : (
                        formatDate(row.dueOn)
                      ),
                  },
                ]
              : []),
            {
              id: 'status',
              label: 'Situação',
              render: (row) => <StatusChip status={row.status} kind={row.kind} />,
            },
          ]}
        />
      </section>
    );
  };
  const lost = open.filter((row) => row.status === 'perdido').length;
  const count = plural(copyIds.length, 'livro', 'livros');
  return (
    <Panel
      title={
        <span className="flex flex-wrap items-center gap-2">
          {data.name}
          <span className="text-sm font-normal text-muted">{data.group}</span>
          {data.left && (
            <Chip size="sm" color="danger" variant="soft">
              saiu da escola
            </Chip>
          )}
        </span>
      }
      onClose={onClose}
    >
      {data.open.length === 0 && <p className="text-sm text-muted">Nenhum livro com o leitor.</p>}
      {section(true)}
      {section(false)}
      {copyIds.length > 0 && (
        <div className="lib-selection">
          <strong>{plural(copyIds.length, 'marcado', 'marcados')}</strong>
          {mode === null && lost > 0 && (
            <Button
              size="sm"
              variant="primary"
              onPress={() =>
                void run(
                  () => api('copies/status', { body: { copyIds, status: 'found' } }),
                  'De volta à estante.',
                )
              }
            >
              Encontrado / reposto
            </Button>
          )}
          {mode === null && lost < copyIds.length && (
            <>
              <Button size="sm" variant="primary" onPress={() => setMode('return')}>
                Devolver
              </Button>
              {open.every((row) => row.kind === 'lit') && (
                <Button size="sm" variant="secondary" onPress={() => setMode('renew')}>
                  Renovar
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                onPress={async () => {
                  if (await confirm('Marcar como PERDIDO?', 'Fica como pendência deste leitor.'))
                    await run(
                      () => api('copies/status', { body: { copyIds, status: 'perdido' } }),
                      `Marcado como PERDIDO: ${count}.`,
                    );
                }}
              >
                Perdido
              </Button>
            </>
          )}
        </div>
      )}
      {mode === 'return' && copyIds.length > 0 && (
        <ReturnBox
          copyIds={copyIds}
          before={null}
          titleId={null}
          onDone={() => {
            setSelected(new Set());
            setMode(null);
            setDone(`Devolvido: ${count}.`);
          }}
          onCancel={() => setMode(null)}
        />
      )}
      {mode === 'renew' && (
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void run(
              () =>
                Promise.all(
                  open.map((row) => api(`loans/${row.loanId}/renew`, { body: { dueOn } })),
                ),
              `Renovado até ${formatDate(dueOn)}.`,
            );
          }}
        >
          <Field
            label="Novo prazo"
            type="date"
            value={dueOn}
            onChange={setDueOn}
            className="lib-form__date"
            autoFocus
          />
          <Button type="submit" variant="primary" isDisabled={!dueOn}>
            Salvar
          </Button>
          <Button variant="ghost" onPress={() => setMode(null)}>
            Cancelar
          </Button>
        </form>
      )}
      <Problem message={problem} />
      <Done message={done} />

      {mode === 'lend' ? (
        <div className="lib-box">
          <div className="flex items-center justify-between gap-2">
            <h3 className="lib-subtitle">Emprestar livros</h3>
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setBooks([]);
                setMode(null);
              }}
            >
              Cancelar
            </Button>
          </div>
          <GatherBooks books={books} onChange={setBooks} />
          {books.length > 0 && (
            <LendBox
              copyIds={books.map((book) => book.id)}
              literary={books.some((book) => book.literary)}
              person={data}
              onDone={() => {
                setDone(`Emprestado: ${plural(books.length, 'livro', 'livros')}.`);
                setBooks([]);
                setMode(null);
              }}
            />
          )}
        </div>
      ) : (
        <Button variant="primary" className="justify-self-start" onPress={() => setMode('lend')}>
          Emprestar livros
        </Button>
      )}

      {data.history.length > 0 && (
        <section>
          <h3 className="lib-subtitle">Já devolvidos</h3>
          <DataTable
            label="Histórico"
            rows={data.history}
            rowKey={(row) => row.loanId}
            columns={historyColumns}
          />
        </section>
      )}
      {dialog}
    </Panel>
  );
}
