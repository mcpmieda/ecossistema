import { useState } from 'react';
import { Button, Chip } from '@heroui/react';
import { Trash2 } from 'lucide-react';
import { CONDITION_LABELS, type CopyDetail } from '../../../shared/library/library';
import { api, useLoad } from './api';
import { LendBox, ReturnBox } from './circulation';
import { photoUrl, uploadPhoto } from './files';
import { PhotoPick } from './title-form';
import {
  Done,
  Field,
  formatDate,
  Loading,
  Panel,
  printLabelsAndAsk,
  Problem,
  StatusChip,
  todayIso,
  useAction,
  useConfirm,
  useLibrary,
} from './ui';

/** A scanned or typed copy: who has it and the one action that fits now. */
export function CopyDrawer({ code, onClose }: Readonly<{ code: string; onClose: () => void }>) {
  const { version, openTitle, openReader } = useLibrary();
  const { data, error } = useLoad<CopyDetail>('copies/' + encodeURIComponent(code), version);
  const [mode, setMode] = useState<'return' | 'renew' | null>(null);
  const [dueOn, setDueOn] = useState('');
  const action = useAction();
  const [dialog, confirm] = useConfirm();
  const run = async (work: () => Promise<unknown>, result?: string) => {
    if (await action.run(work, result)) setMode(null);
  };
  if (!data)
    return (
      <Panel title={code} onClose={onClose}>
        {error ? <Problem message={error} /> : <Loading />}
      </Panel>
    );
  const lit = data.title.kind === 'lit';
  const holder = data.holder;
  const late = holder?.dueOn ? holder.dueOn < todayIso() && data.status === 'emprestado' : false;
  return (
    <Panel
      title={
        <span className="flex flex-wrap items-center gap-2">
          <span className="lib-code">{data.code}</span>
          <StatusChip status={data.status} kind={data.title.kind} />
        </span>
      }
      onClose={onClose}
      footer={
        <Button
          size="sm"
          variant="ghost"
          onPress={() => void printLabelsAndAsk([data], confirm, action)}
        >
          Reimprimir etiqueta
        </Button>
      }
    >
      <button type="button" className="lib-link lib-big" onClick={() => openTitle(data.title.id)}>
        {data.title.name}
      </button>
      <p className="text-sm text-muted">
        Estado: {data.condition ? CONDITION_LABELS[data.condition] : 'sem estado'}
        {data.place ? ` · ${data.place}` : ''}
      </p>
      <div className="lib-title__photos">
        {data.photos.map((photo) => {
          const label = `${formatDate(photo.takenOn)}${photo.fromReturn ? ' · devolução' : ''}`;
          return (
            <figure key={photo.id} className="lib-photo">
              <img src={photoUrl(photo.id)} alt={`Estado em ${label}`} />
              <figcaption>
                <span>{label}</span>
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
        })}
        <PhotoPick
          label="foto do estado"
          onPick={(file) =>
            void action.run(
              () => uploadPhoto(file, data.title.id, { copyId: data.id }),
              'Foto guardada.',
            )
          }
        />
      </div>

      {holder && (
        <div className="lib-box" data-tone={late ? 'danger' : undefined}>
          <button
            type="button"
            className="lib-link lib-big"
            onClick={() => openReader(holder.person)}
          >
            {holder.name}
          </button>
          <p className="text-sm">
            {holder.group} · desde {formatDate(holder.outOn)}
            {holder.dueOn && ` · devolver até ${formatDate(holder.dueOn)}`}
            {late && (
              <Chip size="sm" color="danger" variant="soft" className="ml-2">
                atrasado
              </Chip>
            )}
          </p>
          {data.status === 'perdido' ? (
            <Button
              variant="primary"
              onPress={() =>
                void run(() =>
                  api('copies/status', { body: { copyIds: [data.id], status: 'found' } }),
                )
              }
            >
              Encontrado / reposto
            </Button>
          ) : (
            mode === null && (
              <div className="flex flex-wrap gap-1">
                <Button variant="primary" onPress={() => setMode('return')}>
                  Devolver
                </Button>
                {lit && (
                  <Button variant="secondary" onPress={() => setMode('renew')}>
                    Renovar
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onPress={async () => {
                    if (
                      await confirm(
                        'Marcar como PERDIDO?',
                        `Fica como pendência de ${holder.name}.`,
                      )
                    )
                      await run(() =>
                        api('copies/status', { body: { copyIds: [data.id], status: 'perdido' } }),
                      );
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
                      await run(() => api(`loans/${holder.loanId}`, { method: 'DELETE' }));
                  }}
                >
                  Lançado por engano
                </Button>
              </div>
            )
          )}
          {mode === 'return' && (
            <ReturnBox
              copyIds={[data.id]}
              before={data.condition}
              titleId={data.title.id}
              onDone={() => setMode(null)}
              onCancel={() => setMode(null)}
            />
          )}
          {mode === 'renew' && (
            <form
              className="flex items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void run(
                  () => api(`loans/${holder.loanId}/renew`, { body: { dueOn } }),
                  `Renovado até ${formatDate(dueOn)}.`,
                );
              }}
            >
              <Field
                label="Novo prazo"
                type="date"
                value={dueOn}
                onChange={setDueOn}
                className="lib-form__date"
                autoFocus
              />
              <Button type="submit" variant="primary" isDisabled={!dueOn}>
                Salvar
              </Button>
              <Button variant="ghost" onPress={() => setMode(null)}>
                Cancelar
              </Button>
            </form>
          )}
        </div>
      )}

      {!holder && data.status === 'sumiu' && (
        <Button
          variant="secondary"
          onPress={() =>
            void run(() => api('copies/status', { body: { copyIds: [data.id], status: 'found' } }))
          }
        >
          Encontrado
        </Button>
      )}
      {!holder && data.status !== 'sumiu' && (
        <LendBox
          key={version}
          copyIds={[data.id]}
          literary={lit}
          stateless={data.condition === null}
          onDone={() => undefined}
        />
      )}
      <Problem message={action.problem} />
      <Done message={action.done} />

      {data.history.length > 0 && (
        <section>
          <h3 className="lib-subtitle">Quem já usou</h3>
          <ul className="lib-history">
            {data.history.map((row) => (
              <li key={row.loanId}>
                <strong>{row.name}</strong> · {formatDate(row.outOn)} a {formatDate(row.returnedOn)}
                {row.condition && ` · voltou ${CONDITION_LABELS[row.condition]}`}
                {row.note && <em> · {row.note}</em>}
                <span className="text-muted">
                  {' '}
                  · {row.outBy}
                  {row.inBy && row.inBy !== row.outBy ? ` / ${row.inBy}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {dialog}
    </Panel>
  );
}
