import { useEffect, useRef } from 'react';
import {
  CLOUD_LISTED_V1,
  CLOUD_MINE_V1,
  CLOUD_TEXT_V1,
  type CloudFoundV1,
  type CloudItemV1,
  type CloudPersonV1,
  type CloudReadV1,
  type CloudSentV1,
  type CloudTrailV1,
  type FilesOrderV1,
} from '../../../../shared/teachers/cloud-v1';
import { above, askReview, isMine, readContent, search, under, whyOf } from '../cloud-server';
import { canEditHere, type Paper } from '../editor/paper';
import { countText, sizeText, whenText } from '../kinds';
import { keepPast, lastPast, seePasts, undoPast, type Undone } from '../past';
import { bringFolder, knownFolder, sorted, type Place, type Sort } from '../use-cloud';
import { inTurn } from './arranging';
import { lendHand, type FilesAnswer, type FilesHand, type How } from './hand';
import { inPieces } from '../../home/touch/screen';
import { questionsOf } from './in-document';
import { mistakesIn } from './mistakes';
import { runSteps, type Queued, type Seen, type Thing, type Tools } from './steps';
import { stepsFor, type About } from './steps-of-files';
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

/** Where the page has no folder. */
const NOWHERE: Seen = { trail: null, where: [], things: [] };
/** As many of the ones that were found as are told. */
const FOUND = 40;
/** How many times a search goes on for who waits for the robot. */
const SEARCHES = 5;
/** How long a file takes to be over the page. */
const [OPENS_MS, SOON_MS] = [1500, 50];
/** As many pieces of the list as the school takes. */
const TOLD_MOST = 8;
/** "Provas (pasta), 3 itens, ontem". */
const aboutOf = ({ item, way }: Thing) =>
  [
    item.kind === 'folder' ? `${item.name} (pasta)` : item.name,
    item.kind === 'folder' ? countText(item.children) : sizeText(item.size),
    whenText(item.changedAt),
    way && `em ${way}`,
  ]
    .filter(Boolean)
    .join(', ');
const where = (name: string, trail: CloudTrailV1, way: readonly { readonly name: string }[]) =>
  [isMine(trail) ? name : 'Compartilhados', ...way.map((step) => step.name)] as const;

/** What was looked for is at hand for so long. */
const FOUND_MS = 10 * 60_000;
/** What Claude was told last, in any page, whose numbers it says; what was found for it; and the request that it is doing:
 * what waits for the end of it, the names of the files it read and how it is written down to be undone. */
