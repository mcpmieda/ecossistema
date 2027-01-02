import type { CloudChangeV1, CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { deviceOwner, deviceStore, keepIn } from '../home/device';
import { change, CloudError, whyOf } from './cloud-server';
import type { Edit } from './editor/left';

/*
 * What was done in the files, by the robot or by hand, and how to go back on it. Nobody is asked before (BN-DEC-208): this
 * is what protects the teacher. Each thing is written down on this device as what undoes it, and not as something of the
 * page: it may be undone with the file closed, from another page, and after the portal was closed or read again.
 */
/** A text as it was before a change. */
export type TextWas = {
  readonly at: CloudTrailV1;
  readonly item: CloudItemV1;
  /** What had been changed already and was not saved yet, over the version `base`. */
  readonly edits: readonly (readonly [at: string, edit: Edit])[];
  /** The version it was changed from and the one that has the change; none while it was not saved. */
  readonly saved?: { readonly base: string; readonly over: string };
};
export type Way = { readonly change: CloudChangeV1 } | { readonly text: TextWas };
export type PastStep = {
  readonly line: string;
  /** What is told once it is undone: "a pasta Provas foi para a lixeira". */
  readonly undone?: string;
  /** None when there is no way back. */
  readonly ways: readonly Way[];
};
export type Past = {
  readonly id: string;
  readonly at: number;
  /** What it was, for when it is not the last thing any more: "a mudança em Prova.docx". */
  readonly what: string;
  /** Of one request, in the order they were done. */
  readonly steps: readonly PastStep[];
};
/** What came of going back, and whether something is still to be undone. */
export type Undone = {
  readonly line: string;
  readonly isBack: boolean;
  readonly isKept: boolean;
};

const nameOf = () => `portal-do-professor-desfazer ${deviceOwner()}`;
const DAYS_MS = 14 * 86_400_000;
const MOST = 40;
/** In letters: a text that was changed many times is written down each time. */
const ROOM = 600_000;
/** From the oldest. */
export function pasts(): readonly Past[] {
  try {
    const kept = JSON.parse(deviceStore()?.getItem(nameOf()) ?? '[]') as readonly Past[];
    return kept.filter(({ at, steps }) => at > Date.now() - DAYS_MS && steps.length);
  } catch {
    return [];
  }
}
function keep(all: readonly Past[]): void {
  let some = all.slice(-MOST);
  let text = JSON.stringify(some);
  while (text.length > ROOM && some.length > 1) {
    some = some.slice(1);
    text = JSON.stringify(some);
  }
  keepIn(deviceStore(), nameOf(), text);
}
export const pastOf = (id: string) => pasts().find((one) => one.id === id);
const put = (id: string, steps: readonly PastStep[]) =>
  keep(
    pasts()
      .map((one) => (one.id === id ? { ...one, steps } : one))
      .filter((one) => one.steps.length),
  );

/** Whoever has to know: the list of all that may be undone in the portal. */
let hears: ((past: Past) => void) | null = null;
export const hearPasts = (next: typeof hears): void => {
  hears = next;
};
/** The page of the files, when it is there: what it shows is somewhere else by now. */
type Witness = {
  readonly onThere: (id: string, into: CloudTrailV1 | null) => void;
  readonly onNamed: (id: string, name: string) => void;
  readonly onChanged: () => void;
};
let sees: Witness | null = null;
export const seePasts = (next: Witness | null): void => {
  sees = next;
};
/** Something was changed in the files by another page of the portal: the list that is there is read again. */
export const tellFiles = (): void => sees?.onChanged();

/** What is only known a while later: of a copy, which one it is. */
const coming = new Map<string, Promise<void>>();
export type Made = {
  readonly line: string;
  readonly undone?: string;
  readonly ways?: readonly Way[] | Promise<readonly Way[]>;
};
/** Writes down something that was done, after the other steps of the same request when it has an `id`; gives its id. */
export function keepPast({ line, undone, ways = [] }: Made, what: string, id?: string): string {
  const isLater = ways instanceof Promise;
  const step: PastStep = { line, undone, ways: isLater ? [] : ways };
  const before = id === undefined ? undefined : pastOf(id);
  const own = before?.id ?? crypto.randomUUID();
  const at = before?.steps.length ?? 0;
  if (before) put(own, [...before.steps, step]);
  else {
    const past = { id: own, at: Date.now(), what, steps: [step] };
    keep([...pasts(), past]);
    hears?.(past);
  }
  if (isLater) {
    const wait = Promise.all([coming.get(own), ways]).then(
      ([, found]) =>
        put(
          own,
          pastOf(own)?.steps.map((one, place) => (place === at ? { ...one, ways: found } : one)) ??
            [],
        ),
      () => undefined,
    );
    coming.set(own, wait);
  }
  return own;
}
/** In every text that was written down of a file. */
function inTexts(item: string, next: (text: TextWas) => TextWas): void {
  const inWay = (way: Way) =>
    'text' in way && way.text.item.id === item ? { text: next(way.text) } : way;
  keep(
    pasts().map((one) => ({
      ...one,
      steps: one.steps.map((step) => ({ ...step, ways: step.ways.map(inWay) })),
    })),
  );
}
/** What waited was saved in one go: each of its changes goes back from there. */
export const textsSaved = (item: string, saved: NonNullable<TextWas['saved']>): void =>
  inTexts(item, (text) => (text.saved ? text : { ...text, saved }));
/** Something was undone, and it was saved as `over`: what came just before it, or was saved with it, goes back from that
 * one. With what somebody else saved in between, going back further would take theirs too. */
export const textsNow = (item: string, was: NonNullable<TextWas['saved']>, over: string): void =>
  inTexts(item, (text) => {
    const { saved } = text;
    const isNext =
      saved?.over === was.base || (saved?.base === was.base && saved.over === was.over);
    return saved && isNext ? { ...text, saved: { ...saved, over } } : text;
  });
/** What was not saved was let go of. */
export function dropTexts(item: string): void {
  const isGone = (way: Way) => 'text' in way && way.text.item.id === item && !way.text.saved;
  keep(
    pasts().flatMap((one) => {
      const steps = one.steps.filter(({ ways }) => !ways.some(isGone));
      return steps.length ? [{ ...one, steps }] : [];
    }),
  );
}

const joined = (lines: readonly string[]) =>
  lines.length < 2 ? lines.join('') : `${lines.slice(0, -1).join('; ')}; e ${lines.at(-1)}`;
const withoutStop = (line: string) => (line.endsWith('.') ? line.slice(0, -1) : line);
/** The same request, of only some of its things. */
function onlyOf(request: CloudChangeV1, isIn: (at: number) => boolean): CloudChangeV1 {
  const some = <Thing>(all: readonly Thing[]) => all.filter((_, at) => isIn(at));
  if ('items' in request) return { ...request, items: some(request.items) };
  return 'ids' in request ? { ...request, ids: some(request.ids) } : request;
}
/** Goes back on it; what of it could not go back, and why, when some of it did not. */
async function goBack(way: Way): Promise<{ way: Way; why: CloudError } | null> {
  if ('text' in way) {
    await (await import('./editor/paper')).backTo(way.text);
    return null;
  }
  const outcomes = await change(way.change);
  const isLeft = (at: number) => outcomes[at]?.done === false;
  const request = onlyOf(way.change, (at) => !isLeft(at));
  const failed = outcomes.find((one) => !one.done);
  if (request.operation === 'rename' && !failed)
    sees?.onNamed(request.at.ids.at(-1)!, request.name);
  if (request.operation === 'move')
    for (const { ids } of request.items) sees?.onThere(ids.at(-1)!, request.into);
  if (request.operation === 'drop')
    for (const { ids } of request.items) sees?.onThere(ids.at(-1)!, null);
  if (!failed || failed.done) return null;
  return { way: { change: onlyOf(way.change, isLeft) }, why: new CloudError(failed.reason) };
}
/** Goes back on a step, one way after the other: what went back is not there to be asked again. */
async function stepBack(id: string, { ways }: PastStep): Promise<void> {
  let left = ways;
  while (left.length) {
    const failed = await goBack(left[0]!);
    // Of a text, going back on one changes what the others go back from.
    const steps = pastOf(id)?.steps ?? [];
    const rest = steps.at(-1)?.ways.slice(1) ?? [];
    left = failed ? [failed.way, ...rest] : rest;
    if (failed || left.length)
      put(
        id,
        steps.map((one, at) => (at === steps.length - 1 ? { ...one, ways: left } : one)),
      );
    if (failed) throw failed.why;
  }
}
/** The last step of it, with what is being saved saved by now. */
async function lastOf(id: string): Promise<PastStep | undefined> {
  const texts = (pastOf(id)?.steps.at(-1)?.ways ?? []).flatMap((way) =>
    'text' in way ? [way.text] : [],
  );
  if (texts.length) {
    const { quiet } = await import('./editor/paper');
    await Promise.all(texts.map(({ item }) => quiet(item.id)));
  }
  return pastOf(id)?.steps.at(-1);
}
async function undoes(id: string): Promise<Undone> {
  const lines: string[] = [];
  const left: string[] = [];
  await coming.get(id);
  coming.delete(id);
  const saidOf = (more = '') =>
    [
      lines.length ? `Desfiz: ${joined(lines)}.` : '',
      left.length ? `Isto não dá para desfazer: ${left.join('; ')}.` : '',
      more,
    ]
      .filter(Boolean)
      .join(' ');
  try {
    for (let step = await lastOf(id); step; step = await lastOf(id)) {
      await stepBack(id, step);
      if (step.ways.length) lines.push(step.undone ?? 'voltou ao que era');
      else left.push(withoutStop(step.line));
      put(id, pastOf(id)?.steps.slice(0, -1) ?? []);
    }
  } catch (cause) {
    sees?.onChanged();
    const why = cause instanceof CloudError ? whyOf(cause) : `${(cause as Error).message}.`;
    return { line: saidOf(`Não desfiz. ${why}`), isBack: lines.length > 0, isKept: true };
  }
  sees?.onChanged();
  const line = saidOf() || 'Isso já foi desfeito.';
  return { line, isBack: lines.length > 0, isKept: false };
}
/** One at a time: what came before goes back from what this one leaves. */
let queue: Promise<unknown> = Promise.resolve();
/** Goes back on all of it, from the last step on; what could not go back stays, to be tried again. */
export function undoPast(id: string): Promise<Undone> {
  const work = queue.then(() => undoes(id));
  queue = work.catch(() => undefined);
  return work;
}
/** The last one of a file, or of all of them. */
export const lastPast = (item?: string): Past | undefined =>
  [...pasts()]
    .reverse()
    .find(
      ({ steps }) =>
        item === undefined ||
        steps.some(({ ways }) => ways.some((way) => 'text' in way && way.text.item.id === item)),
    );
