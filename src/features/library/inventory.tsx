import './office.css';
import { memo, useCallback, useState } from 'react';
import { Button } from '@heroui/react';
import { CircleHelp, ClipboardCheck, RotateCcw, ScanLine } from 'lucide-react';
import {
  CONDITION_LABELS,
  CONDITIONS,
  type Condition,
  type InventoryRow,
} from '../../../shared/library/library';
import { isInTestYearV1 } from '../../shared/test-year/test-year-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskRingV1,
} from '../../shared/ui/desk-v1';
import { api, useLoad } from './api';
import { Choices, Section } from './find';
import { Scanner, type ScanNote } from './scanner';
import { Tick } from './table';
import { useRowsV1 } from '../../shared/ui/near-screen-v1';
import {
  Choice,
  ConditionPicker,
  CopyLine,
  Done,
  plural,
  Problem,
  StatusChip,
  useAction,
  useConfirm,
  useLibrary,
} from './ui';

type Mark = {
  found: boolean;
  condition: Condition | null;
  /** The state came from "Marcar todos como": the next one chosen there takes its place. */
  all?: boolean;
};
type Marks = Record<number, Mark>;
type Show = 'todos' | 'faltam' | 'achados';

/** A check stays in this browser until finished, so a long shelf can be done in parts. */
const draftKey = (place: string) => `library-inventory${isInTestYearV1 ? '-teste' : ''}:${place}`;
const readDraft = (place: string): Marks => {
  try {
    return JSON.parse(localStorage.getItem(draftKey(place)) ?? '{}') as Marks;
  } catch {
    return {};
  }
};

/** Memoized: a book found by the camera draws only its own line. */
const CheckRow = memo(function CheckRow({
  item,
  mark,
  onMark,
}: Readonly<{
  item: InventoryRow;
  mark?: Mark;
  onMark: (id: number, patch: Partial<Mark>) => void;
}>) {
  const name = <CopyLine title={item.title} code={item.code} />;
  // Known to be missing: the chip says it until the book turns up.
  const missing = item.status === 'sumiu' && !mark?.found;
  if (item.out)
    return (
      <li className="lib-check__row" data-out>
        {name}
        <StatusChip status={item.status} kind="lit" />
      </li>
    );
  return (
    <li className="lib-check__row" data-found={mark?.found || undefined}>
      <Tick
        aria-label={`Achei ${item.code}`}
        isSelected={mark?.found ?? false}
        onChange={(found) => onMark(item.id, { found })}
      >
        {name}
      </Tick>
      {missing && <StatusChip status="sumiu" kind="lit" />}
      <ConditionPicker
        label={`Estado de ${item.code}`}
        value={mark?.condition ?? item.condition}
        onChange={(condition) => onMark(item.id, { condition })}
      />
    </li>
  );
});

function CheckRows({
  items,
  marks,
  onMark,
}: Readonly<{
  items: readonly InventoryRow[];
  marks: Marks;
  onMark: (id: number, patch: Partial<Mark>) => void;
}>) {
  const { drawn, more } = useRowsV1(items);
  if (!items.length) return <DeskEmptyV1 icon={ClipboardCheck}>Nenhum livro.</DeskEmptyV1>;
  return (
    <ul>
      {drawn.map((item) => (
        <CheckRow key={item.id} item={item} mark={marks[item.id]} onMark={onMark} />
      ))}
      {more && <li>{more}</li>}
    </ul>
  );
}

