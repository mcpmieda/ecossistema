import { useState } from 'react';
import { Button, Card, Checkbox, Chip, Tabs } from '@heroui/react';
import { ChevronRight, ScanLine, Undo2 } from 'lucide-react';
import type { ClassDetail, CopyDetail } from '../../../shared/library/library';
import { api, errorText } from './api';
import { ClassStudent, useClassChoice, useLend } from './circulation';
import { Scanner } from './scanner';
import { TitleList } from './titles';
import { Choice, Done, Loading, plural, Problem, useConfirm, useLibrary, Warning } from './ui';

/** Didáticos: delivery and return by class, and the textbooks themselves. */
export function TextbooksSection() {
  return (
    <Tabs className="lib-tabs" defaultSelectedKey="livros">
      <Tabs.ListContainer>
        <Tabs.List aria-label="Didáticos">
          <Tabs.Tab id="livros">
            Livros e etiquetas
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="turmas">
            Entrega e devolução
            <Tabs.Indicator />
          </Tabs.Tab>
        </Tabs.List>
      </Tabs.ListContainer>
      <Tabs.Panel id="livros">
        <TitleList kind="did" />
      </Tabs.Panel>
      <Tabs.Panel id="turmas">
        <ClassWork />
      </Tabs.Panel>
    </Tabs>
  );
}

type Student = ClassDetail['students'][number];

