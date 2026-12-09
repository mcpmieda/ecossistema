import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  SearchField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { BookOpen, Pencil, Plus, Printer, Star, Trash2, X } from 'lucide-react';
import {
  CONDITION_LABELS,
  codeNumber,
  labelNumbers,
  needsLabel,
  STATUSES,
  statusLabel,
  type CopyRow,
  type Kind,
  type TitleDetail,
  type TitleRow,
} from '../../../shared/library/library';
import { api, useLoad } from './api';
import { photoUrl, printLabels } from './files';
import { DataTable } from './table';
import { gradeItems, TitleForm } from './title-form';
import {
  Held,
  Choice,
  Done,
  ConditionPicker,
  Field,
  formatDate,
  Loading,
  Panel,
  plural,
  Problem,
  StatusChip,
  useAction,
  useConfirm,
  useLibrary,
} from './ui';

const photoLabel = (photo: TitleDetail['photos'][number]) => {
  if (photo.cover) return 'Capa';
  const kind = photo.fromReturn ? 'devolução' : 'estado';
  return photo.code ? `${photo.code} · ${kind}` : 'Foto';
};
/** Who has a copy, or where it is. */
function whereIs(copy: CopyRow): string {
  if (!copy.holder) return (copy.status === 'sumiu' ? null : copy.place) ?? '—';
  const group = copy.holder.group ? ` (${copy.holder.group})` : '';
  const due = copy.holder.dueOn ? ` · até ${formatDate(copy.holder.dueOn)}` : '';
  return copy.holder.name + group + due;
}
const codeOf = (title: TitleRow) => (title.kind === 'did' ? `${title.subject}${title.grade}` : '');

/** Cards or table, as last chosen in this browser. */
function useView(kind: Kind) {
  const key = `library-view:${kind}`;
  const [view, setView] = useState<'cards' | 'table'>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === 'cards' || saved === 'table') return saved;
    } catch {
      // Without storage the default view is used.
    }
    return kind === 'lit' ? 'cards' : 'table';
  });
  const choose = (next: 'cards' | 'table') => {
    setView(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Not remembered, still shown.
    }
  };
  return [view, choose] as const;
}

