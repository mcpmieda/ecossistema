import './textbooks.css';
import { memo, useCallback, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import {
  BookCheck,
  BookMarked,
  BookUp,
  CircleCheck,
  ScanLine,
  StepForward,
  Undo2,
  UsersRound,
  UserX,
} from 'lucide-react';
import type { ClassDetail, ClassRow, Lent } from '../../../shared/library/library';
import {
  DeskBarV1,
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../shared/ui/desk-v1';
import { readSessionViewV1, storedIdV1, writeSessionViewV1 } from '../../shared/ui/session-view-v1';
import { api, errorText, useLoad, unanswered } from './api';
import { useLend } from './circulation';
import { Choices, Section } from './find';
import { ReaderPhoto } from './person';
import { Scanner, type ScanNote } from './scanner';
import { libraryOnlyFromHash } from './sections';
import { DataTable, Tick } from './table';
import { TitleList } from './titles';
import {
  Choice,
  Done,
  Held,
  plural,
  Problem,
  useAction,
  useConfirm,
  useLibrary,
  Warning,
} from './ui';

type View = 'turmas' | 'livros';
type Mode = 'entregar' | 'devolver';

/** Didáticos: delivery and return by class, and the textbooks themselves. */
export function TextbooksSection() {
  // A number of the Início opens the books it counts: only of the first list drawn.
  const [only, setOnly] = useState(() => libraryOnlyFromHash(window.location.hash));
  const [view, setView] = useState<View>(only ? 'livros' : 'turmas');
  const [mode, setMode] = useState<Mode>('entregar');
  return (
    <Section
      icon={BookMarked}
      title="Didáticos"
      note={view === 'turmas' ? 'Entrega e devolução' : 'Livros e etiquetas'}
      list={view === 'livros' ? 'did' : undefined}
      choices={
        <DeskChoiceV1<View>
          strong
          label="Didáticos"
          value={view}
          onChange={(next) => {
            setView(next);
            setOnly(null);
          }}
          items={[
            { id: 'turmas', label: 'Turmas', icon: <UsersRound aria-hidden /> },
            { id: 'livros', label: 'Livros', icon: <BookMarked aria-hidden /> },
          ]}
        />
      }
    >
      {view === 'livros' ? (
        <TitleList kind="did" only={only} />
      ) : (
        <ClassWork mode={mode} onMode={setMode} />
      )}
    </Section>
  );
}

const ALL = 'todas';
const CLASS_VIEW = 'library-class';

function ClassWork({ mode, onMode }: Readonly<{ mode: Mode; onMode: (mode: Mode) => void }>) {
  const { version } = useLibrary();
  const [chosen, setChosen] = useState(() => readSessionViewV1(CLASS_VIEW, storedIdV1));
  const classes = useLoad<ClassRow[]>('classes', version, true);
  // A class of the year before leaves the list with its last textbook: it is no longer the one
  // chosen.
  const row = classes.data?.find((item) => item.id === chosen) ?? null;
  const detail = useLoad<ClassDetail>(row && `classes/${row.id}`, version, true);
  // The class on screen: while another one is read, still the one before.
  const last = useRef(row);
  if (!detail.held) last.current = row;
  const shown = last.current ?? row;
  // A class of the year before only gives its books back.
  const returning = shown?.returnOnly || mode === 'devolver';
  // Here, not in the class: an answer, or a question about a book, comes even when another one was
  // already opened.
  const action = useAction();
  const { lend, dialog } = useLend();
  const choose = (id: number | null) => {
    setChosen(id);
    writeSessionViewV1(CLASS_VIEW, id, false);
  };
  return (
    <>
      <Choices>
        <DeskGroupV1>
          <DeskChoiceV1<Mode>
            label="O que fazer"
            value={row?.returnOnly ? 'devolver' : mode}
            disabled={row?.returnOnly}
            onChange={onMode}
            items={[
              { id: 'entregar', label: 'Entregar', icon: <BookUp aria-hidden /> },
              { id: 'devolver', label: 'Devolver', icon: <Undo2 aria-hidden /> },
            ]}
          />
        </DeskGroupV1>
        <ClassPills classes={classes.data ?? []} value={row?.id ?? null} onChange={choose} />
      </Choices>
      <Problem message={classes.error ?? detail.error} retry />
      <Problem message={action.problem} />
      <Done message={action.done} />
      {row && shown && detail.data && (
        <Held held={detail.held}>
          <ClassCard
            // Marks, the camera and the student being served are of one class, which begins again
            // when the list of the new year leaves it only to give back.
            key={`${shown.id} ${shown.returnOnly}`}
            row={shown}
            data={detail.data}
            returning={returning}
            action={action}
            lend={lend}
            onLent={(student, loans) => detail.change((now) => withLoans(now, student, loans))}
          />
        </Held>
      )}
      {row && detail.loading && <DeskLinesSkeletonV1 lines={14} />}
      {!row && <AllClasses classes={classes.data} onOpen={choose} />}
      {dialog}
    </>
  );
}

/**
 * The classes as the Desempenho's pills, four a line, each with how much of its kit is with the
 * students. The ones of a year before come last, with the books they still have.
 */
function ClassPills({
  classes,
  value,
  onChange,
}: Readonly<{
  classes: readonly ClassRow[];
  value: number | null;
  onChange: (id: number | null) => void;
}>) {
  return (
    <DeskGroupV1 look="pills" columns={4}>
      <DeskChoiceV1
        label="Turma"
        value={value === null ? ALL : String(value)}
        onChange={(id) => onChange(id === ALL ? null : Number(id))}
        items={[
          { id: ALL, label: 'Todas as turmas', wide: 'line' },
          ...classes.map((item) =>
            item.returnOnly
              ? {
                  id: String(item.id),
                  label: `${item.code} de ${item.year}`,
                  wide: 'two' as const,
                  count: item.open,
                }
              : {
                  id: String(item.id),
                  label: item.code,
                  icon: item.expected > 0 && (
                    <span className="lib-class-bar" data-tone={progressTone(item)}>
                      <DeskBarV1 share={deliveredShare(item)} />
                    </span>
                  ),
                },
          ),
        ]}
      />
    </DeskGroupV1>
  );
}

const deliveredShare = ({ expected, missing }: ClassRow) => 1 - missing / expected;
/** Where a delivery stands: done, under way or not begun. */
const progressTone = ({ expected, missing }: ClassRow): DeskToneV1 | undefined => {
  if (missing === expected) return undefined;
  return missing ? 'warning' : 'success';
};

/** How the delivery and the return stand in each class. */
function AllClasses({
  classes,
  onOpen,
}: Readonly<{ classes: ClassRow[] | undefined; onOpen: (id: number) => void }>) {
  return (
    <DeskCardV1
      icon={UsersRound}
      title="Entrega por turma"
      count={classes?.length}
      reading={!classes}
    >
      {!classes && <DeskLinesSkeletonV1 lines={14} />}
      {classes && (
        <DataTable
          label="Entrega por turma"
          className="lib-classes"
          rows={classes}
          rowKey={(row) => row.id}
          tone={(row) => (row.returnOnly ? 'accent' : progressTone(row))}
          onOpen={(row) => onOpen(row.id)}
          empty="Nenhuma turma."
          columns={[
            {
              id: 'name',
              label: 'Turma',
              render: (row) => (
                <DeskPersonV1 name={row.name} note={row.returnOnly ? 'Só devolução' : undefined} />
              ),
            },
            {
              id: 'share',
              label: 'Entrega',
              render: (row) =>
                row.returnOnly || !row.expected ? (
                  '—'
                ) : (
                  <span className="lib-class-share">
                    <DeskBarV1 share={deliveredShare(row)} />
                    {Math.floor(deliveredShare(row) * 100)}%
                  </span>
                ),
            },
            {
              id: 'missing',
              label: 'Faltam',
              render: (row) => (
                <DeskValueV1 tone={row.missing ? 'warning' : undefined}>
                  {row.returnOnly || !row.expected ? '—' : row.missing}
                </DeskValueV1>
              ),
            },
            {
              id: 'open',
              label: 'Com os alunos',
              render: (row) => (
                <DeskValueV1 tone={row.open ? 'accent' : undefined}>{row.open || '—'}</DeskValueV1>
              ),
            },
          ]}
        />
      )}
    </DeskCardV1>
  );
}

/** What is still to be delivered. */
const left = (count: number) => (count === 1 ? 'Falta 1' : `Faltam ${count}`);

type Kit = ClassDetail['kit'];
type Student = ClassDetail['students'][number];
type Book = Student['books'][number];

/** The class with the books just delivered to one of its students, or taken there from another. */
function withLoans(data: ClassDetail, student: Student, loans: readonly Lent[]): ClassDetail {
  const codes = new Set(loans.map((loan) => loan.code));
  const given: Book[] = loans.map(({ titleId, loanId, code }) => ({
    titleId,
    loanId,
    code,
    status: 'emprestado',
  }));
  return {
    ...data,
    students: data.students.map((item) => {
      const kept = item.books.filter((book) => !codes.has(book.code));
      if (item.person.id === student.person.id) return { ...item, books: [...kept, ...given] };
      return kept.length === item.books.length ? item : { ...item, books: kept };
    }),
  };
}

const withStudent = (book: Book) => book.status === 'emprestado';
/** How a book of the kit stands with a student; a lost one is not still to be delivered. */
const stateOf = (student: Student | null, title: Kit[number]) => {
  const books = student?.books.filter((book) => book.titleId === title.id);
  if (!books?.length) return 'falta';
  return books.some(withStudent) ? 'entregue' : 'perdido';
};
const missingOf = (kit: Kit, student: Student) =>
  kit.filter((title) => stateOf(student, title) === 'falta');

/** Who the camera serves next: the first one after this student, going round the class, still
 * without a book. */
function nextOf(kit: Kit, active: readonly Student[], student: Student | null) {
  const at = student ? active.indexOf(student) : -1;
  return [...active.slice(at + 1), ...active.slice(0, Math.max(at, 0))].find(
    (item) => missingOf(kit, item).length > 0,
  );
}

/** What is said under a student's name, and the line's colour: what is still to be delivered, or
 * to come back. */
function standing(
  kit: Kit,
  student: Student,
  returning: boolean,
): { tone?: DeskToneV1; text: string } {
  const open = student.books.filter(withStudent).length;
  const lost = student.books.length - open;
  const say = (...parts: (string | false)[]) => parts.filter(Boolean).join(' · ');
  const books = open > 0 && plural(open, 'livro', 'livros');
  const lostText = lost > 0 && plural(lost, 'perdido', 'perdidos');
  if (student.left)
    return {
      tone: student.books.length ? 'danger' : 'neutral',
      text: say('Saiu da escola', books, lostText),
    };
  if (returning || !kit.length)
    return { tone: lost ? 'danger' : 'accent', text: say(books, lostText) };
  const missing = missingOf(kit, student).length;
  if (!missing && !lost) return { tone: 'success', text: 'Completo' };
  if (!student.books.length) return { text: 'Sem livros' };
  return { tone: lost ? 'danger' : 'warning', text: say(missing > 0 && left(missing), lostText) };
}

/** With the camera: the student being served, what of the kit is already with them and who comes
 * next. */
function Serving({
  kit,
  active,
  student,
  next,
  onServe,
}: Readonly<{
  kit: Kit;
  active: readonly Student[];
  student: Student | null;
  next: Student | undefined;
  onServe: (id: string | null) => void;
}>) {
  return (
    <div className="lib-serving">
      <span className="lib-serving__photo">{student && <ReaderPhoto reader={student} />}</span>
      <Choice
        label="Aluno"
        items={active.map((item) => ({ id: item.person.id, name: `${item.number}. ${item.name}` }))}
        value={student?.person.id ?? null}
        onChange={onServe}
      />
      <Button
        variant={student && !missingOf(kit, student).length ? 'primary' : 'secondary'}
        isDisabled={!next}
        onPress={() => next && onServe(next.person.id)}
      >
        Próximo <StepForward className="size-4" />
      </Button>
      <ul aria-label="Kit do aluno">
        {kit.map((title) => {
          const state = stateOf(student, title);
          return (
            <li key={title.id} data-state={state}>
              {title.subject}
              <span className="sr-only"> {state}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Over the end of the list: how many books are marked to come back, and the button that takes
 * them. */
function ReturnBar({
  marked,
  all,
  busy,
  onMarkAll,
  onReturn,
}: Readonly<{
  marked: number;
  all: boolean;
  busy: boolean;
  onMarkAll: (on: boolean) => void;
  onReturn: () => void;
}>) {
  return (
    <div className="desk-float">
      <strong>{plural(marked, 'marcado', 'marcados')}</strong>
      <Button size="sm" variant="ghost" onPress={() => onMarkAll(!all)}>
        {all ? 'Desmarcar todos' : 'Marcar todos'}
      </Button>
      <Button size="sm" variant="primary" isDisabled={!marked} isPending={busy} onPress={onReturn}>
        <BookCheck className="size-4" /> Devolver marcados
      </Button>
    </div>
  );
}

const Nobody = ({ returning }: Readonly<{ returning: boolean }>) =>
  returning ? (
    <DeskEmptyV1 icon={CircleCheck}>Todos os livros voltaram.</DeskEmptyV1>
  ) : (
    <DeskEmptyV1 icon={UserX}>Nenhum aluno na turma.</DeskEmptyV1>
  );

/** One class: who has each book of its kit, the delivery with the camera and the return. */
function ClassCard({
  row,
  data,
  returning,
  action,
  lend,
  onLent,
}: Readonly<{
  row: ClassRow;
  data: ClassDetail;
  returning: boolean;
  action: ReturnType<typeof useAction>;
  lend: ReturnType<typeof useLend>['lend'];
  onLent: (student: Student, loans: readonly Lent[]) => void;
}>) {
  const { changed, openCopy, openReader } = useLibrary();
  const [dialog, confirm] = useConfirm();
  const [camera, setCamera] = useState(false);
  /** A book's answer may come with the camera already closed. */
  const reading = useRef(camera);
  reading.current = camera;
  const [serving, setServing] = useState<string | null>(null);
  const [marked, setMarked] = useState<ReadonlySet<number>>(new Set());
  const { kit } = data;

  const active = data.students.filter((item) => !item.left);
  const open = data.students.flatMap((item) => item.books).filter(withStudent);

  // Delivery: the student being served, and the next one still without a book.
  const student = active.find((item) => item.person.id === serving) ?? null;
  const next = nextOf(kit, active, student);
  // Opened again, the camera goes on with the same student while a book is missing.
  const first = student && missingOf(kit, student).length ? student : (next ?? active[0]);
  const serve = useCallback((id: string | undefined) => {
    setServing(id ?? null);
    setCamera(true);
  }, []);
  const deliver = async (code: string): Promise<ScanNote> => {
    if (!student) return { tone: 'warning', text: 'Escolha o aluno primeiro.' };
    if (code.startsWith('LIT-'))
      return { tone: 'warning', text: `${code} é literário: use Emprestar.` };
    try {
      const loans = await lend({ person: student.person, codes: [code] });
      action.refuse(null);
      if (!loans) return { tone: 'warning', text: `${code} não foi entregue.` };
      onLent(student, loans);
      if (!reading.current) changed();
      return { tone: 'success', text: `${code} → ${student.name}` };
    } catch (error) {
      const text = `${code}: ${errorText(error)}`;
      // On the page too: the camera may be closed before the answer.
      action.refuse(text);
      return { tone: 'danger', text, again: unanswered(error) };
    }
  };

  // Return: the books marked, of those still on screen.
  const mark = useCallback(
    (loanIds: readonly number[], on: boolean) =>
      setMarked((all) => {
        const after = new Set(all);
        for (const loanId of loanIds) {
          if (on) after.add(loanId);
          else after.delete(loanId);
        }
        return after;
      }),
    [],
  );
  const back = open.filter((book) => marked.has(book.loanId));
  const collect = (code: string): ScanNote => {
    const owner = data.students.find((item) => item.books.some((book) => book.code === code));
    const book = owner?.books.find((item) => item.code === code);
    if (!owner || !book) return { tone: 'danger', text: `${code} não está com esta turma.` };
    if (!withStudent(book)) return { tone: 'warning', text: `${code} está como PERDIDO.` };
    mark([book.loanId], true);
    return { tone: 'success', text: `${code} · ${owner.name}` };
  };
  const giveBack = async () => {
    const loanIds = back.map((book) => book.loanId);
    const owners = data.students.filter((item) => item.books.some((book) => back.includes(book)));
    if (
      owners.length > 1 &&
      !(await confirm(
        `Devolver ${plural(loanIds.length, 'livro', 'livros')} de ${owners.length} alunos?`,
        undefined,
        'Devolver',
      ))
    )
      return;
    const ok = await action.run(
      () => api<{ loanIds: number[] }>('return', { body: { loanIds } }),
      (answer) => `Devolvido: ${plural(answer.loanIds.length, 'livro', 'livros')}.`,
    );
    if (ok) mark(loanIds, false);
  };

  const missing = active.reduce((sum, item) => sum + missingOf(kit, item).length, 0);
  const total = kit.length * active.length;
  const progress = missing ? `${left(missing)} de ${total} livros` : 'Entrega completa';
  // To give back, only who still has a book.
  const students = returning ? data.students.filter((item) => item.books.length) : data.students;
  const inKit = new Set(kit.map((title) => title.id));
  const others = students.some((item) => item.books.some((book) => !inKit.has(book.titleId)));
  return (
    <DeskCardV1
      icon={returning ? Undo2 : UsersRound}
      title={row.name}
      count={
        returning
          ? plural(open.length, 'livro', 'livros')
          : plural(active.length, 'aluno', 'alunos')
      }
      note={returning || !total ? undefined : progress}
      actions={
        returning ? (
          <Button
            size="sm"
            variant="secondary"
            isDisabled={!open.length}
            onPress={() => setCamera(true)}
          >
            <ScanLine className="size-4" /> Marcar com a câmera
          </Button>
        ) : (
          <Button
            size="sm"
            variant="primary"
            isDisabled={!total}
            onPress={() => serve(first?.person.id)}
          >
            <ScanLine className="size-4" /> Entregar com a câmera
          </Button>
        )
      }
    >
      {!returning && !kit.length && (
        <Warning>
          Nenhum didático do {data.grade}º ano no ciclo de {data.year}. Cadastre ou prorrogue em
          “Livros”.
        </Warning>
      )}
      {students.length === 0 ? (
        <Nobody returning={returning} />
      ) : (
        <div className="table-root table-root--primary lib-class">
          <div className="table__scroll-container desk-scroll">
            <table className="table__content" aria-label={`Livros de ${row.name}`}>
              <thead className="table__header">
                <tr>
                  <th className="table__column" scope="col">
                    Aluno
                  </th>
                  {kit.map((title) => (
                    <th key={title.id} className="table__column" scope="col" title={title.name}>
                      {title.subject}
                      <small>
                        {returning
                          ? open.filter((book) => book.titleId === title.id).length
                          : active.filter((item) => stateOf(item, title) !== 'falta').length}
                      </small>
                    </th>
                  ))}
                  {others && (
                    <th className="table__column" scope="col">
                      {kit.length ? 'Outros' : 'Livros'}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="table__body">
                {students.map((item) => (
                  <StudentRow
                    key={item.person.id}
                    student={item}
                    kit={kit}
                    others={others}
                    returning={returning}
                    // One text, so a mark redraws only the line it is on.
                    marks={item.books
                      .filter((book) => withStudent(book) && marked.has(book.loanId))
                      .map((book) => book.loanId)
                      .join()}
                    onMark={mark}
                    onServe={serve}
                    onCopy={openCopy}
                    onReader={openReader}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {returning && open.length > 0 && (
        <ReturnBar
          marked={back.length}
          all={back.length === open.length}
          busy={action.busy}
          onMarkAll={(on) => setMarked(new Set(on ? open.map((book) => book.loanId) : []))}
          onReturn={() => void giveBack()}
        />
      )}
      <Scanner
        open={camera}
        title={returning ? 'Marcar para devolver' : 'Entregar didáticos'}
        onCode={returning ? collect : deliver}
        onClose={() => {
          setCamera(false);
          // Each book went to its place as it was read; now the numbers of every class too.
          if (!returning) changed();
        }}
      >
        {!returning && (
          <Serving kit={kit} active={active} student={student} next={next} onServe={setServing} />
        )}
      </Scanner>
      {dialog}
    </DeskCardV1>
  );
}

/** The number at the end of a code: its subject is already at the head of the column. */
const shortCode = (code: string) => code.slice(code.lastIndexOf('-') + 1);

/** A student and, in even columns, each book of the kit; on a phone the books go under the name,
 * each with its subject. Redrawn only when something of the student changes. */
const StudentRow = memo(function StudentRow({
  student,
  kit,
  others,
  returning,
  marks,
  onMark,
  onServe,
  onCopy,
  onReader,
}: Readonly<{
  student: Student;
  kit: Kit;
  others: boolean;
  returning: boolean;
  /** The loans marked to come back, by comma. */
  marks: string;
  onMark: (loanIds: readonly number[], on: boolean) => void;
  onServe: (id: string) => void;
  onCopy: (code: string) => void;
  onReader: (student: Student) => void;
}>) {
  const { tone, text } = standing(kit, student, returning);
  const marked = new Set(marks ? marks.split(',').map(Number) : []);
  const open = student.books.filter(withStudent).map((book) => book.loanId);
  const inKit = new Set(kit.map((title) => title.id));
  const pill = (book: Book, label: string, subject?: string) => {
    const lost = !withStudent(book);
    if (returning && !lost)
      return (
        <button
          key={book.loanId}
          type="button"
          aria-pressed={marked.has(book.loanId)}
          aria-label={`Devolver ${book.code} de ${student.name}`}
          className="lib-pill"
          data-subject={subject}
          onClick={() => onMark([book.loanId], !marked.has(book.loanId))}
        >
          {label}
        </button>
      );
    return (
      <button
        key={book.loanId}
        type="button"
        className="lib-pill"
        data-subject={subject}
        data-tone={lost ? 'danger' : 'success'}
        aria-label={`${book.code}, ${lost ? 'perdido' : 'entregue'}`}
        onClick={() => onCopy(book.code)}
      >
        {label}
      </button>
    );
  };
  const place = (title: Kit[number]) => {
    const books = student.books.filter((book) => book.titleId === title.id);
    if (books.length) return books.map((book) => pill(book, shortCode(book.code), title.subject));
    if (returning || student.left) return <span className="lib-pill lib-pill--none">—</span>;
    return (
      <button
        type="button"
        className="lib-pill lib-pill--missing"
        data-subject={title.subject}
        aria-label={`Entregar ${title.subject} para ${student.name}`}
        onClick={() => onServe(student.person.id)}
      >
        +
      </button>
    );
  };
  return (
    <tr className="table__row desk-line" data-tone={tone} data-left={student.left || undefined}>
      <th scope="row" className="table__cell desk-line__lead">
        <span className="lib-class__who">
          {returning ? (
            <Tick
              aria-label={`Devolver tudo de ${student.name}`}
              isDisabled={!open.length}
              isSelected={open.length > 0 && marked.size === open.length}
              isIndeterminate={marked.size > 0 && marked.size < open.length}
              onChange={(on) => onMark(open, on)}
            />
          ) : (
            <span>{student.number}</span>
          )}
          <Button className="desk-open" variant="ghost" onPress={() => onReader(student)}>
            <DeskPersonV1
              photo={<ReaderPhoto reader={student} />}
              name={student.name}
              note={text}
            />
          </Button>
        </span>
      </th>
      {kit.map((title) => (
        <td key={title.id} className="table__cell">
          <span className="lib-class__books">{place(title)}</span>
        </td>
      ))}
      {others && (
        <td className="table__cell lib-class__others">
          <span className="lib-class__books">
            {student.books
              .filter((book) => !inKit.has(book.titleId))
              .map((book) => pill(book, book.code))}
          </span>
        </td>
      )}
    </tr>
  );
});
