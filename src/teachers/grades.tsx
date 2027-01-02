import { Button } from '@heroui/react';
import { ArrowLeft, ArrowRight, Delete, LayoutList } from 'lucide-react';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { flushSync } from 'react-dom';
import { Answered, AnsweredOnCard, useAsked } from './home/answered';
import { FINGER } from './home/device';
import { VersionsButton } from './home/history';
import { keyOf, type Place, type Value } from './home/keeper';
import { inBlocks, parallelOf } from './home/standing';
import {
  isMissing,
  markOf,
  pointsText,
  shortName,
  typedText,
  type ClassTerm,
  type Mark,
  type Part,
  type Student,
} from './school';
import { Choices, Face } from './ui';

type SetOne = (student: string, value: Mark) => void;

function written(mark: Mark, absent = 'Não fez'): string {
  if (mark === null) return '';
  return mark === 'NF' ? absent : pointsText(mark);
}
const STEPS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, Enter: 1 };
/** An iPhone's numbers have no Enter: the arrows over them go through the fields in this order, down one
 * column and then the next. More than the lines a class has. */
const LINES = 1000;
const stateOf = (mark: Mark) => {
  if (mark === null) return 'empty';
  return mark === 'NF' ? 'absent' : 'typed';
};
/** "75" where the most is 8,5 can only be 7,5: the comma goes in by itself. Not in what ends in a zero,
 * which nobody has to type: a "10" there is a ten too many, never 1,0. */
const withComma = (text: string, max: number) =>
  /^[1-9]\d?[1-9]$/u.test(text) && Number(text) > max
    ? `${text.slice(0, -1)},${text.at(-1)}`
    : text;
/** The grade a text stands for; undefined while it is not one. Two decimals at most. */
const read = (text: string, max: number): Mark | undefined => {
  if (!text) return null;
  if (!/^\d+(,\d{0,2})?$/u.test(text)) return undefined;
  const value = Number(text.replace(',', '.'));
  return value <= max ? value : undefined;
};

/** What is typed for who did not do it: the N of a computer or, from the numbers of a phone, which not always have it,
 * any sign that is not of a grade or two commas in a row, the only thing besides digits on an iPhone. With a digit
 * before it a sign is a slip, and the grade stays. */
const NOT_DONE = /n|^(?:[,.]{2}|[^\p{L}\p{N}\s,.]+)$/iu;
/** What takes the place of the grade as the first key; one comma may be to go on with it. */
const FIRST_KEY = /^(?:[^\p{L}\s,.]|[,.]{2})$/u;
const COMMA = /^[,.]$/u;

/** What may be pasted: one grade, or the word of who did not do it. The browser would join the lines of a
 * column into a grade nobody typed, the 7 and the 8 into a 7,8. */
const ONE_GRADE = /^(?:\d+(?:[.,]\d{1,2})?|nf|n\/?c|n[ãa]o fez)$/iu;

/** What is being typed, the grade that was there and the one it gives now. What is not a grade never
 * leaves a piece of itself behind, the 2 of a 20 where the most is 8,5: until it is one, the grade from
 * before stays. */
type Draft = { text: string; before: Mark; now: Mark };
const typedAs = (text: string, draft: Draft | null, mark: Mark, max: number): Draft => {
  const before = draft?.now === mark ? draft.before : mark;
  const value = read(text, max);
  return { text, before, now: value === undefined ? before : value };
};
/** With another grade in its place, one that came from somewhere else, nothing is being typed any more:
 * what is seen is always what is there. But one that did not go in stays as it is being typed, under its
 * question (`asked`): the ,5 of a 4,5 still goes after the 4. */
const stillTyped = (draft: Draft | null, mark: Mark, asked: Value | undefined) =>
  draft && (draft.now === mark || draft.now === asked) ? draft : null;

/** A finger takes this long between the two digits of a grade: the second one of what was being typed is
 * not the first of another. */
const LAST_KEY_MS = 700;

/** A grade as the school writes it (6,0) and, while it is typed, as it is typed (6): there is no comma
 * nor zero to erase, and the first key takes the place of what was there. Enter and the arrows go to
 * the next field of the same column (`data-mark-column`), when the page has more than one. */
