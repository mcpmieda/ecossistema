import { Avatar, Button } from '@heroui/react';
import { ExternalLink, RotateCcw, School, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  CLOUD_BIN_DAYS_V1,
  CLOUD_ONEDRIVE_V1,
  type CloudDroppedV1,
  type CloudItemV1,
  type CloudSentV1,
  type CloudSharedV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { teacherPhotoSrcV1 } from '../../../shared/teachers/portal-v1';
import { change, CloudError, readBin, readFolder, readShared, WHY, whyOf } from './cloud-server';
import { SureWindow } from './dialogs';
import { Empty } from './empty';
import { KindPicture, personText, sizeText, whenText } from './kinds';

/** What the Microsoft's own page shows of what others share with the account, outside the school's portal. */
const MICROSOFT = 'https://eduieda-my.sharepoint.com/';

/** What is read of a place, and the way to read it again. */
function useRead<What>(ask: () => Promise<What>) {
  const [found, setFound] = useState<What | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const read = useCallback(async () => {
    try {
      setFound(await ask());
      setWhy(null);
    } catch (cause) {
      setWhy(whyOf(cause));
    }
  }, [ask]);
  useEffect(() => void read(), [read]);
  return { found, why, read };
}
function Missing({ why, read }: Readonly<{ why: string; read: () => Promise<void> }>) {
  return (
    <Empty title={why}>
      <Button variant="secondary" onPress={() => void read()}>
        Tentar de novo
      </Button>
    </Empty>
  );
}

function SentLine({
  sent,
  person,
  onOpen,
  onAway,
  away,
}: Readonly<{
  sent: CloudSentV1;
  /** Whoever is on the other side. */
  person: CloudSentV1['by'];
  onOpen?: () => void;
  onAway?: () => void;
  away?: string;
}>) {
  const { name, isFolder, at } = sent;
  return (
    <li>
      <button type="button" disabled={!onOpen} onClick={onOpen}>
        <KindPicture item={{ name, kind: isFolder ? 'folder' : 'file', children: 1 }} />
        <span>
          <strong>{name}</strong>
          <small>{whenText(at)}</small>
        </span>
        <span className="nv-person">
          {person ? (
            <Avatar size="sm">
              <Avatar.Image src={teacherPhotoSrcV1(person.oid)} alt="" loading="lazy" />
              <Avatar.Fallback>{person.name.charAt(0)}</Avatar.Fallback>
            </Avatar>
          ) : (
            <School size={18} aria-hidden="true" />
          )}
          {person ? personText(person.name) : 'Secretaria'}
        </span>
      </button>
      {onAway ? (
        <button type="button" className="nv-more" aria-label={away} title={away} onClick={onAway}>
          <X size={16} aria-hidden="true" />
        </button>
      ) : null}
    </li>
  );
}
function Part({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className="nv-part">
      <h2>{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

/** What others sent the teacher, what the school gives to all and what the teacher sent. */
export function SharedPage({
  onOpen,
  onTell,
}: Readonly<{
  /** What was sent, read now: a file or a folder, and where it begins. */
  onOpen: (item: CloudItemV1, from: CloudTrailV1) => void;
  onTell: (line: string) => void;
}>) {
  const { found, why, read } = useRead<CloudSharedV1>(readShared);
  const open = async ({ id, item, name, isFolder }: CloudSentV1) => {
    try {
      const from = { from: id, ids: [] };
      const folder = await readFolder(from);
      const now =
        folder.state === 'folder' ? folder.items.find((one) => one.id === item) : undefined;
      if (now) onOpen(now, from);
    } catch (cause) {
      const isGone = cause instanceof CloudError && cause.reason === 'gone';
      const what = isFolder ? 'a pasta' : 'o arquivo';
      onTell(isGone ? `${name}: quem enviou tirou ${what} de lá.` : whyOf(cause));
    }
  };
  const take = async ({ id }: CloudSentV1) => {
    try {
      const [outcome] = await change({ operation: 'unsend', id });
      if (outcome?.done === false) onTell(WHY[outcome.reason]);
    } catch (cause) {
      onTell(whyOf(cause));
    }
    void read();
  };
  const school = found?.received.filter(({ by }) => !by) ?? [];
  const received = found?.received.filter(({ by }) => by) ?? [];
  return (
    <div className="nv-places-in">
      {why ? <Missing why={why} read={read} /> : null}
      {found && !found.received.length && !found.sent.length && !found.onDrive.items.length ? (
        <Empty title="Ninguém enviou nada ainda." />
      ) : null}
      {school.length ? (
        <Part title="Da secretaria">
          {school.map((sent) => (
            <SentLine key={sent.id} sent={sent} person={null} onOpen={() => void open(sent)} />
          ))}
        </Part>
      ) : null}
      {received.length ? (
        <Part title="Enviados para você">
          {received.map((sent) => (
            <SentLine
              key={sent.id}
              sent={sent}
              person={sent.by}
              onOpen={() => void open(sent)}
              onAway={() => void take(sent)}
              away={`Tirar ${sent.name} da lista`}
            />
          ))}
        </Part>
      ) : null}
      {found?.onDrive.items.length ? (
        <Part title="Compartilhados com você no OneDrive">
          {found.onDrive.items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onOpen(item, { from: `${CLOUD_ONEDRIVE_V1}${item.id}`, ids: [] })}
              >
                <KindPicture item={item} />
                <span>
                  <strong>{item.name}</strong>
                  <small>{whenText(item.changedAt)}</small>
                </span>
              </button>
            </li>
          ))}
        </Part>
      ) : null}
      {found?.sent.length ? (
        <Part title="Que você enviou">
          {found.sent.map((sent) => (
            <SentLine
              key={sent.id}
              sent={sent}
              person={sent.to}
              onAway={() => void take(sent)}
              away={`Parar de enviar ${sent.name}`}
            />
          ))}
        </Part>
      ) : null}
      {found?.onDrive.isCut ? (
        <p className="nv-cut">Há mais do que cabe aqui. Veja todos na página da Microsoft:</p>
      ) : null}
      {found ? (
        <a className="nv-microsoft" href={MICROSOFT} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} aria-hidden="true" />
          Ver no OneDrive o que outras pessoas compartilharam com a sua conta
        </a>
      ) : null}
    </div>
  );
}

