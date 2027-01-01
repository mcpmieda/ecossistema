import {
  CLOUD_MINE_V1,
  CLOUD_ONEDRIVE_V1,
  type CloudDroppedV1,
  type CloudFolderV1,
  type CloudFoundV1,
  type CloudItemV1,
  type CloudPicturesV1,
  type CloudSentV1,
  type CloudSharedV1,
  type CloudTrailV1,
  type CloudVersionV1,
  type CloudWholeV1,
} from '../../../../../shared/teachers/cloud-v1';
import { normalizeStudentNameV1 } from '../../../../../shared/student-identity/reconciliation-normalization-v1';
import { seal, unseal } from '../../../../auth/sealed';
import { textOrNullV1, yesV1 } from '../agenda-v1';
import { calledV1, isWithV1, sharedOnDriveV1 } from './cloud-index-v1';
import { cloudItemV1, type DriveItemV1 } from './drive-v1';
import { ownerOfV1, type CloudEntryV1 } from './folders-v1';
import { climbV1, CloudRefusedV1, followOneV1, followV1, type CloudBaseV1 } from './trail-v1';
import { isShownV1, wholeV1 } from './tree-v1';

/* What the Nuvem shows of a teacher's folder, of what was sent to them and of their bin. */
type Row = Record<string, unknown>;

/** The time of a column, as the browser takes it. */
export const isoSqlV1 = (column: string) =>
  `to_char(${column} AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"')`;

/** `way` goes down to what was sent, from the folder of whoever sent it. */
const shareBaseV1 = (folder: string, way: readonly string[], root: string): CloudBaseV1 => ({
  ids: [folder, ...way.slice(0, -1)],
  within: root,
  only: way.at(-1)!,
  changes: 'none',
  // The account of another may not open it.
  opens: false,
});
/** A folder the school shows to every teacher, and where all of them put things. In the test year it is one of the
 * folder of the test: nothing is written in those of the school. */
const everybodysBaseV1 = (
  { env, root }: CloudEntryV1,
  only: string,
  opens: boolean,
): CloudBaseV1 => ({
  ids: env.TEACHERS_CLOUD_TEST ? [root] : [],
  within: null,
  only,
  changes: 'own',
  opens,
});
/** What the OneDrive itself shares with the teacher, while it does. Here it is only seen and copied, whatever Microsoft
 * lets them do: to change it they open it there, with their own account. */
async function onDriveBaseV1(entry: CloudEntryV1, from: string): Promise<CloudBaseV1> {
  const only = from.slice(CLOUD_ONEDRIVE_V1.length);
  const [told] = entry.env.TEACHERS_CLOUD_TEST ? [] : await entry.drive.sharedWith([only]);
  if (!told || !isWithV1(told.people, entry)) throw new CloudRefusedV1('gone');
  return { ids: [], within: null, only, changes: 'none', opens: true };
}
/** Whether the OneDrive itself also shares it with the person. It only says if there is where to open it, and Microsoft
 * asks again there. The test year has no index. */
async function isSharedTooV1(entry: CloudEntryV1, item: string): Promise<boolean> {
  if (entry.env.TEACHERS_CLOUD_TEST) return false;
  const rows = await entry.database.query<Row>(
    `SELECT 1 AS one FROM gradebook.nuvem_indice
    WHERE item=$1 AND contas && ARRAY(SELECT jsonb_array_elements_text($2::text::jsonb))`,
    [item, JSON.stringify(calledV1(entry))],
  );
  return rows.length > 0;
}
/** Where a way begins: the teacher's folder or what was sent to them, which may have been moved since: then it is
 * looked for in the folder of whoever sent it, and nowhere else. */
