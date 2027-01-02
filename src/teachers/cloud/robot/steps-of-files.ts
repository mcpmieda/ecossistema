import type { RefObject } from 'react';
import {
  CLOUD_ZIP_FILES_V1,
  isCloudNameV1,
  splitNameV1,
  type CloudChangeV1,
  type CloudDroppedV1,
  type CloudItemV1,
  type CloudOrderV1,
  type CloudPersonV1,
  type CloudSentV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import {
  above,
  change,
  CloudError,
  isMine,
  readBin,
  readContent,
  readShared,
  readVersions,
  readWhole,
  sendFile,
  TOP,
  under,
  WHY,
  writeOver,
} from '../cloud-server';
import { copyInto, hasStudent, must, withoutStudent } from '../copies';
import { canEditHere, type Paper } from '../editor/paper';
import { personText, sizeText, whenText } from '../kinds';
import { NEW_FILES } from '../new-files';
import { bringFolder } from '../use-cloud';
import { arrangedIn, toldOf } from './arranging';
import type { FilesAnswer } from './hand';
import type { Way } from '../past';
import { beginsWith } from './in-document';
import type { Done, Queued, Seen, Step, Thing } from './steps';
import type { Files } from './use-files-robot';
import { withoutEnd } from './ways';
import { canWrite, editWords, isWord, NotReadable, whyNotWritten } from './words';

/*
 * Each thing the robot does with the files, as a step: what it is called, how it is done and how it is undone. All that has
 * a way back is done at once (BN-DEC-208).
 */
type Order<Do extends CloudOrderV1['do']> = Extract<CloudOrderV1, { do: Do }>;
export type About = {
  readonly now: RefObject<Files>;
  /** What the next words will be for. */
  readonly expect: (next: (text: string) => Queued | null) => void;
  readonly choose: (label: string) => Promise<FilesAnswer | null>;
  /** Opens it over the page to be changed there; null when the teacher stays in another one. */
  readonly opensToEdit: (thing: Thing) => Promise<Paper | null>;
  /** What may be chosen now, each one a whole request. */
  readonly offers: (choices: readonly string[]) => void;
  /** What is spoken of: "essa" is one of them. */
  readonly mentions: (some: readonly Thing[]) => void;
  /** The page is about to show this folder. */
  readonly arrives: (trail: CloudTrailV1) => void;
  /** Looks for a name in all the folders, and says how many there are: the next numbers are of them. */
  readonly find: (words: string) => Promise<number>;
};

const IS_NO = /^(?:n[aã]o|nenhum|deixa|esquece|cancela)(?![\p{L}\d])/iu;
const IS_YES =
  /^(?:sim|pode|tir[ae]|isso|quero|claro)(?:[, ]+(?:pode|tirar?|tamb[ée]m|isso))*[.!]?$/iu;
const stop = (line: string): Step => ({ kind: 'stop', line, isFailed: true });
/** The teacher would rather stay in the file that is open, with what was not saved in it. */
const STAYS = 'Fiquei no arquivo aberto: nele há mudança por salvar.';
/** Why not is on the page, with what may be done. */
const IN_PARTS = 'Não veio de uma vez: veja na página.';
const told = (line: string): Step => ({ kind: 'told', line });
const shown = (line: string): Step => ({ kind: 'told', line, isSeen: true });
const many = (some: readonly Thing[]) =>
  some.length === 1 ? some[0]!.item.name : `${some.length} itens`;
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
  Record<Order<'dropped'>['when'], { told: string; isThen: (at: number) => boolean }>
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
  const first = names.slice(0, names.length > TOLD ? TOLD : names.length - 1 || 1);
  const rest = names.length - first.length;
  if (!rest) return first.join(', ');
  const more = rest === 1 ? names.at(-1)! : `mais ${rest}`;
  return `${first.join(', ')} e ${more}`;
};
const ask = (request: CloudChangeV1) => change({ ...request, robot: true }).then(must);
const madeBy = async (request: CloudChangeV1): Promise<string> => {
  const [made] = await ask(request);
  if (!made?.done || !made.item) throw new CloudError('gone');
  return made.item.id;
};
const trailOf = ({ item, from }: Thing) => under(from, item.id);
/** Back to where they were: in one request for each folder they came from. */
const backFrom = (some: readonly Thing[], now: CloudTrailV1): Way[] =>
  [...new Set(some.map((one) => one.from))].map((from) => {
    const own = some.filter((one) => one.from === from);
    const items = own.map(({ item }) => under(now, item.id));
    return { change: { operation: 'move', items, into: from } };
  });
