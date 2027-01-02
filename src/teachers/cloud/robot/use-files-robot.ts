import { useEffect, useRef } from 'react';
import {
  CLOUD_LISTED_V1,
  CLOUD_MINE_V1,
  CLOUD_STEPS_V1,
  CLOUD_TEXT_V1,
  type CloudFoundV1,
  type CloudItemV1,
  type CloudOrderV1,
  type CloudPersonV1,
  type CloudReadV1,
  type CloudSentV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import {
  above,
  askReview,
  askRobot,
  isMine,
  readContent,
  search,
  under,
  whyOf,
} from '../cloud-server';
import { canEditHere, type Paper } from '../editor/paper';
import { countText, sizeText, whenText } from '../kinds';
import { keepPast, lastPast, seePasts, undoPast, type Undone } from '../past';
import { bringFolder, knownFolder, sorted, type Place, type Sort } from '../use-cloud';
import { inTurn } from './arranging';
import { lendHand, type FilesAnswer, type FilesHand } from './hand';
import {
  amountText,
  inDocument,
  isOfDocument,
  mayBeOfDocument,
  partOf,
  questionsOf,
  type DocumentOrder,
} from './in-document';
import { mistakesIn, sumOf } from './mistakes';
import { calledIn, choiceIn } from './names';
import { isOfFiles, mayBeOfFiles, orderIn, soughtIn, type AtHand } from './orders';
import {
  runSteps,
  type Plan,
  type Queued,
  type Round,
  type Seen,
  type Thing,
  type Tools,
} from './steps';
import { stepsFor } from './steps-of-files';
import { any } from './ways';
import { canRead, fitting, isCells, NotReadable, readWords } from './words';

export type Files = {
  /** The folder on the page; null in the other places. */
  trail: CloudTrailV1 | null;
  sort: Sort;
  /** What was looked for and is on the page in the place of the folder. */
  found: CloudFoundV1['found'] | null;
  /** The file that is over the page, and what may be changed in it. */
  open: Paper | null;
  /** The ones chosen on the page. */
  chosen: readonly CloudItemV1[];
  people: readonly CloudPersonV1[] | null;
  /** The folders the school shows to every teacher. */
  school: readonly CloudSentV1[];
  /** These leave what is open, and ask first when something in it was not saved: whether they went. */
  onOpen: (item: CloudItemV1, from: CloudTrailV1) => Promise<boolean>;
  onGo: (place: Place) => Promise<boolean>;
  onFind: (text: string) => Promise<boolean>;
  /** One thing is in another folder by now, or nowhere, or has another name. */
  onThere: (id: string, into: CloudTrailV1 | null) => void;
  onNamed: (id: string, name: string) => void;
  /** Whether they are coming: a folder may be too large to come at once, and the page tells it. */
  onSave: (items: readonly CloudItemV1[], from: CloudTrailV1) => Promise<boolean>;
  /** All there is in the folder on the page. */
  onSaveHere: () => Promise<boolean>;
  onChanged: () => void;
};

const AT_MOST = {
  over: 'Os pedidos à inteligência artificial acabaram por agora.',
  off: 'A secretaria desligou o robô nos arquivos.',
  away: 'Não consegui entender agora. Tente de novo.',
};
const REMEMBERED = 6;
const LONGEST = 2000;
const DONE_LONGEST = 600;
/** Claude gave no answer that can be used, and why. */
class NotAnswered extends Error {
  constructor(readonly state: keyof typeof AT_MOST) {
    super(AT_MOST[state]);
  }
}
/** Where the page has no folder. */
const NOWHERE: Seen = { trail: null, where: [], things: [] };
/** As many of the ones that were found as are told. */
const FOUND = 40;
/** How many times a search goes on for who waits for the robot. */
const SEARCHES = 5;
/** What puts right the answer before: what it had done is taken back first. */
const NOT_SO = new RegExp(
  String.raw`^(?:${any('nao|errado|opa|epa|calma|ta errado')}\b[,.! ]*)+${any(
    String.raw`(?:e|era|eh|foi|a|o|na|no|pra|para|em|ate|so)\b`,
    '(?:nao )?(?:e|era|foi) (?:isso|esse|essa)',
    '[^ ]+ (?:quest|linha|pasta|arquivo|outr)',
  )}`,
  'u',
);
/** What the page understands of a document that was read already. */
const understood = ({ seen, questions }: Paper, text: string, isPending = false) =>
  inDocument(text, seen, { isPending, questions });
/** How long a file takes to be over the page. */
const [OPENS_MS, SOON_MS] = [1500, 50];
/** For so long after it, what was done is what is put right. */
const PUT_RIGHT_MS = 2 * 60_000;
const where = (name: string, trail: CloudTrailV1, way: readonly { readonly name: string }[]) =>
  [isMine(trail) ? name : 'Compartilhados', ...way.map((step) => step.name)] as const;

const OF_BEFORE = /\b(?:antes|anterior|d?aquel[ea]s?|outr[oa]s?|tambem|mesm[oa]s?)\b/u;
/** A question at the end of what was said, with the ways to answer after it. */
const IS_ASKED = /\?(?: \([^()]*\))?$/u;
/** How something is asked. */
type Asks = {
  isSpoken: boolean;
  isInstead?: boolean;
  signal?: AbortSignal;
  onStep?: Tools['onStep'];
  by: 'page' | 'claude';
};
/** Why there is nothing to do. */
type Unplanned = Pick<FilesAnswer, 'line' | 'cost' | 'unanswered'>;
/** The robot's hand on the files: it understands, does what is simple, asks before the rest, and does it by the same
 * requests as a press. */
export function useFilesRobot(files: Files): void {
  const now = useRef(files);
  now.current = files;
  const talk = useRef<{ asked: string; said: string }[]>([]);

  useEffect(() => {
    type Cost = Pick<FilesAnswer, 'by' | 'cost'>;
    const FREE: Cost = { by: 'page', cost: 0 };
    /** What the next words are for, when something was asked. */
    let expected: ((text: string) => Queued | null) | null = null;
    /** When the last request was taken. */
    let began = 0;
    /** What was offered to be chosen, each one a whole request. */
    let offered: readonly string[] = [];
    /** The ones that were last spoken of, by their ids. */
    let spoken: readonly string[] = [];
    const why = (cause: unknown) =>
      cause instanceof NotReadable ? `${cause.message}.` : whyOf(cause);

    /** What is on the page: the folder or what was found, and what is open over it. `there` is the folder that was just
     * opened, which the page is still about to show; `isAgain`, when something in it changed. */
    async function look(there: CloudTrailV1 | null = null, isAgain = false): Promise<Seen> {
      const { sort, trail: here } = now.current;
      const trail = there ?? here;
      const { found, open } = there ? { found: null, open: null } : now.current;
      let things: Thing[] = [];
      let names: readonly string[] = [trail ? 'Meus arquivos' : 'Outra parte da Nuvem'];
      if (trail) {
        const folder = await bringFolder(trail, isAgain);
        names = where('Meus arquivos', trail, folder.way);
        things = sorted(folder.items, sort).map((item) => ({ item, from: trail }));
        if (found) things = ofFound(found, trail);
      }
      things = things.slice(0, CLOUD_LISTED_V1);
      if (open && !things.some(({ item }) => item.id === open.item.id)) {
        if (things.length === CLOUD_LISTED_V1) things.pop();
        things.push({ item: open.item, from: above(open.trail) });
      }
      return { trail, where: names, things };
    }
    const ofFound = (found: CloudFoundV1['found'], at: CloudTrailV1): Thing[] =>
      found.map(({ item, way }) => ({
        item,
        from: { from: at.from, ids: way.map(({ id }) => id) },
        way: way.map(({ name }) => name).join(' › '),
      }));
    const numberOf = (seen: Seen, { id }: CloudItemV1) =>
      seen.things.findIndex(({ item }) => item.id === id) + 1;
    const atHand = (seen: Seen): AtHand => {
      const { open, chosen, school } = now.current;
      const picked = (open ? [open.item] : chosen).flatMap((item) => numberOf(seen, item) || []);
      const last = seen.things.flatMap(({ item }, at) =>
        spoken.includes(item.id) ? [at + 1] : [],
      );
      return { picked, everybody: school.map(({ name }) => name), last };
    };

    /** What is written in what is open: only the part that is spoken of, when `text` is of some of its questions. */
    async function openWords(text = ''): Promise<CloudReadV1[]> {
      const { open } = now.current;
      if (!open || !canRead(open.item)) return [];
      const { item, trail } = open;
      if (!canEditHere(item)) return [await readWords(item, () => readContent(trail, 'file'))];
      const { lines, questions } = await open.reads();
      const about = { name: item.name, isCells: isCells(item) };
      const part = partOf(text, lines, questions);
      if (part) return [{ ...about, ...fitting(part, CLOUD_TEXT_V1), isPart: true }];
      return [{ ...about, ...fitting(lines, CLOUD_TEXT_V1) }];
    }
    const asked = (text: string, isSpoken: boolean) => ({
      text: text.slice(0, LONGEST),
      isSpoken,
      before: talk.current,
    });
    /** One more time to Claude, with what is on the page. */
    async function round(
      said: ReturnType<typeof asked>,
      seen: Seen,
      done: readonly string[],
      read: readonly CloudReadV1[],
    ): Promise<Round & { isWhole: boolean }> {
      const { open } = now.current;
      const answer = await askRobot({
        ...said,
        where: seen.where.join(' › ').slice(0, 1000),
        items: seen.things.map(({ item, way }) => ({
          name: item.name,
          isFolder: item.kind === 'folder',
          about: [
            item.kind === 'folder' ? countText(item.children) : sizeText(item.size),
            whenText(item.changedAt),
            way && `em ${way}`,
          ]
            .filter(Boolean)
            .join(', ')
            .slice(0, 160),
        })),
        open: (open && numberOf(seen, open.item)) || null,
        done: done.slice(-2 * CLOUD_STEPS_V1).map((line) => line.slice(0, DONE_LONGEST)),
        read,
      });
      if (answer.state !== 'read') throw new NotAnswered(answer.state);
      const { more, cost, isWhole } = answer;
      const orders = inTurn(answer.orders);
      const isOnly = orders.filter((order) => order.do === 'write').length === 1;
      const after = read.length ? read.map(({ name }) => name) : undefined;
      return {
        queue: orders.map((order) => ({ order, seen, isOnly, after })),
        more,
        cost,
        isWhole,
      };
    }
    /** As `round`, with why not as a line to be told. */
    const safely = async (work: () => Promise<Round & Pick<Plan, 'read'>>) => {
      try {
        return await work();
      } catch (cause) {
        if (cause instanceof NotAnswered)
          return { line: cause.message, cost: 0, unanswered: cause.state };
        return { line: why(cause), cost: 0, unanswered: 'away' as const };
      }
    };

    /** What is written in one of the list, or why not, by its name. */
    async function wordsOfOne(
      { item, from }: Thing,
      room: number,
      signal?: AbortSignal,
    ): Promise<CloudReadV1> {
      if (item.kind !== 'file')
        throw new NotReadable(`${item.name} é uma pasta. Diga qual arquivo`);
      try {
        return await readWords(item, () => readContent(under(from, item.id), 'file', signal), room);
      } catch (cause) {
        if (cause instanceof NotReadable) throw new NotReadable(`${item.name}: ${cause.message}`);
        throw cause;
      }
    }
    async function wordsOfAll(
      some: readonly Thing[],
      signal?: AbortSignal,
    ): Promise<CloudReadV1[]> {
      const room = Math.floor(CLOUD_TEXT_V1 / Math.max(1, some.length));
      const id = now.current.open?.item.id;
      return Promise.all(
        some.map(async (thing) =>
          thing.item.id === id ? (await openWords())[0]! : wordsOfOne(thing, room, signal),
        ),
      );
    }
    /** All that is done by the page is done here; `said` is what was asked, to tell what is sure. */
    function toolsFor(
      text: string,
      isSpoken: boolean,
      { signal, onStep }: { signal?: AbortSignal; onStep?: (line: string) => void },
    ): Tools {
      const said = asked(text, isSpoken);
      let lookedFor: Seen | null = null;
      let there: CloudTrailV1 | null = null;
      let isStale = false;
      return {
        whyOf: why,
        isStopped: () => signal?.aborted === true,
        onStep: (line) => onStep?.(line),
        stepOf: stepsFor({
          now,
          expect: (next) => {
            expected = next;
          },
          // The words of the page itself: it knows them nearly always.
          choose: async (label) =>
            (await take(label, { isSpoken: false, by: 'page' })) ??
            take(label, { isSpoken: false, by: 'claude' }),
          opensToEdit,
          arrives: (trail) => {
            there = trail;
          },
          mentions: (some) => {
            if (some.length) spoken = some.map(({ item }) => item.id);
          },
          offers: (choices) => {
            offered = choices;
          },
          find: async (words) => {
            lookedFor = await findIn(words);
            return lookedFor.things.length;
          },
        }),
        goOn: async (done, read) => {
          const seen = lookedFor ?? (await look(there, isStale).catch(() => NOWHERE));
          [lookedFor, isStale] = [null, false];
          const next = await safely(() => round(said, seen, done, read));
          if (signal?.aborted) throw new DOMException('', 'AbortError');
          return next;
        },
        read: async ({ order, seen }) => {
          const some = order.do === 'read' ? order.n.flatMap((n) => seen.things[n - 1] ?? []) : [];
          return wordsOfAll(some, signal);
        },
        onChanged: () => {
          isStale = true;
          now.current.onChanged();
        },
        keeps: (done, id) => keepPast(done, 'o que fiz nos seus arquivos', id),
      };
    }

    /** Opens a file over the page, for what changes to be seen in it; null when the teacher stays in another one. */
    async function opensToEdit({ item, from }: Thing): Promise<Paper | null> {
      if (!(await now.current.onOpen(item, from))) return null;
      for (let wait = 0; wait < OPENS_MS; wait += SOON_MS) {
        await new Promise((next) => setTimeout(next, SOON_MS));
        const { open } = now.current;
        if (open?.item.id === item.id) return open;
      }
      return null;
    }
    async function findIn(words: string): Promise<Seen> {
      const at: CloudTrailV1 = { from: now.current.trail?.from ?? CLOUD_MINE_V1, ids: [] };
      const all: CloudFoundV1['found'][number][] = [];
      let next: string | null = null;
      // Some folders at a time: a large one takes more than one.
      for (let trip = 0; trip < SEARCHES && (!trip || next) && all.length < FOUND; trip += 1) {
        const some: CloudFoundV1 = await search(at, words, next);
        all.push(...some.found);
        next = some.next;
      }
      return {
        trail: at,
        where: ['O que foi encontrado'],
        things: ofFound(all, at).slice(0, FOUND),
      };
    }
    /** "Abre a prova do 7B", which is in another folder: what there is with that name, and the only one that has all of
     * it, which opens at once. */
    async function inOtherFolders(text: string): Promise<{ found: Seen; n: number | null } | null> {
      const name = soughtIn(text);
      if (!name) return null;
      const found = await findIn(name);
      const [n = null, ...others] = calledIn(
        found.things.map(({ item }) => item),
        name,
      );
      return found.things.length ? { found, n: others.length ? null : n } : null;
    }
    /** What was already told to be wrong in each test, and what Claude found in it, when it looked. */
    const reviewed = new WeakMap<Paper, { told: Set<string>; found: readonly string[] | null }>();
    const reviewOf = (open: Paper) => {
      const one = reviewed.get(open) ?? { told: new Set<string>(), found: null };
      reviewed.set(open, one);
      return one;
    };
    /** What Claude finds in it, and for how much; null when it could not look. */
    async function reviewBy(open: Paper): Promise<number | null> {
      const one = reviewOf(open);
      one.found = [];
      const lines = await open.lines();
      const { name } = open.item;
      const answer = await askReview({ name, isCells: false, ...fitting(lines, CLOUD_TEXT_V1) });
      if (answer.state !== 'read') return null;
      one.found = answer.mistakes;
      return answer.cost;
    }
    /** "Revisa a prova": all there is, whatever was told before. */
    async function reviewAll(open: Paper, seen: Seen): Promise<ByPage> {
      const cost = await reviewBy(open).catch(() => null);
      const { told, found } = reviewOf(open);
      const all = [...mistakesIn(open.seen), ...(found ?? [])];
      for (const line of all) told.add(line);
      const rest = cost === null ? ' O que as questões dizem eu não consegui conferir agora.' : '';
      const order: CloudOrderV1 = {
        do: 'say',
        line: (all.join(' ') || 'Não achei erro grave.') + rest,
      };
      return { queue: [{ order, seen }], more: false, cost: cost ?? 0, by: 'claude' };
    }
    function sumLine(open: Paper): string {
      const found = sumOf(open.seen);
      if (!found) return 'Não deu para somar: nem toda questão diz quanto vale.';
      const { sum, total, silent } = found;
      const some = !silent.length ? 'As questões somam' : 'As questões que dizem o valor somam';
      const said = `${some} ${amountText(sum)}.`;
      if (total === undefined) return said;
      return total === sum
        ? `${said} É o que a prova diz.`
        : `${said} A prova diz ${amountText(total)}.`;
    }
    /** What the page understood of the document that is open, as a step; nothing when it is done here. */
    function ofDocument(found: DocumentOrder, seen: Seen): CloudOrderV1 | null {
      const open = now.current.open!;
      const n = numberOf(seen, open.item);
      switch (found.do) {
        case 'edit':
          return { do: 'write', n, edits: [...found.edits], line: found.line };
        case 'arrange':
          return { do: 'arrange', n, orders: [...found.orders], ends: [], line: found.line };
        case 'tell':
          return { do: 'say', line: found.line };
        case 'sum':
          return { do: 'say', line: sumLine(open) };
        case 'open':
          void open.open();
          return { do: 'say', line: 'O que eu mudo? Você também pode tocar na linha.' };
        case 'save':
          return { do: 'write', n, edits: [], line: '' };
        case 'save-as':
          return { do: 'save-as', n, name: found.name };
        case 'review':
        case 'forget':
          return null;
      }
    }
    type ByPage = Round & Pick<Plan, 'by'>;
    const byPage = (...queue: Queued[]): ByPage => ({ queue, more: false, cost: 0, by: 'page' });
    /** What the page understands by itself: what it had asked, of the document that is open, or of the list. */
    async function ownPlan(
      text: string,
      seen: Seen,
      onStep?: Tools['onStep'],
    ): Promise<ByPage | null> {
      const list = seen.things.map(({ item }) => item);
      const choice = choiceIn(text, offered);
      offered = [];
      const chosen = choice && orderIn(choice, list, atHand(seen));
      if (chosen) return byPage({ order: chosen, seen });
      const { open } = now.current;
      if (open && canEditHere(open.item) && mayBeOfDocument(text)) {
        await open.reads();
        const found = understood(open, text, open.isPending);
        if (found?.do === 'forget') {
          const { line } = (await goBack(0)) ?? { line: 'Nada mudou.' };
          return byPage({ order: { do: 'say', line }, seen });
        }
        if (found?.do === 'review') {
          onStep?.('Revisando a prova');
          return reviewAll(open, seen);
        }
        const order = found && ofDocument(found, seen);
        if (found) return order ? byPage({ order, seen }) : byPage();
      }
      const order = orderIn(text, list, atHand(seen));
      return order && byPage({ order, seen });
    }
    /** The last thing that was said here was a question, and is still to be answered. */
    const isAsked = () => IS_ASKED.test(talk.current.at(-1)?.said.trim() ?? '');
    /** What the page understands by itself, or what Claude says to do. */
    async function planOf(
      text: string,
      isSpoken: boolean,
      { onStep, by }: Pick<Asks, 'onStep' | 'by'>,
    ): Promise<(Round & Pick<Plan, 'by' | 'read'>) | Unplanned | null> {
      const isForClaude = by === 'claude';
      const isWaited = isForClaude ? null : expected;
      expected = null;
      if (isForClaude) offered = [];
      const answered = isWaited?.(text);
      if (answered) return byPage(answered);
      const seen = await look();
      // What answers a question, or speaks of what was there before, is for who heard it all.
      const isOfTalk =
        choiceIn(text, offered) === null && (isAsked() || OF_BEFORE.test(plainV1(text)));
      const own = isForClaude || isOfTalk ? null : await ownPlan(text, seen, onStep);
      if (own) return own;
      const sought = await inOtherFolders(text).catch(() => null);
      if (sought?.n && !isForClaude)
        return byPage({ order: { do: 'open', n: sought.n }, seen: sought.found });
      if (!isForClaude) return null;
      return planOfClaude(asked(text, isSpoken), seen, sought?.found.things ?? []);
    }
    /** `found` has that name in some other folder: which of them it is, Claude says. They go along, after what is on the
     * page. */
    async function planOfClaude(
      said: ReturnType<typeof asked>,
      seen: Seen,
      found: readonly Thing[],
    ): Promise<(Round & Pick<Plan, 'by' | 'read'>) | Unplanned> {
      const more = found.filter(({ item }) => !seen.things.some((one) => one.item.id === item.id));
      const all = { ...seen, things: [...seen.things, ...more].slice(0, CLOUD_LISTED_V1) };
      const done = more.length
        ? ['Procurei o nome em todas as pastas: o que achei está no fim da lista, com a pasta.']
        : [];
      // What is written in the one that is open goes along when it is of it: one answer less to wait for.
      const isOfOpen = now.current.open !== null && mayBeOfDocument(said.text);
      const words = isOfOpen ? await openWords(said.text).catch(() => []) : [];
      const next = await safely(async () => {
        let cost = 0;
        // It may take more of the document than the part that went.
        for (const read of words[0]?.isPart ? [words, await openWords()] : [words]) {
          if (!read.length) break;
          const one = await round(said, all, done, read).catch((cause: unknown) => {
            if (cause instanceof NotAnswered) return null;
            throw cause;
          });
          cost += one?.cost ?? 0;
          if (one?.isWhole) return { ...one, cost, read };
        }
        // Something else was asked with it, which is only taken before anything is read.
        const last = await round(said, all, done, []);
        return { ...last, cost: last.cost + cost };
      });
      return 'line' in next ? next : { ...next, by: 'claude' };
    }

    async function take(
      text: string,
      { isSpoken, isInstead, signal, onStep, by: whose }: Asks,
    ): Promise<FilesAnswer | null> {
      const { open } = now.current;
      open?.holds(true);
      try {
        if (isInstead) await goBack(began);
        began = Date.now();
        if (whose === 'page') await putRight(text);
        const plan = await planOf(text, isSpoken, { onStep, by: whose });
        if (!plan || signal?.aborted) return null;
        if ('line' in plan) return { ...plan, isFailed: true, by: 'claude' };
        const { queue, more, by, cost, read } = plan;
        if (queue.some(({ order }) => order.do === 'other')) return null;
        return await runSteps(
          { queue: [...queue], more, by, cost, read },
          toolsFor(text, isSpoken, { signal, onStep }),
        );
      } catch (cause) {
        if (signal?.aborted) return null;
        return { line: why(cause), isFailed: true, ...FREE };
      } finally {
        open?.holds(false);
      }
    }
    /** "Não, na outra": what was just done is taken back before the right thing is done. */
    async function putRight(text: string): Promise<void> {
      if (!talk.current.length || !NOT_SO.test(plainV1(text))) return;
      const undone = await goBack(Date.now() - PUT_RIGHT_MS);
      if (!undone) return;
      const last = talk.current.at(-1)!;
      last.said = `${last.said} (${undone.isBack ? 'Já foi desfeito.' : undone.line})`.slice(
        -LONGEST,
      );
    }
    /** Goes back on the last thing that was done; null when there is nothing since then. */
    async function goBack(since: number): Promise<Undone | null> {
      const last = lastPast();
      return last && last.at >= since ? undoPast(last.id) : null;
    }
    const hand: FilesHand = {
      async ask(text, how) {
        const answer = await take(text, how);
        if (!answer) return null;
        const ways = answer.ways?.map(({ label }) => label).join('; ');
        const said = ways ? `${answer.line} (${ways})` : answer.line;
        talk.current = [
          ...talk.current.slice(1 - REMEMBERED),
          { asked: text.slice(0, LONGEST), said: said.slice(0, LONGEST) },
        ];
        return answer;
      },
      notice: () => {
        const { open } = now.current;
        if (!open) return null;
        const { told, found } = reviewOf(open);
        const next = [...mistakesIn(open.seen), ...(found ?? [])].find((line) => !told.has(line));
        if (!next) return null;
        told.add(next);
        // "Corrige", said after it, is of it.
        const last = talk.current.at(-1);
        if (last) last.said = `${last.said} ${next}`.slice(-LONGEST);
        return next;
      },
      review: () => {
        const { open } = now.current;
        // Only of a test, and of what was already read: what is only seen asks for nothing.
        if (!open || !canEditHere(open.item) || questionsOf(open.seen).length < 2) return null;
        if (reviewOf(open).found) return null;
        return reviewBy(open).then(
          () => undefined,
          () => undefined,
        );
      },
      isOfFiles: (text) => {
        const { open } = now.current;
        const seen = seenNow();
        const isPending = open?.isPending === true;
        return (
          Boolean(expected?.(text)) ||
          isOfFiles(
            text,
            seen.things.map(({ item }) => item),
            atHand(seen),
          ) ||
          (open !== null && isOfDocument(text)) ||
          (open !== null && understood(open, text, isPending) !== null)
        );
      },
      hasOpen: () => now.current.open !== null,
      folder: () => {
        const { trail } = now.current;
        if (!trail) return null;
        const folder = knownFolder(trail);
        return {
          trail,
          place: (folder?.way ?? []).map(({ name }) => name).join(' › '),
          isOwn: isMine(trail) && folder?.isReadOnly === false,
          names: folder?.items.map(({ name }) => name) ?? [],
        };
      },
      isAtOnce: (text) => {
        if (expected?.(text)) return true;
        const { open } = now.current;
        const found = open && canEditHere(open.item) && understood(open, text);
        return found ? ['edit', 'tell', 'open'].includes(found.do) : false;
      },
      mayBeOfFiles: (text) => {
        const seen = seenNow();
        return (
          expected !== null ||
          choiceIn(text, offered) !== null ||
          hand.isOfFiles(text) ||
          mayBeOfFiles(
            text,
            seen.things.map(({ item }) => item),
            atHand(seen),
          )
        );
      },
      drop: () => {
        expected = null;
        offered = [];
      },
    };
    /** What is already on the page, without waiting for it. */
    const seenNow = (): Seen => {
      const { trail, sort, found, open } = now.current;
      const items = (trail && knownFolder(trail)?.items) ?? [];
      const things = found && trail ? ofFound(found, trail) : [];
      if (!found && trail)
        things.push(...sorted(items, sort).map((item) => ({ item, from: trail })));
      if (open && !things.some(({ item }) => item.id === open.item.id))
        things.push({ item: open.item, from: above(open.trail) });
      return { trail, where: [], things };
    };
    lendHand(hand);
    seePasts({
      onThere: (id, into) => now.current.onThere(id, into),
      onNamed: (id, name) => now.current.onNamed(id, name),
      onChanged: () => now.current.onChanged(),
    });
    return () => {
      lendHand(null);
      seePasts(null);
    };
  }, []);
}