const DAY_MS = 86_400_000;
/** In how many days it leaves the bin by itself. */
function leavesText(at: string): string {
  const days = Math.ceil((Date.parse(at) + CLOUD_BIN_DAYS_V1 * DAY_MS - Date.now()) / DAY_MS);
  if (days <= 1) return 'sai da lixeira em 1 dia';
  return `sai da lixeira em ${days} dias`;
}
/** What the teacher deleted here, until it goes back or goes for good. */
export function BinPage({ onTell }: Readonly<{ onTell: (line: string) => void }>) {
  const { found, why, read } = useRead<readonly CloudDroppedV1[]>(readBin);
  const [erasing, setErasing] = useState<readonly CloudDroppedV1[] | null>(null);
  const [going, setGoing] = useState<ReadonlySet<string>>(new Set());
  const AT_ONCE = 20;
  const act = async (operation: 'restore' | 'erase', some: readonly CloudDroppedV1[]) => {
    const ids = some.map(({ item }) => item.id);
    setGoing(new Set(ids));
    try {
      for (let at = 0; at < ids.length; at += AT_ONCE) {
        const outcomes = await change({ operation, ids: ids.slice(at, at + AT_ONCE) });
        const failed = outcomes.find((one) => !one.done);
        if (failed && !failed.done) onTell(WHY[failed.reason]);
      }
      if (operation === 'restore')
        onTell(some.length === 1 ? `${some[0]!.name} voltou.` : `${some.length} itens voltaram.`);
    } catch (cause) {
      onTell(whyOf(cause));
    }
    await read();
    setGoing(new Set());
  };
  if (why) return <Missing why={why} read={read} />;
  if (!found) return null;
  if (!found.length) return <Empty title="A lixeira está vazia." />;
  return (
    <div className="nv-places-in">
      <div className="nv-bar">
        <p>
          {found.length === 1 ? '1 item' : `${found.length} itens`}. Cada um sai sozinho depois de{' '}
          {CLOUD_BIN_DAYS_V1} dias.
        </p>
        <Button size="sm" variant="secondary" onPress={() => void act('restore', found)}>
          Restaurar tudo
        </Button>
        <Button size="sm" variant="ghost" className="nv-danger" onPress={() => setErasing(found)}>
          Esvaziar
        </Button>
      </div>
      <ul className="nv-dropped">
        {found.map((dropped) => {
          const { item, name, from, at } = dropped;
          return (
            <li key={item.id} data-going={going.has(item.id)}>
              <KindPicture item={{ ...item, name }} />
              <span>
                <strong>{name}</strong>
                <small>
                  {[
                    from === null ? null : `estava em ${from || 'Meus arquivos'}`,
                    sizeText(item.size),
                    at && leavesText(at),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </small>
              </span>
              <Button size="sm" variant="secondary" onPress={() => void act('restore', [dropped])}>
                <RotateCcw size={15} aria-hidden="true" />
                Restaurar
              </Button>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                className="nv-danger"
                aria-label={`Apagar ${name} de vez`}
                onPress={() => setErasing([dropped])}
              >
                <Trash2 size={16} />
              </Button>
            </li>
          );
        })}
      </ul>
      {erasing ? (
        <SureWindow
          title={
            erasing.length === 1
              ? `Apagar ${erasing[0]!.name} de vez?`
              : `Apagar ${erasing.length} itens de vez?`
          }
          verb="Apagar de vez"
          onYes={() => act('erase', erasing)}
          onClose={() => setErasing(null)}
        >
          Sai da sua lixeira. Depois disso, só a secretaria consegue trazer de volta, por alguns
          meses.
        </SureWindow>
      ) : null}
    </div>
  );
}
