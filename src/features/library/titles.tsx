import { useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  SearchField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { BookOpen, Pencil, Plus, Printer, Star, Trash2, Zap } from 'lucide-react';
import {
  CONDITION_LABELS,
  statusLabel,
  type CopyRow,
  type Kind,
  type TitleDetail,
  type TitleRow,
} from '../../../shared/library/library';
import { api, errorText, useLoad } from './api';
import { printLabels, uploadPhoto } from './files';
import { DataTable } from './table';
import { GRADES, PhotoPick, QuickRegister, TitleForm } from './title-form';
import {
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
  useConfirm,
  useLibrary,
} from './ui';

export const photoUrl = (id: number) => `/api/library/photos/${id}`;
const photoLabel = (photo: { cover: boolean; fromReturn: boolean }) => {
  if (photo.cover) return 'Capa';
  return photo.fromReturn ? 'Foto de devolução' : 'Foto';
};
/** Who has a copy, or where it is. */
function whereIs(copy: CopyRow): string {
  if (!copy.holder) return (copy.status === 'sumiu' ? null : copy.place) ?? '—';
  const group = copy.holder.group ? ` (${copy.holder.group})` : '';
  const due = copy.holder.dueOn ? ` · até ${formatDate(copy.holder.dueOn)}` : '';
  return copy.holder.name + group + due;
}
const codeOf = (title: TitleRow) => (title.kind === 'did' ? `${title.subject}${title.grade}` : '');

/** Runs an action, reports its result or refusal and refreshes everything that shows books. */
function useAction() {
  const { changed } = useLibrary();
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<unknown>, result?: string) => {
    setProblem(null);
    setDone(null);
    setBusy(true);
    try {
      await work();
      changed();
      setDone(result ?? null);
      // The result is read and goes, so it never describes an older choice.
      if (result) window.setTimeout(() => setDone((now) => (now === result ? null : now)), 4000);
      return true;
    } catch (error) {
      setProblem(errorText(error));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { problem, done, busy, run };
}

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
  const [genre, setGenre] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [grade, setGrade] = useState<string | null>(null);
  const [view, setView] = useView(kind);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [form, setForm] = useState<'new' | 'quick' | null>(null);
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  const query = new URLSearchParams({ kind });
  if (q.trim()) query.set('q', q.trim());
  if (genre) query.set('genre', genre);
  if (place) query.set('place', place);
  if (status) query.set('status', status);
  const { data, error, loading } = useLoad<TitleRow[]>('titles?' + query.toString(), version);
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
                placeholder={kind === 'lit' ? 'Título, autor, ISBN ou código' : 'Livro ou código'}
              />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          {kind === 'lit' ? (
            <>
              <Choice
                label="Gênero"
                items={lists.genres}
                value={genre}
                empty="Todos"
                onChange={setGenre}
              />
              <Choice
                label="Local"
                items={lists.places}
                value={place}
                empty="Todos"
                onChange={setPlace}
              />
              <Choice
                label="Situação"
                items={(['disponivel', 'emprestado', 'sumiu', 'perdido'] as const).map((id) => ({
                  id,
                  name: statusLabel(id, kind),
                }))}
                value={status}
                empty="Todas"
                onChange={setStatus}
              />
              <ToggleButtonGroup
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
            </>
          ) : (
            <Choice label="Série" items={GRADES} value={grade} empty="Todas" onChange={setGrade} />
          )}
          <span className="lib-toolbar__end">
            {kind === 'lit' && (
              <Button variant="secondary" onPress={() => setForm('quick')}>
                <Zap className="size-4" /> Cadastro rápido
              </Button>
            )}
            <Button variant="primary" onPress={() => setForm('new')}>
              <Plus className="size-4" /> Novo livro
            </Button>
          </span>
        </div>

        {loading && !data && <Loading />}
        {data && view === 'cards' && (
          <div className="lib-books">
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
                  <span className="lib-book__meta">{title.authors.join(', ')}</span>
                  <Chip size="sm" variant="soft" color={title.available ? 'success' : 'default'}>
                    {title.available}/{title.copies} na estante
                  </Chip>
                </button>
              </div>
            ))}
          </div>
        )}
        {data && view === 'table' && (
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
                ? [{ id: 'place', label: 'Local', render: (title: TitleRow) => title.place ?? '—' }]
                : []),
              {
                id: 'stock',
                label: kind === 'lit' ? 'Na estante' : 'Na escola',
                render: (title) => `${title.available}/${title.copies}`,
              },
            ]}
          />
        )}
        <div className="lib-float">
          <Problem message={action.problem ?? error} />
          <Done message={action.done} />
          {ids.length > 0 && (
            <div className="lib-selection lib-selection--float">
              <strong>{plural(ids.length, 'selecionado', 'selecionados')}</strong>
              {kind === 'lit' && (
                <>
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
                  <Choice
                    label="Acrescentar gênero"
                    items={lists.genres}
                    value={null}
                    action
                    onChange={(value) =>
                      value &&
                      void action.run(
                        () =>
                          api('titles', {
                            method: 'PATCH',
                            body: { titleIds: ids, genreId: Number(value) },
                          }),
                        `Gênero acrescentado: ${plural(ids.length, 'livro', 'livros')}.`,
                      )
                    }
                  />
                </>
              )}
              <Button
                size="sm"
                variant="secondary"
                isPending={action.busy}
                onPress={() =>
                  void action.run(async () =>
                    printLabels(
                      (await api<{ codes: string[] }>('labels', { body: { titleIds: ids } })).codes,
                    ),
                  )
                }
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
              <Button size="sm" variant="ghost" onPress={() => setSelected(new Set())}>
                Limpar
              </Button>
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
      {form === 'quick' && <QuickRegister onClose={() => setForm(null)} />}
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
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  if (!data)
    return (
      <Panel title="Livro" onClose={onClose}>
        {error ? <Problem message={error} /> : <Loading />}
      </Panel>
    );
  const marked = data.copyList.filter((copy) => selected.has(String(copy.id)));
  const copyIds = marked.map((copy) => copy.id);
  const copies = plural(copyIds.length, 'exemplar', 'exemplares');
  const setStatus = (status: 'sumiu' | 'found', result: string) =>
    void action.run(() => api('copies/status', { body: { copyIds, status } }), result);
  const facts = [
    data.kind === 'did'
      ? `${data.subject}${data.grade} · ciclo ${data.cycleStart}–${data.cycleEnd}`
      : data.authors.join(', '),
    data.publisher,
    data.year,
    data.volume && `vol. ${data.volume}`,
    data.isbn && `ISBN ${data.isbn}`,
    data.place,
    data.genres.map((genre) => genre.name).join(', '),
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
        <div className="lib-title__photos">
          {data.photos.map((photo) => (
            <figure key={photo.id} className="lib-photo" data-cover={photo.cover || undefined}>
              <img src={photoUrl(photo.id)} alt={photoLabel(photo)} />
              <figcaption>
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
          ))}
          <PhotoPick
            onPick={(file) =>
              void action.run(() => uploadPhoto(file, data.id, { cover: data.photos.length === 0 }))
            }
          />
        </div>
        <p className="lib-title__facts">{facts.join(' · ')}</p>
      </div>

      <div className="lib-selection">
        <strong>
          {data.available}/{data.copies} {data.kind === 'lit' ? 'na estante' : 'na escola'}
        </strong>
        {adding === null ? (
          <Button size="sm" variant="secondary" onPress={() => setAdding('1')}>
            <Plus className="size-4" /> Exemplares
          </Button>
        ) : (
          <form
            className="flex items-end gap-1"
            onSubmit={(event) => {
              event.preventDefault();
              const quantity = Number(adding);
              void action
                .run(
                  () => api(`titles/${data.id}/copies`, { body: { quantity } }),
                  `Criado: ${plural(quantity, 'exemplar', 'exemplares')}.`,
                )
                .then((ok) => ok && setAdding(null));
            }}
          >
            <Field
              label="Quantos?"
              type="number"
              value={adding}
              onChange={setAdding}
              className="lib-form__qty"
              autoFocus
            />
            <Button size="sm" type="submit" isPending={action.busy}>
              Criar
            </Button>
            <Button size="sm" variant="ghost" onPress={() => setAdding(null)}>
              Cancelar
            </Button>
          </form>
        )}
        <Button
          size="sm"
          variant="secondary"
          onPress={() =>
            void action.run(() =>
              printLabels((copyIds.length ? marked : data.copyList).map((copy) => copy.code)),
            )
          }
        >
          <Printer className="size-4" />{' '}
          {copyIds.length ? 'Etiquetas dos marcados' : 'Todas as etiquetas'}
        </Button>
      </div>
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
          <div className="lib-selection lib-selection--float">
            <strong>{plural(copyIds.length, 'marcado', 'marcados')}</strong>
            <span className="text-muted">Estado:</span>
            <ConditionPicker
              value={null}
              onChange={(value) =>
                value &&
                void action.run(
                  () => api('copies', { method: 'PATCH', body: { copyIds, condition: value } }),
                  `Estado mudado: ${copies}.`,
                )
              }
            />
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
            <Button size="sm" variant="ghost" onPress={() => setSelected(new Set())}>
              Limpar
            </Button>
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
