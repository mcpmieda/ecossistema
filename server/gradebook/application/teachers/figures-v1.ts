import { z } from 'zod';
import {
  calledV1,
  FIGURE_ADDRESS_V1,
  FIGURE_WORDS_V1,
  FIGURES_A_DAY_V1,
  FIGURES_A_MONTH_V1,
  FIGURES_FOUND_V1,
  type FiguresFoundV1,
} from '../../../../shared/teachers/figures-v1';
import { seal, unseal } from '../../../auth/sealed';
import type { RuntimeSecrets } from '../../../env';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { PAID_TODAY_SQL_V1, PAID_V1 } from './asks-v1';
import { peopleV1 } from './assistant-v1';
import { MINE_SQL_V1 } from './agenda-v1';
import { withoutNamesV1 } from './lesson-sheet-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The figures of the internet (BN-DEC-234). Brave looks for them, always with its strictest filter, and is only told the
 * subject: no name of a student leaves the school. What it answers is never trusted: an address is only of the open web,
 * each step of the way to it is looked at, and what comes is a picture by its own bytes, and not by what it says it is.
 */
const SEARCH = 'https://api.search.brave.com/res/v1/images/search';
const SEARCH_MS = 8000;
/** Of a picture: how long it may take, how large it may be and how many times it may send us somewhere else. */
const BRING_MS = 8000;
const MOST_BYTES = 8 * 1024 * 1024;
const HOPS = 3;
/** What was found is brought in the same hour. */
const PASS_MS = 60 * 60_000;
/** Less than this is a stamp, and not a figure. */
const LEAST_WIDE = 240;

export const figureWordsSchemaV1 = z
  .object({ text: z.string().trim().min(1).max(FIGURE_WORDS_V1) })
  .strict();

/** An address of the open web: by a name, and never by a number, with nobody's password in it, and not one of ours. */
const INSIDE = /(?:^|\.)(?:local|localhost|internal|lan|home|intranet|test|invalid|onion|arpa)$/iu;
/** "10.0.0.1.nip.io": a name that only says a number. */
const NUMBERED = /(?:^|[.-])(?:\d{1,3}[.-]){3}\d{1,3}(?:[.-]|$)/u;
const OURS = /(?:^|\.)(?:escolaieda\.com|supabase\.co|workers\.dev|pages\.dev)$/iu;
export function outsideV1(address: string, from?: string): URL | null {
  let url: URL;
  try {
    url = new URL(address, from);
  } catch {
    return null;
  }
  const { protocol, hostname, port, username, password, href } = url;
  const isOpen = protocol === 'https:' && !port && !username && !password;
  const isNamed = /^(?:[a-z\d_-]+\.)+[a-z][a-z\d-]+$/iu.test(hostname);
  const isOurs = INSIDE.test(hostname) || OURS.test(hostname) || NUMBERED.test(hostname);
  return isOpen && isNamed && !isOurs && href.length <= FIGURE_ADDRESS_V1 ? url : null;
}

/** What a picture is, by how it begins; null for anything else, and for a drawing in SVG, which may have a program in it. */
const KINDS: readonly (readonly [begins: RegExp, type: string])[] = [
  [/^ÿØÿ/u, 'image/jpeg'],
  [/^.PNG\r\n/su, 'image/png'],
  [/^RIFF.{4}WEBP/su, 'image/webp'],
  [/^GIF8[79]a/u, 'image/gif'],
  [/^.{4}ftypavif/su, 'image/avif'],
];
const kindOfV1 = (bytes: Uint8Array): string | null => {
  const head = String.fromCodePoint(...bytes.subarray(0, 16));
  return KINDS.find(([begins]) => begins.test(head))?.[1] ?? null;
};
export type BroughtV1 = { type: string; bytes: Uint8Array<ArrayBuffer> };
/** All of it, while it is not too much. */
async function boundedV1(response: Response): Promise<Uint8Array<ArrayBuffer> | null> {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const pieces: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MOST_BYTES) {
      await reader.cancel();
      return null;
    }
    pieces.push(value);
  }
  const whole = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.byteLength;
  }
  return whole;
}
/** A picture of the open web; null when there is none there. */
async function bringV1(address: string): Promise<BroughtV1 | null> {
  const signal = AbortSignal.timeout(BRING_MS);
  let url = outsideV1(address);
  for (let hop = 0; url && hop <= HOPS; hop += 1) {
    const response = await fetch(url, {
      redirect: 'manual',
      signal,
      headers: { Accept: 'image/*', 'User-Agent': 'Mozilla/5.0 (compatible)' },
    });
    const next = response.headers.get('Location');
    if (response.status < 300 || response.status >= 400 || !next) {
      const bytes = response.ok ? await boundedV1(response) : null;
      if (!response.ok) await response.body?.cancel();
      const type = bytes && kindOfV1(bytes);
      return type ? { type, bytes } : null;
    }
    await response.body?.cancel();
    url = outsideV1(next, url.href);
  }
  return null;
}