let listed: Seen = NOWHERE;
let found: { readonly things: readonly Thing[]; readonly at: number } = { things: [], at: 0 };
let doing: { signal: AbortSignal | null; later: Queued[]; read: string[]; past?: string } = {
  signal: null,
  later: [],
  read: [],
};
/** What is written in one of the list, or why not, by its name. */
async function wordsOfOne(
  { item, from }: Thing,
  room: number,
  signal?: AbortSignal,
): Promise<CloudReadV1> {
  if (item.kind !== 'file') throw new NotReadable(`${item.name} é uma pasta. Diga qual arquivo`);
  try {
    return await readWords(item, () => readContent(under(from, item.id), 'file', signal), room);
  } catch (cause) {
    if (cause instanceof NotReadable) throw new NotReadable(`${item.name}: ${cause.message}`);
    throw cause;
  }
}
/** What was asked along with a reading waits for what Claude changes because of it. */
function queued(steps: readonly FilesOrderV1[]): Queued[] {
  const orders = inTurn(steps);
  const isOnly = orders.filter((order) => order.do === 'write').length === 1;
  const reads = orders.findIndex((order) => order.do === 'read');
  const all = orders.map((order) => ({ order, seen: listed, isOnly }));
  if (reads < 0) {
    const after = doing.read.length ? doing.read : undefined;
    return [...all.map((one) => ({ ...one, after })), ...doing.later.splice(0)];
  }
  doing.later.push(...all.slice(reads).filter(({ order }) => order.do !== 'read'));
  return all.filter(({ order }, at) => at < reads || order.do === 'read');
}
/** Goes back on the last thing that was done; null when there is nothing since then. */
async function goBack(since: number): Promise<Undone | null> {
  const last = lastPast();
  return last && last.at >= since ? undoPast(last.id) : null;
}
/** The robot's hand on the files: what Claude says to do is done by the same requests as a press. */
export function filesRobot(now: { readonly current: Files }): FilesHand {
  /** When the last request was taken. */
  let began = 0;
  const why = (cause: unknown) =>
    cause instanceof NotReadable ? `${cause.message}.` : whyOf(cause);

  const ofFound = (found: CloudFoundV1['found'], at: CloudTrailV1): Thing[] =>
    found.map(({ item, way }) => ({
      item,
      from: { from: at.from, ids: way.map(({ id }) => id) },
      way: way.map(({ name }) => name).join(' › '),
    }));
  const numberOf = (seen: Seen, { id }: CloudItemV1) =>
    seen.things.findIndex(({ item }) => item.id === id) + 1;

  /** What is written in what is open. */
  async function openWords(): Promise<CloudReadV1[]> {
    const { open } = now.current;
    if (!open || !canRead(open.item)) return [];
    const { item, trail } = open;
    if (!canEditHere(item)) return [await readWords(item, () => readContent(trail, 'file'))];
    const { lines } = await open.reads();
    return [{ name: item.name, isCells: isCells(item), ...fitting(lines, CLOUD_TEXT_V1) }];
  }

  async function wordsOfAll(some: readonly Thing[], signal?: AbortSignal): Promise<CloudReadV1[]> {
    const room = Math.floor(CLOUD_TEXT_V1 / Math.max(1, some.length));
    const id = now.current.open?.item.id;
    return Promise.all(
      some.map(async (thing) =>
        thing.item.id === id ? (await openWords())[0]! : wordsOfOne(thing, room, signal),
      ),
    );
  }
  /** All that is done by the page is done here. */
  const toolsFor = ({ signal, onStep }: How, find: About['find'] = null): Tools => ({
    whyOf: why,
    isStopped: () => signal.aborted,
    onStep,
    stepOf: stepsFor({
      now,
      chosen: (order, seen) => chosen({ order, seen }, onStep),
      opensToEdit,
      find,
    }),
    read: async ({ order, seen }) => {
      const some = order.do === 'read' ? order.n.flatMap((n) => seen.things[n - 1] ?? []) : [];
      return wordsOfAll(some, signal);
    },
    onChanged: () => now.current.onChanged(),
    keeps: (done, id) => keepPast(done, 'o que fiz nos seus arquivos', id),
  });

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
  /** With what is open over the page held as it is meanwhile. */
  async function holding<Came>(work: () => Promise<Came>): Promise<Came> {
    const { open } = now.current;
    open?.holds(true);
    try {
      return await work();
    } finally {
      open?.holds(false);
    }
  }
  /** One of the ways to answer was touched, and there is nothing to understand in it. */
  const chosen = (queued: Queued, onStep: How['onStep']): Promise<FilesAnswer> =>
    holding(() =>
      runSteps(
        { queue: [queued], by: 'page', cost: 0 },
        toolsFor({ isInstead: false, signal: new AbortController().signal, onStep }),
      ),
    );
  async function runs(queue: Queued[], how: How, find: About['find'] = null) {
    const plan = { queue, by: 'claude', cost: 0, past: doing.past } as const;
    const came = await holding(() => runSteps(plan, toolsFor(how, find)));
    const { trail } = now.current;
    // What Claude is told next is what there is by now.
    if (came.past !== doing.past && trail) await bringFolder(trail, true).catch(() => null);
    doing.past = came.past;
    doing.read.push(...came.read.map(({ name }) => name));
    if (came.isFailed || came.ways) doing.later = [];
    return came;
  }
  async function findFor(words: string): Promise<number> {
    const { things } = await findIn(words);
    found = { things, at: Date.now() };
    return things.length;
  }
  const hand: FilesHand = {
    async does(steps, how) {
      if (doing.signal !== how.signal) {
        if (how.isInstead) await goBack(began);
        began = Date.now();
        doing = { signal: how.signal, later: [], read: [] };
      }
      // What is only looked for is for the teacher to see.
      const { done, ...came } = await runs(queued(steps), how, how.isLast ? null : findFor);
      const isOver = came.isFailed === true || came.ways !== undefined;
      const waits =
        doing.later.length > 0 && 'O resto do que ele pediu com esse arquivo, a página faz no fim.';
      return { ...came, told: [...done, isOver && came.line, waits].filter(Boolean).join('\n') };
    },
    ends: async (how) =>
      doing.signal === how.signal && doing.later.length ? runs(doing.later.splice(0), how) : null,
    told() {
      const { open, chosen } = now.current;
      const page = seenNow(CLOUD_LISTED_V1 - FOUND);
      const own = page.things;
      const isHere = ({ item }: Thing) => own.some((one) => one.item.id === item.id);
      const isLate = Date.now() - found.at > FOUND_MS;
      const more = isLate ? [] : found.things.filter((thing) => !isHere(thing));
      listed = { ...page, things: [...own, ...more] };
      const line = (thing: Thing, at: number) => `${at + 1}. ${aboutOf(thing)}`;
      const picked = chosen.flatMap((item) => numberOf(listed, item) || []);
      const lines = [
        page.trail && `Arquivos, na pasta aberta (${page.where.join(' › ')}):`,
        ...own.map((thing, at) => line(thing, at)),
        page.trail && !own.length && 'Nada nesta pasta.',
        more.length > 0 && 'Arquivos achados na Nuvem, em todas as pastas:',
        ...more.map((thing, at) => line(thing, own.length + at)),
        open && `Aberto por cima da página: ${numberOf(listed, open.item)}. ${open.item.name}`,
        picked.length > 0 && `Escolhidos na tela: ${picked.join(', ')}.`,
      ];
      return inPieces(lines.filter(Boolean).join('\n')).slice(0, TOLD_MOST);
    },
    notice: () => {
      const { open } = now.current;
      if (!open) return null;
      const { told, found } = reviewOf(open);
      const next = [...mistakesIn(open.seen), ...(found ?? [])].find((line) => !told.has(line));
      if (!next) return null;
      told.add(next);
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
  };
  /** What is already on the page, without waiting for it: so many of them, and what is open always. */
  const seenNow = (most = CLOUD_LISTED_V1): Seen => {
    const { trail, sort, found: looked, open } = now.current;
    const folder = trail && knownFolder(trail);
    let things = looked && trail ? ofFound(looked, trail) : [];
    if (!looked && trail)
      things = sorted(folder?.items ?? [], sort).map((item) => ({ item, from: trail }));
    things = things.slice(0, most);
    if (open && !things.some(({ item }) => item.id === open.item.id))
      things = [...things.slice(0, most - 1), { item: open.item, from: above(open.trail) }];
    const names = trail
      ? where('Meus arquivos', trail, folder?.way ?? [])
      : ['Outra parte da Nuvem'];
    return { trail, where: names, things };
  };
  return hand;
}
/** The hand on the page of the Nuvem, while it is there. */
export function useFilesRobot(files: Files): void {
  const now = useRef(files);
  now.current = files;
  useEffect(() => {
    lendHand(filesRobot(now));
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
