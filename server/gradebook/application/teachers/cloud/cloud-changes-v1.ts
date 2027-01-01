import {
  CLOUD_FILE_BYTES_V1,
  CLOUD_MINE_V1,
  CLOUD_PART_BYTES_V1,
  isCloudNameV1,
  splitNameV1,
  type CloudAnswerV1,
  type CloudChangeV1,
  type CloudClashV1,
  type CloudKindOfChangeV1,
  type CloudOutcomeV1,
  type CloudRequestV1,
  type CloudTrailV1,
} from '../../../../../shared/teachers/cloud-v1';
import { seal, unseal } from '../../../../auth/sealed';
import { HttpError } from '../../../../http/security';
import { inBaseV1 } from './cloud-v1';
import { cloudItemV1, type DriveItemV1, type DriveResultV1 } from './drive-v1';
import { ownerOfV1, type CloudEntryV1 } from './folders-v1';
import { CloudRefusedV1, followOneV1, followV1, type FollowedV1 } from './trail-v1';

/*
 * What a teacher changes in their folder. Everything a change is about is followed first, in one trip, and then
 * changed only while it is what was read. Nothing here deletes for good but `erase`, which Microsoft still keeps.
 */
type Row = Record<string, unknown>;
type Bytes = Uint8Array<ArrayBuffer>;

/** What was deleted in the portal waits here, at the beginning of the drive: out of any folder shared with a
 * teacher, and in that of the test in the test year. */
export const CLOUD_BIN_V1 = 'LIXEIRA DO PORTAL DO PROFESSOR';
/** How the same name goes back beside the one that took its place. */
const BACK = ' (de volta)';

const outcomeV1 = (result: DriveResultV1): CloudOutcomeV1 =>
  result.done ? { done: true, item: result.item && cloudItemV1(result.item) } : result;
const doneV1 = (outcomes: readonly CloudOutcomeV1[]): CloudAnswerV1 => ({
  state: 'done',
  outcomes,
});
const namedV1 = (name: string): string => {
  if (!isCloudNameV1(name)) throw new CloudRefusedV1('name');
  return name;
};

type ToldV1 = { kind: CloudKindOfChangeV1; name: string; before?: string | null };
/** Writes down what was done, for the Secretaria and for the teacher. */
export async function tellCloudV1(
  { database, oid, person }: Pick<CloudEntryV1, 'database' | 'oid' | 'person'>,
  told: readonly ToldV1[],
  isRobot = false,
): Promise<void> {
  if (!told.length) return;
  await database.executeNative(
    `INSERT INTO gradebook.nuvem_mudanca(oid,por,quem,robo,tipo,nome,antes)
    SELECT $2::uuid,$3::uuid,$4,$5::integer::boolean,x.kind,x.name,x.before
    FROM jsonb_to_recordset($1::text::jsonb) AS x(kind text,name text,before text)`,
    [JSON.stringify(told), oid, person.oid, person.name, Number(isRobot)],
  );
}

/** Only what is in the teacher's own folder changes: nothing of what was sent to them. */
const mustBeOwnV1 = (trails: readonly CloudTrailV1[]) => {
  if (trails.some(({ from }) => from !== CLOUD_MINE_V1)) throw new CloudRefusedV1('read-only');
};
/** One of the teacher's folders, theirs itself too. */
async function ownFolderV1(entry: CloudEntryV1, into: CloudTrailV1): Promise<FollowedV1> {
  mustBeOwnV1([into]);
  const folder = await followOneV1(entry.drive, entry.mine, into.ids);
  if (folder.item.kind !== 'folder') throw new CloudRefusedV1('gone');
  return folder;
}
/** Things of the teacher's folder, and never the folder itself. */
async function ownThingsV1(
  entry: CloudEntryV1,
  items: readonly CloudTrailV1[],
  into?: CloudTrailV1,
): Promise<{ things: FollowedV1[]; folder: FollowedV1 | null }> {
  const all = into ? [...items, into] : items;
  mustBeOwnV1(all);
  if (items.some(({ ids }) => !ids.length)) throw new CloudRefusedV1('gone');
  const { followed } = await followV1(
    entry.drive,
    entry.mine,
    all.map(({ ids }) => ids),
  );
  const folder = into ? followed.pop()! : null;
  if (folder && folder.item.kind !== 'folder') throw new CloudRefusedV1('gone');
  return { things: followed, folder };
}
const placeOf = (way: readonly DriveItemV1[]) => way.map(({ name }) => name).join(' › ');

