import { useRef, useState } from 'react';
import { Button, SearchField } from '@heroui/react';
import { SearchX, X } from 'lucide-react';
import {
  isWorse,
  type ClassDetail,
  type ClassRow,
  type Condition,
  type Kind,
  type Lent,
  type PeopleFound,
  type PersonRef,
  type Question,
  type Reader,
  type Status,
} from '../../../shared/library/library';
import { DeskEmptyV1, DeskLinesSkeletonV1 } from '../../shared/ui/desk-v1';
import { api, CAMERA_MS, LibraryError, useLoad, useSearch } from './api';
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
  const { version } = useLibrary();
  const [chosen, setChosen] = useState<string | null>(null);
  const classes = useLoad<ClassRow[]>('classes', version, true);
  const { data, held, error, loading } = useLoad<ClassDetail>(
    chosen && `classes/${chosen}`,
    version,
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
  const only = teachers ? '' : '&only=students';
  const { data, error, current } = useSearch<PeopleFound>(
    query.length < 2 ? null : `people?q=${encodeURIComponent(query)}${only}`,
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
      {data?.people.length === 0 && current && (
        <DeskEmptyV1 icon={SearchX}>Ninguém com esse nome.</DeskEmptyV1>
      )}
      {data && data.people.length > 0 && (
        <Readers readers={data.people} held={!current} onPick={onPick} />
      )}
      {data && data.morePeople > 0 && (
        <p className="lib-more-found">e mais {plural(data.morePeople, 'leitor', 'leitores')}</p>
      )}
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
  const send = async (input: Lending, confirmed: string[] = []): Promise<Lent[] | null> => {
    try {
      // Sent twice, a loan is still one.
      const { loans } = await api<{ loans: Lent[] }>('lend', {
        body: { ...input, confirmed },
        within: CAMERA_MS,
      });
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
      return send(input, [...confirmed, ...questions.map((question) => question.key)]);
    }
  };
  // One at a time: a question never takes the place of another.
  const line = useRef<Promise<unknown>>(Promise.resolve());
  const lend = (input: Lending) => {
    const turn = line.current.then(() => send(input));
    line.current = turn.catch(() => undefined);
    return turn;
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
        const done = await action.run(() =>
          api<{ loanIds: number[] }>('loans/renew', { body: { loanIds, dueOn } }),
        );
        if (done) onDone(dueOn, done.answer.loanIds.length);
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
  withPhoto = false,
  onDone,
  onCancel,
}: Readonly<{
  loanIds: number[];
  /** The state the copy had (chosen at first); null for several copies at once. */
  before: Condition | null;
  withPhoto?: boolean;
  /** With the loans that ended now (one that had already ended is not there) and the photo, still
   * to be sent: the return takes this box off the screen. */
  onDone: (ended: readonly number[], photo: File | null) => void;
  onCancel: () => void;
}>) {
  const action = useAction();
  const [condition, setCondition] = useState<Condition | null>(before);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [asked, setAsked] = useState(false);
  /** An answer was cut: the return may be saved already. */
  const cut = useRef(false);
  const worse = isWorse(before, condition) || asked;
  const send = async () => {
    const done = await action.run(async () => {
      try {
        return await api<{ loanIds: number[] }>('return', {
          body: { loanIds, condition, note: note.trim() || undefined },
        });
      } catch (error) {
        // The server knows each copy's state; it asks for the sentence when one came back worse.
        if (error instanceof LibraryError && error.extra.needsNote) setAsked(true);
        if (error instanceof LibraryError && error.status === 0) cut.current = true;
        throw error;
      }
    });
    if (!done) return;
    const ended = done.answer.loanIds;
    onDone(ended.length || !cut.current ? ended : loanIds, photo);
  };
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
            action.refuse(null);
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
      {condition === 'ruim' && withPhoto && <Warning>Livro RUIM: tire uma foto.</Warning>}
      {withPhoto && (
        <div className="lib-inline">
          <PhotoPick onPick={setPhoto} />
          {photo && <span className="lib-ready">Foto pronta</span>}
        </div>
      )}
      <Problem message={action.problem} />
      <div className="desk-actions">
        <Button
          variant="primary"
          isDisabled={worse && !note.trim()}
          isPending={action.busy}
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
  const lost = loans.filter((loan) => loan.status === 'perdido');
  const out = loans.filter((loan) => loan.status !== 'perdido');
  // A lost book is found first: it is not given back nor gets a new date.
  const loanIds = out.map((loan) => loan.loanId);
  if (!out.length && mode) setMode(null);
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
        <div className="desk-float">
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
              onDone={(ended) => finish(`Devolvido: ${books(ended.length)}.`)}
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