export async function inBaseV1<Done>(
  entry: CloudEntryV1,
  from: string,
  work: (base: CloudBaseV1) => Promise<Done>,
): Promise<Done> {
  const { drive, database, oid, root, mine } = entry;
  if (from === CLOUD_MINE_V1) return work(mine);
  if (from.startsWith(CLOUD_ONEDRIVE_V1)) return work(await onDriveBaseV1(entry, from));
  const [row] = await database.query<Row>(
    `SELECT e.item,e.trilha,e.de::text,n.pasta AS folder FROM gradebook.nuvem_envio e
    LEFT JOIN gradebook.nuvem_professor n ON n.oid=e.de
    WHERE e.id=$1::uuid AND (e.para=$2::uuid OR e.de=$2::uuid OR e.para IS NULL)`,
    [from, oid],
  );
  if (!row) throw new CloudRefusedV1('gone');
  const item = String(row.item);
  if (row.de === null) return work(everybodysBaseV1(entry, item, await isSharedTooV1(entry, item)));
  const folder = textOrNullV1(row.folder);
  if (folder === null) throw new CloudRefusedV1('gone');
  const written = String(row.trilha);
  try {
    return await work(shareBaseV1(folder, written.split('/'), root));
  } catch (cause) {
    if (!(cause instanceof CloudRefusedV1) || cause.reason !== 'gone') throw cause;
    const way = (await climbV1(drive, folder, item))?.join('/');
    if (!way || way === written) throw cause;
    await database.executeNative('UPDATE gradebook.nuvem_envio SET trilha=$2 WHERE id=$1::uuid', [
      from,
      way,
    ]);
    return work(shareBaseV1(folder, way.split('/'), root));
  }
}
const stepsOf = (way: readonly DriveItemV1[]) => way.map(({ id, name }) => ({ id, name }));
type SeenBaseV1 = Pick<CloudBaseV1, 'changes' | 'opens' | 'only'>;
/** Who put each of these there, in a folder of everybody; nothing of what did not come by the portal. */
async function puttersV1({ database }: CloudEntryV1, ids: readonly string[]) {
  const rows = await database.query<Row>(
    `SELECT t.item,t.oid::text,c.nome FROM gradebook.nuvem_de_todos t JOIN gradebook.professor_conta c ON c.oid=t.oid
    WHERE t.item IN(SELECT jsonb_array_elements_text($1::text::jsonb))`,
    [JSON.stringify(ids)],
  );
  return new Map(
    rows.map((row) => [String(row.item), { oid: String(row.oid), name: String(row.nome) }]),
  );
}
/** What there is, as the page takes it. Microsoft says the portal put there what any teacher did: in a folder of
 * everybody it is said who. */
async function seenV1(
  entry: CloudEntryV1,
  { changes, opens, only }: SeenBaseV1,
  items: readonly DriveItemV1[],
): Promise<CloudItemV1[]> {
  const ids = items.map(({ id }) => id);
  const putters = changes === 'own' && ids.length ? await puttersV1(entry, ids) : new Map();
  return items.map((item) => {
    const by = putters.get(item.id);
    return {
      ...cloudItemV1(item, changes === 'all' || (by?.oid === entry.oid && item.id !== only)),
      ...(by && { changedBy: by.name }),
      ...(!opens && { web: null, program: null }),
    };
  });
}
/** Whether all of these are the teacher's to change. */
export async function areTheirsV1(
  entry: CloudEntryV1,
  { changes, only }: CloudBaseV1,
  ids: readonly string[],
): Promise<boolean> {
  if (changes !== 'own') return changes === 'all';
  const putters = await puttersV1(entry, ids);
  return ids.every((id) => id !== only && putters.get(id)?.oid === entry.oid);
}

export const readFolderV1 = (
  entry: CloudEntryV1,
  { from, ids }: CloudTrailV1,
): Promise<CloudFolderV1> =>
  inBaseV1(entry, from, async (base) => {
    if (base.only !== null && !ids.length) {
      // Above what was sent there is only it.
      const { item } = await followOneV1(entry.drive, base, [base.only]);
      const items = await seenV1(entry, base, [item]);
      return {
        state: 'folder',
        name: '',
        way: [],
        items,
        isCut: false,
        isReadOnly: true,
        web: null,
      };
    }
    const { followed, inside, isCut } = await followV1(entry.drive, base, [ids], { inside: true });
    const { item, way } = followed[0]!;
    return {
      state: 'folder',
      name: item.name,
      way: stepsOf(way),
      items: await seenV1(entry, base, inside.filter(isShownV1)),
      isCut,
      isReadOnly: base.changes === 'none',
      web: base.opens ? item.web : null,
    };
  });