/** The teacher's own bin. It is of the folder: whoever gets another folder gets another bin. */
async function binV1({ env, drive, database, root, folder, bin, oid }: CloudEntryV1) {
  if (bin) return bin;
  const all = await drive.ensure(env.TEACHERS_CLOUD_TEST ? root : null, CLOUD_BIN_V1);
  const { items } = await drive.look([folder]);
  const { id } = await drive.ensure(all.id, `${items[0]!.name} ${folder.slice(-6)}`);
  await database.executeNative(
    'UPDATE gradebook.nuvem_professor SET lixeira=$2 WHERE oid=$1::uuid',
    [oid, id],
  );
  return id;
}

type DoV1<Operation extends CloudChangeV1['operation']> = (
  entry: CloudEntryV1,
  change: Extract<CloudChangeV1, { operation: Operation }>,
  tell: (told: readonly ToldV1[]) => Promise<void>,
) => Promise<CloudAnswerV1>;

const makeFolder: DoV1<'folder'> = async (entry, { into, name }, tell) => {
  const { item } = await ownFolderV1(entry, into);
  const results = await entry.drive.change([
    { kind: 'folder', into: item.id, name: namedV1(name), clash: 'fail' },
  ]);
  if (results[0]!.done) await tell([{ kind: 'folder', name }]);
  return doneV1(results.map(outcomeV1));
};

const rename: DoV1<'rename'> = async (entry, { at, name }, tell) => {
  const { item } = (await ownThingsV1(entry, [at])).things[0]!;
  const results = await entry.drive.change([
    { kind: 'change', id: item.id, tag: item.tag, name: namedV1(name) },
  ]);
  if (results[0]!.done) await tell([{ kind: 'rename', name, before: item.name }]);
  return doneV1(results.map(outcomeV1));
};

const move: DoV1<'move'> = async (entry, { items, into }, tell) => {
  const { things, folder } = await ownThingsV1(entry, items, into);
  const target = folder!.item.id;
  const within = new Set([entry.folder, ...folder!.way.map(({ id }) => id)]);
  const moving = things.filter(({ item }) => !within.has(item.id) && item.parent !== target);
  const results = await entry.drive.change(
    moving.map(({ item }) => ({ kind: 'change', id: item.id, tag: item.tag, into: target })),
  );
  const told = new Map(moving.map(({ item }, index) => [item.id, results[index]!]));
  await tell(
    moving.flatMap(({ item, way }) =>
      told.get(item.id)!.done
        ? [{ kind: 'move' as const, name: item.name, before: placeOf(way.slice(0, -1)) }]
        : [],
    ),
  );
  return doneV1(
    things.map(({ item }): CloudOutcomeV1 => {
      const result = told.get(item.id);
      if (result) return outcomeV1(result);
      return within.has(item.id)
        ? { done: false, reason: 'inside-itself' }
        : { done: true, item: cloudItemV1(item) };
    }),
  );
};

/** Also of what somebody sent: that is how it becomes the teacher's own. */
const copy: DoV1<'copy'> = async (entry, { items, into }, tell) => {
  const target = await ownFolderV1(entry, into);
  const things: DriveItemV1[] = [];
  for (const { from, ids } of items) {
    const { item } = await inBaseV1(entry, from, (base) => followOneV1(entry.drive, base, ids));
    if (item.id === entry.folder || target.way.some(({ id }) => id === item.id))
      throw new CloudRefusedV1('inside-itself');
    things.push(item);
  }
  const results = await entry.drive.change(
    things.map(({ id }) => ({ kind: 'copy', id, into: target.item.id })),
  );
  await tell(
    things.flatMap(({ name }, index) =>
      results[index]!.done ? [{ kind: 'copy' as const, name }] : [],
    ),
  );
  return doneV1(results.map(outcomeV1));
};

