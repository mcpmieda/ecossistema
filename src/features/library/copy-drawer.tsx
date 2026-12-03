import { useState } from 'react';
import { Button, Chip } from '@heroui/react';
import { CONDITION_LABELS, type CopyDetail } from '../../../shared/library/library';
import { api, errorText, useLoad } from './api';
import { LendBox, ReturnBox } from './circulation';
import { printLabels } from './files';
import {
  Done,
  Field,
  formatDate,
  Loading,
  Panel,
  Problem,
  StatusChip,
  todayIso,
  useConfirm,
  useLibrary,
} from './ui';

/** A scanned or typed copy: who has it and the one action that fits now. */
export function CopyDrawer({ code, onClose }: Readonly<{ code: string; onClose: () => void }>) {
  const { version, changed, openTitle, openReader } = useLibrary();
  const { data, error } = useLoad<CopyDetail>('copies/' + encodeURIComponent(code), version);
  const [mode, setMode] = useState<'return' | 'renew' | null>(null);
  const [dueOn, setDueOn] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [dialog, confirm] = useConfirm();
  const run = async (work: () => Promise<unknown>, result?: string) => {
    setProblem(null);
    setDone(null);
    try {
      await work();
      changed();
      setMode(null);
      setDone(result ?? null);
    } catch (error_) {
      setProblem(errorText(error_));
    }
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
        <Button size="sm" variant="ghost" onPress={() => void printLabels([data.code])}>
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
        <LendBox key={version} copyIds={[data.id]} literary={lit} onDone={() => undefined} />
      )}
      <Problem message={problem} />
      <Done message={done} />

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