/** As many folders as are looked into in one trip, and as many trips and folders as one request makes. */
const TRIP = 20;
const TRIPS = 4;
const FOLDERS = 800;
/** Enough for one look, and how long the next request may come after this one. */
const ENOUGH = 40;
const SEARCH_MS = 5 * 60_000;
/** The folders known so far, each with the place of the one it is in; the ones from `next` on were not looked into. */
type SearchV1 = {
  readonly of: string;
  /** Of where it begins. */
  readonly base: SeenBaseV1;
  readonly folders: [id: string, name: string, within: number][];
  readonly next: number;
  readonly until: number;
};

/** The folder a search begins at, after the ones it is in. */
const topOfSearchV1 = (
  entry: CloudEntryV1,
  at: CloudTrailV1,
): Promise<Pick<SearchV1, 'base' | 'folders'>> =>
  inBaseV1(entry, at.from, async (base) => {
    const { item, way } = await followOneV1(entry.drive, base, at.ids);
    const { changes, opens, only } = base;
    return {
      base: { changes, opens, only },
      folders: way.length
        ? way.map(({ id, name }, index) => [id, name, index - 1])
        : [[item.id, '', -1]],
    };
  });
/** The folders from the top to one of them; the top itself has no name. */
function wayToV1(
  folders: SearchV1['folders'],
  index: number,
): CloudFoundV1['found'][number]['way'] {
  const [id, name, within] = folders[index]!;
  return [...(within < 0 ? [] : wayToV1(folders, within)), ...(name ? [{ id, name }] : [])];
}
/**
 * Looks for a name from a folder down, some folders at a time: Microsoft does not let the app search by itself.
 * What goes back to the page to go on from is sealed, and only of this teacher.
 */
export async function searchV1(
  entry: CloudEntryV1,
  { at, text, next }: { at: CloudTrailV1; text: string; next: string | null },
): Promise<CloudFoundV1> {
  const words = normalizeStudentNameV1(text).split(' ');
  const secret = entry.env.SESSION_SECRET;
  const of = ownerOfV1(entry);
  const begun = next ? await unseal<SearchV1>(next, secret, 'cloud-search') : null;
  if (next && (begun?.of !== of || begun.until < Date.now())) throw new CloudRefusedV1('gone');
  const { base, folders } = begun ?? (await topOfSearchV1(entry, at));
  const found: { item: DriveItemV1; way: CloudFoundV1['found'][number]['way'] }[] = [];
  const keep = (item: DriveItemV1, within: number) => {
    const name = normalizeStudentNameV1(item.name);
    if (words.every((word) => name.includes(word)))
      found.push({ item, way: wayToV1(folders, within) });
    if (item.kind === 'folder' && folders.length < FOLDERS)
      folders.push([item.id, item.name, within]);
  };
  let place = begun?.next ?? folders.length - 1;
  for (let trip = 0; trip < TRIPS && place < folders.length && found.length < ENOUGH; trip += 1) {
    const here = folders.slice(place, place + TRIP).map(([id]) => id);
    const inside = await entry.drive.insideOf(here);
    inside.forEach((items, index) =>
      items
        .filter((item) => isShownV1(item) && item.parent === here[index])
        .forEach((item) => keep(item, place + index)),
    );
    place += here.length;
  }
  const rest = {
    of,
    base,
    folders,
    next: place,
    until: Date.now() + SEARCH_MS,
  } satisfies SearchV1;
  const items = await seenV1(
    entry,
    base,
    found.map(({ item }) => item),
  );
  return {
    found: found.map(({ way }, index) => ({ item: items[index]!, way })),
    next: place < folders.length ? await seal(rest, secret, 'cloud-search') : null,
  };
}

/** What there is in a folder, for who wants all of it in one .zip. */
export async function readWholeV1(
  entry: CloudEntryV1,
  { from, ids }: CloudTrailV1,
): Promise<CloudWholeV1> {
  const { item } = await inBaseV1(entry, from, (base) => followOneV1(entry.drive, base, ids));
  if (item.kind !== 'folder') throw new CloudRefusedV1('gone');
  const { bytes, files, notebooks } = await wholeV1(entry.drive, item);
  return { bytes, files, notebooks };
}

