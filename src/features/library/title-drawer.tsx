import { useEffect, useRef, useState } from 'react';
import { Button, Chip, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { Images, Pencil, Plus, Printer, QrCode, Star, Tag, Trash2, X } from 'lucide-react';
import {
  codeNumber,
  CONDITION_LABELS,
  labelNumbers,
  needsLabel,
  STATUSES,
  statusLabel,
  type CopyRow,
  type TitleDetail,
} from '../../../shared/library/library';
import { DeskCardV1, DeskLinesSkeletonV1, DeskPersonV1 } from '../../shared/ui/desk-v1';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import { api, useLoad } from './api';
import { Cover } from './cover';
import { photoUrl } from './files';
import { DataTable } from './table';
import { TitleForm } from './title-form';
import {
  Choice,
  ConditionPicker,
  Done,
  Field,
  formatDate,
  Panel,
  plural,
  Problem,
  StatusChip,
  textbookFacts,
  useAction,
  useConfirm,
  useLibrary,
  type OpenedTitle,
} from './ui';

type Action = ReturnType<typeof useAction>;
type Confirm = ReturnType<typeof useConfirm>[1];
const copiesText = (count: number) => plural(count, 'exemplar', 'exemplares');

/** How many copies the book has: more are created, and said back before they exist (a 100 typed
 * for 10 makes 90 labels). */
function Quantity({
  title,
  action,
  confirm,
}: Readonly<{ title: TitleDetail; action: Action; confirm: Confirm }>) {
  const [typed, setTyped] = useState<string | null>(null);
  const save = async (total: number) => {
    const more = total - title.copies;
    if (more === 0) return setTyped(null);
    if (
      more > 0 &&
      !(await confirm(
        `Criar ${plural(more, 'exemplar novo', 'exemplares novos')}?`,
        `O livro passa de ${title.copies} para ${total} exemplares.`,
        'Criar',
      ))
    )
      return;
    const made = await action.run(
      () => api<{ codes: string[] }>(`titles/${title.id}/copies`, { body: { total } }),
      ({ codes }) => (codes.length ? `Criado: ${copiesText(codes.length)}.` : null),
    );
    if (!made) return;
    setTyped(null);
    const { codes } = made.answer;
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
      await action.print(codes);
  };
  if (typed === null)
    return (
      <Button size="sm" variant="secondary" onPress={() => setTyped('')}>
        <Plus className="size-4" /> Quantidade
      </Button>
    );
  return (
    <form
      className="lib-inline"
      onSubmit={(event) => {
        event.preventDefault();
        void save(Number(typed));
      }}
    >
      <Field
        label="Novo total"
        type="number"
        value={typed}
        onChange={setTyped}
        className="lib-number"
        autoFocus
      />
      <Button
        size="sm"
        type="submit"
        isPending={action.busy}
        isDisabled={!/^\d{1,4}$/u.test(typed) || Number(typed) < 1}
      >
        Salvar
      </Button>
      <Button size="sm" variant="ghost" onPress={() => setTyped(null)}>
        Cancelar
      </Button>
    </form>
  );
}

/** Labels again, by the numbers of their codes ("5-6, 7, 9"), among this book's copies. */
function LabelRange({ copies, action }: Readonly<{ copies: readonly CopyRow[]; action: Action }>) {
  const [range, setRange] = useState('');
  const print = async () => {
    const numbers = labelNumbers(range);
    if (!numbers) return action.refuse('Digite os números assim: 5-6, 7, 9.');
    const wanted = new Set(numbers);
    const codes = copies.map((copy) => copy.code).filter((code) => wanted.has(codeNumber(code)));
    if (!codes.length) return action.refuse('Nenhum desses números é deste livro.');
    const mine = new Set(codes.map(codeNumber));
    const others = numbers.filter((number) => !mine.has(number));
    const some = others.slice(0, 10).join(', ') + (others.length > 10 ? '…' : '');
    const printed = await action.print(codes, some ? `Fora deste livro: ${some}.` : undefined);
    if (printed) setRange('');
  };
  return (
    <form
      className="lib-inline lib-copies__range"
      onSubmit={(event) => {
        event.preventDefault();
        void print();
      }}
    >
      <Field
        label="Etiquetas por número"
        value={range}
        onChange={setRange}
        placeholder="5-6, 7, 9"
      />
      <Button variant="secondary" type="submit" isDisabled={!range.trim()} isPending={action.busy}>
        <Printer className="size-4" /> Imprimir
      </Button>
    </form>
  );
}

/** What can be done to the copies marked. A tap elsewhere in the book closes it. */
function CopiesBar({
  title,
  marked,
  onClear,
  action,
  confirm,
}: Readonly<{
  title: TitleDetail;
  marked: readonly CopyRow[];
  onClear: () => void;
  action: Action;
  confirm: Confirm;
}>) {
  const { lists } = useLibrary();
  const box = useRef<HTMLDivElement>(null);
  const clear = useRef(onClear);
  clear.current = onClear;
  useEffect(() => {
    // The table, the bar and the lists and questions that open over the book keep it.
    const panel = box.current?.closest('[role="dialog"]');
    if (!panel) return;
    const close = (event: Event) => {
      const target = event.target as Element;
      if (
        target.closest('[role="dialog"]') === panel &&
        !target.closest('.desk-float, [role="grid"], .desk-card__actions')
      )
        clear.current();
    };
    panel.addEventListener('click', close);
    return () => panel.removeEventListener('click', close);
  }, []);
  const copyIds = marked.map((copy) => copy.id);
  const copies = copiesText(copyIds.length);
  const setStatus = (status: 'sumiu' | 'found', result: string) =>
    void action.run(
      () => api<{ changed: number }>('copies/status', { body: { copyIds, status } }),
      ({ changed }) =>
        changed ? `${result}: ${copiesText(changed)}.` : 'Nenhum mudou: estão com alguém.',
    );
  /** The state they all share stays marked, also right after changing it. */
  const [first] = marked;
  const condition = marked.every((copy) => copy.condition === first!.condition)
    ? first!.condition
    : null;
  const labels = marked.every((copy) => copy.labelPrinted === first!.labelPrinted)
    ? [first!.labelPrinted ? 'yes' : 'no']
    : [];
  return (
    <div ref={box} className="desk-float lib-copies__bar">
      <strong>{plural(copyIds.length, 'marcado', 'marcados')}</strong>
      <Button isIconOnly size="sm" variant="ghost" aria-label="Fechar seleção" onPress={onClear}>
        <X className="size-4" />
      </Button>
      <Problem message={action.problem} />
      <div className="lib-copies__set">
        <span className="lib-label">Estado</span>
        <ConditionPicker
          value={condition}
          onChange={(value) =>
            value &&
            void action.run(
              () => api('copies', { method: 'PATCH', body: { copyIds, condition: value } }),
              `Estado mudado: ${copies}.`,
            )
          }
        />
        <span className="lib-label">Etiqueta</span>
        <ToggleButtonGroup
          aria-label="Etiqueta"
          size="sm"
          selectionMode="single"
          selectedKeys={labels}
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
      </div>
      <div className="desk-actions">
        {title.kind === 'lit' && lists.places.length > 0 && (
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
            onPress={() => setStatus('sumiu', 'Marcado como SUMIU')}
          >
            Sumiu
          </Button>
        )}
        {marked.some((copy) => copy.status === 'perdido' || copy.status === 'sumiu') && (
          <Button
            size="sm"
            variant="secondary"
            onPress={() => setStatus('found', 'De volta à estante')}
          >
            Encontrado / reposto
          </Button>
        )}
        <Button
          size="sm"
          variant="secondary"
          isPending={action.busy}
          onPress={() => void action.print(marked.map((copy) => copy.code))}
        >
          <Printer className="size-4" /> Etiquetas
        </Button>
        <Button
          size="sm"
          variant="danger-soft"
          onPress={async () => {
            if (
              (await confirm(
                `Excluir ${copies}?`,
                'O histórico deles some de vez.',
                'Excluir',
                title.kind === 'did' ? 'EXCLUIR' : undefined,
              )) &&
              (await action.run(
                () => api('copies/delete', { body: { copyIds } }),
                `Excluído: ${copies}.`,
              ))
            )
              onClear();
          }}
        >
          <Trash2 className="size-4" /> Excluir
        </Button>
        <Button size="sm" variant="primary" onPress={onClear}>
          OK
        </Button>
      </div>
    </div>
  );
}

/** The state and return photos of its copies; any of them can become the cover. */
function Photos({
  photos,
  action,
  confirm,
}: Readonly<{ photos: TitleDetail['photos']; action: Action; confirm: Confirm }>) {
  return (
    <DeskCardV1 icon={Images} title="Fotos" count={photos.length}>
      <ul className="lib-photos">
        {photos.map((photo) => {
          const kind = photo.fromReturn ? 'devolução' : 'estado';
          const label = photo.code ? `${photo.code} · ${kind}` : 'Foto';
          return (
            <li key={photo.id}>
              <img src={photoUrl(photo.id)} alt={label} loading="lazy" />
              <span>{label}</span>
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
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={`Apagar foto ${label}`}
                onPress={async () => {
                  if (await confirm('Apagar esta foto?', undefined, 'Excluir'))
                    await action.run(() => api(`photos/${photo.id}`, { method: 'DELETE' }));
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          );
        })}
      </ul>
    </DeskCardV1>
  );
}

/** Who has a copy (with the class and the date), or where it is. */
function whereIs(copy: CopyRow): { name: string; note?: string } {
  const { holder } = copy;
  if (!holder) return { name: (copy.status === 'sumiu' ? null : copy.place) ?? '—' };
  const until = holder.dueOn && `até ${formatDate(holder.dueOn)}`;
  return { name: holder.name, note: [holder.group, until].filter(Boolean).join(' · ') };
}

/** A book: its data, photos and every copy, with what can be done to them. */
export function TitleDrawer({
  title,
  onClose,
}: Readonly<{ title: OpenedTitle; onClose: () => void }>) {
  const { version, openCopy } = useLibrary();
  const { data, error, change } = useLoad<TitleDetail>(`titles/${title.id}`, version);
  const [editing, setEditing] = useState(false);
  const [states, setStates] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dialog, confirm] = useConfirm();
  const action = useAction();
  if (!data)
    return (
      <Panel lead={<Cover title={title} size="page" />} title={title.name} onClose={onClose}>
        {error ? <Problem message={error} retry /> : <DeskLinesSkeletonV1 lines={10} />}
      </Panel>
    );
  const literary = data.kind === 'lit';
  const shown = data.copyList.filter((copy) => !states.size || states.has(copy.status));
  const marked = shown.filter((copy) => selected.has(String(copy.id)));
  const unlabeled = data.copyList.filter(needsLabel);
  const others = data.photos.filter((photo) => !photo.cover);
  const facts = [
    literary ? data.authors.join(', ') : textbookFacts(data),
    data.publisher,
    data.year,
    data.volume && `vol. ${data.volume}`,
    data.isbn && `ISBN ${data.isbn}`,
    data.place,
  ].filter(Boolean);
  const toggleLabel = (copy: CopyRow) =>
    action.run(async () => {
      const printed = !copy.labelPrinted;
      await api('copies/labels', { body: { copyIds: [copy.id], printed } });
      change((now) => ({
        ...now,
        copyList: now.copyList.map((row) =>
          row.id === copy.id ? { ...row, labelPrinted: printed } : row,
        ),
      }));
    });
  return (
    <Panel
      lead={<Cover title={data} size="page" />}
      title={data.name}
      note={facts.join(' · ')}
      onClose={onClose}
      footer={
        <>
          <Button
            size="sm"
            variant="danger-soft"
            onPress={async () => {
              if (
                (await confirm(
                  'Excluir este livro?',
                  'Os exemplares, as fotos e o histórico somem de vez.',
                  'Excluir',
                  literary ? undefined : 'EXCLUIR',
                )) &&
                (await action.run(() => api('titles/delete', { body: { titleIds: [data.id] } })))
              )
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
      <Problem message={error} retry />
      {marked.length === 0 && <Problem message={action.problem} />}
      <Done message={action.done} />
      <DeskCardV1
        icon={QrCode}
        title="Exemplares"
        count={`${data.available}/${data.copies} ${literary ? 'na estante' : 'na escola'}`}
        actions={
          <>
            {unlabeled.length > 0 && (
              <Button
                size="sm"
                variant="secondary"
                isPending={action.busy}
                onPress={() => void action.print(unlabeled.map((copy) => copy.code))}
              >
                <Printer className="size-4" /> Imprimir{' '}
                {plural(unlabeled.length, 'etiqueta nova', 'etiquetas novas')}
              </Button>
            )}
            <Quantity title={data} action={action} confirm={confirm} />
          </>
        }
      >
        <div className="lib-copies__tools">
          <FilterTagsV1
            label="Situação"
            inline
            selected={states}
            onChange={setStates}
            options={STATUSES.map((status) => ({
              id: status,
              label: statusLabel(status, data.kind),
              count: data.copyList.filter((copy) => copy.status === status).length,
            })).filter(({ id: status, count }) => count > 0 || states.has(status))}
          />
          <LabelRange copies={data.copyList} action={action} />
        </div>
        <DataTable<CopyRow>
          label="Exemplares"
          rows={shown}
          rowKey={(copy) => copy.id}
          selected={selected}
          onSelect={setSelected}
          onOpen={(copy) => openCopy(copy.code)}
          columns={[
            {
              id: 'code',
              label: 'Código',
              render: (copy) => (
                <DeskPersonV1 name={<span className="lib-code">{copy.code}</span>} />
              ),
            },
            {
              id: 'label',
              label: 'Etiqueta',
              render: (copy) => (
                <Button
                  size="sm"
                  variant="ghost"
                  className="lib-chip-button"
                  aria-label={`Marcar etiqueta de ${copy.code} como ${copy.labelPrinted ? 'não impressa' : 'impressa'}`}
                  onPress={() => void toggleLabel(copy)}
                >
                  <Chip size="sm" variant="soft" color={copy.labelPrinted ? 'success' : 'danger'}>
                    <Tag size={12} aria-hidden className="lib-narrow" />
                    <span className="lib-wide">
                      {copy.labelPrinted ? 'ETIQUETA' : 'SEM ETIQUETA'}
                    </span>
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
                  {copy.condition && <small>{CONDITION_LABELS[copy.condition]}</small>}
                  <small className="lib-narrow">{whereIs(copy).name}</small>
                </span>
              ),
            },
            {
              id: 'who',
              label: 'Onde está',
              className: 'lib-wide',
              render: (copy) => <DeskPersonV1 {...whereIs(copy)} />,
            },
          ]}
        />
      </DeskCardV1>
      {others.length > 0 && <Photos photos={others} action={action} confirm={confirm} />}
      {marked.length > 0 && (
        <CopiesBar
          title={data}
          marked={marked}
          onClear={() => setSelected(new Set())}
          action={action}
          confirm={confirm}
        />
      )}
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