const toBin = (...items: readonly CloudTrailV1[]): Way => ({
  change: { operation: 'drop', items },
});
/** What stayed of what was over a question that went out. */
function leftLine(left: readonly string[], textAt: (at: string) => string): string {
  const text = left.map(textAt).find((one) => one.trim());
  const what = text ? `“${beginsWith(text)}”` : 'uma figura';
  return `Ficou na folha o que estava antes: ${what}.`;
}
/** To whom it was just sent: each of them is taken back by its own number. */
async function sendingsOf(item: string, to: readonly string[]): Promise<Way[]> {
  const { sent } = await readShared();
  return sent
    .filter((one) => one.item === item && to.includes(one.to?.oid ?? ''))
    .map(({ id }) => ({ change: { operation: 'unsend', id } }));
}

/** Brings something back from the bin. */
function restore({ name, from, item }: CloudDroppedV1): Step {
  const place = from || 'Meus arquivos';
  return {
    kind: 'change',
    line: `Trazer ${name} de volta para ${place}`,
    work: async () => {
      await ask({ operation: 'restore', ids: [item.id] });
      return { line: `${name}: de volta em ${place}.` };
    },
  };
}
function who({ item, from }: Thing): Step {
  const { name, changedBy, changedAt, canChange } = item;
  const by = !isMine(from) && canChange ? 'você' : changedBy && personText(changedBy);
  if (!by) return told(`A Microsoft não diz quem mexeu em ${name}.`);
  return told(`${name}: ${by}, ${whenText(changedAt)}.`);
}
function folder(name: string, { trail }: Seen): Step {
  if (!trail) return stop('Abra a pasta onde ela vai ficar.');
  if (!isCloudNameV1(name)) return stop(WHY.name);
  return {
    kind: 'change',
    line: `Criar a pasta ${name} aqui`,
    work: async () => {
      const id = await madeBy({ operation: 'folder', into: trail, name });
      return {
        line: `Criei a pasta ${name}.`,
        ways: [toBin(under(trail, id))],
        undone: `a pasta ${name} foi para a lixeira`,
      };
    },
  };
}
/** Of what is of somebody else the teacher only takes a copy. */
async function allows(
  what: CloudOrderV1['do'],
  some: readonly Thing[],
  { trail }: Seen,
): Promise<boolean> {
  if (what === 'copy' || what === 'give') return true;
  if (what === 'send') return some.every(({ from }) => isMine(from));
  if (what === 'make' || what === 'folder')
    return trail !== null && !(await bringFolder(trail)).isReadOnly;
  return some.every(({ item }) => item.canChange);
}
/** "Uma.docx: 35 KB; Outra.docx: 40 KB", of a few. */
const sizesOf = (some: readonly Thing[]) =>
  some.map(({ item }) => `${item.name}, ${sizeText(item.size)}`).join('; ') + '.';
/** How much there is in one of them, or in the folder that is open. */
async function sizeOf(thing: Thing | null, { trail, where }: Seen): Promise<Step> {
  if (!thing && !trail) return stop('Diga de qual pasta ou arquivo.');
  const name = thing?.item.name ?? where.at(-1)!;
  if (thing && thing.item.kind !== 'folder') return told(`${name}: ${sizeText(thing.item.size)}.`);
  const { bytes, files } = await readWhole(thing ? trailOf(thing) : trail!);
  if (files === null) {
    const size = thing?.item.size ? `${sizeText(thing.item.size)}, em ` : '';
    return told(`${name}: ${size}mais de ${CLOUD_ZIP_FILES_V1} arquivos.`);
  }
  if (!files) return told(`${name} não tem nenhum arquivo.`);
  return told(`${name}: ${sizeText(bytes)}, em ${files} ${files === 1 ? 'arquivo' : 'arquivos'}.`);
}

