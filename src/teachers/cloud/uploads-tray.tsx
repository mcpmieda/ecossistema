import { Button } from '@heroui/react';
import { Check, RotateCw, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { KindPicture, sizeText } from './kinds';
import type { Upload, Uploads } from './uploads';

const saying = ({ state, share, size, why }: Upload) => {
  switch (state) {
    case 'waiting':
      return 'Na fila';
    case 'sending':
      return share < 1 ? `${Math.floor(share * 100)}% de ${sizeText(size)}` : 'Guardando';
    case 'done':
      return 'Guardado';
    case 'clash':
      return 'Já existe um com esse nome';
    case 'failed':
      return why ?? 'Não foi';
  }
};
/** What is being sent, over the page, until the teacher closes it. */
export function UploadsTray({
  uploads: { uploads, again, drop },
  onOpen,
}: Readonly<{ uploads: Uploads; onOpen: (item: CloudItemV1, into: CloudTrailV1) => void }>) {
  if (!uploads.length) return null;
  const of = (...states: Upload['state'][]) =>
    uploads.filter(({ state }) => states.includes(state)).map(({ id }) => id);
  const going = of('waiting', 'sending');
  const clashes = of('clash');
  const isOver = !going.length;
  const title = isOver
    ? `${of('done').length} de ${uploads.length} guardados`
    : `Enviando ${uploads.length - going.length + 1} de ${uploads.length}`;
  return (
    <aside className="nv-tray" aria-label="Envios">
      <header>
        <strong>
          <output>{title}</output>
        </strong>
        <button
          type="button"
          aria-label={isOver ? 'Fechar' : 'Parar tudo'}
          onClick={() => drop(uploads.map(({ id }) => id))}
        >
          <X size={17} aria-hidden="true" />
        </button>
      </header>
      {clashes.length ? (
        <div className="nv-clash">
          <p>
            {clashes.length === 1
              ? 'Já existe um com esse nome.'
              : `${clashes.length} já existem aqui.`}
          </p>
          <Button size="sm" onPress={() => again(clashes, 'rename')}>
            Ficar com os dois
          </Button>
          <Button size="sm" variant="secondary" onPress={() => again(clashes, 'replace')}>
            Trocar
          </Button>
        </div>
      ) : null}
      <ul>
        {uploads.map((upload) => {
          const { id, name, share, state, item, into } = upload;
          return (
            <li key={id} data-state={state} style={{ '--share': share } as CSSProperties}>
              <KindPicture item={{ name, kind: 'file' }} />
              <button
                type="button"
                className="nv-sent"
                disabled={!item}
                onClick={() => item && onOpen(item, into)}
              >
                <strong>{name}</strong>
                <small>{saying(upload)}</small>
              </button>
              {state === 'done' ? <Check size={17} aria-hidden="true" /> : null}
              {state === 'failed' ? (
                <button
                  type="button"
                  aria-label={`Enviar ${name} de novo`}
                  onClick={() => again([id], 'fail')}
                >
                  <RotateCw size={16} aria-hidden="true" />
                </button>
              ) : null}
              {state === 'done' ? null : (
                <button type="button" aria-label={`Não enviar ${name}`} onClick={() => drop([id])}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
