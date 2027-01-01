import { useEffect, useRef, useState } from 'react';
import {
  CLOUD_LISTED_V1,
  CLOUD_TEXT_V1,
  isCloudNameV1,
  splitNameV1,
  type CloudChangeV1,
  type CloudEditV1,
  type CloudItemV1,
  type CloudOrderV1,
  type CloudOutcomeV1,
  type CloudPersonV1,
  type CloudReadV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import {
  askRobot,
  change,
  CloudError,
  isMine,
  readContent,
  readVersions,
  sendFile,
  under,
  WHY,
  whyOf,
  writeOver,
} from '../cloud-server';
import { countText, sizeText, whenText } from '../kinds';
import { NEW_FILES } from '../new-files';
import type { Place } from '../use-cloud';
import { lendHand, type FilesAnswer, type FilesHand } from './hand';
import { isOfFiles, mayBeOfFiles, orderIn } from './orders';
import { canWrite, editWords, NotReadable, readWords } from './words';

/** What will change in a file, for the teacher to read before saying yes. */
export type Proposal = {
  readonly title: string;
  readonly lines: readonly {
    /** The cell, in a workbook. */
    readonly at?: string;
    readonly before: string | null;
    readonly after: string | null;
  }[];
};
type Files = {
  /** The folder on the page and what is in it, in the order it is seen; null in the other places. */
  trail: CloudTrailV1 | null;
  items: readonly CloudItemV1[];
  where: readonly string[];
  open: CloudItemV1 | null;
  people: readonly CloudPersonV1[] | null;
  onOpen: (item: CloudItemV1) => void;
  onGo: (place: Place) => void;
  onFind: (text: string) => void;
  onSave: (items: readonly CloudItemV1[]) => void;
  onChanged: () => void;
};

const AT_MOST = { over: 'Os pedidos à inteligência artificial acabaram por agora.', off: 'A secretaria desligou o robô nos arquivos.', away: 'Não consegui entender agora. Tente de novo.' };
const many = (items: readonly CloudItemV1[]) =>
  items.length === 1 ? items[0]!.name : `${items.length} itens`;
/** As many lines of a change as are shown. */
const SHOWN = 60;
const REMEMBERED = 3;
const LONGEST = 2000;

/** The robot's hand on the files: it understands, shows what will change and, after the yes, does it by the same
 * requests as a press. */
export function useFilesRobot(files: Files): { proposal: Proposal | null; drop: () => void } {
  const now = useRef(files);
  now.current = files;
  const talk = useRef<{ asked: string; said: string }[]>([]);
  const [proposal, setProposal] = useState<Proposal | null>(null);

  useEffect(() => {
    type Cost = Pick<FilesAnswer, 'by' | 'cost'>;
    const must = (outcomes: readonly CloudOutcomeV1[]) => {
      const failed = outcomes.find((one) => !one.done);
      if (failed && !failed.done) throw new CloudError(failed.reason);
      return outcomes;
    };
    const ask = (request: CloudChangeV1) => change({ ...request, robot: true }).then(must);
    const fails = (cause: unknown, name: string, cost: Cost): FilesAnswer => ({
      line:
        cause instanceof NotReadable ? `${name}: ${cause.message}.` : `${name}: ${whyOf(cause)}`,
      isFailed: true,
      ...cost,
    });
    /** Asks first: what it will do, and the yes that does it. */
    const before = (
      line: string,
      yes: string,
      cost: Cost,
      work: () => Promise<Omit<FilesAnswer, keyof Cost>>,
    ): FilesAnswer => ({
      line,
      ...cost,
      ways: [
        {
          label: yes,
          act: async () => {
            setProposal(null);
            try {
              const done = await work();
              now.current.onChanged();
              return { ...done, by: 'page', cost: 0 };
            } catch (cause) {
              now.current.onChanged();
              return { ...fails(cause, 'Não deu', { by: 'page', cost: 0 }) };
            }
          },
        },
        {
          label: 'Não',
          act: async () => {
            setProposal(null);
            return { line: 'Nada mudou.', by: 'page', cost: 0 };
          },
        },
      ],
    });
    const undoing = (request: CloudChangeV1): NonNullable<FilesAnswer['undo']> => ({
      label: 'Desfazer',
      act: () => void ask(request).then(now.current.onChanged, now.current.onChanged),
    });
    const trails = (some: readonly CloudItemV1[], from: CloudTrailV1) =>
      some.map(({ id }) => under(from, id));

    /** Moves or copies, to a folder that is there, the one above or a new one. */
    function place(
      order: Extract<CloudOrderV1, { do: 'move' | 'copy' }>,
      some: readonly CloudItemV1[],
      trail: CloudTrailV1,
      cost: Cost,
    ): FilesAnswer {
      const { items, where } = now.current;
      const isMove = order.do === 'move';
      const into = order.into ? items[order.into - 1] : undefined;
      const isNew = !into && !order.up && order.folder !== '';
      if (into && into.kind !== 'folder')
        return { line: `${into.name} não é uma pasta.`, isFailed: true, ...cost };
      if (!into && !isNew && !(order.up && trail.ids.length))
        return { line: 'Para qual pasta?', ...cost };
      if (isNew && !isCloudNameV1(order.folder)) return { line: WHY.name, isFailed: true, ...cost };
      const name = into?.name ?? (isNew ? order.folder : where.at(-2)!);
      const verb = isMove ? 'Mover' : 'Copiar';
      return before(
        `${verb} ${many(some)} para ${isNew ? 'a pasta nova ' : ''}${name}. Posso?`,
        `Sim, ${verb.toLowerCase()}`,
        cost,
        async () => {
          let target = into ? under(trail, into.id) : { ...trail, ids: trail.ids.slice(0, -1) };
          if (isNew) {
            const [made] = await ask({ operation: 'folder', into: trail, name });
            target = under(trail, made!.done ? made!.item!.id : '');
          }
          await ask({ operation: order.do, items: trails(some, trail), into: target });
          return {
            line: `${many(some)}: ${isMove ? 'movido' : 'copiado'} para ${name}.`,
            ...(isMove && {
              undo: undoing({ operation: 'move', items: trails(some, target), into: trail }),
            }),
          };
        },
      );
    }

    /** Writes over a file with the changes, which the page shows first. */
    async function write(
      { edits, line }: Extract<CloudOrderV1, { do: 'write' }>,
      item: CloudItemV1,
      trail: CloudTrailV1,
      read: readonly CloudReadV1[],
      cost: Cost,
    ): Promise<FilesAnswer> {
      if (!canWrite(item)) throw new NotReadable('neste tipo de arquivo eu só leio');
      const at = under(trail, item.id);
      const was = new Map(read.find(({ name }) => name === item.name)?.lines);
      // What was read is what is changed: another one may have been saved meanwhile.
      const made = await editWords(item, await readContent(at, 'file'), edits);
      const change = ({ at: place, text, after }: CloudEditV1) => ({
        ...(place.includes('!') && { at: place.split('!').at(-1)! }),
        before: after ? null : (was.get(place) ?? ''),
        after: text,
      });
      setProposal({ title: item.name, lines: edits.slice(0, SHOWN).map(change) });
      return before(
        `${line || `Muda ${edits.length === 1 ? 'uma linha' : `${edits.length} linhas`} de ${item.name}.`} Posso salvar?`,
        'Sim, salvar',
        cost,
        async () => {
          await writeOver(at, item.version, made, true);
          return {
            line: `${item.name}: salvo.`,
            undo: {
              label: 'Desfazer',
              act: () =>
                void readVersions(at)
                  .then(([, previous]) =>
                    previous && ask({ operation: 'version', at, version: previous.id }),
                  )
                  .then(now.current.onChanged, now.current.onChanged),
            },
          };
        },
      );
    }
    /** A new file with what was dictated. */
    async function make(
      { kind, name, lines }: Extract<CloudOrderV1, { do: 'make' }>,
      trail: CloudTrailV1,
      cost: Cost,
    ): Promise<FilesAnswer> {
      const end = { word: '.docx', excel: '.xlsx', text: '.txt' }[kind];
      const [first, last] = splitNameV1(name);
      const whole = (last.toLowerCase() === end ? first : name) + end;
      if (!isCloudNameV1(whole)) return { line: WHY.name, isFailed: true, ...cost };
      const blank = async () =>
        (await fetch(NEW_FILES.find((one) => one.end === end)!.blank)).arrayBuffer();
      let body: Blob;
      if (kind === 'word') body = await (await import('./pages')).documentOf(await blank(), lines);
      else if (kind === 'excel') body = await (await import('./cells')).workbookOf(await blank(), lines);
      else body = new Blob([lines.join('\n') || ' ']);
      if (lines.length)
        setProposal({
          title: whole,
          lines: lines.slice(0, SHOWN).map((after) => ({ before: null, after })),
        });
      return before(`Criar ${whole} aqui. Posso?`, 'Sim, criar', cost, async () => {
        const item = await sendFile(trail, { name: whole, body, clash: 'rename' }, { isRobot: true });
        return {
          line: `${item.name}: criado.`,
          undo: undoing({ operation: 'drop', items: [under(trail, item.id)] }),
        };
      });
    }

    async function does(
      order: CloudOrderV1,
      trail: CloudTrailV1 | null,
      read: readonly CloudReadV1[],
      cost: Cost,
    ): Promise<FilesAnswer | null> {
      const { items, people, onOpen, onGo, onFind, onSave } = now.current;
      if (order.do === 'other') return null;
      if (order.do === 'say') return { line: order.line, ...cost };
      if (order.do === 'ask')
        return {
          line: order.line,
          ...cost,
          ways: order.choices.map((label) => ({
            label,
            act: async () =>
              (await take(label, { isSpoken: false, signal: new AbortController().signal })) ?? {
                line: AT_MOST.away,
                isFailed: true,
                by: 'page',
                cost: 0,
              },
          })),
        };
      if (order.do === 'go') {
        if (order.to === 'bin' || order.to === 'shared') onGo({ at: order.to });
        else if (order.to === 'top' || !trail?.ids.length) onGo({ at: 'folder', trail: { from: 'minha', ids: [] } });
        else onGo({ at: 'folder', trail: { ...trail, ids: trail.ids.slice(0, -1) } });
        return { line: 'Pronto.', isSeen: true, ...cost };
      }
      if (!trail) return { line: 'Abra Meus arquivos para eu mexer neles.', isFailed: true, ...cost };
      if (order.do === 'find') {
        onFind(order.text);
        return { line: `Procurando “${order.text}” nas suas pastas.`, isSeen: true, ...cost };
      }
      const wanted = 'n' in order ? [order.n].flat() : [];
      const some = wanted.flatMap((n) => items[n - 1] ?? []);
      if (wanted.length && some.length < wanted.length)
        return { line: 'Não achei isso nesta pasta.', isFailed: true, ...cost };
      const [item] = some;
      if (order.do === 'open') {
        onOpen(item!);
        return { line: `${item!.name}.`, isSeen: true, ...cost };
      }
      if (order.do === 'save') {
        if (some.some(({ kind }) => kind !== 'file'))
          return { line: 'Uma pasta inteira eu não baixo: abra e peça os arquivos.', isFailed: true, ...cost };
        onSave(some);
        return { line: `Baixando ${many(some)}.`, ...cost };
      }
      if (!isMine(trail) && order.do !== 'copy')
        return { line: WHY['read-only'], isFailed: true, ...cost };
      switch (order.do) {
        case 'folder':
          if (!isCloudNameV1(order.name)) return { line: WHY.name, isFailed: true, ...cost };
          return before(`Criar a pasta ${order.name} aqui. Posso?`, 'Sim, criar', cost, async () => {
            const [made] = await ask({ operation: 'folder', into: trail, name: order.name });
            return {
              line: `Pasta ${order.name} criada.`,
              ...(made?.done && made.item && {
                undo: undoing({ operation: 'drop', items: [under(trail, made.item.id)] }),
              }),
            };
          });
        case 'name': {
          const end = item!.kind === 'folder' ? '' : splitNameV1(item!.name)[1];
          const asked = order.name.toLowerCase().endsWith(end.toLowerCase()) ? order.name : order.name + end;
          if (!isCloudNameV1(asked)) return { line: WHY.name, isFailed: true, ...cost };
          const at = under(trail, item!.id);
          return before(
            `${item!.name} passa a se chamar ${asked}. Posso?`,
            'Sim, mudar',
            cost,
            async () => {
              await ask({ operation: 'rename', at, name: asked });
              return {
                line: `Agora é ${asked}.`,
                undo: undoing({ operation: 'rename', at, name: item!.name }),
              };
            },
          );
        }
        case 'move':
        case 'copy':
          return place(order, some, trail, cost);
        case 'drop':
          return before(
            `Mandar ${many(some)} para a lixeira. Posso?`,
            'Sim, excluir',
            cost,
            async () => {
              await ask({ operation: 'drop', items: trails(some, trail) });
              return {
                line: `${many(some)}: na lixeira.`,
                undo: undoing({ operation: 'restore', ids: some.map(({ id }) => id) }),
              };
            },
          );
        case 'send': {
          const plain = (text: string) => plainV1(text).trim();
          const found = order.to.map((name) => {
            const words = plain(name).split(/\s+/u);
            return (people ?? []).filter((one) => {
              const own = plain(one.name).split(/\s+/u);
              return words.every((word) => own.includes(word));
            });
          });
          const lost = order.to[found.findIndex(({ length }) => length !== 1)];
          if (lost !== undefined)
            return { line: `Não sei quem é ${lost}. Diga o nome e o sobrenome.`, isFailed: true, ...cost };
          const to = found.map(([one]) => one!);
          const names = to.map(({ name }) => name.split(' ').slice(0, 2).join(' ')).join(', ');
          return before(`Enviar ${item!.name} a ${names}. Posso?`, 'Sim, enviar', cost, async () => {
            await ask({
              operation: 'send',
              at: under(trail, item!.id),
              to: to.map(({ oid }) => oid),
            });
            return { line: `${item!.name}: enviado a ${names}.` };
          });
        }
        case 'write':
          return write(order, item!, trail, read, cost);
        case 'make':
          return make(order, trail, cost);
        case 'read':
          // It is read before it comes here.
          return { line: AT_MOST.away, isFailed: true, ...cost };
      }
    }

    const wanted = (text: string, isSpoken: boolean, read: readonly CloudReadV1[]) => {
      const { items, where, open } = now.current;
      const at = open ? items.findIndex(({ id }) => id === open.id) + 1 : 0;
      return askRobot({
        text: text.slice(0, LONGEST),
        isSpoken,
        before: talk.current,
        where: where.join(' › ').slice(0, 1000),
        items: items.slice(0, CLOUD_LISTED_V1).map((item) => ({
          name: item.name,
          isFolder: item.kind === 'folder',
          about: [
            item.kind === 'folder' ? countText(item.children) : sizeText(item.size),
            whenText(item.changedAt),
          ].join(', '),
        })),
        open: at > 0 && at <= CLOUD_LISTED_V1 ? at : null,
        read,
      });
    };
    async function take(
      text: string,
      { isSpoken, signal }: { isSpoken: boolean; signal: AbortSignal },
    ): Promise<FilesAnswer | null> {
      setProposal(null);
      const { trail, items } = now.current;
      const own = orderIn(text, items);
      if (own) return does(own, trail, [], { by: 'page', cost: 0 });
      let cost: Cost = { by: 'claude', cost: 0 };
      let name = 'O arquivo';
      try {
        let asked = await wanted(text, isSpoken, []);
        if (asked.state !== 'read') return { line: AT_MOST[asked.state], isFailed: true, ...cost };
        cost = { ...cost, cost: asked.cost };
        let read: CloudReadV1[] = [];
        if (asked.order.do === 'read' && trail) {
          const some = asked.order.n.flatMap((n) => items[n - 1] ?? []);
          for (const item of some) {
            name = item.name;
            if (item.kind !== 'file') throw new NotReadable('é uma pasta. Abra-a primeiro');
            const at = under(trail, item.id);
            read = [
              ...read,
              await readWords(
                item,
                () => readContent(at, 'file', signal),
                Math.floor(CLOUD_TEXT_V1 / some.length),
              ),
            ];
          }
          asked = await wanted(text, isSpoken, read);
          if (asked.state !== 'read') return { line: AT_MOST[asked.state], isFailed: true, ...cost };
          cost = { ...cost, cost: cost.cost + asked.cost };
        }
        if (signal.aborted) return null;
        return await does(asked.order, trail, read, cost);
      } catch (cause) {
        return fails(cause, name, cost);
      }
    }
    const hand: FilesHand = {
      async ask(text, how) {
        const answer = await take(text, how);
        if (answer) {
          const now = { asked: text.slice(0, LONGEST), said: answer.line.slice(0, LONGEST) };
          talk.current = [...talk.current.slice(1 - REMEMBERED), now];
        }
        return answer;
      },
      isOfFiles: (text) => isOfFiles(text, now.current.items),
      mayBeOfFiles: (text) => mayBeOfFiles(text, now.current.items),
      drop: () => setProposal(null),
    };
    lendHand(hand);
    return () => lendHand(null);
  }, []);
  return { proposal, drop: () => setProposal(null) };
}
