import { z } from 'zod';
import {
  KEPT_BIN_DAYS_V1,
  KEPT_HEAD_LETTERS_V1,
  KEPT_ROOM_BYTES_V1,
  type KeepAnswerV1,
  type KeepAskV1,
  type KeptGoneV1,
  type KeptHeadV1,
  type KeptKindV1,
  type KeptListV1,
  type KeptOneV1,
  type KeptPictureV1,
  type KeptV1,
} from '../../../../shared/teachers/keep-v1';
import type { RuntimeEnv } from '../../../env';
import { HttpError } from '../../../http/security';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { mustBeOpenV1, type PortalPersonV1 } from './portal-v1';

/*
 * The boards and the experiments of the teachers, whole, in a store of the school's own (R2). Each teacher has a place in
 * it that only comes from who is signed in, and the test year has another. There is no table of them: what the list shows
 * goes beside each piece, and the list is the store's own.
 */
/** A phrase as it goes beside the piece: one that is too long is cut, for a save is never refused because of it. */
const words = (most: number) =>
  z.string().transform((text) => text.replaceAll(/\p{Cc}+/gu, ' ').slice(0, most));
const headSchemaV1 = z.object({
  title: words(KEPT_HEAD_LETTERS_V1.title),
  state: z.enum(['open', 'approved', 'made']),
  pieces: z.number().int().nonnegative(),
  for: words(KEPT_HEAD_LETTERS_V1.for),
  style: words(KEPT_HEAD_LETTERS_V1.style),
  binned: words(40).nullable(),
}) satisfies z.ZodType<KeptHeadV1>;
export const keptKindSchemaV1 = z.enum(['quadros', 'experimentos']);
/** Of a piece and of a save: both are made by the page, and neither says whose it is. */
export const keptIdSchemaV1 = z.uuid();
export const keepAskSchemaV1 = z.object({
  head: headSchemaV1,
  piece: z.unknown().refine((piece) => piece !== undefined),
  mark: keptIdSchemaV1,
}) satisfies z.ZodType<KeepAskV1>;

/** What a teacher has in the store. */
export type KeepEntryV1 = { readonly store: R2Bucket; readonly base: string; readonly oid: string };
type PieceV1 = { readonly kind: KeptKindV1; readonly id: string };
const placeOf = ({ base, oid }: KeepEntryV1, kind: KeptKindV1 | 'miniaturas') =>
  `${base}/${kind}/${oid}/`;
const addressOf = (entry: KeepEntryV1, { kind, id }: PieceV1) => placeOf(entry, kind) + id;
const pictureOf = (entry: KeepEntryV1, id: string) => placeOf(entry, 'miniaturas') + id;

/** The administration also comes in with the portal closed, in the place of a teacher or not. */
export async function enterKeepV1(
  env: RuntimeEnv,
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  isTestYear: boolean,
): Promise<KeepEntryV1> {
  if (!env.ACERVO) throw new HttpError(503, 'Unavailable');
  const oid = (person.admin && person.as) || person.oid;
  await database.transaction(async (tx) => {
    const [row] = await tx.query<Record<string, unknown>>(
      `SELECT c.acesso::int AS access,p.portal_aberto::int AS open FROM gradebook.painel_professores p
        LEFT JOIN gradebook.professor_conta c ON c.oid=$1::uuid AND c.no_grupo`,
      [oid],
    );
    await mustBeOpenV1(tx, person, oid, row);
  });
  return { store: env.ACERVO as R2Bucket, base: isTestYear ? 'teste' : 'escola', oid };
}