/** The end of a check: the books not found, and which of them are marked as missing. */
function Missing({
  items,
  busy,
  onSave,
  onBack,
}: Readonly<{
  items: readonly InventoryRow[];
  busy: boolean;
  onSave: (missing: number[]) => void;
  onBack: () => void;
}>) {
  // None at first: a check left halfway would mark the whole shelf.
  const [chosen, setChosen] = useState<ReadonlySet<number>>(new Set());
  // One that left the list meanwhile is no longer marked.
  const marked = items.filter((item) => chosen.has(item.id));
  const all = items.length > 0 && marked.length === items.length;
  const { drawn, more } = useRowsV1(items);
  return (
    <DeskCardV1
      icon={CircleHelp}
      tone={items.length ? 'warning' : 'success'}
      title={items.length ? 'Não achados' : 'Todos os livros foram achados'}
      count={items.length || null}
      note={items.length > 0 && 'Os marcados ficam como SUMIU.'}
      actions={
        items.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onPress={() => setChosen(new Set(all ? [] : items.map((item) => item.id)))}
          >
            {all ? 'Desmarcar todos' : 'Marcar todos'}
          </Button>
        )
      }
    >
      {items.length > 0 && (
        <ul>
          {drawn.map((item) => (
            <li key={item.id} className="lib-check__row">
              <Tick
                isSelected={chosen.has(item.id)}
                onChange={(on) =>
                  setChosen((before) => {
                    const next = new Set(before);
                    if (on) next.add(item.id);
                    else next.delete(item.id);
                    return next;
                  })
                }
              >
                <CopyLine title={item.title} code={item.code} />
              </Tick>
            </li>
          ))}
          {more && <li>{more}</li>}
        </ul>
      )}
      <div className="desk-float">
        {items.length > 0 && <strong>{plural(marked.length, 'marcado', 'marcados')}</strong>}
        <div className="desk-actions">
          <Button variant="ghost" onPress={onBack}>
            Voltar à conferência
          </Button>
          <Button
            variant="primary"
            isPending={busy}
            onPress={() => onSave(marked.map((item) => item.id))}
          >
            Salvar inventário
          </Button>
        </div>
      </div>
    </DeskCardV1>
  );
}

const NONE: readonly InventoryRow[] = [];

/** The check of one place: books found by camera or by ticking, and how many are still to find. Its
 * controls are in place while the books are read: nothing jumps when they come. */