const drop: DoV1<'drop'> = async (entry, { items }, tell) => {
  const { things } = await ownThingsV1(entry, items);
  const bin = await binV1(entry);
  // Written down first: whatever happens next, where it came from is known.
  await entry.database.executeNative(
    `INSERT INTO gradebook.nuvem_lixeira(item,pasta,nome,de,onde,quem) SELECT x.item,$2,x.name,x.way,x.place,$3
    FROM jsonb_to_recordset($1::text::jsonb) AS x(item text,name text,way text,place text)
    ON CONFLICT(item) DO UPDATE SET pasta=EXCLUDED.pasta,nome=EXCLUDED.nome,de=EXCLUDED.de,onde=EXCLUDED.onde,
      quem=EXCLUDED.quem,em=now()`,
    [
      JSON.stringify(
        things.map(({ item, way }) => ({
          item: item.id,
          name: item.name,
          way: way
            .slice(0, -1)
            .map(({ id }) => id)
            .join('/'),
          place: placeOf(way.slice(0, -1)),
        })),
      ),
      entry.folder,
      entry.person.name,
    ],
  );
  const results = await entry.drive.change(
    things.map(({ item }) => {
      // Two of the same name may wait there.
      const [name, end] = splitNameV1(item.name);
      const mark = crypto.randomUUID().slice(0, 6);
      return {
        kind: 'change',
        id: item.id,
        tag: item.tag,
        into: bin,
        name: `${name} (${mark})${end}`,
      };
    }),
  );
  const stayed = things.filter((_, index) => !results[index]!.done).map(({ item }) => item.id);
  await forgetV1(entry, stayed);
  await tell(
    things.flatMap(({ item }, index) =>
      results[index]!.done ? [{ kind: 'drop' as const, name: item.name }] : [],
    ),
  );
  return doneV1(results.map((result) => (result.done ? { done: true, item: null } : result)));
};
async function forgetV1({ database }: CloudEntryV1, ids: readonly string[]): Promise<void> {
  if (!ids.length) return;
  await database.executeNative(
    'DELETE FROM gradebook.nuvem_lixeira WHERE item IN(SELECT jsonb_array_elements_text($1::text::jsonb))',
    [JSON.stringify(ids)],
  );
}
/** Things in the teacher's bin, each with what is known of it. */
async function droppedV1(entry: CloudEntryV1, ids: readonly string[]) {
  if (!entry.bin) throw new CloudRefusedV1('gone');
  const base = { ids: [entry.bin], within: null, only: null, isReadOnly: false };
  const { followed } = await followV1(
    entry.drive,
    base,
    ids.map((id) => [id]),
  );
  const rows = await entry.database.query<Row>(
    'SELECT item,nome,de FROM gradebook.nuvem_lixeira WHERE pasta=$1',
    [entry.folder],
  );
  const known = new Map(rows.map((row) => [String(row.item), row]));
  return followed.map(({ item }) => {
    const row = known.get(item.id);
    const way = row ? String(row.de as string) : '';
    return { item, name: row ? String(row.nome) : item.name, way: way ? way.split('/') : [] };
  });
}

const restore: DoV1<'restore'> = async (entry, { ids }, tell) => {
  const things = await droppedV1(entry, ids);
  // Each to where it was or, when that is not there any more, to the teacher's folder.
  const places = new Map<string, string>();
  for (const { way } of things) {
    const key = way.join('/');
    if (places.has(key)) continue;
    const place = await followOneV1(entry.drive, entry.mine, way).catch((cause: unknown) => {
      if (cause instanceof CloudRefusedV1) return null;
      throw cause;
    });
    places.set(key, place?.item.kind === 'folder' ? place.item.id : entry.folder);
  }
  const back = (some: typeof things, end: string) =>
    entry.drive.change(
      some.map(({ item, name, way }) => {
        const [first, last] = splitNameV1(name);
        return {
          kind: 'change',
          id: item.id,
          tag: item.tag,
          into: places.get(way.join('/'))!,
          name: `${first}${end}${last}`,
        };
      }),
    );
  const results = await back(things, '');
  // Another one has the name there by now.
  const again = things.filter((_, index) => {
    const result = results[index]!;
    return !result.done && result.reason === 'taken';
  });
  if (again.length) {
    const second = await back(again, BACK);
    for (const [index, thing] of again.entries()) results[things.indexOf(thing)] = second[index]!;
  }
  const returned = things.filter((_, index) => results[index]!.done);
  await forgetV1(
    entry,
    returned.map(({ item }) => item.id),
  );
  await tell(returned.map(({ name }) => ({ kind: 'restore', name })));
  return doneV1(results.map(outcomeV1));
};

