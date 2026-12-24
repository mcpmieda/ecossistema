import { useEffect, useRef, useState } from 'react';
import { Button, SearchField } from '@heroui/react';
import { SearchX, X } from 'lucide-react';
import {
  isWorse,
  type ClassDetail,
  type ClassRow,
  type Condition,
  type Kind,
  type Lent,
  type PersonRef,
  type Question,
  type Reader,
  type Status,
} from '../../../shared/library/library';
import { DeskEmptyV1, DeskLinesSkeletonV1 } from '../../shared/ui/desk-v1';
import { api, errorText, LibraryError, useLoad, useSearch } from './api';
import { uploadPhoto } from './files';
import { ReaderLine } from './person';
import { PhotoPick } from './photo-pick';
import {
  canAutoFocus,
  Choice,
  ConditionPicker,
  Done,
  Field,
  formatDate,
  plural,
  Problem,
  todayIso,
  useAction,
  useConfirm,
  useLibrary,
  Warning,
} from './ui';

/** Readers to pick from, each one tap. */
function Readers({
  readers,
  held,
  onPick,
}: Readonly<{ readers: readonly Reader[]; held: boolean; onPick: (reader: Reader) => void }>) {
  return (
    <ul className="lib-hits lib-hits--scroll lib-held" data-held={held || undefined} inert={held}>
      {readers.map((reader) => (
        <li key={reader.person.type + reader.person.id}>
          <button type="button" onClick={() => onPick(reader)}>
            <ReaderLine reader={reader} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** A student picked from a class list, as quick as a tap. */
function ClassPicker({ onPick }: Readonly<{ onPick: (reader: Reader) => void }>) {
  const [chosen, setChosen] = useState<string | null>(null);
  const classes = useLoad<ClassRow[]>('classes', 0, true);
  const { data, held, error, loading } = useLoad<ClassDetail>(
    chosen && `classes/${chosen}`,
    0,
    true,
  );
  return (
    <>
      <Choice
        label="Ou pela turma"
        // The ones of the year before hold the same students.
        items={(classes.data ?? []).filter((item) => !item.returnOnly)}
        value={chosen}
        onChange={setChosen}
      />
      <Problem message={classes.error ?? error} retry />
      {loading && <DeskLinesSkeletonV1 lines={6} />}
      {data && <Readers readers={data.students} held={held} onPick={onPick} />}
    </>
  );
}

/** Finds a student of any year or a teacher by name, or a student by class. */
function PersonSearch({
  onPick,
  teachers,
}: Readonly<{ onPick: (reader: Reader) => void; teachers: boolean }>) {
  const [text, setText] = useState('');
  const query = text.trim();
  const { data, error, current } = useSearch<Reader[]>(
    query.length < 2
      ? null
      : `people?q=${encodeURIComponent(query)}${teachers ? '' : '&only=students'}`,
  );
  return (
    <div className="lib-stack">
      <SearchField
        aria-label="Nome do leitor"
        value={text}
        onChange={setText}
        autoFocus={canAutoFocus()}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input
            placeholder={teachers ? 'Nome do aluno ou professor' : 'Nome do aluno'}
          />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <Problem message={error} />
      {data?.length === 0 && current && (
        <DeskEmptyV1 icon={SearchX}>Ninguém com esse nome.</DeskEmptyV1>
      )}
      {data && data.length > 0 && <Readers readers={data} held={!current} onPick={onPick} />}
      {!query && <ClassPicker onPick={onPick} />}
    </div>
  );
}

type Lending = {
  person: PersonRef;
  codes: string[];
  dueOn?: string | null;
  note?: string;
  condition?: Condition | null;
};

/**
 * Lends (literary: a return date) or delivers (textbook) copies to a person. What the server
 * doubts (still with someone else, of another series or cycle, one already there) is asked at
 * once; null when the answer is no.
 */
export function useLend() {
  const [dialog, confirm] = useConfirm();
  const lend = async (input: Lending, confirmed: string[] = []): Promise<Lent[] | null> => {
    try {
      const { loans } = await api<{ loans: Lent[] }>('lend', { body: { ...input, confirmed } });
      return loans;
    } catch (error) {
      const questions =
        error instanceof LibraryError ? (error.extra.questions as Question[] | undefined) : [];
      if (!questions?.length) throw error;
      const only = questions.length === 1 ? questions[0]! : null;
      const yes = await confirm(
        only?.title ?? 'Confira antes de continuar',
        <ul className="lib-questions">
          {questions.map((question) => (
            <li key={question.key}>
              {!only && <b>{question.title}</b>}
              {question.name && <strong>{question.name}</strong>}
              {question.detail && <span>{question.detail}</span>}
            </li>
          ))}
        </ul>,
        questions.some((question) => question.key.startsWith('holder:'))
          ? 'Sim, trocar'
          : 'Entregar mesmo assim',
      );
      if (!yes) return null;
      return lend(input, [...confirmed, ...questions.map((question) => question.key)]);
    }
  };
  return { lend, dialog };
}

/** Who takes the books, and until when. */
export function LendBox({
  codes,
  literary,
  stateless,
  person,
  onDone,
}: Readonly<{
  codes: string[];
  literary: boolean;
  /** A copy has no state yet: it is asked now (optional). */
  stateless: boolean;
  /** Already chosen (the reader's own page). */
  person?: Reader;
  onDone: (loans: readonly Lent[]) => void;
}>) {
  const [reader, setReader] = useState<Reader | null>(person ?? null);
  const [dueOn, setDueOn] = useState('');
  const [note, setNote] = useState('');
  const [condition, setCondition] = useState<Condition | null>(null);
  const action = useAction();
  const { lend, dialog } = useLend();
  const send = async (to: Reader) => {
    const sent = await action.run(() =>
      lend({
        person: to.person,
        codes,
        dueOn: literary ? dueOn : null,
        note: note.trim() || undefined,
        condition,
      }),
    );
    if (sent?.answer) onDone(sent.answer);
  };
  return (
    <div className="lib-stack">
      {reader && !person && (
        <div className="lib-chosen">
          <ReaderLine reader={reader} />
          <Button size="sm" variant="ghost" onPress={() => setReader(null)}>
            Trocar
          </Button>
        </div>
      )}
      {!reader && <PersonSearch onPick={setReader} teachers={literary} />}
      {reader?.left && <Warning>Este leitor saiu da escola.</Warning>}
      {reader?.withoutClassIn && (
        <Warning>Este leitor está sem turma em {reader.withoutClassIn}.</Warning>
      )}
      {reader && (
        <>
          {stateless && (
            <div className="lib-field">
              <span className="lib-label">Estado do livro</span>
              <ConditionPicker value={condition} onChange={setCondition} label="Estado do livro" />
            </div>
          )}
          {literary && (
            <div className="lib-due">
              <Field label="Devolver até" type="date" value={dueOn} onChange={setDueOn} />
              <Field label="Anotação (opcional)" value={note} onChange={setNote} maxLength={300} />
            </div>
          )}
          <Problem message={action.problem} />
          <Button
            variant="primary"
            fullWidth
            isDisabled={!codes.length || (literary && dueOn < todayIso())}
            isPending={action.busy}
            onPress={() => void send(reader)}
          >
            {literary ? 'Emprestar' : 'Entregar'}
          </Button>
        </>
      )}
      {dialog}
    </div>
  );
}

/** A new date for literary loans. The refusal is said by whoever holds the action: the loan it
 * is about, and this box with it, may leave the screen at once. */
export function RenewBox({
  loanIds,
  action,
  onDone,
  onCancel,
}: Readonly<{
  loanIds: number[];
  action: ReturnType<typeof useAction>;
  /** With how many were renewed: a loan that had already ended is not. */
  onDone: (dueOn: string, renewed: number) => void;
  onCancel: () => void;
}>) {
  const [dueOn, setDueOn] = useState('');
  return (
    <form
      className="lib-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        let renewed = 0;
        const done = await action.run(async () => {
          const answer = await api<{ loanIds: number[] }>('loans/renew', {
            body: { loanIds, dueOn },
          });
          renewed = answer.loanIds.length;
        });
        if (done) onDone(dueOn, renewed);
      }}
    >
      <div className="lib-inline">
        <Field label="Novo prazo" type="date" value={dueOn} onChange={setDueOn} autoFocus />
        <Button
          type="submit"
          variant="primary"
          isDisabled={dueOn < todayIso()}
          isPending={action.busy}
        >
          Renovar
        </Button>
        <Button variant="ghost" onPress={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

/** Ends loans: state (optional), the sentence when it came back worse, a photo if wanted. */
export function ReturnBox({
  loanIds,
  before,
  titleId,
  onDone,
  onCancel,
}: Readonly<{
  loanIds: number[];
  /** The state the copy had (chosen at first); null for several copies at once. */
  before: Condition | null;
  titleId: number | null;
  /** With how many books came back: a loan that had already ended does not count. */
  onDone: (returned: number) => void;
  onCancel: () => void;
}>) {
  const { changed } = useLibrary();
  const [condition, setCondition] = useState<Condition | null>(before);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(false);
  /** The return is saved but its photo is not: only the photo is sent again. */
  const [photoLoan, setPhotoLoan] = useState<number | null>(null);
  const unshown = useRef(false);
  unshown.current = photoLoan !== null;
  // Closed without the photo: only now the screen behind learns of the return, for reading it
  // again before would take this box away.
  useEffect(
    () => () => {
      if (unshown.current) changed();
    },
    [changed],
  );
  const worse = isWorse(before, condition) || asked;
  const finish = (returned: number) => {
    setPhotoLoan(null);
    changed();
    onDone(returned);
  };
  const sendPhoto = async (loanId: number) => {
    try {
      await uploadPhoto(photo!, titleId!, { loanId });
      finish(1);
    } catch (error) {
      setPhotoLoan(loanId);
      setProblem('Devolução feita. A foto não foi enviada: ' + errorText(error));
    }
  };
  const send = async () => {
    setProblem(null);
    setBusy(true);
    try {
      if (photoLoan !== null) return await sendPhoto(photoLoan);
      const { loanIds: ended } = await api<{ loanIds: number[] }>('return', {
        body: { loanIds, condition, note: note.trim() || undefined },
      });
      if (photo && titleId && ended[0]) await sendPhoto(ended[0]);
      else finish(ended.length);
    } catch (error) {
      // The server knows each copy's state; it asks for the sentence when one came back worse.
      if (error instanceof LibraryError && error.extra.needsNote) setAsked(true);
      setProblem(errorText(error));
    } finally {
      setBusy(false);
    }
  };
  if (photoLoan !== null)
    return (
      <div className="lib-stack">
        <Problem message={problem} />
        <div className="desk-actions">
          <Button variant="primary" isPending={busy} onPress={() => void send()}>
            Enviar a foto de novo
          </Button>
          <Button variant="ghost" onPress={() => finish(1)}>
            Seguir sem a foto
          </Button>
        </div>
      </div>
    );
  return (
    <div className="lib-stack">
      <div className="lib-field">
        <span className="lib-label">Estado em que voltou</span>
        <ConditionPicker
          value={condition}
          onChange={(value) => {
            setCondition(value);
            // The sentence was asked for the state chosen before.
            setAsked(false);
            setProblem(null);
          }}
          label="Estado em que voltou"
        />
      </div>
      {(worse || note) && (
        <Field
          label="O que aconteceu? (curto)"
          value={note}
          onChange={setNote}
          maxLength={300}
          autoFocus={worse}
        />
      )}
      {condition === 'ruim' && titleId && <Warning>Livro RUIM: tire uma foto.</Warning>}
      {titleId && (
        <div className="lib-inline">
          <PhotoPick onPick={setPhoto} />
          {photo && <span className="lib-ready">Foto pronta</span>}
        </div>
      )}
      <Problem message={problem} />
      <div className="desk-actions">
        <Button
          variant="primary"
          isDisabled={worse && !note.trim()}
          isPending={busy}
          onPress={() => void send()}
        >
          Confirmar devolução
        </Button>
        <Button variant="ghost" onPress={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

/** What can be done to the loans marked in a list, at the foot of what is on screen. */
export function LoanBar({
  loans,
  onClear,
}: Readonly<{
  loans: readonly { loanId: number; copyId: number; kind: Kind; status: Status }[];
  onClear: () => void;
}>) {
  const [mode, setMode] = useState<'return' | 'renew' | null>(null);
  const action = useAction();
  const [dialog, confirm] = useConfirm();
  if (!loans.length && mode) setMode(null);
  const loanIds = loans.map((loan) => loan.loanId);
  const lost = loans.filter((loan) => loan.status === 'perdido');
  const out = loans.filter((loan) => loan.status !== 'perdido');
  const books = (count: number) => plural(count, 'livro', 'livros');
  const finish = (result: string) => {
    setMode(null);
    onClear();
    action.report(result);
  };
  const setStatus = async (status: 'perdido' | 'found', rows: typeof loans, result: string) => {
    const done = await action.run(
      () =>
        api<{ changed: number }>('copies/status', {
          body: {
            copyIds: rows.map((row) => row.copyId),
            status,
            // Only while still with who is shown here.
            loanIds: rows.map((row) => row.loanId),
          },
        }),
      ({ changed }) =>
        changed ? `${result}: ${books(changed)}.` : 'Nada mudou: não estão mais com o leitor.',
    );
    if (done) onClear();
  };
  return (
    <>
      <Done message={action.done} />
      {loans.length === 0 && <Problem message={action.problem} />}
      {loans.length > 0 && (
        <div className="lib-float">
          <strong>{plural(loans.length, 'marcado', 'marcados')}</strong>
          <Button isIconOnly size="sm" variant="ghost" aria-label="Limpar" onPress={onClear}>
            <X className="size-4" />
          </Button>
          <Problem message={action.problem} />
          {mode === null && (
            <div className="desk-actions">
              {lost.length > 0 && (
                <Button
                  size="sm"
                  variant={out.length ? 'secondary' : 'primary'}
                  isPending={action.busy}
                  onPress={() => void setStatus('found', lost, 'De volta à estante')}
                >
                  Encontrado / reposto
                </Button>
              )}
              {out.length > 0 && (
                <>
                  <Button size="sm" variant="primary" onPress={() => setMode('return')}>
                    Devolver
                  </Button>
                  {loans.every((loan) => loan.kind === 'lit') && (
                    <Button size="sm" variant="secondary" onPress={() => setMode('renew')}>
                      Renovar
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onPress={async () => {
                      if (
                        await confirm(
                          `Marcar ${books(out.length)} como PERDIDO?`,
                          'Fica como pendência do leitor.',
                        )
                      )
                        await setStatus('perdido', out, 'Marcado como PERDIDO');
                    }}
                  >
                    Perdido
                  </Button>
                </>
              )}
            </div>
          )}
          {mode === 'return' && (
            <ReturnBox
              loanIds={loanIds}
              before={null}
              titleId={null}
              onDone={(returned) => finish(`Devolvido: ${books(returned)}.`)}
              onCancel={() => setMode(null)}
            />
          )}
          {mode === 'renew' && (
            <RenewBox
              loanIds={loanIds}
              action={action}
              onDone={(dueOn, renewed) =>
                finish(`Renovado até ${formatDate(dueOn)}: ${books(renewed)}.`)
              }
              onCancel={() => setMode(null)}
            />
          )}
        </div>
      )}
      {dialog}
    </>
  );
}
