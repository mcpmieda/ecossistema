import { useEffect, useRef, useState } from 'react';
import {
  CLOUD_LISTED_V1,
  CLOUD_TEXT_V1,
  isCloudNameV1,
  splitNameV1,
  type CloudChangeV1,
  type CloudDroppedV1,
  type CloudItemV1,
  type CloudOrderV1,
  type CloudOutcomeV1,
  type CloudPersonV1,
  type CloudReadV1,
  type CloudSentV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import {
  askRobot,
  change,
  CloudError,
  isMine,
  readBin,
  readContent,
  readVersions,
  sendFile,
  TOP,
  under,
  WHY,
  whyOf,
  writeOver,
} from '../cloud-server';
import { countText, personText, sizeText, whenText } from '../kinds';
import { NEW_FILES } from '../new-files';
import type { Place } from '../use-cloud';
import { lendHand, type FilesAnswer, type FilesHand } from './hand';
import { isOfFiles, mayBeOfFiles, orderIn, type AtHand } from './orders';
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
  /** The ones chosen on the page. */
  chosen: readonly CloudItemV1[];
  people: readonly CloudPersonV1[] | null;
  /** The folders the school shows to every teacher. */
  school: readonly CloudSentV1[];
  /** Whether the teacher puts things in it. */
  isOpen: boolean;
  onOpen: (item: CloudItemV1) => void;
  onGo: (place: Place) => void;
  onFind: (text: string) => void;
  onSave: (items: readonly CloudItemV1[]) => void;
  /** All there is in the folder on the page. */
  onSaveHere: () => void;
  onChanged: () => void;
  onDone: (line: string) => void;
  onTell: (line: string) => void;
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
const DAY_MS = 86_400_000;
const dayOf = (at: number) => new Date(at).toLocaleDateString('pt-BR');
/** Of what is in the bin, what went there then, and how that is told. */
const WENT: Readonly<
  Record<
    Extract<CloudOrderV1, { do: 'dropped' }>['when'],
    { told: string; isThen: (at: number) => boolean }
  >
> = {
  '': { told: 'Na lixeira', isThen: () => true },
  today: { told: 'Hoje', isThen: (at) => dayOf(at) === dayOf(Date.now()) },
  yesterday: { told: 'Ontem', isThen: (at) => dayOf(at) === dayOf(Date.now() - DAY_MS) },
  week: { told: 'Nos últimos sete dias', isThen: (at) => at > Date.now() - 7 * DAY_MS },
};
/** As many as are told, and as many as have a button. */
const TOLD = 5;
const BUTTONS = 3;
/** "Recados.txt, Lista.docx e mais 4". */
const listed = (names: readonly string[]) => {
  const shown = names.slice(0, names.length > TOLD ? TOLD : names.length - 1 || 1);
  const rest = names.length - shown.length;
  if (!rest) return shown.join(', ');
  const more = rest === 1 ? names.at(-1)! : `mais ${rest}`;
  return `${shown.join(', ')} e ${more}`;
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
    const undoing = (
      request: () => CloudChangeV1 | Promise<CloudChangeV1>,
    ): NonNullable<FilesAnswer['undo']> => ({
      label: 'Desfazer',
      act: async () => {
        const { onDone, onTell, onChanged } = now.current;
        try {
          await ask(await request());
          onDone('Desfeito.');
        } catch (cause) {
          onTell(`Não desfiz. ${whyOf(cause)}`);
        }
        onChanged();
      },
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
              undo: undoing(() => ({
                operation: 'move',
                items: trails(some, target),
                into: trail,
              })),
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
        // The one just written, and the one before it: what somebody else saves after it is not for this to undo.
        const versions = readVersions(at);
        versions.catch(() => undefined);
        return {
          line: `${item.name}: salvo.`,
          undo: undoing(async () => {
            const [written, previous] = await versions;
            if (!written || !previous) throw new CloudError('gone');
            return { operation: 'version', at, version: previous.id, over: written.id };
          }),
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
          undo: undoing(() => ({ operation: 'drop', items: [under(trail, item.id)] })),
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
    /** With the folder of everybody: which one, when the school shows several. */
    function withEverybodys(
      of: number | undefined,
      cost: Cost,
      work: (folder: CloudSentV1) => FilesAnswer,
    ): FilesAnswer {
      const { school } = now.current;
      const folder = school[of ?? 0];
      if (!folder) return cannot('A escola ainda não mostra uma pasta a todos.', cost);
      if (of !== undefined || school.length === 1) return work(folder);
      const ways = school.map((one) => ({ label: one.name, act: async () => work(one) }));
      return { line: 'Qual delas?', ways, ...cost };
    }
    const trailTo = ({ id, item }: CloudSentV1): CloudTrailV1 => ({ from: id, ids: [item] });
    function goes(order: Extract<CloudOrderV1, { do: 'go' }>, cost: Cost): FilesAnswer {
      const { to } = order;
      const { trail, onGo } = now.current;
      const there = { line: 'Pronto.', isSeen: true, ...cost };
      if (order.to === 'everybody')
        return withEverybodys(order.of, cost, (folder) => {
          onGo({ at: 'folder', trail: trailTo(folder) });
          return there;
        });
      if (to === 'bin' || to === 'shared') onGo({ at: to });
      else if (to === 'up' && trail?.ids.length)
        onGo({ at: 'folder', trail: { ...trail, ids: trail.ids.slice(0, -1) } });
      else onGo({ at: 'folder', trail: TOP });
      return there;
    }
    /** A copy in the folder of everybody: what the teacher has stays where it is. */
    const give = (
      some: readonly CloudItemV1[],
      trail: CloudTrailV1,
      of: number | undefined,
      cost: Cost,
    ): FilesAnswer =>
      withEverybodys(of, cost, (folder) => {
        const line = `Pôr uma cópia de ${many(some)} em ${folder.name}, que todos os professores veem. Posso?`;
        return before(line, 'Sim, mandar', cost, async () => {
          await ask({ operation: 'copy', items: trails(some, trail), into: trailTo(folder) });
          return { line: `${many(some)}: cópia em ${folder.name}.` };
        });
      });
    /** Brings something back from the bin, when the teacher says yes. */
    function back({ name, from, item }: CloudDroppedV1, cost: Cost): FilesAnswer {
      const place = from || 'Meus arquivos';
      const line = `Trazer ${name} de volta para ${place}. Posso?`;
      return before(line, 'Sim, trazer', cost, async () => {
        await ask({ operation: 'restore', ids: [item.id] });
        return { line: `${name}: de volta em ${place}.` };
      });
    }
    /** Which of them comes back: a button for each one. */
    const backs = (some: readonly CloudDroppedV1[]) =>
      some.slice(0, BUTTONS).map((one) => ({
        label: `Trazer ${one.name}`,
        act: async () => back(one, { by: 'page', cost: 0 }),
      }));
    async function ofBin(
      order: Extract<CloudOrderV1, { do: 'dropped' | 'restore' }>,
      cost: Cost,
    ): Promise<FilesAnswer> {
      const bin = await readBin();
      if (!bin.length) return { line: 'A lixeira está vazia.', ...cost };
      if (order.do === 'dropped') {
        const { told, isThen } = WENT[order.when];
        const then = bin.filter(({ at }) => isThen(Date.parse(at ?? '')) || !order.when);
        if (!then.length) return { line: `${told}, nada foi para a lixeira.`, ...cost };
        const names = listed(then.map(({ name }) => name));
        return { line: `${told}: ${names}.`, ways: backs(then), ...cost };
      }
      const words = wordsOf(order.name).filter(Boolean);
      // The last one that went there, when none is said.
      const found = words.length
        ? bin.filter(({ name }) =>
            words.every((word) => wordsOf(name.replaceAll('.', ' ')).includes(word)),
          )
        : bin.slice(0, 1);
      if (!found.length) return cannot(`Não achei “${order.name}” na lixeira.`, cost);
      if (found.length === 1) return back(found[0]!, cost);
      return { line: 'Qual deles?', ways: backs(found), ...cost };
    }
    function who({ name, changedBy, changedAt, canChange }: CloudItemV1, cost: Cost): FilesAnswer {
      const { trail } = now.current;
      const isOfAll = trail !== null && !isMine(trail);
      const by = isOfAll && canChange ? 'você' : changedBy && personText(changedBy);
      if (!by) return { line: `A Microsoft não diz quem mexeu em ${name}.`, ...cost };
      return { line: `${name}: ${by}, ${whenText(changedAt)}.`, ...cost };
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
        const id = made?.done && made.item?.id;
        return {
          line: `Pasta ${name} criada.`,
          ...(id && { undo: undoing(() => ({ operation: 'drop', items: [under(trail, id)] })) }),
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
          undo: undoing(() => ({ operation: 'rename', at, name: item.name })),
        };
      });
    }
    function drop(some: readonly CloudItemV1[], trail: CloudTrailV1, cost: Cost): FilesAnswer {
      const line = `Mandar ${many(some)} para a lixeira. Posso?`;
      return before(line, 'Sim, excluir', cost, async () => {
        await ask({ operation: 'drop', items: trails(some, trail) });
        return {
          line: `${many(some)}: na lixeira.`,
          undo: undoing(() => ({ operation: 'restore', ids: some.map(({ id }) => id) })),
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
          if (some.length) return saves(some, cost);
          now.current.onSaveHere();
          return { line: 'Juntando tudo num arquivo só.', ...cost };
        case 'who':
          return who(some[0]!, cost);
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
        case 'give':
          return give(some, trail, order.of, cost);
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
      if (what === 'copy' || what === 'give') return true;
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
      if (order.do === 'go') return goes(order, cost);
      if (order.do === 'dropped' || order.do === 'restore') return ofBin(order, cost);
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
    const atHand = (): AtHand => {
      const { items, open, chosen, school } = now.current;
      const picked = (open ? [open] : chosen).flatMap(({ id }) => {
        const at = items.findIndex((item) => item.id === id);
        return at < 0 ? [] : [at + 1];
      });
      return { picked, everybody: school.map(({ name }) => name) };
    };
    async function take(
      text: string,
      { isSpoken, signal }: { isSpoken: boolean; signal: AbortSignal },
    ): Promise<FilesAnswer | null> {
      setProposal(null);
      const { trail, items } = now.current;
      const own = orderIn(text, items, atHand());
      if (own)
        return does(own, trail, [], { by: 'page', cost: 0 }).catch((cause: unknown) =>
          fails(cause, 'Não deu', { by: 'page', cost: 0 }),
        );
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
      isOfFiles: (text) => isOfFiles(text, now.current.items, atHand()),
      mayBeOfFiles: (text) => mayBeOfFiles(text, now.current.items, atHand()),
      drop: () => setProposal(null),
    };
    lendHand(hand);
    return () => lendHand(null);
  }, []);
  return { proposal, drop: () => setProposal(null) };
}