async function copies(
  some: readonly Thing[],
  into: CloudTrailV1,
  name: string,
  made: readonly Way[] = [],
): Promise<Done> {
  const all = some.map((one) => ({ item: one.item, at: trailOf(one) }));
  const { ways, told } = await copyInto(all, into, true);
  return {
    line: `${many(some)}: cópia em ${name}.${told}`,
    undone: `a cópia em ${name} foi para a lixeira`,
    ways: made.length ? made : ways,
  };
}

export function stepsFor(about: About) {
  const { now } = about;
  /** Moves or copies, to a folder that is there, the one above or a new one. */
  function place(order: Order<'move' | 'copy'>, some: readonly Thing[], seen: Seen): Step {
    const { trail, things, where } = seen;
    if (!trail) return stop('Abra Meus arquivos para eu mexer neles.');
    const isMove = order.do === 'move';
    const into = order.into ? things[order.into - 1] : undefined;
    const isNew = !into && !order.up && order.folder !== '';
    if (into && into.item.kind !== 'folder') return stop(`${into.item.name} não é uma pasta.`);
    if (!into && !isNew && !(order.up && trail.ids.length))
      return { kind: 'stop', line: 'Para qual pasta?' };
    if (isNew && !isCloudNameV1(order.folder)) return stop(WHY.name);
    const name = into?.item.name ?? (isNew ? order.folder : where.at(-2)!);
    const verb = isMove ? 'Mover' : 'Copiar';
    return {
      kind: 'change',
      line: `${verb} ${many(some)} para ${isNew ? 'a pasta nova ' : ''}${name}`,
      work: async () => {
        let target = into ? trailOf(into) : above(trail);
        if (isNew) target = under(trail, await madeBy({ operation: 'folder', into: trail, name }));
        const made = isNew ? [toBin(target)] : [];
        const items = some.map(trailOf);
        if (isMove) {
          await ask({ operation: 'move', items, into: target });
          for (const { item } of some) now.current.onThere(item.id, target);
          return {
            line: `${many(some)}: agora em ${name}.`,
            undone: `${many(some)} voltou para ${where.at(-1)}`,
            ways: [...backFrom(some, target), ...made],
          };
        }
        return copies(some, target, name, made);
      },
    };
  }
  /** What is written in a file changes: on the document itself, which is saved by itself a moment later or, of several
   * files at once, over each of them. */
  async function write(
    { edits, line }: Order<'write'>,
    thing: Thing,
    isOnly: boolean,
  ): Promise<Step> {
    const { item, from } = thing;
    if (!canWrite(item)) throw new NotReadable(`${item.name} ${whyNotWritten(item)}`);
    const count = edits.length === 1 ? 'uma linha' : `${edits.length} linhas`;
    const said = withoutEnd(line || `Mudei ${count}.`, '. ');
    const { open } = now.current;
    const isOpen = open?.item.id === item.id;
    if (canEditHere(item) && (isOpen || isOnly)) {
      const paper = isOpen ? open : await about.opensToEdit(thing);
      if (!paper) return stop(STAYS);
      // With nothing to change, it is to save what was changed before.
      if (!edits.length)
        return told((await paper.save(true)) ? `${item.name}: salvo.` : 'Já está tudo salvo.');
      return {
        kind: 'change',
        line: said,
        work: async () => {
          const was = await paper.changes(edits);
          if (!was) return { line: 'Já está assim.', isNothing: true };
          return { line: `${said}.`, undone: 'o texto voltou ao que era', ways: [{ text: was }] };
        },
      };
    }
    const at = under(from, item.id);
    return {
      kind: 'change',
      line: `Mudar ${item.name}`,
      work: async () => {
        // What was read is what is changed: when another one was saved meanwhile, it is refused.
        const made = await editWords(item, await readContent(at, 'file'), edits);
        await writeOver(at, item.version, made, true);
        const [last, previous] = await readVersions(at);
        const saved = { base: previous?.id ?? '', over: last?.id ?? '' };
        return {
          line: `${item.name}: ${said.charAt(0).toLocaleLowerCase('pt-BR')}${said.slice(1)}.`,
          undone: `${item.name} voltou ao que era`,
          ways: [{ text: { at, item, edits: [], saved } }],
        };
      },
    };
  }
  /** More than the words of a Word document: the questions of an exam, its heading, its figures. It is done on the document
   * itself, one after the other when there are several. */
  async function arrange(
    { n, edits, orders, ends, line }: Order<'arrange'>,
    thing: Thing,
    seen: Seen,
  ): Promise<Step> {
    const { item } = thing;
    if (!isWord(item)) return stop(`${item.name}: fora do Word, eu só mudo o que está escrito.`);
    if (!canEditHere(item)) return stop(`${item.name} é grande demais para eu mudar.`);
    const { open } = now.current;
    const paper = open?.item.id === item.id ? open : await about.opensToEdit(thing);
    if (!paper) return stop(STAYS);
    const said = withoutEnd(line || 'Mudei o que você pediu.', '. ');
    return {
      kind: 'change',
      line: said,
      work: async () => {
        const made = await paper.shape({ edits, orders, ends });
        if (!made) return { line: 'A numeração já está certa.', isNothing: true };
        const { left } = made.changed;
        return {
          line: toldOf(orders, said, made.changed),
          undone: `${item.name} voltou ao que era`,
          ways: [{ text: made.was }],
          ...(left.length && { asks: () => asksOf(n, left, paper, seen) }),
        };
      },
    };
  }
  /** What was over what went out may be of no other question: that only the teacher knows. */
  function asksOf(
    n: number,
    left: readonly string[],
    paper: Paper,
    seen: Seen,
  ): Pick<FilesAnswer, 'line' | 'ways'> {
    const { version } = paper.item;
    about.expect((words) => {
      const line = 'Tirei também o que estava antes dela';
      const order = { do: 'arrange', n, orders: [{ do: 'clear', lines: left }], ends: [], line };
      // Undone, or changed since then, those lines are others.
      const isSame = now.current.open === paper && paper.item.version === version;
      if (!isSame || paper.isPending) return null;
      if (IS_YES.test(words.trim())) return { order: order as Order<'arrange'>, seen };
      return IS_NO.test(words.trim())
        ? { order: { do: 'say', line: 'Ficou como está.' }, seen }
        : null;
    });
    const way = (label: string, answer: string) => ({
      label,
      act: async () => (await about.choose(answer)) ?? NOT_NOW,
    });
    return {
      line: `${leftLine(left, paper.textAt)} Tiro também?`,
      ways: [way('Tirar também', 'sim'), way('Deixar', 'não')],
    };
  }
  /** Puts a new file in a folder, which goes to the bin when it is undone. */
  const puts = async (
    into: CloudTrailV1,
    name: string,
    body: Blob,
    verb: string,
  ): Promise<Done & { item: CloudItemV1 }> => {
    const item = await sendFile(into, { name, body, clash: 'rename' }, { isRobot: true });
    return {
      item,
      line: `${item.name}: ${verb}.`,
      undone: `${item.name} foi para a lixeira`,
      ways: [toBin(under(into, item.id))],
    };
  };
  /** A new file with what was dictated, or written by Claude. */
  async function make({ kind, name, lines }: Order<'make'>, { trail }: Seen): Promise<Step> {
    if (!trail) return stop('Abra a pasta onde ele vai ficar.');
    const end = { word: '.docx', excel: '.xlsx', text: '.txt' }[kind];
    const [first, last] = splitNameV1(name);
    const whole = (last.toLowerCase() === end ? first : name) + end;
    if (!isCloudNameV1(whole)) return stop(WHY.name);
    const blank = async () =>
      (await fetch(NEW_FILES.find((one) => one.end === end)!.blank)).arrayBuffer();
    let body: Blob;
    if (kind === 'word') body = await (await import('./pages')).documentOf(await blank(), lines);
    else if (kind === 'excel')
      body = await (await import('./cells')).workbookOf(await blank(), lines);
    else body = new Blob([lines.join('\n') || ' ']);
    return {
      kind: 'change',
      line: `Criar ${whole} aqui`,
      work: async () => {
        const { item, ...done } = await puts(trail, whole, body, 'criado');
        // What was written in it is there to be seen.
        if (lines.length) await now.current.onOpen(item, trail);
        return done;
      },
    };
  }
  /** The same file, with what was changed in it, beside it. */
  function saveAs(order: Order<'save-as'>, { item, from }: Thing, seen: Seen): Step {
    const { name, as } = order;
    if (item.kind !== 'file') return stop('Isso eu só faço com um arquivo.');
    if (!name.trim()) {
      about.expect((words) => {
        if (IS_NO.test(words.trim())) return { order: { do: 'say', line: 'Nada mudou.' }, seen };
        const said = withoutEnd(words, '.!').replace(
          /^(?:pode ser|com o nome(?: de)?|o nome (?:é|vai ser)|chama(?:r)?(?: de)?) /iu,
          '',
        );
        return wordsOf(said).length <= 8 ? { order: { ...order, name: said }, seen } : null;
      });
      return { kind: 'stop', line: 'Com que nome?' };
    }
    const end = splitNameV1(item.name)[1];
    const whole = name.toLowerCase().endsWith(end.toLowerCase()) ? name : name + end;
    if (!isCloudNameV1(whole)) return stop(WHY.name);
    return {
      kind: 'change',
      line: `Salvar uma cópia com o nome ${whole}`,
      work: async () => {
        const { open } = now.current;
        const paper = open?.item.id === item.id && (as || open.isPending) ? open : null;
        const was = paper ? null : await readContent(under(from, item.id), 'file');
        const changed = as && (paper ? await paper.arranged(as) : await arrangedIn(was!, as));
        const file =
          was && !changed ? was : await (changed?.file ?? (await paper!.made())).arrayBuffer();
        const clean = await withoutStudent(item, file);
        // What was changed is in the new one, and the first stays as it was.
        const made = await puts(from, whole, clean ?? new Blob([file]), 'salvo');
        paper?.drop();
        const { item: _, line, ...done } = made;
        const told = [
          line,
          changed &&
            toldOf(as.orders, withoutEnd(as.line || 'Mudei o que você pediu', '. '), changed),
          changed?.left.length && 'Ficou na folha o que estava antes dela.',
          changed && `${item.name} ficou como estava.`,
          clean && 'Nela, o nome do aluno saiu.',
        ];
        return { ...done, line: told.filter(Boolean).join(' ') };
      },
    };
  }

  /** With the folder of everybody: which one, when the school shows several. */
  function everybodys(
    of: number | undefined,
    again: (of: number) => Promise<FilesAnswer | null>,
  ): CloudSentV1 | Step {
    const { school } = now.current;
    const folder = school[of ?? 0];
    if (!folder) return stop('A escola ainda não mostra uma pasta a todos.');
    if (of !== undefined || school.length === 1) return folder;
    const ways = school.map(({ name }, index) => ({
      label: name,
      act: async () => (await again(index)) ?? NOT_NOW,
    }));
    return { kind: 'stop', line: 'Qual delas?', ways };
  }
  const trailTo = ({ id, item }: CloudSentV1): CloudTrailV1 => ({ from: id, ids: [item] });
  async function goes(order: Order<'go'>): Promise<Step> {
    const { trail, onGo } = now.current;
    if (order.to === 'bin' || order.to === 'shared') {
      if (!(await onGo({ at: order.to }))) return stop(STAYS);
      return shown(order.to === 'bin' ? 'Lixeira.' : 'Compartilhados.');
    }
    let to = TOP;
    if (order.to === 'everybody') {
      const folder = everybodys(order.of, (of) =>
        about.choose(`abre a pasta ${now.current.school[of]!.name}`),
      );
      if ('kind' in folder) return folder;
      to = trailTo(folder);
    } else if (order.to === 'up' && trail?.ids.length) to = above(trail);
    const { way } = await bringFolder(to);
    if (!(await onGo({ at: 'folder', trail: to }))) return stop(STAYS);
    about.arrives(to);
    return shown(`Abri ${way.at(-1)?.name ?? 'Meus arquivos'}.`);
  }
  /** A copy in the folder of everybody: what the teacher has stays where it is. */
  function give(some: readonly Thing[], of: number | undefined): Step {
    const names = some.map(({ item }) => item.name).join(', ');
    const folder = everybodys(of, (at) =>
      about.choose(`manda ${names} para ${now.current.school[at]!.name}`),
    );
    if ('kind' in folder) return folder;
    return {
      kind: 'change',
      line: `Pôr uma cópia de ${many(some)} em ${folder.name}, que todos os professores veem`,
      work: () => copies(some, trailTo(folder), folder.name),
    };
  }
  /** Which of them comes back: a button for each one. */
  const backs = (some: readonly CloudDroppedV1[]) =>
    some.slice(0, BUTTONS).map(({ name }) => ({
      label: `Trazer ${name}`,
      act: async () => (await about.choose(`recupera ${name}`)) ?? NOT_NOW,
    }));
  async function ofBin(order: Order<'dropped' | 'restore'>): Promise<Step> {
    const bin = await readBin();
    if (!bin.length) return told('A lixeira está vazia.');
    if (order.do === 'dropped') {
      const { told: when, isThen } = WENT[order.when];
      const then = bin.filter(({ at }) => isThen(Date.parse(at ?? '')) || !order.when);
      if (!then.length) return told(`${when}, nada foi para a lixeira.`);
      const names = listed(then.map(({ name }) => name));
      return { kind: 'stop', line: `${when}: ${names}.`, ways: backs(then) };
    }
    const words = wordsOf(order.name.replaceAll('.', ' ')).filter(Boolean);
    // The last one that went there, when none is said.
    const found = words.length
      ? bin.filter(({ name }) =>
          words.every((word) => wordsOf(name.replaceAll('.', ' ')).includes(word)),
        )
      : bin.slice(0, 1);
    if (!found.length) return stop(`Não achei “${order.name}” na lixeira.`);
    // With the same name, the last one that went there.
    if (new Set(found.map(({ name }) => name)).size === 1) return restore(found[0]!);
    return { kind: 'stop', line: 'Qual deles?', ways: backs(found) };
  }
  async function saves(some: readonly Thing[]): Promise<Step> {
    if (some.some(({ item }) => item.kind === 'notebook'))
      return stop('O que é do OneNote só abre na Microsoft.');
    let isAll = true;
    for (const from of new Set(some.map((one) => one.from))) {
      const own = some.filter((one) => one.from === from).map(({ item }) => item);
      isAll = (await now.current.onSave(own, from)) && isAll;
    }
    return told(isAll ? `Baixando ${many(some)}.` : IN_PARTS);
  }
  function rename(name: string, thing: Thing): Step {
    const { item } = thing;
    const end = item.kind === 'folder' ? '' : splitNameV1(item.name)[1];
    const asked = name.toLowerCase().endsWith(end.toLowerCase()) ? name : name + end;
    if (!isCloudNameV1(asked)) return stop(WHY.name);
    const at = trailOf(thing);
    return {
      kind: 'change',
      line: `Mudar o nome de ${item.name} para ${asked}`,
      work: async () => {
        await ask({ operation: 'rename', at, name: asked });
        now.current.onNamed(item.id, asked);
        return {
          line: `${item.name} agora é ${asked}.`,
          undone: `${asked} voltou a ser ${item.name}`,
          ways: [{ change: { operation: 'rename', at, name: item.name } }],
        };
      },
    };
  }
  const drop = (some: readonly Thing[]): Step => ({
    kind: 'change',
    line: `Mandar ${many(some)} para a lixeira`,
    work: async () => {
      await ask({ operation: 'drop', items: some.map(trailOf) });
      for (const { item } of some) now.current.onThere(item.id, null);
      return {
        line: `${many(some)}: na lixeira.`,
        undone: `${many(some)} voltou da lixeira`,
        ways: [{ change: { operation: 'restore', ids: some.map(({ item }) => item.id) } }],
      };
    },
  });
  function send(asked: readonly string[], thing: Thing): Step {
    const found = asked.map((name) => calledIn(now.current.people ?? [], name));
    const lost = asked[found.findIndex(({ length }) => length !== 1)];
    if (lost !== undefined) return stop(`Não sei quem é ${lost}. Diga o nome e o sobrenome.`);
    const people = found.flat();
    const names = people.map(({ name }) => name.split(' ').slice(0, 2).join(' ')).join(', ');
    const { item } = thing;
    return {
      kind: 'change',
      line: `Enviar ${item.name} a ${names}`,
      work: async () => {
        const to = people.map(({ oid }) => oid);
        const at = trailOf(thing);
        await ask({ operation: 'send', at, to });
        // It is the same file for both: what is in it only changes when the teacher says so.
        const isNamed = await hasStudent(item, at).catch(() => false);
        const named =
          ' Há o nome de um aluno escrito nele: para tirar, diga “tira o nome do aluno”.';
        return {
          line: `${item.name}: enviado a ${names}.${isNamed ? named : ''}`,
          undone: `${item.name} saiu dos Compartilhados de ${names}`,
          ways: sendingsOf(item.id, to),
        };
      },
    };
  }
  async function finds(words: string, goesOn: boolean): Promise<Step> {
    if (!goesOn) {
      if (!(await now.current.onFind(words))) return stop(STAYS);
      return shown(`Procurando “${words}” nas suas pastas.`);
    }
    return shown(
      (await about.find(words))
        ? `Procurei “${words}” em todas as pastas: a lista é do que achei.`
        : `Procurei “${words}” em todas as pastas e não achei nada.`,
    );
  }
  async function opens(thing: Thing): Promise<Step> {
    const { item, from } = thing;
    if (item.kind === 'folder') await bringFolder(trailOf(thing));
    if (!(await now.current.onOpen(item, from))) return stop(STAYS);
    if (item.kind === 'folder') about.arrives(trailOf(thing));
    return shown(`Abri ${item.name}.`);
  }

  /** What only shows: nothing changes in the files. */
  async function shows(
    order: CloudOrderV1,
    some: readonly Thing[],
    goesOn: boolean,
    seen: Seen,
  ): Promise<Step | null> {
    switch (order.do) {
      case 'say':
        return told(order.line);
      case 'ask':
        about.offers(order.choices);
        return {
          kind: 'stop',
          line: order.line,
          ways: order.choices.map((label) => ({
            label,
            act: async () => (await about.choose(label)) ?? NOT_NOW,
          })),
        };
      case 'go':
        return goes(order);
      case 'dropped':
      case 'restore':
        return ofBin(order);
      case 'find':
        return finds(order.text, goesOn);
      case 'open':
        return opens(some[0]!);
      case 'who':
        return who(some[0]!);
      case 'size':
        if (some.length > 1) return told(sizesOf(some));
        return sizeOf(some[0] ?? null, seen);
      case 'save':
        if (some.length) return saves(some);
        return told((await now.current.onSaveHere()) ? 'Juntando tudo num arquivo só.' : IN_PARTS);
      default:
        return null;
    }
  }
  return async function stepOf(
    { order, seen, after, isOnly = false }: Queued,
    goesOn: boolean,
  ): Promise<Step> {
    const wanted = 'n' in order ? [order.n].flat() : [];
    const some = wanted.flatMap((n) => seen.things[n - 1] ?? []);
    if (some.length < wanted.length) return stop('Não achei isso nesta pasta.');
    about.mentions(some);
    const show = await shows(order, some, goesOn, seen);
    if (show) return show;
    if (!(await allows(order.do, some, seen))) return stop(WHY['read-only']);
    // What is written in a file changes nothing but the file itself, whatever it says.
    if (after && !some.every(({ item }) => after.includes(item.name)))
      return stop('Depois de ler, eu só mexo no que li. Peça de novo.');
    switch (order.do) {
      case 'folder':
        return folder(order.name, seen);
      case 'name':
        return rename(order.name, some[0]!);
      case 'move':
      case 'copy':
        return place(order, some, seen);
      case 'save-as':
        return saveAs(order, some[0]!, seen);
      case 'drop':
        return drop(some);
      case 'give':
        return give(some, order.of);
      case 'send':
        return send(order.to, some[0]!);
      case 'write':
        return write(order, some[0]!, isOnly);
      case 'arrange':
        return arrange(order, some[0]!, seen);
      case 'make':
        return make(order, seen);
      default:
        return stop('Não consegui entender agora. Tente de novo.');
    }
  };
}
const NOT_NOW: FilesAnswer = {
  line: 'Não consegui entender agora. Tente de novo.',
  isFailed: true,
  by: 'page',
  cost: 0,
};