export function MarkField({
  student,
  at,
  place,
  mark,
  absent,
  max: worth,
  locked = false,
  of,
  onMark,
}: Readonly<{
  student: Pick<Student, 'id' | 'name'>;
  /** The assessment, where no head of a column says it to who hears the page. */
  of?: string;
  /** Where it is in a table of grades. */
  at?: { column: number; line: number };
  /** Where the grade is; nothing for one that is not of the school yet. */
  place?: Place;
  mark: Mark;
  /** What it says of who did not do it, as short as a grade; "Não fez" without it. */
  absent?: string;
  /** Null for an activity the school left ready without saying what it is worth. */
  max: number | null;
  /** The trimester does not take grades now. */
  locked?: boolean;
  onMark: SetOne;
}>) {
  const max = worth ?? 0;
  const [last, setLast] = useState<Draft | null>(null);
  /** What was pasted is not a grade. */
  const [isOther, setOther] = useState(false);
  const draft = stillTyped(last, mark, useAsked(place));
  const invalid = draft !== null && read(draft.text, max) === undefined;
  const shown = draft?.text ?? written(mark, absent);
  const field = useRef<HTMLInputElement>(null);
  /** Just entered: the first key takes the place of the grade even where the browser does not leave it
   * selected. */
  const isFresh = useRef(false);
  /** The first key was a comma, after the grade that was there: with another one, they did not do it. */
  const isComma = useRef(false);
  /** The last grade given here: any other came from somewhere else. */
  const given = useRef<Mark | undefined>(undefined);
  const give = (value: Mark) => {
    given.current = value;
    onMark(student.id, value);
  };
  /** When another one came into its place with the field open. */
  const changedAt = useRef(-LAST_KEY_MS);
  useLayoutEffect(() => {
    if (draft !== null || document.activeElement !== field.current) return;
    if (mark !== given.current) changedAt.current = performance.now();
    isFresh.current = true;
    field.current!.select();
  }, [mark]);
  const write = (text: string) => {
    const next = typedAs(text, draft, mark, max);
    setLast(next);
    give(next.now);
  };
  let wrong = isOther ? 'cole uma nota só' : null;
  if (invalid) wrong = `até ${pointsText(max)}`;
  const move = (event: KeyboardEvent<HTMLInputElement>) => {
    if (/^(?:ArrowLeft|ArrowRight|Home|End)$/u.test(event.key)) isFresh.current = false;
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const column =
      event.currentTarget.closest<HTMLElement>('[data-mark-column]')?.dataset.markColumn;
    const scope = column ? `[data-mark-column="${column}"] ` : '';
    const fields = [...document.querySelectorAll<HTMLInputElement>(`${scope}.tp-field`)];
    fields[fields.indexOf(event.currentTarget) + step]?.focus();
  };
  return (
    <>
      <input
        ref={field}
        className="tp-field"
        tabIndex={at && FINGER.matches ? at.column * LINES + at.line + 1 : undefined}
        readOnly={locked || worth === null}
        inputMode="decimal"
        enterKeyHint="go"
        autoComplete="off"
        aria-label={of ? `${of}, nota de ${student.name}` : `Nota de ${student.name}`}
        aria-invalid={invalid}
        data-grade={place && keyOf(place)}
        data-state={mark === 'NF' && absent ? 'typed' : stateOf(mark)}
        title={worth === null ? 'Diga antes quanto a atividade vale' : undefined}
        value={shown}
        onFocus={(event) => {
          const input = event.currentTarget;
          if (typeof mark === 'number' && draft === null && !input.readOnly)
            flushSync(() => setLast({ text: typedText(mark), before: mark, now: mark }));
          input.select();
          isFresh.current = true;
        }}
        // Touched again, it is to go on from where the finger is.
        onPointerDown={({ currentTarget }) => {
          if (currentTarget === document.activeElement) isFresh.current = false;
        }}
        onKeyDown={move}
        onPaste={(event) => {
          const isOne = ONE_GRADE.test(event.clipboardData.getData('text/plain').trim());
          if (!isOne) event.preventDefault();
          setOther(!isOne);
        }}
        onDrop={(event) => event.preventDefault()}
        // The same digit over itself changes nothing, and no `onChange` comes; but it was typed: the 5 of a
        // 7,5 over a 7 goes after it.
        onInput={({ currentTarget }) => {
          if (currentTarget.value === shown) isFresh.current = false;
        }}
        onChange={({ target, nativeEvent }) => {
          setOther(false);
          if (performance.now() - changedAt.current < LAST_KEY_MS) {
            setTimeout(() => target.select());
            return;
          }
          const isWhole = (nativeEvent as InputEvent).inputType === 'insertFromPaste';
          const added = target.value.startsWith(shown) ? target.value.slice(shown.length) : '';
          const isSecond = isComma.current && COMMA.test(added);
          const value =
            isSecond || (isFresh.current && FIRST_KEY.test(added)) ? added : target.value;
          isComma.current = isFresh.current && COMMA.test(added);
          isFresh.current = false;
          const typed = value.replace('.', ',').replace(/[^\d,]/gu, '');
          // What is pasted came as it is: a 12 is a twelve too many, never 1,2.
          const text = isWhole ? typed : withComma(typed, max);
          if (mark === 'NF' && draft === null) {
            // Over the word, a digit takes its place and erasing a letter erases it whole.
            const isErased = !value || value.length === written(mark, absent).length - 1;
            if (text || isErased) write(text);
          } else if (isSecond || NOT_DONE.test(value)) {
            setLast(null);
            give('NF');
          } else write(text);
        }}
        onBlur={() => {
          setOther(false);
          if (!invalid) setLast(null);
        }}
      />
      {wrong ? (
        <small className="tp-most" role="alert">
          {wrong}
        </small>
      ) : null}
      {place && !wrong ? <Answered place={place} /> : null}
    </>
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'apagar'] as const;

/** On the phone one student at a time, with a keypad under the thumb. The assessment is the one the
 * teacher chose and the student is known by who they are, not by their place in the class: neither
 * changes but by the teacher's own hand. */
export function GradesPhone({
  group,
  students,
  term,
  part,
  saving,
  onPart,
  onMark,
  onVersions,
  onBack,
}: Readonly<{
  /** The class, by its id. */
  group: string;
  students: Student[];
  term: ClassTerm;
  part: Part;
  /** Whether what was typed is saved. */
  saving: ReactNode;
  onPart: (part: string) => void;
  onMark: SetOne;
  /** What a grade was before, and who changed it. */
  onVersions: (student: Student, part: Part) => void;
  onBack: () => void;
}>) {
  const { id: chosen, max } = part;
  const parallel = part.kind === 'paralela' ? part : parallelOf(students, term);
  const [who, setWho] = useState(
    () => (students.find((student) => isMissing(student, part)) ?? students[0])?.id,
  );
  const [last, setLast] = useState<Draft | null>(null);
  const [isListing, setListing] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  const at = students.findIndex(({ id }) => id === who);
  const student = students[at];
  const asked = useAsked(who === undefined ? who : { group, part: chosen, student: who });
  const draft = student ? stillTyped(last, markOf(student, chosen), asked) : null;
  const typed = students.filter((item) => !isMissing(item, part)).length;
  const isInvalid = draft !== null && max !== null && read(draft.text, max) === undefined;
  // Whoever was here left the class meanwhile: the teacher says who is next.
  const listing = isListing || !student;
  // The phone's Back comes as an Escape (`data-back-layer`); one for a window over this page stays there.
  useEffect(() => {
    const close = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onBack();
    };
    addEventListener('keydown', close);
    return () => removeEventListener('keydown', close);
  });

  const goTo = (to: number) => {
    const next = students[to];
    if (!next) return;
    setLast(null);
    setWho(next.id);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      card.current?.animate(
        [{ transform: `translateX(${to > at ? 40 : -40}px)`, opacity: 0 }, {}],
        { duration: 260, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
  };

  return (
    <div className="tp-one" data-back-layer>
      <header>
        <Button isIconOnly variant="ghost" aria-label="Voltar" onPress={onBack}>
          <ArrowLeft size={20} />
        </Button>
        <Choices
          label="Avaliação"
          className="tp-choices--even"
          options={inBlocks({ ...term, parallel }).map((one) => ({
            id: one.id,
            name: shortName(one),
          }))}
          value={chosen}
          onChange={onPart}
        />
        <Button
          isIconOnly
          variant={listing ? 'primary' : 'ghost'}
          aria-label="Ver a lista"
          aria-pressed={listing}
          isDisabled={isInvalid || !student}
          onPress={() => setListing(!listing)}
        >
          <LayoutList size={20} />
        </Button>
      </header>
      <p className="tp-one__progress">
        <i style={{ '--share': typed / Math.max(1, students.length) } as object} />
        <span>
          {typed} de {students.length} lançadas
        </span>
        {saving}
      </p>

      {listing ? (
        <ul className="tp-one__list">
          {students.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  goTo(index);
                  setListing(false);
                }}
              >
                <Face student={item} size="sm" />
                <span>{item.name}</span>
                <b data-empty={markOf(item, chosen) === null}>
                  {written(markOf(item, chosen)) || 'Lançar'}
                </b>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Keypad
          card={card}
          student={student}
          mark={markOf(student, chosen)}
          part={part}
          draft={draft}
          isInvalid={isInvalid}
          onDraft={setLast}
          onMark={onMark}
          onVersions={() => onVersions(student, part)}
          answered={
            <AnsweredOnCard
              place={{ group, part: chosen, student: student.id }}
              students={students}
            />
          }
        >
          <Button
            size="lg"
            variant="secondary"
            aria-label="Aluno anterior"
            isIconOnly
            isDisabled={at === 0 || isInvalid}
            onPress={() => goTo(at - 1)}
          >
            <ArrowLeft size={20} />
          </Button>
          <Button
            size="lg"
            variant="secondary"
            isDisabled={max === null}
            onPress={() => {
              setLast(null);
              onMark(student.id, 'NF');
            }}
          >
            Não fez
          </Button>
          <Button
            size="lg"
            isDisabled={at === students.length - 1 || isInvalid}
            onPress={() => goTo(at + 1)}
          >
            Próximo <ArrowRight size={20} aria-hidden="true" />
          </Button>
        </Keypad>
      )}
    </div>
  );
}

/** One student and the keys. What is pressed is of whoever is on the card. */
function Keypad({
  card,
  student,
  mark,
  part: { name, max },
  draft,
  isInvalid,
  onDraft,
  onMark,
  onVersions,
  answered,
  children,
}: Readonly<{
  card: RefObject<HTMLDivElement | null>;
  student: Student;
  mark: Mark;
  part: Part;
  draft: Draft | null;
  isInvalid: boolean;
  onDraft: (draft: Draft) => void;
  onMark: SetOne;
  onVersions: () => void;
  /** What the school answered of this grade, or of the one before. */
  answered: ReactNode;
  children: ReactNode;
}>) {
  const text = draft?.text ?? written(mark);
  const press = (key: (typeof KEYS)[number]) => {
    if (max === null) return;
    const kept = typeof mark === 'number' ? typedText(mark) : '';
    // A digit takes the place of the grade that was there; the comma goes on with it.
    const now = draft?.text ?? (/\d/u.test(key) ? '' : kept);
    if (key === ',' && (now.includes(',') || !now)) return;
    const next = key === 'apagar' ? now.slice(0, -1) : withComma(`${now}${key}`.slice(0, 5), max);
    const typed = typedAs(next, draft, mark, max);
    onDraft(typed);
    onMark(student.id, typed.now);
  };
  let worth = `${name}: diga antes, na tabela, quanto vale`;
  if (max !== null)
    worth = `${name}, ${isInvalid ? 'passou do máximo:' : 'vale'} ${pointsText(max)}`;
  return (
    <>
      <div className="tp-one__card" ref={card}>
        <header>
          <Face student={student} size="lg" />
          <div>
            <h1>{student.name}</h1>
            <p>Número {student.number}</p>
          </div>
          <VersionsButton name={name} onPress={onVersions} />
        </header>
        <div>
          <output data-empty={!text} data-invalid={isInvalid} data-word={text === 'Não fez'}>
            {text}
          </output>
          <small role={isInvalid ? 'alert' : undefined}>{worth}</small>
        </div>
        {answered}
      </div>
      <div className="tp-one__keys">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={key === 'apagar' ? 'Apagar' : key}
            disabled={max === null}
            onClick={() => press(key)}
          >
            {key === 'apagar' ? <Delete size={24} /> : key}
          </button>
        ))}
      </div>
      <footer>{children}</footer>
    </>
  );
}
