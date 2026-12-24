import './office.css';
import { memo, useCallback, useState } from 'react';
import { Button, Checkbox } from '@heroui/react';
import { CircleHelp, ClipboardCheck, RotateCcw, ScanLine } from 'lucide-react';
import {
  CONDITION_LABELS,
  CONDITIONS,
  type Condition,
  type InventoryRow,
} from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskRingV1,
} from '../../shared/ui/desk-v1';
import { api, useLoad } from './api';
import { Choices, Section } from './find';
import { Scanner, type ScanNote } from './scanner';
import { useRows } from './table';
import {
  Choice,
  ConditionPicker,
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
const draftKey = (place: string) => `library-inventory:${place}`;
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
  const name = (
    <DeskPersonV1 name={item.title} note={<span className="lib-code">{item.code}</span>} />
  );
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
      <Checkbox
        aria-label={`Achei ${item.code}`}
        isSelected={mark?.found ?? false}
        onChange={(found) => onMark(item.id, { found })}
      >
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          {name}
        </Checkbox.Content>
      </Checkbox>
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
  const { drawn, more } = useRows(items);
  if (!items.length) return <DeskEmptyV1 icon={ClipboardCheck}>Nenhum livro.</DeskEmptyV1>;
  return (
    <ul className="lib-check">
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
  const all = items.length > 0 && chosen.size === items.length;
  const { drawn, more } = useRows(items);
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
        <ul className="lib-check">
          {drawn.map((item) => (
            <li key={item.id} className="lib-check__row">
              <Checkbox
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
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <DeskPersonV1
                    name={item.title}
                    note={<span className="lib-code">{item.code}</span>}
                  />
                </Checkbox.Content>
              </Checkbox>
            </li>
          ))}
          {more && <li>{more}</li>}
        </ul>
      )}
      <div className="lib-float">
        {items.length > 0 && <strong>{plural(chosen.size, 'marcado', 'marcados')}</strong>}
        <div className="desk-actions">
          <Button variant="ghost" onPress={onBack}>
            Voltar à conferência
          </Button>
          <Button variant="primary" isPending={busy} onPress={() => onSave([...chosen])}>
            Salvar inventário
          </Button>
        </div>
      </div>
    </DeskCardV1>
  );
}

/** The check of one place: books found by camera or by ticking, and how many are still to find. */
function Check({ place, items }: Readonly<{ place: string; items: readonly InventoryRow[] }>) {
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
      `Inventário salvo: ${plural(found.length, 'achado', 'achados')}${missingIds.length ? `, ${plural(missingIds.length, 'sumiu', 'sumiram')}` : ''}.`,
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
              <strong>{expected ? Math.floor((found.length / expected) * 100) : 0}%</strong>
            </DeskRingV1>
            <p>
              <strong>{found.length.toLocaleString('pt-BR')}</strong> de{' '}
              {plural(expected, 'livro', 'livros')}
            </p>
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
                isDisabled={!found.length}
                onPress={() => setEnding(true)}
              >
                <ClipboardCheck className="size-4" /> Concluir
              </Button>
              {Object.keys(marks).length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  fullWidth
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
              )}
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
        <DeskCardV1 icon={ClipboardCheck} title="Livros do local" count={shown.length}>
          <CheckRows key={show} items={shown} marks={marks} onMark={mark} />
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
  const { data, error, loading, held } = useLoad<InventoryRow[]>(
    `inventory${place ? '?place=' + place : ''}`,
    version,
    true,
  );
  const key = place ?? 'all';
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
      {/* Never the books of the place before: a mark would go to the wrong check. */}
      {(loading || held) && <DeskLinesSkeletonV1 lines={12} />}
      {data && !held && <Check key={key} place={key} items={data} />}
    </Section>
  );
}