const erase: DoV1<'erase'> = async (entry, { ids }, tell) => {
  const things = await droppedV1(entry, ids);
  const results = await entry.drive.change(
    things.map(({ item }) => ({ kind: 'remove', id: item.id, tag: item.tag })),
  );
  const gone = things.filter((_, index) => results[index]!.done);
  await forgetV1(
    entry,
    gone.map(({ item }) => item.id),
  );
  await tell(gone.map(({ name }) => ({ kind: 'erase', name })));
  return doneV1(results.map(outcomeV1));
};

const send: DoV1<'send'> = async (entry, { at, to }, tell) => {
  if (!entry.sends) throw new CloudRefusedV1('off');
  const { item, way } = (await ownThingsV1(entry, [at])).things[0]!;
  const { rows } = await entry.database.executeNative<Row>(
    `WITH sent AS (INSERT INTO gradebook.nuvem_envio(de,para,item,trilha,nome,pasta)
      SELECT $2::uuid,c.oid,$3,$4,$5,$6::integer::boolean FROM gradebook.professor_conta c
      WHERE c.no_grupo AND c.oid<>$2::uuid AND c.oid::text IN(SELECT jsonb_array_elements_text($1::text::jsonb))
      ON CONFLICT(de,para,item) DO UPDATE SET trilha=EXCLUDED.trilha,nome=EXCLUDED.nome,em=now() RETURNING para)
    SELECT c.nome FROM sent JOIN gradebook.professor_conta c ON c.oid=sent.para`,
    [
      JSON.stringify(to),
      entry.oid,
      item.id,
      way.map(({ id }) => id).join('/'),
      item.name,
      Number(item.kind === 'folder'),
    ],
  );
  if (!rows.length) throw new CloudRefusedV1('gone');
  await tell(rows.map((row) => ({ kind: 'send', name: item.name, before: String(row.nome) })));
  return doneV1([{ done: true, item: cloudItemV1(item) }]);
};
/** By who sent it, or by who takes it off their list. */
const unsend: DoV1<'unsend'> = async ({ database, oid }, { id }, tell) => {
  const { rows } = await database.executeNative<Row>(
    'DELETE FROM gradebook.nuvem_envio WHERE id=$1::uuid AND (de=$2::uuid OR para=$2::uuid) RETURNING nome',
    [id, oid],
  );
  if (!rows.length) throw new CloudRefusedV1('gone');
  await tell([{ kind: 'unsend', name: String(rows[0]!.nome) }]);
  return doneV1([{ done: true, item: null }]);
};

const goToVersion: DoV1<'version'> = async (entry, { at, version }, tell) => {
  const { item } = (await ownThingsV1(entry, [at])).things[0]!;
  if (item.kind !== 'file') throw new CloudRefusedV1('gone');
  const results = await entry.drive.change([{ kind: 'version', id: item.id, version }]);
  if (results[0]!.done) await tell([{ kind: 'version', name: item.name }]);
  return doneV1(results.map(outcomeV1));
};

/** The school says whether the robot changes files. */
const mustTakeRobotV1 = ({ robot }: CloudEntryV1, isRobot: boolean) => {
  if (isRobot && !robot) throw new CloudRefusedV1('off');
};

