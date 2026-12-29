import { Button } from '@heroui/react';
import { ArrowLeft, ArrowRight, Delete, LayoutList } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { MARKS, type Mark, type MarkId, type Student } from './sample-data';
import { Choices, Face } from './ui';

type SetOne = (student: string, value: Mark) => void;

function written(mark: Mark): string {
  if (mark === null) return '';
  return mark === 'NF' ? 'Não fez' : mark.toLocaleString('pt-BR');
}
const STEPS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, Enter: 1 };
const STATES = { string: 'absent', object: 'empty', number: 'typed' } as const;
const stateOf = (mark: Mark) => STATES[typeof mark as keyof typeof STATES];
/** "75" where the most is 8,5 can only be 7,5: the comma goes in by itself. */
const withComma = (text: string, max: number) =>
  /^\d{2,3}$/u.test(text) && Number(text) > max ? `${text.slice(0, -1)},${text.at(-1)}` : text;
/** The grade a text stands for; undefined while it is not one. */
const read = (text: string, max: number): Mark | undefined => {
  if (!text) return null;
  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) && value >= 0 && value <= max ? value : undefined;
};

/** Enter and the arrows go to the next field of the same column (`data-mark-column`), when the page
 * has more than one. */
export function MarkField({
  student,
  mark,
  max,
  onMark,
}: Readonly<{ student: Student; mark: Mark; max: number; onMark: SetOne }>) {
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
    <input
      className="tp-field"
      inputMode="decimal"
      autoComplete="off"
      aria-label={`Nota de ${student.name}`}
      aria-invalid={invalid}
      data-state={stateOf(mark)}
      title={invalid ? `Vale no máximo ${max.toLocaleString('pt-BR')}` : undefined}
      value={draft ?? written(mark)}
      onFocus={(event) => event.currentTarget.select()}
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
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'apagar'] as const;

/** On the phone one student at a time, with a keypad under the thumb. */
export function GradesPhone({
  students,
  mark: chosen,
  onMarkId,
  onMark,
  onBack,
}: Readonly<{
  students: Student[];
  mark: MarkId;
  onMarkId: (mark: MarkId) => void;
  onMark: SetOne;
  onBack: () => void;
}>) {
  const { max } = MARKS.find((mark) => mark.id === chosen)!;
  const [listing, setListing] = useState(false);
  const firstOpen = () =>
    Math.max(
      0,
      students.findIndex((student) => student.marks[chosen] === null),
    );
  const [at, setAt] = useState(firstOpen);
  const [draft, setDraft] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const student = students[at]!;
  const mark = student.marks[chosen];
  const text = draft ?? written(mark);
  const typed = students.filter((item) => item.marks[chosen] !== null).length;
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
    const before = mark === 'NF' && draft === null ? '' : text;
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
          options={MARKS}
          value={chosen}
          onChange={(next) => onMarkId(next as MarkId)}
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
                <Face name={item.name} tint={item.number} size="sm" />
                <span>{item.name}</span>
                <b data-empty={item.marks[chosen] === null}>
                  {written(item.marks[chosen]) || 'Lançar'}
                </b>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div className="tp-one__card" ref={card}>
            <header>
              <Face name={student.name} tint={student.number} size="lg" />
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
                {max.toLocaleString('pt-BR')}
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
