import { useState } from 'react';
import { Button, Chip } from '@heroui/react';
import {
  BookUp,
  Camera,
  ChevronRight,
  History,
  Printer,
  SearchX,
  Trash2,
  UserRound,
} from 'lucide-react';
import { CONDITION_LABELS, type CopyDetail, type Holder } from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { api, LibraryError, useLoad } from './api';
import { LendBox, RenewBox, ReturnBox } from './circulation';
import { Cover } from './cover';
import { photoUrl, uploadPhoto } from './files';
import { ReaderPhoto } from './person';
import { PhotoPick } from './photo-pick';
import {
  Done,
  formatDate,
  Panel,
  Problem,
  StatusChip,
  todayIso,
  useAction,
  useConfirm,
  useLibrary,
} from './ui';

/** Whoever had the copy before the loan being undone. */
type Previous = { loanId: number; name: string };
/** The photo of a return already saved, kept until it is sent. */
type Pending = { loanId: number; file: File };

/** Someone else gave the book back meanwhile. */
const ENDED = 'Nada mudou: este empréstimo já terminou.';

/** Who has the copy, and what can be done about it. */
function HolderCard({
  copy,
  holder,
  action,
  onPhoto,
}: Readonly<{
  copy: CopyDetail;
  holder: Holder;
  action: ReturnType<typeof useAction>;
  onPhoto: (photo: Pending) => void;
}>) {
  const { openReader } = useLibrary();
  const [mode, setMode] = useState<'return' | 'renew' | null>(null);
  const [previous, setPrevious] = useState<Previous | null>(null);
  const [dialog, confirm] = useConfirm();
  const lost = copy.status === 'perdido';
  const late = Boolean(holder.dueOn && holder.dueOn < todayIso() && !lost);
  const setStatus = (status: 'perdido' | 'found', result: string) =>
    action.run(
      () =>
        api<{ changed: number }>('copies/status', {
          body: { copyIds: [copy.id], status, loanIds: [holder.loanId] },
        }),
      ({ changed }) => (changed ? result : ENDED),
    );
  /** Without `to`, the server says first whether the book was with someone else before. */
  const undo = async (to?: number) => {
    const done = await action.run(async () => {
      try {
        const loan = `loans/${holder.loanId}`;
        await api(to === undefined ? loan : `${loan}?previous=${to}`, { method: 'DELETE' });
        return null;
      } catch (error) {
        const before =
          error instanceof LibraryError ? (error.extra.previous as Previous | undefined) : null;
        if (!before) throw error;
        return before;
      }
    });
    if (done) setPrevious(done.answer);
  };
  return (
    <DeskCardV1
      icon={UserRound}
      tone={late || lost ? 'danger' : 'accent'}
      title={lost ? 'Perdido com' : 'Está com'}
      actions={
        late && (
          <Chip size="sm" color="danger" variant="soft">
            Atrasado
          </Chip>
        )
      }
    >
      <ul className="lib-hits">
        <li>
          <button type="button" onClick={() => openReader(holder)}>
            <DeskPersonV1
              photo={<ReaderPhoto reader={holder} />}
              name={holder.name}
              note={[
                holder.group,
                `desde ${formatDate(holder.outOn)}`,
                holder.dueOn && `até ${formatDate(holder.dueOn)}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            />
            <ChevronRight className="size-4 text-muted" aria-hidden="true" />
          </button>
        </li>
      </ul>
      {previous && (
        <div className="lib-stack">
          <p className="lib-say">
            Antes, este livro estava com <strong>{previous.name}</strong>.
          </p>
          <div className="desk-actions">
            <Button
              variant="primary"
              isPending={action.busy}
              onPress={() => void undo(previous.loanId)}
            >
              Volta para essa pessoa
            </Button>
            <Button variant="secondary" isPending={action.busy} onPress={() => void undo(0)}>
              Fica na estante
            </Button>
            <Button variant="ghost" onPress={() => setPrevious(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
      {!previous && lost && (
        <Button
          variant="primary"
          isPending={action.busy}
          onPress={() => void setStatus('found', 'De volta à estante.')}
        >
          Encontrado / reposto
        </Button>
      )}
      {!previous && !lost && mode === null && (
        <div className="desk-actions">
          <Button variant="primary" onPress={() => setMode('return')}>
            Devolver
          </Button>
          {copy.title.kind === 'lit' && (
            <Button variant="secondary" onPress={() => setMode('renew')}>
              Renovar
            </Button>
          )}
          <Button
            variant="secondary"
            onPress={async () => {
              if (await confirm('Marcar como PERDIDO?', `Fica como pendência de ${holder.name}.`))
                await setStatus('perdido', 'Marcado como PERDIDO.');
            }}
          >
            Perdido
          </Button>
          <Button
            variant="ghost"
            onPress={async () => {
              if (
                await confirm(
                  'Excluir este empréstimo?',
                  'Use só se foi lançado por engano. Nada fica registrado.',
                  'Excluir',
                )
              )
                await undo();
            }}
          >
            Lançado por engano
          </Button>
        </div>
      )}
      {!previous && !lost && mode === 'return' && (
        <ReturnBox
          loanIds={[holder.loanId]}
          before={copy.condition}
          withPhoto
          onDone={([loanId], file) => {
            if (loanId && file) onPhoto({ loanId, file });
            else action.report(loanId ? 'Devolvido.' : 'Já estava devolvido.');
          }}
          onCancel={() => setMode(null)}
        />
      )}
      {!previous && !lost && mode === 'renew' && (
        <RenewBox
          loanIds={[holder.loanId]}
          action={action}
          onDone={(dueOn, renewed) => {
            setMode(null);
            action.report(renewed ? `Renovado até ${formatDate(dueOn)}.` : ENDED);
          }}
          onCancel={() => setMode(null)}
        />
      )}
      {dialog}
    </DeskCardV1>
  );
}

/** A scanned or typed copy: who has it, the one action that fits now, its state and its past. */
export function CopyDrawer({ code, onClose }: Readonly<{ code: string; onClose: () => void }>) {
  const { version, openTitle } = useLibrary();
  const { data, error } = useLoad<CopyDetail>('copies/' + encodeURIComponent(code), version);
  const action = useAction();
  const [pending, setPending] = useState<Pending | null>(null);
  const [dialog, confirm] = useConfirm();
  if (!data)
    return (
      <Panel
        lead={<span className="lib-cover" data-size="page" />}
        title={<span className="lib-code">{code}</span>}
        onClose={onClose}
      >
        {error ? <Problem message={error} retry /> : <DeskLinesSkeletonV1 lines={6} />}
      </Panel>
    );
  const { title, holder } = data;
  const lit = title.kind === 'lit';
  const sendPhoto = async (photo: Pending) => {
    setPending(photo);
    const sent = await action.run(
      () => uploadPhoto(photo.file, title.id, { loanId: photo.loanId }),
      'Devolvido.',
    );
    if (sent) setPending(null);
  };
  return (
    <Panel
      lead={<Cover title={title} size="page" />}
      title={<span className="lib-code">{data.code}</span>}
      note={
        <>
          <button type="button" className="lib-link" onClick={() => openTitle(title)}>
            {title.name}
          </button>
          <StatusChip status={data.status} kind={title.kind} />
          <span>{data.condition ? CONDITION_LABELS[data.condition] : 'Sem estado'}</span>
          {data.place && <span>{data.place}</span>}
        </>
      }
      onClose={onClose}
      footer={
        <Button
          size="sm"
          variant="ghost"
          isPending={action.busy}
          onPress={() => void action.print([data.code])}
        >
          <Printer className="size-4" /> Reimprimir etiqueta
        </Button>
      }
    >
      <Problem message={error} retry />
      <Problem message={action.problem} />
      <Done message={action.done} />
      {pending && (
        <DeskCardV1
          icon={Camera}
          tone="warning"
          title={action.busy ? 'Devolvido; enviando a foto…' : 'Devolvido; falta enviar a foto'}
        >
          <div className="desk-actions">
            <Button
              variant="primary"
              isPending={action.busy}
              onPress={() => void sendPhoto(pending)}
            >
              Enviar a foto de novo
            </Button>
            <Button variant="ghost" isDisabled={action.busy} onPress={() => setPending(null)}>
              Seguir sem a foto
            </Button>
          </div>
        </DeskCardV1>
      )}
      {holder && (
        <HolderCard
          key={holder.loanId}
          copy={data}
          holder={holder}
          action={action}
          onPhoto={(photo) => void sendPhoto(photo)}
        />
      )}
      {!holder && data.status === 'sumiu' && (
        <DeskCardV1 icon={SearchX} tone="warning" title="Este livro sumiu">
          <Button
            variant="primary"
            isPending={action.busy}
            onPress={() =>
              void action.run(
                () => api('copies/status', { body: { copyIds: [data.id], status: 'found' } }),
                'De volta à estante.',
              )
            }
          >
            Encontrado
          </Button>
        </DeskCardV1>
      )}
      {!holder && data.status !== 'sumiu' && (
        <DeskCardV1 icon={BookUp} title={lit ? 'Emprestar' : 'Entregar'}>
          <LendBox
            codes={[data.code]}
            literary={lit}
            stateless={data.condition === null}
            onDone={() => action.report(lit ? 'Emprestado.' : 'Entregue.')}
          />
        </DeskCardV1>
      )}
      <DeskCardV1
        icon={Camera}
        title="Fotos do estado"
        count={data.photos.length || null}
        actions={
          <PhotoPick
            onPick={(file) =>
              void action.run(
                () => uploadPhoto(file, title.id, { copyId: data.id }),
                'Foto guardada.',
              )
            }
          />
        }
      >
        {data.photos.length > 0 && (
          <ul className="lib-photos">
            {data.photos.map((photo) => {
              const label = `${formatDate(photo.takenOn)}${photo.fromReturn ? ' · devolução' : ''}`;
              return (
                <li key={photo.id}>
                  <img src={photoUrl(photo.id)} alt={`Estado em ${label}`} loading="lazy" />
                  <span>{label}</span>
                  <Button
                    isIconOnly
                    size="sm"
                    variant="ghost"
                    aria-label={`Apagar foto de ${label}`}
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
        )}
      </DeskCardV1>
      <DeskCardV1 icon={History} title="Quem já usou" count={data.history.length}>
        {data.history.length === 0 ? (
          <DeskEmptyV1 icon={History}>Ninguém ainda.</DeskEmptyV1>
        ) : (
          <ul className="lib-history">
            {data.history.map((row) => (
              <li key={row.loanId}>
                <DeskPersonV1
                  name={row.name}
                  note={`${formatDate(row.outOn)} a ${formatDate(row.returnedOn)} · ${row.outBy}${
                    row.inBy && row.inBy !== row.outBy ? ` / ${row.inBy}` : ''
                  }`}
                />
                {row.condition && (
                  <DeskValueV1 tone={row.condition === 'ruim' ? 'danger' : undefined}>
                    {CONDITION_LABELS[row.condition]}
                  </DeskValueV1>
                )}
                {row.note && <p>{row.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </DeskCardV1>
      {dialog}
    </Panel>
  );
}
