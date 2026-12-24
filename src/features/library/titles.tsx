import './titles.css';
import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';
import { Button, Checkbox, Chip } from '@heroui/react';
import {
  BookMarked,
  BookOpen,
  CalendarX2,
  CircleCheck,
  CircleHelp,
  CircleX,
  ImageOff,
  LayoutGrid,
  MapPinOff,
  Plus,
  Printer,
  QrCode,
  Rows3,
  SearchX,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { gradeName, type Kind, type TitleRow } from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskMoreV1,
  DeskPersonV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import { readSessionViewV1, writeSessionViewV1 } from '../../shared/ui/session-view-v1';
import { api, useLoad } from './api';
import { Cover } from './cover';
import { photoUrl, printLabels } from './files';
import { Choices, useFindText } from './find';
import { libraryOnlyFromHash } from './sections';
import { DataTable, useRows } from './table';
import { TitleForm } from './title-form';
import { Choice, Done, fold, plural, Problem, useAction, useConfirm, useLibrary } from './ui';

type Filter = {
  id: string;
  label: string;
  icon: LucideIcon;
  has: (title: TitleRow) => boolean;
};
/** What the books of a list can be narrowed to; the numbers of the Início open here by `id`. */
const FILTERS: Record<Kind, Filter[]> = {
  lit: [
    { id: 'disponivel', label: 'Na estante', icon: CircleCheck, has: (row) => row.available > 0 },
    { id: 'emprestado', label: 'Emprestados', icon: BookOpen, has: (row) => row.out > 0 },
    { id: 'sumiu', label: 'Sumiram', icon: CircleHelp, has: (row) => row.missing > 0 },
    { id: 'perdido', label: 'Perdidos', icon: CircleX, has: (row) => row.lost > 0 },
    { id: 'sem-etiqueta', label: 'Sem etiqueta', icon: QrCode, has: (row) => row.unlabeled > 0 },
    { id: 'sem-local', label: 'Sem local', icon: MapPinOff, has: (row) => row.placeless },
    { id: 'sem-foto', label: 'Sem foto', icon: ImageOff, has: (row) => row.coverId === null },
  ],
  did: [
    { id: 'disponivel', label: 'Na escola', icon: CircleCheck, has: (row) => row.available > 0 },
    { id: 'emprestado', label: 'Entregues', icon: BookMarked, has: (row) => row.out > 0 },
    { id: 'sumiu', label: 'Sumiram', icon: CircleHelp, has: (row) => row.missing > 0 },
    { id: 'perdido', label: 'Perdidos', icon: CircleX, has: (row) => row.lost > 0 },
    { id: 'sem-etiqueta', label: 'Sem etiqueta', icon: QrCode, has: (row) => row.unlabeled > 0 },
    { id: 'vencido', label: 'Ciclo vencido', icon: CalendarX2, has: (row) => row.expired },
  ],
};

type View = 'capas' | 'lista';
/** Covers or lines, as last chosen, kept with the person's profile. */
function useView() {
  const [view, setView] = useState<View>(
    () =>
      readSessionViewV1('library-shelf', (value) =>
        value === 'capas' || value === 'lista' ? value : null,
      ) ?? 'capas',
  );
  const choose = (next: View) => {
    setView(next);
    writeSessionViewV1('library-shelf', next);
  };
  return [view, choose] as const;
}

/** What asks for someone's attention in a book, in few words. */
const attention = (title: TitleRow) =>
  [
    title.missing && plural(title.missing, 'sumiu', 'sumiram'),
    title.lost && plural(title.lost, 'perdido', 'perdidos'),
    title.unlabeled && `${title.unlabeled} sem etiqueta`,
    title.expired && 'ciclo vencido',
  ]
    .filter(Boolean)
    .join(' · ');
const codeOf = (title: TitleRow) => `${title.subject}${title.grade}`;

function Stock({ title }: Readonly<{ title: TitleRow }>) {
  return (
    <DeskValueV1 tone={title.available ? 'success' : 'warning'}>
      {title.available}/{title.copies}
    </DeskValueV1>
  );
}

/** The card of a book, as the school knows it: the cover on top, the title, the author and how many
 * are on the shelf (owner's choice, 24/12/2026). Memoized: marking a book, or the next ones coming
 * near, draws only what changed. */
const ShelfBook = memo(function ShelfBook({
  title,
  selected,
  onToggle,
  onOpen,
}: Readonly<{
  title: TitleRow;
  selected: boolean;
  onToggle: (id: number) => void;
  onOpen: (id: number) => void;
}>) {
  return (
    <li className="lib-book" data-selected={selected || undefined}>
      <Checkbox
        className="lib-book__pick"
        aria-label={`Selecionar ${title.name}`}
        isSelected={selected}
        onChange={() => onToggle(title.id)}
      >
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
        </Checkbox.Content>
      </Checkbox>
      <button type="button" onClick={() => onOpen(title.id)}>
        {title.coverId ? (
          <img src={photoUrl(title.coverId)} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="lib-book__blank">
            <BookOpen aria-hidden />
          </span>
        )}
        <strong>{title.name}</strong>
        <small>{title.authors.join(', ')}</small>
        <Chip size="sm" variant="soft" color={title.available ? 'success' : 'default'}>
          {title.available}/{title.copies} na estante
        </Chip>
      </button>
    </li>
  );
});

function Shelf({
  rows,
  selected,
  onToggle,
  onOpen,
}: Readonly<{
  rows: readonly TitleRow[];
  selected: ReadonlySet<string>;
  onToggle: (id: number) => void;
  onOpen: (id: number) => void;
}>) {
  const { drawn, more } = useRows(rows);
  if (!rows.length) return <DeskEmptyV1 icon={SearchX}>Nenhum livro.</DeskEmptyV1>;
  return (
    <>
      <ul className="lib-books" aria-label="Livros">
        {drawn.map((title) => (
          <ShelfBook
            key={title.id}
            title={title}
            selected={selected.has(String(title.id))}
            onToggle={onToggle}
            onOpen={onOpen}
          />
        ))}
      </ul>
      {more}
    </>
  );
}

/** The books of one collection, read once and narrowed here: search, filters with how many each
 * finds, covers or lines, and the actions over the ones marked. */
export function TitleList({ kind }: Readonly<{ kind: Kind }>) {
  const { version, lists, openTitle } = useLibrary();
  const literary = kind === 'lit';
  const { data, error, loading } = useLoad<TitleRow[]>(`titles?kind=${kind}`, version, true);
  const [states, setStates] = useState<ReadonlySet<string>>(() => {
    const only = libraryOnlyFromHash(window.location.hash);
    return new Set(FILTERS[kind].some(({ id }) => id === only) ? [only!] : []);
  });
  const [grades, setGrades] = useState<ReadonlySet<string>>(new Set());
  const [place, setPlace] = useState<string | null>(null);
  const [shelf, setShelf] = useView();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState(false);
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  const covers = literary && shelf === 'capas';
  // Typing stays quick however long the list: it is narrowed right after the letters.
  const text = useDeferredValue(useFindText());

  /** Each book with everything it can be found by. */
  const books = useMemo(() => {
    const subjects = new Map(lists.subjects.map((subject) => [subject.code, subject.name]));
    return (data ?? []).map((title) => ({
      title,
      words: fold(
        [
          title.name,
          ...title.authors,
          title.isbn,
          title.subject,
          title.subject && codeOf(title),
          title.subject && subjects.get(title.subject),
        ].join(' '),
      ),
    }));
  }, [data, lists.subjects]);
  /** The place chosen and the ones inside it. */
  const inside = useMemo(() => {
    if (!place) return null;
    const ids = new Set([Number(place)]);
    // A place is listed after the one it is in.
    for (const item of lists.places) if (item.parentId && ids.has(item.parentId)) ids.add(item.id);
    return ids;
  }, [place, lists.places]);
  const { rows, counts, gradeCounts } = useMemo(() => {
    const words = fold(text).split(/\s+/u).filter(Boolean);
    const found = books
      .filter(
        ({ title, words: all }) =>
          words.every((word) => all.includes(word)) &&
          (!inside || title.placeIds.some((id) => inside.has(id))),
      )
      .map(({ title }) => title);
    const inGrade = (title: TitleRow) => !grades.size || grades.has(String(title.grade));
    const inState = (title: TitleRow) =>
      !states.size || FILTERS[kind].some(({ id, has }) => states.has(id) && has(title));
    return {
      rows: found.filter((title) => inGrade(title) && inState(title)),
      // Each option counts what the other choices leave.
      counts: new Map(
        FILTERS[kind].map(({ id, has }) => [
          id,
          found.filter((title) => inGrade(title) && has(title)).length,
        ]),
      ),
      gradeCounts: new Map(
        lists.grades.map((grade) => [
          grade,
          found.filter((title) => title.grade === grade && inState(title)).length,
        ]),
      ),
    };
  }, [books, text, inside, grades, states, kind, lists.grades]);
  const marked = rows.filter((title) => selected.has(String(title.id)));
  const ids = marked.map((title) => title.id);
  const count = plural(ids.length, 'livro', 'livros');
  const toggle = useCallback(
    (id: number) =>
      setSelected((all) => {
        const next = new Set(all);
        if (!next.delete(String(id))) next.add(String(id));
        return next;
      }),
    [],
  );

  const printMissing = () =>
    action.run(
      async () => {
        // Only the copies still without a label; a reprint is done in the book.
        const { codes } = await api<{ codes: string[] }>('labels', { body: { titleIds: ids } });
        if (codes.length) await printLabels(codes);
        return codes.length;
      },
      (printed) => (printed ? null : 'Nenhuma etiqueta nova.'),
      false,
    );
  const remove = async () => {
    const yes = await confirm(
      `Excluir ${count}?`,
      'Os exemplares, as fotos e o histórico somem de vez.',
      'Excluir',
      literary ? undefined : 'EXCLUIR',
    );
    if (
      yes &&
      (await action.run(
        () => api('titles/delete', { body: { titleIds: ids } }),
        `Excluído: ${count}.`,
      ))
    )
      setSelected(new Set());
  };

  return (
    <>
      <Choices>
        <DeskGroupV1>
          {literary && (
            <DeskChoiceV1<View>
              label="Ver como"
              value={shelf}
              onChange={setShelf}
              items={[
                { id: 'capas', label: 'Capas', icon: <LayoutGrid aria-hidden /> },
                { id: 'lista', label: 'Lista', icon: <Rows3 aria-hidden /> },
              ]}
            />
          )}
          <Button size="sm" variant="secondary" fullWidth onPress={() => setCreating(true)}>
            <Plus className="size-4" /> Novo livro
          </Button>
        </DeskGroupV1>
        <DeskMoreV1 label="Filtros" active={states.size + grades.size + (place ? 1 : 0)}>
          {!literary && lists.grades.length > 0 && (
            <DeskGroupV1>
              <FilterTagsV1
                label="Série"
                selected={grades}
                onChange={setGrades}
                options={lists.grades.map((grade) => ({
                  id: String(grade),
                  label: gradeName(grade),
                  count: data && gradeCounts.get(grade),
                }))}
              />
            </DeskGroupV1>
          )}
          <DeskGroupV1>
            <FilterTagsV1
              label="Situação"
              selected={states}
              onChange={setStates}
              options={FILTERS[kind].map(({ id, label, icon: Icon }) => ({
                id,
                label,
                icon: <Icon size={13} aria-hidden />,
                count: data && counts.get(id),
              }))}
            />
          </DeskGroupV1>
          {literary && lists.places.length > 0 && (
            <DeskGroupV1>
              <Choice
                label="Local"
                items={lists.places}
                value={place}
                empty="Todos"
                onChange={setPlace}
              />
            </DeskGroupV1>
          )}
        </DeskMoreV1>
      </Choices>
      <Problem message={error} retry />
      <DeskCardV1
        icon={literary ? BookOpen : BookMarked}
        title="Livros"
        count={data && rows.length}
        reading={loading}
      >
        {loading && <DeskLinesSkeletonV1 lines={10} />}
        {data && covers && (
          <Shelf rows={rows} selected={selected} onToggle={toggle} onOpen={openTitle} />
        )}
        {data && !covers && (
          <DataTable
            label="Livros"
            rows={rows}
            rowKey={(title) => title.id}
            selected={selected}
            onSelect={setSelected}
            onOpen={(title) => openTitle(title.id)}
            empty="Nenhum livro."
            columns={[
              {
                id: 'name',
                label: 'Livro',
                render: (title) => (
                  <DeskPersonV1
                    photo={<Cover title={title} />}
                    name={title.name}
                    note={
                      literary
                        ? title.authors.join(', ')
                        : `Ciclo ${title.cycleStart}–${title.cycleEnd}`
                    }
                  />
                ),
              },
              ...(literary
                ? [
                    {
                      id: 'place',
                      label: 'Local',
                      className: 'desk-extra',
                      render: (title: TitleRow) => title.place ?? '—',
                    },
                  ]
                : [
                    {
                      id: 'out',
                      label: 'Entregues',
                      className: 'desk-extra',
                      render: (title: TitleRow) => title.out,
                    },
                  ]),
              {
                id: 'attention',
                label: 'Atenção',
                className: 'desk-extra',
                render: (title) => {
                  const text = attention(title);
                  return text && <DeskValueV1 tone="warning">{text}</DeskValueV1>;
                },
              },
              {
                id: 'stock',
                label: literary ? 'Na estante' : 'Na escola',
                render: (title) => <Stock title={title} />,
              },
            ]}
          />
        )}
      </DeskCardV1>
      <Done message={action.done} />
      {ids.length === 0 && <Problem message={action.problem} />}
      {ids.length > 0 && (
        <div className="lib-float">
          <strong>{plural(ids.length, 'marcado', 'marcados')}</strong>
          <Problem message={action.problem} />
          <div className="desk-actions">
            {literary && lists.places.length > 0 && (
              <Choice
                label="Mudar local"
                items={lists.places}
                value={null}
                empty="Sem local"
                action
                onChange={(value) =>
                  void action.run(
                    () =>
                      api('titles', {
                        method: 'PATCH',
                        body: { titleIds: ids, placeId: value ? Number(value) : null },
                      }),
                    `Local mudado: ${count}.`,
                  )
                }
              />
            )}
            <Button
              size="sm"
              variant="secondary"
              isPending={action.busy}
              onPress={() => void printMissing()}
            >
              <Printer className="size-4" /> Etiquetas
            </Button>
            <Button size="sm" variant="danger-soft" onPress={() => void remove()}>
              <Trash2 className="size-4" /> Excluir
            </Button>
            {ids.length < rows.length && (
              <Button
                size="sm"
                variant="ghost"
                onPress={() => setSelected(new Set(rows.map((title) => String(title.id))))}
              >
                Selecionar tudo
              </Button>
            )}
            <Button size="sm" variant="ghost" onPress={() => setSelected(new Set())}>
              Limpar
            </Button>
          </div>
        </div>
      )}
      {creating && (
        <TitleForm
          kind={kind}
          onClose={() => setCreating(false)}
          onSaved={(id) => {
            setCreating(false);
            openTitle(id);
          }}
        />
      )}
      {dialog}
    </>
  );
}
