import { useEffect, useRef, useState } from 'react';
import {
  CLOUD_LISTED_V1,
  CLOUD_TEXT_V1,
  isCloudNameV1,
  splitNameV1,
  type CloudChangeV1,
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
  TOP,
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
    readonly id: number;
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
  /** Whether the teacher puts things in it. */
  isOpen: boolean;
  onOpen: (item: CloudItemV1) => void;
  onGo: (place: Place) => void;
  onFind: (text: string) => void;
  onSave: (items: readonly CloudItemV1[]) => void;
  onChanged: () => void;
};

const AT_MOST = {
  over: 'Os pedidos à inteligência artificial acabaram por agora.',
  off: 'A secretaria desligou o robô nos arquivos.',
  away: 'Não consegui entender agora. Tente de novo.',
};
const many = (items: readonly CloudItemV1[]) =>
  items.length === 1 ? items[0]!.name : `${items.length} itens`;
const wordsOf = (name: string) => plainV1(name).trim().split(/\s+/u);
/** Whoever has all of these words in their name. */
const calledIn = (people: readonly CloudPersonV1[], name: string) => {
  const words = wordsOf(name);
  return people.filter((one) => {
    const own = wordsOf(one.name);
    return words.every((word) => own.includes(word));
  });
};
/** A line of a new document without the marks that say what it is: a title, or one of a list. */
const asSeen = (line: string) => line.replace(/^# /u, '').replace(/^- /u, '• ');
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
            line: `${many(some)}: ${isMove ? 'agora' : 'cópia'} em ${name}.`,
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
      const lines = edits.slice(0, SHOWN).map(({ at: place, text, after }, id) => ({
        id,
        ...(place.includes('!') && { at: place.split('!').at(-1)! }),
        before: after ? null : (was.get(place) ?? ''),
        after: text,
      }));
      setProposal({ title: item.name, lines });
      const count = edits.length === 1 ? 'uma linha' : `${edits.length} linhas`;
      const told = line || `Muda ${count} de ${item.name}.`;
      return before(`${told} Posso salvar?`, 'Sim, salvar', cost, async () => {
        await writeOver(at, item.version, made, true);
        return {
          line: `${item.name}: salvo.`,
          undo: {
            label: 'Desfazer',
            act: () =>
              void readVersions(at)
                .then(
                  ([, previous]) =>
                    previous && ask({ operation: 'version', at, version: previous.id }),
                )
                .then(now.current.onChanged, now.current.onChanged),
          },
        };
      });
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
      else if (kind === 'excel')
        body = await (await import('./cells')).workbookOf(await blank(), lines);
      else body = new Blob([lines.join('\n') || ' ']);
      if (lines.length)
        setProposal({
          title: whole,
          lines: lines.slice(0, SHOWN).map((line, id) => ({
            id,
            before: null,
            after: kind === 'word' ? asSeen(line) : line,
          })),
        });
      return before(`Criar ${whole} aqui. Posso?`, 'Sim, criar', cost, async () => {
        const item = await sendFile(
          trail,
          { name: whole, body, clash: 'rename' },
          { isRobot: true },
        );
        return {
          line: `${item.name}: criado.`,
          undo: undoing({ operation: 'drop', items: [under(trail, item.id)] }),
        };
      });
    }

    const cannot = (line: string, cost: Cost): FilesAnswer => ({ line, isFailed: true, ...cost });
    /** Which of some: each one is a button that asks again. */
    const choosing = (
      { line, choices }: Extract<CloudOrderV1, { do: 'ask' }>,
      cost: Cost,
    ): FilesAnswer => ({
      line,
      ...cost,
      ways: choices.map((label) => ({
        label,
        act: async () =>
          (await take(label, { isSpoken: false, signal: new AbortController().signal })) ??
          cannot(AT_MOST.away, { by: 'page', cost: 0 }),
      })),
    });
    function goes(to: Extract<CloudOrderV1, { do: 'go' }>['to']): void {
      const { trail, onGo } = now.current;
      if (to === 'bin' || to === 'shared') onGo({ at: to });
      else if (to === 'up' && trail?.ids.length)
        onGo({ at: 'folder', trail: { ...trail, ids: trail.ids.slice(0, -1) } });
      else onGo({ at: 'folder', trail: TOP });
    }
    function saves(some: readonly CloudItemV1[], cost: Cost): FilesAnswer {
      if (some.some(({ kind }) => kind === 'notebook'))
        return cannot('O que é do OneNote só abre na Microsoft.', cost);
      now.current.onSave(some);
      return { line: `Baixando ${many(some)}.`, ...cost };
    }
    function folder(name: string, trail: CloudTrailV1, cost: Cost): FilesAnswer {
      if (!isCloudNameV1(name)) return cannot(WHY.name, cost);
      return before(`Criar a pasta ${name} aqui. Posso?`, 'Sim, criar', cost, async () => {
        const [made] = await ask({ operation: 'folder', into: trail, name });
        return {
          line: `Pasta ${name} criada.`,
          ...(made?.done &&
            made.item && {
              undo: undoing({ operation: 'drop', items: [under(trail, made.item.id)] }),
            }),
        };
      });
    }
    function rename(name: string, item: CloudItemV1, trail: CloudTrailV1, cost: Cost): FilesAnswer {
      const end = item.kind === 'folder' ? '' : splitNameV1(item.name)[1];
      const asked = name.toLowerCase().endsWith(end.toLowerCase()) ? name : name + end;
      if (!isCloudNameV1(asked)) return cannot(WHY.name, cost);
      const at = under(trail, item.id);
      const line = `${item.name} passa a se chamar ${asked}. Posso?`;
      return before(line, 'Sim, mudar', cost, async () => {
        await ask({ operation: 'rename', at, name: asked });
        return {
          line: `Agora é ${asked}.`,
          undo: undoing({ operation: 'rename', at, name: item.name }),
        };
      });
    }
    function drop(some: readonly CloudItemV1[], trail: CloudTrailV1, cost: Cost): FilesAnswer {
      const line = `Mandar ${many(some)} para a lixeira. Posso?`;
      return before(line, 'Sim, excluir', cost, async () => {
        await ask({ operation: 'drop', items: trails(some, trail) });
        return {
          line: `${many(some)}: na lixeira.`,
          undo: undoing({ operation: 'restore', ids: some.map(({ id }) => id) }),
        };
      });
    }
    function send(
      asked: readonly string[],
      item: CloudItemV1,
      trail: CloudTrailV1,
      cost: Cost,
    ): FilesAnswer {
      const found = asked.map((name) => calledIn(now.current.people ?? [], name));
      const lost = asked[found.findIndex(({ length }) => length !== 1)];
      if (lost !== undefined)
        return cannot(`Não sei quem é ${lost}. Diga o nome e o sobrenome.`, cost);
      const to = found.flat();
      const names = to.map(({ name }) => name.split(' ').slice(0, 2).join(' ')).join(', ');
      return before(`Enviar ${item.name} a ${names}. Posso?`, 'Sim, enviar', cost, async () => {
        await ask({ operation: 'send', at: under(trail, item.id), to: to.map(({ oid }) => oid) });
        return { line: `${item.name}: enviado a ${names}.` };
      });
    }

    /** What is done by the page itself: nothing changes in the files. */
    function shows(
      order: CloudOrderV1,
      some: readonly CloudItemV1[],
      cost: Cost,
    ): FilesAnswer | null {
      switch (order.do) {
        case 'find':
          now.current.onFind(order.text);
          return { line: `Procurando “${order.text}” nas suas pastas.`, isSeen: true, ...cost };
        case 'open':
          now.current.onOpen(some[0]!);
          return { line: `${some[0]!.name}.`, isSeen: true, ...cost };
        case 'save':
          return saves(some, cost);
        default:
          return null;
      }
    }
    async function changes(
      order: CloudOrderV1,
      some: readonly CloudItemV1[],
      trail: CloudTrailV1,
      read: readonly CloudReadV1[],
      cost: Cost,
    ): Promise<FilesAnswer> {
      switch (order.do) {
        case 'folder':
          return folder(order.name, trail, cost);
        case 'name':
          return rename(order.name, some[0]!, trail, cost);
        case 'move':
        case 'copy':
          return place(order, some, trail, cost);
        case 'drop':
          return drop(some, trail, cost);
        case 'send':
          return send(order.to, some[0]!, trail, cost);
        case 'write':
          return write(order, some[0]!, trail, read, cost);
        case 'make':
          return make(order, trail, cost);
        default:
          // A file to be read is read before it comes here.
          return cannot(AT_MOST.away, cost);
      }
    }
    /** Of what is of somebody else the teacher only takes a copy. */
    function allows(
      what: CloudOrderV1['do'],
      some: readonly CloudItemV1[],
      trail: CloudTrailV1,
    ): boolean {
      if (what === 'copy') return true;
      if (what === 'send') return isMine(trail);
      if (what === 'make' || what === 'folder') return now.current.isOpen;
      return some.every(({ canChange }) => canChange);
    }
    async function does(
      order: CloudOrderV1,
      trail: CloudTrailV1 | null,
      read: readonly CloudReadV1[],
      cost: Cost,
    ): Promise<FilesAnswer | null> {
      if (order.do === 'other') return null;
      if (order.do === 'say') return { line: order.line, ...cost };
      if (order.do === 'ask') return choosing(order, cost);
      if (order.do === 'go') {
        goes(order.to);
        return { line: 'Pronto.', isSeen: true, ...cost };
      }
      if (!trail) return cannot('Abra Meus arquivos para eu mexer neles.', cost);
      const wanted = 'n' in order ? [order.n].flat() : [];
      const some = wanted.flatMap((n) => now.current.items[n - 1] ?? []);
      if (some.length < wanted.length) return cannot('Não achei isso nesta pasta.', cost);
      const shown = shows(order, some, cost);
      if (shown) return shown;
      if (!allows(order.do, some, trail)) return cannot(WHY['read-only'], cost);
      return changes(order, some, trail, read, cost);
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
          if (asked.state !== 'read')
            return { line: AT_MOST[asked.state], isFailed: true, ...cost };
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
