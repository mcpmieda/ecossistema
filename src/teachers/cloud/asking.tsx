import type {
  CloudItemV1,
  CloudPersonV1,
  CloudSentV1,
  CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { change, TOP } from './cloud-server';
import { AboutWindow, FolderWindow, nameParts, NameWindow, SendWindow } from './dialogs';
import { newFile, type NewFile } from './new-files';
import { PartsWindow } from './parts';
import type { saveFolder, TooLarge } from './saving';
import { trailOf, type FolderState } from './use-cloud';
import { hasStudent, must } from './copies';
import { many, type Doing } from './use-doing';

/** What the page asks in a window of its own. */
export type Asking =
  | { readonly kind: 'name'; readonly item: CloudItemV1 }
  | { readonly kind: 'folder' }
  | { readonly kind: 'new'; readonly file: NewFile }
  | {
      readonly kind: 'place';
      readonly items: readonly CloudItemV1[];
      readonly way: 'move' | 'copy';
    }
  | { readonly kind: 'send'; readonly item: CloudItemV1 }
  | { readonly kind: 'about'; readonly item: CloudItemV1 }
  | { readonly kind: 'parts'; readonly big: TooLarge };
type Of<Kind extends Asking['kind']> = Extract<Asking, { kind: Kind }>;
type Around = Readonly<{
  /** The folder it is in. */
  from: CloudTrailV1;
  where: readonly string[];
  folder: Pick<FolderState, 'read' | 'patch'>;
  doing: Doing;
  people: readonly CloudPersonV1[] | null;
  /** The folders the school shows to all, where the teacher also puts things. */
  school: readonly CloudSentV1[];
  /** What was open over the page has another name by now, or is somewhere else. */
  onChanged: (item: CloudItemV1 | null) => void;
  onClose: () => void;
  /** What is told while something is downloaded. */
  tells: Parameters<typeof saveFolder>[2];
}>;

function AskName({ item, from, folder, doing, onChanged, onClose }: Around & Of<'name'>) {
  const [name, end] = nameParts(item);
  const at = trailOf(from, item);
  const save = async (next: string) => {
    must(await change({ operation: 'rename', at, name: next }));
    folder.patch((was) => was.map((one) => (one.id === item.id ? { ...one, name: next } : one)));
    onChanged({ ...item, name: next });
    doing.did({
      line: `Agora é ${next}.`,
      undone: `o nome voltou a ser ${item.name}`,
      ways: [{ change: { operation: 'rename', at, name: item.name } }],
    });
    void folder.read();
  };
  return (
    <NameWindow
      title="Mudar o nome"
      verb="Salvar"
      name={name}
      end={end}
      onName={save}
      onClose={onClose}
    />
  );
}
function AskFolder({ from, folder, onClose }: Around) {
  const make = async (name: string) => {
    const [made] = must(await change({ operation: 'folder', into: from, name }));
    const item = made?.done ? made.item : null;
    if (item) folder.patch((was) => [...was, item]);
  };
  return <NameWindow title="Nova pasta" verb="Criar" onName={make} onClose={onClose} />;
}
function AskNew({ file, from, folder, onClose }: Around & Of<'new'>) {
  const make = async (name: string) => {
    // Opened by the press itself, or the browser would not let it; it goes there once there is where to go.
    const tab = window.open('', '_blank');
    try {
      const item = await newFile(from, file, name);
      folder.patch((was) => [...was, item]);
      if (!tab || !item.web) return tab?.close();
      tab.opener = null;
      tab.location.replace(item.web);
    } catch (cause) {
      tab?.close();
      throw cause;
    }
  };
  return (
    <NameWindow title={file.label} verb="Criar" end={file.end} onName={make} onClose={onClose} />
  );
}
function AskPlace({ items, way, from, school, doing, onChanged, onClose }: Around & Of<'place'>) {
  const isMove = way === 'move';
  return (
    <FolderWindow
      title={`${isMove ? 'Mover' : 'Copiar'} ${many(items)}`}
      verb={isMove ? 'Mover para cá' : 'Copiar para cá'}
      start={items.every(({ canChange }) => canChange) ? from : TOP}
      school={school}
      except={new Set(items.map(({ id }) => id))}
      onFolder={async (into) => {
        if (isMove) onChanged(null);
        await doing.place(way, from, items, into);
      }}
      onClose={onClose}
    />
  );
}
function AskSend({ item, from, people, doing, onClose }: Around & Of<'send'>) {
  const send = async (to: readonly string[]) => {
    const at = trailOf(from, item);
    must(await change({ operation: 'send', at, to }));
    const isNamed = await hasStudent(item, at).catch(() => false);
    doing.setDone({
      line: `${item.name}: enviado.${isNamed ? ' Há o nome de um aluno escrito nele.' : ''}`,
    });
  };
  return <SendWindow item={item} people={people} onSend={send} onClose={onClose} />;
}
function About({ item, from, where, folder, doing, onChanged, onClose }: Around & Of<'about'>) {
  return (
    <AboutWindow
      trail={trailOf(from, item)}
      item={item}
      where={where.join(' › ')}
      onChanged={() => {
        doing.setDone({ line: 'Voltou à versão escolhida.' });
        onChanged(null);
        void folder.read();
      }}
      onClose={onClose}
    />
  );
}

export function AskingWindow({ asking, ...around }: Around & Readonly<{ asking: Asking }>) {
  switch (asking.kind) {
    case 'name':
      return <AskName {...around} {...asking} />;
    case 'folder':
      return <AskFolder {...around} />;
    case 'new':
      return <AskNew {...around} {...asking} />;
    case 'place':
      return <AskPlace {...around} {...asking} />;
    case 'send':
      return <AskSend {...around} {...asking} />;
    case 'about':
      return <About {...around} {...asking} />;
    case 'parts':
      return <PartsWindow {...around} {...asking} />;
  }
}