/** Where the parts of a file go: sealed, because whoever has it writes in the school's drive. */
type PassV1 = {
  readonly to: string;
  readonly of: string;
  readonly into: string;
  readonly name: string;
  readonly size: number;
  readonly isRobot: boolean;
  readonly until: number;
};
/** Microsoft keeps an unfinished file for some days; the page does not go on with one of yesterday. */
const PASS_MS = 12 * 60 * 60_000;
/** Opens the way for a file into one of the teacher's folders. */
async function openWayV1(
  entry: CloudEntryV1,
  {
    into,
    name,
    size,
    clash,
  }: { into: CloudTrailV1; name: string; size: number; clash: CloudClashV1 },
  isRobot: boolean,
): Promise<PassV1> {
  mustTakeRobotV1(entry, isRobot);
  if (size > CLOUD_FILE_BYTES_V1) throw new CloudRefusedV1('too-large');
  if (!size) throw new CloudRefusedV1('empty');
  const { item } = await ownFolderV1(entry, into);
  const opened = await entry.drive.startUpload({ into: item.id, name: namedV1(name), clash });
  if ('reason' in opened) throw new CloudRefusedV1(opened.reason);
  return {
    to: opened.to,
    of: ownerOfV1(entry),
    into: item.id,
    name,
    size,
    isRobot,
    until: Date.now() + PASS_MS,
  };
}
/** One more part of a file or the whole of it, and what came of it once it is the last. */
async function sendV1(
  entry: CloudEntryV1,
  pass: PassV1,
  from: number,
  bytes: Bytes,
  kind: 'upload' | 'write' = 'upload',
): Promise<CloudAnswerV1> {
  const result = await entry.drive.sendPart(pass.to, from, pass.size, bytes);
  if (!result) return { state: 'part' };
  if (result.done)
    await tellCloudV1(entry, [{ kind, name: result.item?.name ?? pass.name }], pass.isRobot);
  return doneV1([outcomeV1(result)]);
}
const startUpload: DoV1<'upload'> = async (entry, change) => ({
  state: 'upload',
  pass: await seal(await openWayV1(entry, change, false), entry.env.SESSION_SECRET, 'cloud-upload'),
});

/** A file that fits in one part. */
export async function uploadV1(
  entry: CloudEntryV1,
  file: { into: CloudTrailV1; name: string; clash: CloudClashV1 },
  bytes: Bytes,
  isRobot: boolean,
): Promise<CloudAnswerV1> {
  const pass = await openWayV1(entry, { ...file, size: bytes.length }, isRobot);
  return sendV1(entry, pass, 0, bytes);
}
/** One of the parts of a larger one. */
export async function uploadPartV1(
  entry: CloudEntryV1,
  { pass: sealed, from }: { pass: string; from: number },
  bytes: Bytes,
): Promise<CloudAnswerV1> {
  const pass = await unseal<PassV1>(sealed, entry.env.SESSION_SECRET, 'cloud-upload');
  if (pass?.of !== ownerOfV1(entry) || pass.until < Date.now()) throw new CloudRefusedV1('gone');
  const isWhole = bytes.length === CLOUD_PART_BYTES_V1 || from + bytes.length === pass.size;
  if (!isWhole || from % CLOUD_PART_BYTES_V1 || from + bytes.length > pass.size)
    throw new HttpError(400, 'Invalid request');
  return sendV1(entry, pass, from, bytes);
}
/** Writes over a file with what was made of it, only while it is the one that was read. */
export async function writeOverV1(
  entry: CloudEntryV1,
  { at, version }: { at: CloudTrailV1; version: string },
  bytes: Bytes,
  isRobot: boolean,
): Promise<CloudAnswerV1> {
  mustTakeRobotV1(entry, isRobot);
  const { item } = (await ownThingsV1(entry, [at])).things[0]!;
  if (item.kind !== 'file') throw new CloudRefusedV1('gone');
  if (!bytes.length) throw new CloudRefusedV1('empty');
  if (item.version !== version) throw new CloudRefusedV1('changed');
  const opened = await entry.drive.startUpload({ id: item.id, tag: item.tag });
  if ('reason' in opened) throw new CloudRefusedV1(opened.reason);
  return sendV1(
    entry,
    {
      to: opened.to,
      of: ownerOfV1(entry),
      into: item.parent!,
      name: item.name,
      size: bytes.length,
      isRobot,
      until: 0,
    },
    0,
    bytes,
    'write',
  );
}

const CHANGES: { [Operation in CloudChangeV1['operation']]: DoV1<Operation> } = {
  folder: makeFolder,
  rename,
  move,
  copy,
  drop,
  restore,
  erase,
  send,
  unsend,
  version: goToVersion,
  upload: startUpload,
};
export function changeCloudV1(
  entry: CloudEntryV1,
  { robot = false, ...change }: CloudRequestV1,
): Promise<CloudAnswerV1> {
  // The robot never deletes for good, whatever it is asked.
  mustTakeRobotV1(entry, robot);
  if (robot && change.operation === 'erase') throw new CloudRefusedV1('off');
  const work = CHANGES[change.operation] as DoV1<CloudChangeV1['operation']>;
  return work(entry, change, (told) => tellCloudV1(entry, told, robot));
}