function ClassWork() {
  const { changed, openCopy, openReader } = useLibrary();
  const {
    classes,
    classId,
    setClassId,
    detail: { data, error, loading, held },
  } = useClassChoice();
  const [current, setCurrent] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [returnMode, setReturnMode] = useState(false);
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const { lend, dialog: lendDialog } = useLend();
  const [dialog, confirm] = useConfirm();

  const returning = returnMode || data?.returnOnly;
  const students = data?.students ?? [];
  const student = students.find((item) => item.person.id === current) ?? null;
  const missing = (item: Student) =>
    data!.kit.filter((title) => !item.books.some((book) => book.titleId === title.id));

  /** One scanned book for the student being served, after the short warnings that apply. */
  const deliver = async (code: string) => {
    if (!data || !student) return setStatus('Escolha o aluno primeiro.');
    try {
      const copy = await api<CopyDetail>('copies/' + encodeURIComponent(code));
      if (copy.title.kind !== 'did') return setStatus(`${copy.code} é literário: use Emprestar.`);
      const inKit = data.kit.some((item) => item.id === copy.title.id);
      if (
        !inKit &&
        !(await confirm(
          `${copy.code} não é do ${data.grade}º ano`,
          <p className="lib-big">Entregar mesmo assim?</p>,
        ))
      )
        return setStatus(null);
      if (
        student.books.some((book) => book.titleId === copy.title.id && book.code !== copy.code) &&
        !(await confirm(
          `${student.name} já tem este livro`,
          <p className="lib-big">Entregar outro?</p>,
        ))
      )
        return setStatus(null);
      if (await lend({ person: student.person, copyIds: [copy.id] }))
        setStatus(`${copy.code} → ${student.name}`);
    } catch (error_) {
      setStatus(errorText(error_));
    }
  };

  const next = () => {
    const index = students.findIndex((item) => item.person.id === current);
    const following = students.slice(index + 1).find((item) => !item.left);
    setCurrent(following?.person.id ?? null);
    setStatus(following ? null : 'Fim da turma.');
  };

  const allLoans = students
    .flatMap((item) => item.books)
    .filter((book) => book.status !== 'perdido')
    .map((book) => book.loanId);
  // Only what is on screen: a marked book that went on to someone else is no longer in the class.
  const markedLoans = allLoans.filter((loanId) => marked.has(loanId));
  const giveBack = async () => {
    setProblem(null);
    setDone(null);
    setBusy(true);
    try {
      const { loanIds } = await api<{ loanIds: number[] }>('return', {
        body: { loanIds: markedLoans },
      });
      setDone(`Devolvido: ${plural(loanIds.length, 'livro', 'livros')}.`);
      setMarked(new Set());
      setReturnMode(false);
      changed();
    } catch (error_) {
      setProblem(errorText(error_));
    } finally {
      setBusy(false);
    }
  };
  const tick = (loanId: number, on: boolean) =>
    setMarked((all) => {
      const next = new Set(all);
      if (on) next.add(loanId);
      else next.delete(loanId);
      return next;
    });

  return (
    <Card className="lib-card">
      <Card.Content className="grid gap-2">
        <div className="lib-toolbar">
          <Choice
            label="Turma"
            items={(classes.data ?? []).map((item) => ({ id: item.id, name: item.name }))}
            value={classId}
            onChange={(value) => {
              setClassId(value);
              setScanning(false);
              setCurrent(null);
              setMarked(new Set());
              setDone(null);
            }}
          />
          {data && !data.returnOnly && (
            <span className="lib-toolbar__end" inert={held}>
              <Button
                variant="primary"
                isDisabled={!data.kit.length}
                onPress={() => {
                  setCurrent(
                    current ??
                      students.find((item) => !item.left && missing(item).length)?.person.id ??
                      null,
                  );
                  setScanning(true);
                }}
              >
                <ScanLine className="size-4" /> Entregar com a câmera
              </Button>
              <Button
                variant={returnMode ? 'primary' : 'secondary'}
                onPress={() => setReturnMode(!returnMode)}
              >
                <Undo2 className="size-4" /> Devolução da turma
              </Button>
            </span>
          )}
        </div>
        <Problem message={classes.error ?? error ?? problem} />
        <Done message={done} />
        {loading && !data && <Loading />}
        {data && !data.returnOnly && !data.kit.length && (
          <Warning>
            Nenhum didático do {data.grade}º ano no ciclo de {data.year}. Cadastre em “Livros e
            etiquetas”.
          </Warning>
        )}
        {data && returning && (
          <div className="lib-selection" inert={held}>
            <strong>{plural(markedLoans.length, 'marcado', 'marcados')}</strong>
            <Button size="sm" variant="secondary" onPress={() => setMarked(new Set(allLoans))}>
              Marcar todos
            </Button>
            <Button
              size="sm"
              variant="primary"
              isDisabled={!markedLoans.length}
              isPending={busy}
              onPress={() => void giveBack()}
            >
              Devolver marcados
            </Button>
          </div>
        )}
        {data && (
          <div
            className="lib-class lib-held"
            data-held={held || undefined}
            inert={held}
            style={{ '--kit': data.kit.length } as React.CSSProperties}
          >
            <div className="lib-class__row lib-class__head">
              <span>Aluno</span>
              {returning ? (
                <span className="lib-class__all">
                  {data.returnOnly ? 'Livros para devolver' : 'Livros com o aluno'}
                </span>
              ) : (
                data.kit.map((title) => (
                  <span key={title.id} title={title.name}>
                    {title.subject}
                  </span>
                ))
              )}
            </div>
            {students.map((item) => (
              <div
                key={item.person.id}
                className="lib-class__row"
                data-current={item.person.id === current || undefined}
                data-left={item.left || undefined}
              >
                <button
                  type="button"
                  className="lib-class__student"
                  onClick={() => openReader(item.person)}
                >
                  <ClassStudent year={data.year} student={item} />
                  {item.left && <span className="text-danger text-xs">saiu</span>}
                </button>
                {returning ? (
                  // Returning: every textbook the class answers for, kit or not, can be ticked.
                  <span className="lib-class__all">
                    {item.books.length === 0 && <span className="text-muted">—</span>}
                    {item.books.map((book) =>
                      book.status === 'perdido' ? (
                        <Chip key={book.loanId} size="sm" variant="soft" color="danger">
                          {book.code} PERDIDO
                        </Chip>
                      ) : (
                        <Checkbox
                          key={book.loanId}
                          aria-label={`Devolver ${book.code}`}
                          isSelected={marked.has(book.loanId)}
                          onChange={(on) => tick(book.loanId, on)}
                        >
                          <Checkbox.Content>
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                            <span className="lib-code text-xs">{book.code}</span>
                          </Checkbox.Content>
                        </Checkbox>
                      ),
                    )}
                  </span>
                ) : (
                  data.kit.map((title) => {
                    const book = item.books.find((entry) => entry.titleId === title.id);
                    if (!book)
                      return (
                        <span key={title.id} className="text-muted">
                          —
                        </span>
                      );
                    return (
                      <button key={title.id} type="button" onClick={() => openCopy(book.code)}>
                        <Chip
                          size="sm"
                          variant="soft"
                          color={book.status === 'perdido' ? 'danger' : 'success'}
                        >
                          {book.code}
                        </Chip>
                      </button>
                    );
                  })
                )}
              </div>
            ))}
          </div>
        )}
      </Card.Content>
      <Scanner
        open={scanning && !data?.returnOnly}
        onClose={() => setScanning(false)}
        onCode={(code) => void deliver(code)}
        status={status}
        title="Entregar didáticos"
      >
        <div className="lib-serving">
          <Choice
            label="Aluno"
            className="flex-1"
            items={students
              .filter((item) => !item.left)
              .map((item) => ({ id: item.person.id, name: `${item.number}. ${item.name}` }))}
            value={current}
            onChange={(value) => {
              setCurrent(value);
              setStatus(null);
            }}
          />
          {student && (
            <Button size="sm" variant="secondary" onPress={next}>
              Próximo aluno <ChevronRight className="size-4" />
            </Button>
          )}
        </div>
        {student && (
          <p className="text-sm text-muted">
            Falta:{' '}
            {missing(student)
              .map((title) => title.subject)
              .join(', ') || 'nada'}
          </p>
        )}
      </Scanner>
      {dialog}
      {lendDialog}
    </Card>
  );
}