/** The books of one collection: filters, cards or table, and actions over the ones selected. */
export function TitleList({ kind }: Readonly<{ kind: Kind }>) {
  const { version, lists, openTitle } = useLibrary();
  const [q, setQ] = useState('');
  const [place, setPlace] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [grade, setGrade] = useState<string | null>(null);
  const [view, setView] = useView(kind);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [form, setForm] = useState<'new' | null>(null);
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  const query = new URLSearchParams({ kind });
  if (q.trim()) query.set('q', q.trim());
  if (place) query.set('place', place);
  if (status) query.set('status', status);
  const { data, error, loading, held } = useLoad<TitleRow[]>(
    'titles?' + query.toString(),
    version,
    true,
  );
  const rows = (data ?? []).filter((title) => !grade || String(title.grade) === grade);
  const ids = [...selected].map(Number).filter((id) => rows.some((title) => title.id === id));

  const toggle = (id: number) =>
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(String(id))) next.add(String(id));
      return next;
    });

  return (
    <Card className="lib-card">
      <Card.Content className="grid gap-2">
        <div className="lib-toolbar">
          <SearchField
            aria-label="Buscar"
            value={q}
            onChange={setQ}
            className="lib-toolbar__search"
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input
                placeholder={kind === 'lit' ? 'Buscar livro literário' : 'Buscar livro didático'}
              />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          {kind === 'lit' ? (
            <>
              <Choice
                label="Local"
                items={lists.places}
                value={place}
                empty="Todos"
                onChange={setPlace}
              />
              <Choice
                label="Situação"
                items={STATUSES.map((id) => ({
                  id,
                  name: statusLabel(id, kind),
                }))}
                value={status}
                empty="Todas"
                onChange={setStatus}
              />
            </>
          ) : (
            <Choice
              label="Série"
              items={gradeItems(lists.grades)}
              value={grade}
              empty="Todas"
              onChange={setGrade}
            />
          )}
          <ToggleButtonGroup
            className="lib-toolbar__view"
            aria-label="Ver como"
            size="sm"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[view]}
            onSelectionChange={(keys) => setView([...keys][0] === 'table' ? 'table' : 'cards')}
          >
            <ToggleButton id="cards">Cartões</ToggleButton>
            <ToggleButton id="table">Tabela</ToggleButton>
          </ToggleButtonGroup>
          <span className="lib-toolbar__end">
            <Button variant="primary" onPress={() => setForm('new')}>
              <Plus className="size-4" /> Novo livro
            </Button>
          </span>
        </div>

        {loading && !data && <Loading />}
        {data && view === 'cards' && (
          <div className="lib-books lib-held" data-held={held || undefined} inert={held}>
            {rows.length === 0 && <p className="text-sm text-muted">Nenhum livro.</p>}
            {rows.map((title) => (
              <div
                key={title.id}
                className="lib-book"
                data-selected={selected.has(String(title.id)) || undefined}
              >
                <Checkbox
                  className="lib-book__pick"
                  aria-label={`Selecionar ${title.name}`}
                  isSelected={selected.has(String(title.id))}
                  onChange={() => toggle(title.id)}
                >
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                  </Checkbox.Content>
                </Checkbox>
                <button
                  type="button"
                  className="lib-book__open"
                  onClick={() => openTitle(title.id)}
                >
                  {title.coverId ? (
                    <img
                      src={photoUrl(title.coverId)}
                      alt=""
                      loading="lazy"
                      className="lib-book__cover"
                    />
                  ) : (
                    <span className="lib-book__cover lib-book__cover--empty">
                      <BookOpen className="size-6" />
                    </span>
                  )}
                  <span className="lib-book__name">{title.name}</span>
                  <span className="lib-book__meta">
                    {kind === 'lit' ? title.authors.join(', ') : codeOf(title)}
                  </span>
                  <Chip size="sm" variant="soft" color={title.available ? 'success' : 'default'}>
                    {title.available}/{title.copies} {kind === 'lit' ? 'na estante' : 'na escola'}
                  </Chip>
                </button>
              </div>
            ))}
          </div>
        )}
        {data && view === 'table' && (
          <Held held={held}>
            <DataTable
              label="Livros"
              rows={rows}
              rowKey={(title) => title.id}
              selected={selected}
              onSelect={setSelected}
              onOpen={(title) => openTitle(title.id)}
              empty="Nenhum livro."
              columns={[
                ...(kind === 'did'
                  ? [{ id: 'code', label: 'Sigla', render: (title: TitleRow) => codeOf(title) }]
                  : []),
                { id: 'name', label: 'Livro', render: (title) => title.name },
                kind === 'lit'
                  ? { id: 'author', label: 'Autor', render: (title) => title.authors.join(', ') }
                  : { id: 'grade', label: 'Série', render: (title) => `${title.grade}º ANO` },
                ...(kind === 'lit'
                  ? [
                      {
                        id: 'place',
                        label: 'Local',
                        render: (title: TitleRow) => title.place ?? '—',
                      },
                    ]
                  : []),
                {
                  id: 'stock',
                  label: kind === 'lit' ? 'Na estante' : 'Na escola',
                  render: (title) => `${title.available}/${title.copies}`,
                },
              ]}
            />
          </Held>
        )}
        <div className="lib-float">
          <Problem message={action.problem ?? error} />
          <Done message={action.done} />
          {ids.length > 0 && (
            <div className="lib-selection lib-selection--float">
              <div className="lib-selection__head">
                <strong>{plural(ids.length, 'selecionado', 'selecionados')}</strong>
                {kind === 'lit' && (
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
                        `Local mudado: ${plural(ids.length, 'livro', 'livros')}.`,
                      )
                    }
                  />
                )}
              </div>
              <div className="lib-selection__actions">
                <Button
                  size="sm"
                  variant="secondary"
                  isPending={action.busy}
                  onPress={async () => {
                    // Only the copies still without a label; a reprint is done in the book.
                    let codes: string[] = [];
                    const printed = await action.run(async () => {
                      const { copies } = await api<{ copies: { code: string }[] }>('labels', {
                        body: { titleIds: ids },
                      });
                      codes = copies.map((copy) => copy.code);
                      if (codes.length) await printLabels(codes);
                    });
                    if (printed && !codes.length) action.report('Nenhuma etiqueta nova.');
                  }}
                >
                  <Printer className="size-4" /> Etiquetas
                </Button>
                <Button
                  size="sm"
                  variant="danger-soft"
                  onPress={async () => {
                    if (
                      await confirm(
                        `Excluir ${plural(ids.length, 'livro', 'livros')}?`,
                        'Os exemplares, as fotos e o histórico somem de vez.',
                        'Excluir',
                        kind === 'did' ? 'EXCLUIR' : undefined,
                      )
                    )
                      if (
                        await action.run(
                          () => api('titles/delete', { body: { titleIds: ids } }),
                          `Excluído: ${plural(ids.length, 'livro', 'livros')}.`,
                        )
                      )
                        setSelected(new Set());
                  }}
                >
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
        </div>
      </Card.Content>
      {form === 'new' && (
        <TitleForm
          kind={kind}
          onClose={() => setForm(null)}
          onSaved={(id) => {
            setForm(null);
            openTitle(id);
          }}
        />
      )}
      {dialog}
    </Card>
  );
}

