import { Button, Kbd } from '@heroui/react';
import { ArrowLeft, ArrowRight, Check, Delete, LayoutList } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import type { Go, Grades } from './portal';
import {
  classOf,
  decimal,
  MARKS,
  total,
  type Mark,
  type MarkId,
  type Student,
  type Term,
} from './sample-data';
import { SUBJECTS } from './subjects';
import { Choices, ClosedTerm, Face, markOptions, Ring } from './ui';

type PageProps = Readonly<{
  id: string;
  term: Term;
  mark: MarkId;
  grades: Grades;
  go: Go;
  onMarkId: (mark: MarkId) => void;
  onMark: (student: string, value: Mark) => void;
}>;

const written = (mark: Mark) =>
  mark === null ? '' : mark === 'NF' ? 'Não fez' : mark.toLocaleString('pt-BR');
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
}: Readonly<{ student: Student; mark: Mark; max: number; onMark: PageProps['onMark'] }>) {
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && read(draft, max) === undefined;
  const move = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = event.key === 'ArrowUp' ? -1 : ['Enter', 'ArrowDown'].includes(event.key) ? 1 : 0;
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
      data-state={mark === 'NF' ? 'absent' : mark === null ? 'empty' : 'typed'}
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

/** Eight steps from nothing to the full mark, and how many students are on each. */
const STEPS = 8;
function Spread({
  students,
  mark,
  max,
}: Readonly<{ students: Student[]; mark: MarkId; max: number }>) {
  const typed = students.map((student) => student.marks[mark]).filter((value) => value !== null);
  const bins = Array.from({ length: STEPS }, () => 0);
  for (const value of typed)
    bins[Math.min(STEPS - 1, Math.floor(((value === 'NF' ? 0 : value) / max) * STEPS))]! += 1;
  const top = Math.max(1, ...bins);
  const average =
    typed.reduce<number>((sum, value) => sum + (value === 'NF' ? 0 : value), 0) /
    (typed.length || 1);
  const edge = (step: number) => decimal((step / STEPS) * max);
  return (
    <section className="tp-win tp-spread">
      <header className="tp-win__head">
        <h2>Como a turma foi</h2>
      </header>
      <p className="tp-spread__average">
        <strong>{typed.length ? decimal(average) : '–'}</strong> de média, valendo{' '}
        {max.toLocaleString('pt-BR')}
      </p>
      <ul>
        {bins.map((count, step) => (
          <li
            key={step}
            data-count={count || undefined}
            style={{ '--share': count / top } as object}
            title={`De ${edge(step)} a ${edge(step + 1)}: ${count}`}
          >
            <span className="sr-only">
              De {edge(step)} a {edge(step + 1)}: {count}
            </span>
          </li>
        ))}
      </ul>
      <p className="tp-spread__axis" aria-hidden="true">
        <span>0</span>
        <span>{max.toLocaleString('pt-BR')}</span>
      </p>
    </section>
  );
}

export function GradesDesk({ id, term, mark, grades, go, onMarkId, onMark }: PageProps) {
  const group = classOf(id);
  const students = grades[group.id]!;
  const chosen = MARKS.find((item) => item.id === mark)!;
  const typed = students.filter((student) => student.marks[mark] !== null).length;
  const head = (
    <header className="tp-page__head">
      <h1>
        Notas <span>{group.label}</span>
      </h1>
      {term.week ? (
        <Choices
          label="Avaliação"
          options={markOptions}
          value={mark}
          onChange={(next) => onMarkId(next as MarkId)}
        />
      ) : null}
    </header>
  );
  if (!term.week)
    return (
      <div className="tp-page">
        {head}
        <section className="tp-win">
          <ClosedTerm term={term} />
        </section>
      </div>
    );
  return (
    <div className="tp-page tp-grades">
      {head}
      <section className="tp-win tp-sheet">
        <table>
          <thead>
            <tr>
              <th scope="col">
                {group.label}, {SUBJECTS[group.subject].name}
              </th>
              {MARKS.map((item) => (
                <th key={item.id} scope="col" data-on={item.id === mark}>
                  {item.name}
                  <small>{item.max.toLocaleString('pt-BR')}</small>
                </th>
              ))}
              <th scope="col">
                Total <small>{term.max}</small>
              </th>
            </tr>
          </thead>
          <tbody key={`${group.id}-${mark}`}>
            {students.map((student) => {
              const sum = total(student.marks);
              return (
                <tr key={student.id}>
                  <th scope="row">
                    <i>{student.number}</i>
                    <Face name={student.name} tint={student.number} size="sm" />
                    <button type="button" onClick={() => go(`aluno/${group.id}/${student.id}`)}>
                      {student.name}
                    </button>
                  </th>
                  {MARKS.map((item) => (
                    <td key={item.id} data-on={item.id === mark}>
                      {item.id === mark ? (
                        <MarkField
                          student={student}
                          mark={student.marks[mark]}
                          max={item.max}
                          onMark={onMark}
                        />
                      ) : (
                        <span data-empty={student.marks[item.id] === null}>
                          {written(student.marks[item.id]) || '–'}
                        </span>
                      )}
                    </td>
                  ))}
                  <td>
                    <b data-ok={(sum ?? 0) >= term.min}>{sum === null ? '–' : decimal(sum)}</b>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <aside>
        <section className="tp-win tp-left">
          <Ring value={typed} of={students.length} size={72}>
            {typed === students.length ? <Check aria-hidden="true" /> : students.length - typed}
          </Ring>
          <p>
            <strong>
              {typed === students.length
                ? 'Tudo lançado'
                : students.length - typed === 1
                  ? 'Falta 1 aluno'
                  : `Faltam ${students.length - typed} alunos`}
            </strong>
            <span>Cada nota é salva na hora.</span>
          </p>
        </section>
        <Spread students={students} mark={mark} max={chosen.max} />
        <section className="tp-keys">
          <p>
            <Kbd>Enter</Kbd> desce para o próximo
          </p>
          <p>
            <Kbd>N</Kbd> marca “Não fez”
          </p>
          <p>
            <Kbd>75</Kbd> vira 7,5 sozinho
          </p>
        </section>
      </aside>
    </div>
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'apagar'] as const;

/** On the phone one student at a time, with a keypad under the thumb. */
export function GradesPhone({
  id,
  term,
  mark: chosen,
  grades,
  onMarkId,
  onMark,
  onBack = () => history.back(),
}: PageProps & Readonly<{ onBack?: () => void }>) {
  const group = classOf(id);
  const students = grades[group.id]!;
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
    const next =
      key === 'apagar'
        ? before.slice(0, -1)
        : key === ',' && (before.includes(',') || !before)
          ? before
          : withComma(`${before}${key}`.slice(0, 5), max);
    setDraft(next);
    const value = read(next, max);
    if (value !== undefined) onMark(student.id, value);
  };

  if (!term.week)
    return (
      <div className="tp-one">
        <ClosedTerm term={term} />
      </div>
    );
  return (
    <div className="tp-one">
      <header>
        <Button isIconOnly variant="ghost" aria-label="Voltar" onPress={onBack}>
          <ArrowLeft size={20} />
        </Button>
        <Choices
          label="Avaliação"
          className="tp-choices--even"
          options={markOptions}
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