/** Of whom it is, the picture, a smaller one of it that the service itself keeps, and when it was found. */
type PassV1 = { oid: string; whole: string; small: string; at: number };
/** One of the figures that were found for this person, as it is there or `small`; null when it does not come. */
export async function figureV1(
  secret: string,
  { oid }: PortalPersonV1,
  pass: string,
  isSmall: boolean,
): Promise<BroughtV1 | null> {
  const found = await unseal<PassV1>(pass, secret, 'figure');
  if (found?.oid !== oid || Date.now() - found.at > PASS_MS) return null;
  // Some sites give a picture to nobody but their own pages.
  for (const address of isSmall ? [found.small] : [found.whole, found.small]) {
    const brought = await bringV1(address).catch(() => null);
    if (brought) return brought;
  }
  return null;
}

/** Counts one more search, unless the day's of the teacher or the month's of the school are over. The account is one: the
 * searches of the year of test are the school's too, as what Claude costs is. */
async function countV1(
  tx: GradebookPostgresTransactionV1,
  oid: string,
): Promise<'day' | 'month' | null> {
  // One at a time: two that are asked at once are two.
  await tx.executeNative("SELECT pg_advisory_xact_lock(hashtext('figuras'))", []);
  const [row] = await tx.query<Record<'mine' | 'all', unknown>>(
    `SELECT COALESCE(sum(figuras),0)::int AS "all",
      COALESCE(sum(figuras) FILTER (WHERE dia=${PAID_TODAY_SQL_V1} AND oid=$1::uuid),0)::int AS mine
    FROM ${PAID_V1} WHERE dia>=date_trunc('month',${PAID_TODAY_SQL_V1})`,
    [oid],
  );
  if (Number(row!.all) >= FIGURES_A_MONTH_V1) return 'month';
  if (Number(row!.mine) >= FIGURES_A_DAY_V1) return 'day';
  await tx.executeNative(
    `INSERT INTO ${PAID_V1} AS u(dia,oid,pedidos,figuras) VALUES(${PAID_TODAY_SQL_V1},$1::uuid,0,1)
    ON CONFLICT(dia,oid) DO UPDATE SET figuras=u.figuras+1`,
    [oid],
  );
  return null;
}
/** As the page has it from here on, and not as it was written there. */
const address = z.string().transform((value, context) => {
  const url = outsideV1(value);
  if (url) return url.href;
  context.addIssue('not of the open web');
  return z.NEVER;
});
const resultSchema = z.object({
  title: z.string().catch(''),
  url: address,
  thumbnail: z.object({ src: address }),
  properties: z.object({ url: address, width: z.number().min(LEAST_WIDE).nullish() }),
});
const answerSchema = z.object({ results: z.array(z.unknown()) });
/** Looks for figures about something, for the teacher to choose one. */
export async function findFiguresV1(
  database: GradebookPostgresTransactionalPortV1,
  { BRAVE_SEARCH_API_KEY: key, SESSION_SECRET: secret }: RuntimeSecrets,
  person: PortalPersonV1,
  { text }: z.output<typeof figureWordsSchemaV1>,
): Promise<FiguresFoundV1> {
  if (!key) return { state: 'off' };
  const asked = await database.transaction(async (tx) => {
    const entry = await enterPortalV1(tx, person);
    const own = await tx.query<{ turma_id: unknown }>(
      `SELECT DISTINCT m.turma_id FROM (${MINE_SQL_V1}) m`,
      [entry.year, entry.offers],
    );
    const { students, former } = await peopleV1(tx, entry.year);
    const mine = new Set(own.map((row) => Number(row.turma_id)));
    const { words, isCut } = withoutNamesV1(text, { students, former, own: mine });
    // There was only a name in it.
    if (!words) return null;
    return { words, isCut, over: await countV1(tx, person.oid) };
  });
  if (!asked) return { state: 'found', figures: [], isCut: true };
  if (asked.over) return { state: 'over', until: asked.over };
  const query = new URLSearchParams({
    q: asked.words,
    country: 'BR',
    search_lang: 'pt-br',
    safesearch: 'strict',
    count: '60',
  });
  try {
    const response = await fetch(`${SEARCH}?${query}`, {
      headers: { Accept: 'application/json', 'X-Subscription-Token': key },
      redirect: 'manual',
      signal: AbortSignal.timeout(SEARCH_MS),
    });
    if (!response.ok) {
      await response.body?.cancel();
      // What failed, and nothing of what was looked for.
      console.error('figures-away', response.status);
      // The month's money, or the searches of this second, are over there.
      return response.status === 402 ? { state: 'over', until: 'month' } : { state: 'away' };
    }
    const { results } = answerSchema.parse(await response.json());
    const good = results.flatMap((one) => resultSchema.safeParse(one).data ?? []);
    const each = new Map(good.map((one) => [one.properties.url, one]));
    const figures = await Promise.all(
      [...each.values()].slice(0, FIGURES_FOUND_V1).map(async (one) => {
        const pass: PassV1 = {
          oid: person.oid,
          whole: one.properties.url,
          small: one.thumbnail.src,
          at: Date.now(),
        };
        return {
          pass: await seal(pass, secret, 'figure'),
          title: calledV1(one.title),
          page: one.url,
        };
      }),
    );
    return { state: 'found', figures, ...(asked.isCut && { isCut: true }) };
  } catch (cause) {
    console.error('figures-away', (cause as Error).name);
    return { state: 'away' };
  }
}
