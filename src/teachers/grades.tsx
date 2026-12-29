import { Button } from '@heroui/react';
import { ArrowLeft, ArrowRight, Delete, LayoutList } from 'lucide-react';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import {
  isMissing,
  markOf,
  pointsText,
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

/** A grade as the school writes it (6,0) and, while it is typed, as it is typed (6): there is no comma
 * nor zero to erase, and the first key takes the place of what was there. Enter and the arrows go to
 * the next field of the same column (`data-mark-column`), when the page has more than one. */
export function MarkField({
  student,
  mark,
  absent,
  max: worth,
  locked = false,
  onMark,
}: Readonly<{
  student: Pick<Student, 'id' | 'name'>;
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
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && read(draft, max) === undefined;
  const move = (event: KeyboardEvent<HTMLInputElement>) => {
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
        className="tp-field"
        readOnly={locked || worth === null}
        inputMode="decimal"
        enterKeyHint="go"
        autoComplete="off"
        aria-label={`Nota de ${student.name}`}
        aria-invalid={invalid}
        data-state={mark === 'NF' && absent ? 'typed' : stateOf(mark)}
        title={worth === null ? 'Diga antes quanto a atividade vale' : undefined}
        value={draft ?? written(mark, absent)}
        onFocus={(event) => {
          const input = event.currentTarget;
          if (typeof mark === 'number' && draft === null && !input.readOnly)
            flushSync(() => setDraft(typedText(mark)));
          input.select();
        }}
        onKeyDown={move}
        onChange={(event) => {
          if (/n/iu.test(event.target.value)) {
            setDraft(null);
            onMark(student.id, 'NF');
            return;
          }
          const text = withComma(event.target.value.replace('.', ',').replace(/[^\d,]/gu, ''), max);
          setDraft(text);
          const value = read(text, max);
          if (value !== undefined) onMark(student.id, value);
        }}
        onBlur={() => !invalid && setDraft(null)}
      />
      {invalid ? (
        <small className="tp-most" role="alert">
          até {pointsText(max)}
        </small>
      ) : null}
    </>
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'apagar'] as const;

/** On the phone one student at a time, with a keypad under the thumb. */
export function GradesPhone({
  students,
  term,
  part,
  saving,
  onPart,
  onMark,
  onBack,
}: Readonly<{
  students: Student[];
  term: ClassTerm;
  part: Part;
  /** Whether what was typed is saved. */
  saving: ReactNode;
  onPart: (part: string) => void;
  onMark: SetOne;
  onBack: () => void;
}>) {
  const max = part.max ?? 0;
  const chosen = part.id;
  const [listing, setListing] = useState(false);
  const firstOpen = () =>
    Math.max(
      0,
      students.findIndex((student) => isMissing(student, part)),
    );
  const [at, setAt] = useState(firstOpen);
  const [draft, setDraft] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const student = students[at]!;
  const mark = markOf(student, chosen);
  const text = draft ?? written(mark);
  const typed = students.filter((item) => !isMissing(item, part)).length;
  const invalid = draft !== null && read(draft, max) === undefined;

  const move = (to: number) => {
    if (!students[to]) return;
    setDraft(null);
    setAt(to);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      card.current?.animate(
        [{ transform: `translateX(${to > at ? 40 : -40}px)`, opacity: 0 }, {}],
        { duration: 260, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
  };
  const press = (key: (typeof KEYS)[number]) => {
    const kept = typeof mark === 'number' ? typedText(mark) : '';
    // A digit takes the place of the grade that was there; the comma goes on with it.
    const before = draft ?? (/\d/u.test(key) ? '' : kept);
    let next = withComma(`${before}${key}`.slice(0, 5), max);
    if (key === 'apagar') next = before.slice(0, -1);
    else if (key === ',' && (before.includes(',') || !before)) next = before;
    setDraft(next);
    const value = read(next, max);
    if (value !== undefined) onMark(student.id, value);
  };

  return (
    <div className="tp-one">
      <header>
        <Button isIconOnly variant="ghost" aria-label="Voltar" onPress={onBack}>
          <ArrowLeft size={20} />
        </Button>
        <Choices
          label="Avaliação"
          className="tp-choices--even"
          options={term.parts}
          value={chosen}
          onChange={onPart}
        />
        <Button
          isIconOnly
          variant={listing ? 'primary' : 'ghost'}
          aria-label="Ver a lista"
          aria-pressed={listing}
          onPress={() => setListing(!listing)}
        >
          <LayoutList size={20} />
        </Button>
      </header>
      <p className="tp-one__progress">
        <i style={{ '--share': typed / students.length } as object} />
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
                  move(index);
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
        <>
          <div className="tp-one__card" ref={card}>
            <header>
              <Face student={student} size="lg" />
              <div>
                <h1>{student.name}</h1>
                <p>Número {student.number}</p>
              </div>
            </header>
            <div>
              <output data-empty={!text} data-invalid={invalid} data-word={text === 'Não fez'}>
                {text}
              </output>
              <small>
                {invalid ? 'Passou do máximo: ' : 'Vale '}
                {pointsText(max)}
              </small>
            </div>
          </div>
          <div className="tp-one__keys">
            {KEYS.map((key) => (
              <button
                key={key}
                type="button"
                aria-label={key === 'apagar' ? 'Apagar' : key}
                onClick={() => press(key)}
              >
                {key === 'apagar' ? <Delete size={24} /> : key}
              </button>
            ))}
          </div>
          <footer>
            <Button
              size="lg"
              variant="secondary"
              aria-label="Aluno anterior"
              isIconOnly
              isDisabled={at === 0}
              onPress={() => move(at - 1)}
            >
              <ArrowLeft size={20} />
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onPress={() => {
                setDraft(null);
                onMark(student.id, 'NF');
              }}
            >
              Não fez
            </Button>
            <Button size="lg" isDisabled={at === students.length - 1} onPress={() => move(at + 1)}>
              Próximo <ArrowRight size={20} aria-hidden="true" />
            </Button>
          </footer>
        </>
      )}
    </div>
  );
}