async function allInV1(store: R2Bucket, prefix: string): Promise<R2Object[]> {
  const all: R2Object[] = [];
  let cursor: string | undefined;
  do {
    const page = await store.list({ prefix, cursor, include: ['customMetadata'] });
    all.push(...page.objects);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return all;
}
const markOf = (there: R2Object | null | undefined) => there?.customMetadata?.mark ?? null;
const idOf = ({ key }: R2Object) => key.slice(key.lastIndexOf('/') + 1);
const keptOf = (there: R2Object): KeptV1 => ({
  ...(JSON.parse(there.customMetadata!.head!) as KeptHeadV1),
  id: idOf(there),
  mark: markOf(there)!,
  changed: there.uploaded.toISOString(),
});

const BIN_MS = KEPT_BIN_DAYS_V1 * 86_400_000;
/** What the store deletes at once: each goes with its picture, and what is left goes the next time. */
const AT_ONCE = 500;
/** Nothing runs by itself: what is in the bin for too long goes as the teacher looks at the list. It went there as it was
 * last saved, by the clock of the store and not by one of a device, which may be years behind. */
export async function listKeptV1(entry: KeepEntryV1, kind: KeptKindV1): Promise<KeptListV1> {
  const [pieces, pictures] = await Promise.all([
    allInV1(entry.store, placeOf(entry, kind)),
    allInV1(entry.store, placeOf(entry, 'miniaturas')),
  ]);
  const versions = new Map(pictures.map((picture) => [idOf(picture), picture.etag]));
  const isOver = ({ binned, changed }: KeptV1) =>
    binned !== null && Date.parse(changed) < Date.now() - BIN_MS;
  const all = pieces.map(keptOf);
  const over = all.filter(isOver).slice(0, AT_ONCE);
  if (over.length)
    await entry.store.delete(
      over.flatMap(({ id }) => [addressOf(entry, { kind, id }), pictureOf(entry, id)]),
    );
  return {
    state: 'listed',
    all: all
      .filter((one) => !isOver(one))
      .map((one) => ({ ...one, picture: versions.get(one.id) ?? null })),
  };
}

/** What is kept of each: the head is also in it, so that no two saves have the same bytes but when they are the same. */
type StoredV1 = Pick<KeepAskV1, 'head' | 'piece'>;
export async function openKeptV1(entry: KeepEntryV1, piece: PieceV1): Promise<KeptOneV1> {
  const there = await entry.store.get(addressOf(entry, piece));
  if (!there) return { state: 'none' };
  const { piece: whole } = await there.json<StoredV1>();
  return { state: 'here', kept: keptOf(there), piece: whole };
}

const weightOf = (all: readonly R2Object[]) => all.reduce((sum, { size }) => sum + size, 0);
/** Saves a piece over the save the page knows of (`over`), and over no other. */
export async function keepV1(
  entry: KeepEntryV1,
  piece: PieceV1,
  over: string | null,
  ask: KeepAskV1,
): Promise<KeepAnswerV1> {
  const kinds = [...keptKindSchemaV1.options, 'miniaturas' as const];
  const own = (
    await Promise.all(kinds.map((kind) => allInV1(entry.store, placeOf(entry, kind))))
  ).flat();
  const address = addressOf(entry, piece);
  const there = own.find(({ key }) => key === address);
  const mark = markOf(there);
  // The same save again: the page had no answer to it.
  if (there && mark === ask.mark)
    return { state: 'kept', mark, changed: there.uploaded.toISOString() };
  if (mark !== over) return { state: 'changed-elsewhere', mark };
  const stored = JSON.stringify({ head: ask.head, piece: ask.piece } satisfies StoredV1);
  const bytes = new TextEncoder().encode(stored);
  const was = there?.size ?? 0;
  // What takes no more room than before always goes in, or the full one could not even be put in the bin.
  if (bytes.length > was && weightOf(own) - was + bytes.length > KEPT_ROOM_BYTES_V1)
    return { state: 'full' };
  const saved = await entry.store.put(address, bytes, {
    onlyIf: there ? { etagMatches: there.etag } : { etagDoesNotMatch: '*' },
    httpMetadata: { contentType: 'application/json' },
    customMetadata: { mark: ask.mark, head: JSON.stringify(ask.head) },
  });
  // Somebody saved it in between: it is looked at again, as it is now.
  if (!saved) return keepV1(entry, piece, over, ask);
  return { state: 'kept', mark: ask.mark, changed: saved.uploaded.toISOString() };
}

/** Takes one away for good, as the page knows it. */
export async function dropKeptV1(
  entry: KeepEntryV1,
  piece: PieceV1,
  known: string | null,
): Promise<KeptGoneV1> {
  const address = addressOf(entry, piece);
  const mark = markOf(await entry.store.head(address));
  if (mark !== null && mark !== known) return { state: 'changed-elsewhere', mark };
  await entry.store.delete([address, pictureOf(entry, piece.id)]);
  return { state: 'gone' };
}

export async function keepPictureV1(
  entry: KeepEntryV1,
  piece: PieceV1,
  bytes: Uint8Array,
  contentType: string,
): Promise<KeptPictureV1> {
  if (!(await entry.store.head(addressOf(entry, piece)))) return { state: 'none' };
  const { etag } = await entry.store.put(pictureOf(entry, piece.id), bytes, {
    httpMetadata: { contentType },
  });
  return { state: 'kept', picture: etag };
}
export const openPictureV1 = (entry: KeepEntryV1, id: string) =>
  entry.store.get(pictureOf(entry, id));