/** Small pictures of some of what is in a folder. */
export async function picturesV1(
  entry: CloudEntryV1,
  { from, ids }: CloudTrailV1,
  files: readonly string[],
): Promise<CloudPicturesV1> {
  await inBaseV1(entry, from, (base) =>
    followV1(
      entry.drive,
      base,
      files.map((id) => [...ids, id]),
    ),
  );
  const pictures = await entry.drive.pictures(files, 'small');
  return Object.fromEntries(
    [...pictures].map(([id, { type, bytes }]) => [
      id,
      `data:${type};base64,${Buffer.from(bytes).toString('base64')}`,
    ]),
  );
}

export async function readBinV1({
  drive,
  database,
  bin,
  folder,
}: CloudEntryV1): Promise<readonly CloudDroppedV1[]> {
  if (!bin) return [];
  const [{ items, inside }, rows] = await Promise.all([
    drive.look([bin], bin),
    database.query<Row>(
      `SELECT item,nome,onde,quem,${isoSqlV1('em')} AS at FROM gradebook.nuvem_lixeira WHERE pasta=$1`,
      [folder],
    ),
  ]);
  if (!items[0]) return [];
  const known = new Map(rows.map((row) => [String(row.item), row]));
  return inside
    .filter(({ parent }) => parent === bin)
    .map((item) => {
      const row = known.get(item.id);
      return {
        item: { ...cloudItemV1(item), web: null, program: null },
        name: row ? String(row.nome) : item.name,
        from: row ? String(row.onde) : null,
        at: row ? String(row.at) : null,
        by: row ? String(row.quem) : null,
      };
    })
    .sort((a, b) => (b.at ?? '').localeCompare(a.at ?? ''));
}

/** SQL: what was sent, with the names of both sides. */
export const SENT_SQL_V1 = `SELECT e.id::text,e.item,e.nome,e.pasta::int AS is_folder,e.de::text,d.nome AS de_nome,e.para::text,
  p.nome AS para_nome,${isoSqlV1('e.em')} AS at FROM gradebook.nuvem_envio e
  LEFT JOIN gradebook.professor_conta d ON d.oid=e.de LEFT JOIN gradebook.professor_conta p ON p.oid=e.para`;
/** One of the sides: nobody is the school. */
const sideOf = (oid: unknown, name: unknown) =>
  oid === null ? null : { oid: String(oid as string), name: String(name as string) };
export const sentOfV1 = (row: Row): CloudSentV1 => ({
  id: String(row.id),
  item: String(row.item),
  name: String(row.nome),
  isFolder: yesV1(row.is_folder),
  by: sideOf(row.de, row.de_nome),
  to: sideOf(row.para, row.para_nome),
  at: String(row.at),
});
export async function readSharedV1(entry: CloudEntryV1): Promise<CloudSharedV1> {
  const { database, oid, sends } = entry;
  const onDrive = sharedOnDriveV1(entry);
  const rows = await database.query<Row>(
    `${SENT_SQL_V1} WHERE e.de=$1::uuid OR e.para=$1::uuid OR e.para IS NULL ORDER BY e.em DESC`,
    [oid],
  );
  const people = sends
    ? await database.query<Row>(
        'SELECT oid::text,nome FROM gradebook.professor_conta WHERE no_grupo AND oid<>$1::uuid ORDER BY nome',
        [oid],
      )
    : null;
  const all = rows.map(sentOfV1);
  return {
    received: all.filter(({ by }) => by?.oid !== oid),
    sent: all.filter(({ by }) => by?.oid === oid),
    onDrive: await onDrive,
    people: people?.map((row) => ({ oid: String(row.oid), name: String(row.nome) })) ?? null,
  };
}

export async function readVersionsV1(
  entry: CloudEntryV1,
  { from, ids }: CloudTrailV1,
): Promise<readonly CloudVersionV1[]> {
  const item = await inBaseV1(entry, from, async (base) => {
    const followed = await followOneV1(entry.drive, base, ids);
    if (!(await areTheirsV1(entry, base, [followed.item.id])))
      throw new CloudRefusedV1('read-only');
    return followed.item;
  });
  return item.kind === 'file' ? entry.drive.versions(item.id) : [];
}