function Check({
  place,
  books,
}: Readonly<{ place: string; books: readonly InventoryRow[] | undefined }>) {
  const items = books ?? NONE;
  const [marks, setMarks] = useState(() => readDraft(place));
  const [show, setShow] = useState<Show>('todos');
  const [scanning, setScanning] = useState(false);
  const [ending, setEnding] = useState(false);
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  const update = useCallback(
    (change: (all: Marks) => Marks) =>
      setMarks((all) => {
        const next = change(all);
        try {
          localStorage.setItem(draftKey(place), JSON.stringify(next));
        } catch {
          // Without storage the check still works; it just does not survive a reload.
        }
        return next;
      }),
    [place],
  );
  const mark = useCallback(
    (id: number, patch: Partial<Mark>) =>
      update((all) => ({
        ...all,
        [id]: {
          ...(all[id] ?? { condition: null }),
          found: true,
          ...patch,
          // A state chosen on the row is the row's own.
          ...('condition' in patch ? { all: false } : {}),
        },
      })),
    [update],
  );
  // A book with a reader is neither found nor missing, and one already SUMIU only counts when it
  // turns up.
  const isFound = (item: InventoryRow) => !item.out && (marks[item.id]?.found ?? false);
  const found = items.filter(isFound);
  const missing = items.filter((item) => !item.out && item.status !== 'sumiu' && !isFound(item));
  const expected = found.length + missing.length;
  const shown = { todos: items, faltam: missing, achados: found }[show];
  // The whole column is found in that state, except a state chosen on a row, a book unticked and
  // one that had disappeared.
  const column = (condition: Condition) =>
    update((all) => {
      const next = { ...all };
      for (const item of [...found, ...missing]) {
        const entry = all[item.id];
        if (entry?.found !== false && (!entry?.condition || entry.all))
          next[item.id] = { found: true, condition, all: true };
      }
      return next;
    });
  const read = (code: string): ScanNote => {
    const item = items.find((entry) => entry.code === code);
    if (!item)
      return {
        tone: 'warning',
        text: code.startsWith('LIT-')
          ? `${code} não é deste local.`
          : `${code} é didático: o inventário é só dos literários.`,
      };
    if (item.out)
      return {
        tone: 'warning',
        text:
          item.status === 'perdido'
            ? `${code} está como PERDIDO: marque “Encontrado / reposto”.`
            : `${code} está com um leitor: registre a devolução.`,
      };
    mark(item.id, { found: true });
    return { tone: 'success', text: `${code} · ${item.title}` };
  };
  const save = async (missingIds: number[]) => {
    const gone = plural(missingIds.length, 'livro', 'livros');
    if (missingIds.length && !(await confirm(`Marcar ${gone} como SUMIU?`, undefined, 'Marcar')))
      return;
    const counted = [
      plural(found.length, 'achado', 'achados'),
      missingIds.length > 0 && plural(missingIds.length, 'sumiu', 'sumiram'),
    ];
    const saved = await action.run(
      () =>
        api('inventory', {
          body: {
            // Every one found: someone else may have marked it as SUMIU meanwhile.
            found: found.map((item) => ({
              id: item.id,
              condition: marks[item.id]?.condition ?? null,
            })),
            missing: missingIds,
          },
        }),
      `Inventário salvo: ${counted.filter(Boolean).join(', ')}.`,
    );
    if (!saved) return;
    update(() => ({}));
    setEnding(false);
  };
  return (
    <>
      <Choices>
        <DeskGroupV1>
          <div className="lib-progress">
            <DeskRingV1
              parts={[
                { id: 'found', label: 'Achados', tone: 'success', value: found.length },
                { id: 'missing', label: 'Faltam', tone: 'neutral', value: missing.length },
              ]}
            >
              <strong>
                {books ? `${Math.floor((found.length / Math.max(expected, 1)) * 100)}%` : '—'}
              </strong>
            </DeskRingV1>
            {books && (
              <p>
                <strong>{found.length.toLocaleString('pt-BR')}</strong> de{' '}
                {plural(expected, 'livro', 'livros')}
              </p>
            )}
          </div>
          <Button
            variant="primary"
            fullWidth
            isDisabled={!items.length || ending}
            onPress={() => setScanning(true)}
          >
            <ScanLine className="size-4" /> Conferir com a câmera
          </Button>
        </DeskGroupV1>
        {!ending && (
          <>
            <DeskGroupV1 columns={3}>
              <DeskChoiceV1<Show>
                label="Mostrar"
                value={show}
                onChange={setShow}
                items={[
                  { id: 'todos', label: 'Todos' },
                  { id: 'faltam', label: 'Faltam' },
                  { id: 'achados', label: 'Achados' },
                ]}
              />
            </DeskGroupV1>
            <DeskGroupV1 label="Marcar todos como">
              <div className="lib-states">
                {CONDITIONS.map((condition) => (
                  <Button
                    key={condition}
                    size="sm"
                    variant="secondary"
                    isDisabled={!expected}
                    onPress={() => column(condition)}
                  >
                    {CONDITION_LABELS[condition]}
                  </Button>
                ))}
              </div>
            </DeskGroupV1>
            <DeskGroupV1>
              <Button
                variant="primary"
                fullWidth
                isDisabled={!expected}
                onPress={() => setEnding(true)}
              >
                <ClipboardCheck className="size-4" /> Concluir
              </Button>
              <Button
                size="sm"
                variant="ghost"
                fullWidth
                isDisabled={!books || Object.keys(marks).length === 0}
                onPress={async () => {
                  if (
                    await confirm(
                      'Apagar esta conferência?',
                      `${plural(found.length, 'livro achado', 'livros achados')} até aqui.`,
                      'Apagar',
                    )
                  )
                    update(() => ({}));
                }}
              >
                <RotateCcw className="size-4" /> Recomeçar
              </Button>
            </DeskGroupV1>
          </>
        )}
      </Choices>
      <Problem message={action.problem} />
      <Done message={action.done} />
      {ending ? (
        <Missing
          items={missing}
          busy={action.busy}
          onSave={(ids) => void save(ids)}
          onBack={() => setEnding(false)}
        />
      ) : (
        <DeskCardV1
          icon={ClipboardCheck}
          title="Livros do local"
          count={books && shown.length}
          reading={!books}
        >
          {books ? (
            <CheckRows key={show} items={shown} marks={marks} onMark={mark} />
          ) : (
            <DeskLinesSkeletonV1 lines={12} />
          )}
        </DeskCardV1>
      )}
      <Scanner
        open={scanning}
        onClose={() => setScanning(false)}
        title="Conferir com a câmera"
        onCode={read}
      />
      {dialog}
    </>
  );
}

/** Inventário: choose the place, find its books, save (spec §8). */
export function InventorySection() {
  const { lists, version } = useLibrary();
  const [place, setPlace] = useState<string | null>(null);
  const { data, error, held } = useLoad<InventoryRow[]>(
    `inventory${place ? '?place=' + place : ''}`,
    version,
    true,
  );
  const key = place ?? 'all';
  // Never the books of the place before: a mark would go to the wrong check.
  const books = held ? undefined : data;
  return (
    <Section
      icon={ClipboardCheck}
      title="Inventário"
      note="Literários"
      choices={
        <DeskGroupV1>
          <Choice
            label="Onde conferir"
            items={lists.places}
            value={place}
            empty="Todo o acervo"
            onChange={setPlace}
          />
        </DeskGroupV1>
      }
    >
      <Problem message={error} retry />
      {(books || !error) && <Check key={key} place={key} books={books} />}
    </Section>
  );
}