/** A book: its data, photos and every copy, with what can be done to them. */
export function TitleDrawer({ id, onClose }: Readonly<{ id: number; onClose: () => void }>) {
  const { version, lists, openCopy } = useLibrary();
  const { data, error } = useLoad<TitleDetail>(`titles/${id}`, version);
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState<string | null>(null);
  const [range, setRange] = useState('');
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  const box = useRef<HTMLDivElement>(null);
  const hasMarked = selected.size > 0;
  useEffect(() => {
    // A tap elsewhere in the book closes the box of the marked copies. The rows, the box and the
    // book's buttons keep it, and so do the lists and questions that open over the book.
    const panel = box.current?.closest('[role="dialog"]');
    if (!panel) return;
    const close = (event: Event) => {
      const target = event.target as Element;
      if (
        target.closest('[role="dialog"]') === panel &&
        !target.closest('.lib-selection, [role="grid"], .lib-title__actions')
      )
        setSelected(new Set());
    };
    panel.addEventListener('click', close);
    return () => panel.removeEventListener('click', close);
  }, [hasMarked]);
  if (!data)
    return (
      <Panel title="Livro" onClose={onClose}>
        {error ? <Problem message={error} /> : <Loading />}
      </Panel>
    );
  const marked = data.copyList.filter((copy) => selected.has(String(copy.id)));
  const unlabelled = data.copyList.filter(needsLabel);
  const copyIds = marked.map((copy) => copy.id);
  const copies = plural(copyIds.length, 'exemplar', 'exemplares');
  const setStatus = (status: 'sumiu' | 'found', result: string) =>
    void action.run(() => api('copies/status', { body: { copyIds, status } }), result);
  // The cover sits beside the book's facts; the copies' state and return photos follow below.
  const cover = data.photos.find((photo) => photo.cover);
  const others = data.photos.filter((photo) => !photo.cover);
  const photoFigure = (photo: TitleDetail['photos'][number]) => (
    <figure key={photo.id} className="lib-photo" data-cover={photo.cover || undefined}>
      <img src={photoUrl(photo.id)} alt={photoLabel(photo)} />
      <figcaption>
        <span>{photoLabel(photo)}</span>
        {!photo.cover && (
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Usar como capa"
            onPress={() =>
              void action.run(() => api(`photos/${photo.id}/cover`, { method: 'PUT' }))
            }
          >
            <Star className="size-4" />
          </Button>
        )}
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label="Apagar foto"
          onPress={async () => {
            if (await confirm('Apagar esta foto?', undefined, 'Excluir'))
              await action.run(() => api(`photos/${photo.id}`, { method: 'DELETE' }));
          }}
        >
          <Trash2 className="size-4" />
        </Button>
      </figcaption>
    </figure>
  );
  // Against a slip: the same total changes nothing, fewer is refused by the server, and the copies
  // to create are said back before they exist (a 100 typed for 10 makes 90 labels).
  const saveTotal = async (total: number) => {
    const more = total - data.copies;
    if (more === 0) return setAdding(null);
    if (
      more > 0 &&
      !(await confirm(
        `Criar ${plural(more, 'exemplar novo', 'exemplares novos')}?`,
        `O livro passa de ${data.copies} para ${total} exemplares.`,
        'Criar',
      ))
    )
      return;
    let codes: string[] = [];
    const ok = await action.run(async () => {
      ({ codes } = await api<{ codes: string[] }>(`titles/${data.id}/copies`, {
        body: { total },
      }));
    });
    if (!ok) return;
    action.report(
      codes.length ? `Criado: ${plural(codes.length, 'exemplar', 'exemplares')}.` : null,
    );
    setAdding(null);
    // The labels of the copies just made, right away if wanted (the older ones are not reprinted).
    if (
      codes.length &&
      (await confirm(
        codes.length === 1
          ? 'Imprimir a etiqueta nova?'
          : `Imprimir as ${codes.length} etiquetas novas?`,
        codes.length > 1 ? `${codes[0]} a ${codes.at(-1)}` : codes[0],
        'Imprimir',
      ))
    )
      await action.run(() => printLabels(codes));
  };
  // The labels by the numbers of their codes ("5-6, 7, 9"), among this book's copies.
  const printRange = async () => {
    const numbers = labelNumbers(range);
    if (!numbers) return action.refuse('Digite os números assim: 5-6, 7, 9.');
    const wanted = new Set(numbers);
    const codes = data.copyList
      .map((copy) => copy.code)
      .filter((code) => wanted.has(codeNumber(code)));
    const mine = new Set(codes.map(codeNumber));
    const missing = numbers.filter((number) => !mine.has(number));
    if (!codes.length) return action.refuse('Nenhum desses números é deste livro.');
    if (await action.run(() => printLabels(codes))) {
      if (missing.length)
        action.report(
          `Fora deste livro: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? '…' : ''}.`,
        );
      setRange('');
    }
  };
  const facts = [
    data.kind === 'did'
      ? `${data.subject}${data.grade} · ciclo ${data.cycleStart}–${data.cycleEnd}`
      : data.authors.join(', '),
    data.publisher,
    data.year,
    data.volume && `vol. ${data.volume}`,
    data.isbn && `ISBN ${data.isbn}`,
    data.place,
  ].filter(Boolean);

  return (
    <Panel
      title={data.name}
      onClose={onClose}
      footer={
        <>
          <Button
            size="sm"
            variant="danger-soft"
            onPress={async () => {
              if (
                await confirm(
                  'Excluir este livro?',
                  'Os exemplares, as fotos e o histórico somem de vez.',
                  'Excluir',
                  data.kind === 'did' ? 'EXCLUIR' : undefined,
                )
              )
                if (await action.run(() => api('titles/delete', { body: { titleIds: [data.id] } })))
                  onClose();
            }}
          >
            <Trash2 className="size-4" /> Excluir livro
          </Button>
          <Button size="sm" variant="secondary" onPress={() => setEditing(true)}>
            <Pencil className="size-4" /> Editar
          </Button>
        </>
      }
    >
      <div className="lib-title">
        {cover && photoFigure(cover)}
        <div className="lib-title__info">
          <p className="lib-title__facts">{facts.join(' · ')}</p>
          <p className="lib-title__count">
            <strong>
              {data.available}/{data.copies}
            </strong>{' '}
            {data.kind === 'lit' ? 'na estante' : 'na escola'}
          </p>
          <div className="lib-title__actions">
            {adding === null ? (
              <Button size="sm" variant="secondary" onPress={() => setAdding('')}>
                <Pencil className="size-4" /> Editar quantidade
              </Button>
            ) : (
              <form
                className="flex flex-wrap items-end gap-1"
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveTotal(Number(adding));
                }}
              >
                <Field
                  label="Novo total"
                  type="number"
                  value={adding}
                  onChange={setAdding}
                  className="lib-form__qty"
                  autoFocus
                />
                <Button
                  size="sm"
                  type="submit"
                  isPending={action.busy}
                  isDisabled={!/^\d{1,4}$/u.test(adding) || Number(adding) < 1}
                >
                  Salvar
                </Button>
                <Button size="sm" variant="ghost" onPress={() => setAdding(null)}>
                  Cancelar
                </Button>
              </form>
            )}
            {(copyIds.length > 0 || unlabelled.length > 0) && (
              <Button
                size="sm"
                variant="secondary"
                onPress={() =>
                  void action.run(() =>
                    printLabels((copyIds.length ? marked : unlabelled).map((copy) => copy.code)),
                  )
                }
              >
                <Printer className="size-4" />{' '}
                {copyIds.length
                  ? 'Etiquetas dos marcados'
                  : `Imprimir ${plural(unlabelled.length, 'etiqueta nova', 'etiquetas novas')}`}
              </Button>
            )}
            <form
              className="lib-title__range"
              onSubmit={(event) => {
                event.preventDefault();
                void printRange();
              }}
            >
              <Field label="Etiquetas" value={range} onChange={setRange} placeholder="5-6, 7, 9" />
              {/* As tall as the field beside it. */}
              <Button variant="secondary" type="submit" isDisabled={!range.trim()}>
                <Printer className="size-4" /> Imprimir
              </Button>
            </form>
          </div>
        </div>
      </div>
      {others.length > 0 && <div className="lib-title__photos">{others.map(photoFigure)}</div>}

      <DataTable<CopyRow>
        label="Exemplares"
        rows={data.copyList}
        rowKey={(copy) => copy.id}
        selected={selected}
        onSelect={setSelected}
        onOpen={(copy) => openCopy(copy.code)}
        columns={[
          {
            id: 'code',
            label: 'Código',
            render: (copy) => <span className="lib-code">{copy.code}</span>,
          },
          {
            id: 'label',
            label: 'Etiqueta',
            render: (copy) => (
              <Button
                size="sm"
                variant="ghost"
                className="lib-label-chip"
                aria-label={`Marcar etiqueta de ${copy.code} como ${copy.labelPrinted ? 'não impressa' : 'impressa'}`}
                onPress={() =>
                  void action.run(() =>
                    api('copies/labels', {
                      body: { copyIds: [copy.id], printed: !copy.labelPrinted },
                    }),
                  )
                }
              >
                <Chip size="sm" variant="soft" color={copy.labelPrinted ? 'success' : 'danger'}>
                  {copy.labelPrinted ? 'ETIQUETA' : 'SEM ETIQUETA'}
                </Chip>
              </Button>
            ),
          },
          {
            id: 'status',
            label: 'Situação',
            render: (copy) => (
              <span className="lib-status">
                <StatusChip status={copy.status} kind={data.kind} />
                {copy.condition && (
                  <span className="text-xs text-muted">{CONDITION_LABELS[copy.condition]}</span>
                )}
              </span>
            ),
          },
          {
            id: 'who',
            label: 'Onde está',
            render: whereIs,
          },
        ]}
      />
      <div className="lib-float">
        <Problem message={action.problem} />
        <Done message={action.done} />
        {copyIds.length > 0 && (
          <div ref={box} className="lib-selection lib-selection--float">
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Fechar seleção"
              className="lib-selection__close"
              onPress={() => setSelected(new Set())}
            >
              <X className="size-4" />
            </Button>
            <div className="lib-selection__head">
              <strong>{plural(copyIds.length, 'marcado', 'marcados')}</strong>
              <span className="lib-selection__group">
                <span className="text-muted">Estado:</span>
                <ConditionPicker
                  // The state they all share stays marked, also right after changing it.
                  value={
                    marked.every((copy) => copy.condition === marked[0]!.condition)
                      ? marked[0]!.condition
                      : null
                  }
                  onChange={(value) =>
                    value &&
                    void action.run(
                      () => api('copies', { method: 'PATCH', body: { copyIds, condition: value } }),
                      `Estado mudado: ${copies}.`,
                    )
                  }
                />
              </span>
              <span className="lib-selection__group">
                <span className="text-muted">Etiqueta:</span>
                <ToggleButtonGroup
                  aria-label="Etiqueta"
                  size="sm"
                  selectionMode="single"
                  // As the state above: what they all share stays marked.
                  selectedKeys={
                    marked.every((copy) => copy.labelPrinted === marked[0]!.labelPrinted)
                      ? [marked[0]!.labelPrinted ? 'yes' : 'no']
                      : []
                  }
                  onSelectionChange={(keys) => {
                    const key = [...keys][0];
                    if (key)
                      void action.run(
                        () => api('copies/labels', { body: { copyIds, printed: key === 'yes' } }),
                        `Etiqueta ${key === 'yes' ? 'marcada' : 'desmarcada'}: ${copies}.`,
                      );
                  }}
                >
                  <ToggleButton id="yes">ETIQUETA</ToggleButton>
                  <ToggleButton id="no">SEM ETIQUETA</ToggleButton>
                </ToggleButtonGroup>
              </span>
            </div>
            {data.kind === 'lit' && (
              <Choice
                label="Local próprio"
                items={lists.places}
                value={null}
                empty="Local do livro"
                action
                onChange={(value) =>
                  void action.run(
                    () =>
                      api('copies', {
                        method: 'PATCH',
                        body: { copyIds, placeId: value ? Number(value) : null },
                      }),
                    `Local mudado: ${copies}.`,
                  )
                }
              />
            )}
            <div className="lib-selection__actions">
              {marked.some((copy) => copy.status === 'disponivel') && (
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => setStatus('sumiu', 'Marcado como SUMIU.')}
                >
                  Sumiu
                </Button>
              )}
              {marked.some((copy) => copy.status === 'perdido' || copy.status === 'sumiu') && (
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => setStatus('found', 'De volta à estante.')}
                >
                  Encontrado / reposto
                </Button>
              )}
              <Button
                size="sm"
                variant="danger-soft"
                onPress={async () => {
                  if (
                    await confirm(`Excluir ${copies}?`, 'O histórico deles some de vez.', 'Excluir')
                  )
                    if (
                      await action.run(
                        () => api('copies/delete', { body: { copyIds } }),
                        `Excluído: ${copies}.`,
                      )
                    )
                      setSelected(new Set());
                }}
              >
                <Trash2 className="size-4" /> Excluir
              </Button>
              <Button size="sm" variant="primary" onPress={() => setSelected(new Set())}>
                OK
              </Button>
            </div>
          </div>
        )}
      </div>
      {editing && (
        <TitleForm
          kind={data.kind}
          title={data}
          onClose={() => setEditing(false)}
          onSaved={() => setEditing(false)}
        />
      )}
      {dialog}
    </Panel>
  );
}
