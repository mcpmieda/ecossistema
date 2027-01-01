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
import { LESSON_KEY_V1 } from '../../../../../shared/teachers/lesson-sheet-v1';
import { seal, unseal } from '../../../../auth/sealed';
import { HttpError } from '../../../../http/security';
import { groupedV1 } from '../../../../backup/table-copy-v1';
import { CLOUD_BIN_V1, forgetDroppedV1 } from './bin-v1';
import { areTheirsV1, inBaseV1 } from './cloud-v1';
import { cloudItemV1, type DriveItemV1, type DriveResultV1 } from './drive-v1';
import { ownerOfV1, type CloudEntryV1 } from './folders-v1';
import {
  CloudRefusedV1,
  followOneV1,
  followV1,
  type CloudBaseV1,
  type FollowedV1,
} from './trail-v1';
import { treeV1 } from './tree-v1';

/*
 * What a teacher changes in their folder and, in one of everybody, of what they put there. Everything a change is about
 * is followed first, in one trip, and then changed only while it is what was read. Nothing here deletes for good but
 * `erase`, which Microsoft still keeps.
 */
type Row = Record<string, unknown>;
type Bytes = Uint8Array<ArrayBuffer>;

/** How the same name goes back beside the one that took its place. */
const BACK = ' (de volta)';

const outcomeV1 = (result: DriveResultV1, opens = true): CloudOutcomeV1 =>
  result.done ? { done: true, item: result.item && cloudItemV1(result.item, { opens }) } : result;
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

type PlacedV1 = FollowedV1 & { readonly base: CloudBaseV1 };
/** Each of these, in the teacher's own folder or in one of everybody: nothing changes in what is only seen. */
async function placedV1(entry: CloudEntryV1, trails: readonly CloudTrailV1[]): Promise<PlacedV1[]> {
  const found = new Map<CloudTrailV1, PlacedV1>();
  for (const [from, some] of groupedV1(trails, (trail) => trail.from))
    await inBaseV1(entry, from, async (base) => {
      if (base.changes === 'none') throw new CloudRefusedV1('read-only');
      const { followed } = await followV1(
        entry.drive,
        base,
        some.map(({ ids }) => ids),
      );
      for (const [index, trail] of some.entries()) found.set(trail, { ...followed[index]!, base });
    });
  return trails.map((trail) => found.get(trail)!);
}
const mustBeFolderV1 = (placed: PlacedV1): PlacedV1 => {
  if (placed.item.kind !== 'folder') throw new CloudRefusedV1('gone');
  return placed;
};
/** A folder where the teacher puts things: one of theirs, theirs itself too, or one of everybody. */
const openFolderV1 = async (entry: CloudEntryV1, into: CloudTrailV1): Promise<PlacedV1> =>
  mustBeFolderV1((await placedV1(entry, [into]))[0]!);
/** Things that are the teacher's to change, and never the folder they begin at. */
async function theirThingsV1(
  entry: CloudEntryV1,
  trails: readonly CloudTrailV1[],
): Promise<PlacedV1[]> {
  if (trails.some(({ ids }) => !ids.length)) throw new CloudRefusedV1('gone');
  const things = await placedV1(entry, trails);
  for (const [base, some] of groupedV1(things, (thing) => thing.base)) {
    const ids = some.map(({ item }) => item.id);
    if (!(await areTheirsV1(entry, base, ids))) throw new CloudRefusedV1('read-only');
  }
  return things;
}
/** What leaves its place takes along all that is in it: in a folder of everybody, nothing of others. */
async function mustGoAloneV1(entry: CloudEntryV1, things: readonly PlacedV1[]): Promise<void> {
  for (const { item, base } of things) {
    if (base.changes !== 'own' || item.kind !== 'folder') continue;
    const inside = await treeV1(entry.drive, item.id);
    const ids = inside?.map((one) => one.item.id);
    if (!ids || !(await areTheirsV1(entry, base, ids))) throw new CloudRefusedV1('has-others');
  }
}
/** Writes down what the teacher puts in a folder of everybody: only that is theirs there. */
async function keepTheirsV1(
  { database, oid }: CloudEntryV1,
  ids: readonly string[],
): Promise<void> {
  await database.executeNative(
    `INSERT INTO gradebook.nuvem_de_todos(item,oid) SELECT jsonb_array_elements_text($1::text::jsonb),$2::uuid
    ON CONFLICT(item) DO UPDATE SET oid=EXCLUDED.oid,em=now()`,
    [JSON.stringify(ids), oid],
  );
}
/** These and all there is in them. */
async function withInsideV1(
  { drive }: CloudEntryV1,
  things: readonly Pick<DriveItemV1, 'id' | 'kind'>[],
): Promise<string[]> {
  const inside = await Promise.all(
    things.map(async ({ id, kind }) => (kind === 'folder' ? treeV1(drive, id) : null)),
  );
  return [
    ...things.map(({ id }) => id),
    ...inside.flatMap((all) => all ?? []).map(({ item }) => item.id),
  ];
}
const placeOf = (way: readonly DriveItemV1[]) => way.map(({ name }) => name).join(' › ');
/** The folder of everybody it is in, for the history; null in the teacher's own. */
const shownInV1 = ({ base, way }: PlacedV1): string | null =>
  base.changes === 'own' ? way[0]!.name : null;

/** The teacher's own bin. It is of the folder: whoever gets another folder gets another bin. */
async function binV1({ drive, database, folder, bin, oid }: CloudEntryV1) {
  if (bin) return bin;
  const all = await drive.ensure(null, CLOUD_BIN_V1);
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

/** The answers of each of these tests, which are beside it and go where it goes, by the id of the test (BN-DEC-200). The
 * ones that are asked for themselves are not among them. */
async function keysOfV1(
  entry: CloudEntryV1,
  things: readonly PlacedV1[],
): Promise<Map<string, DriveItemV1>> {
  const isTest = ({ kind, name }: DriveItemV1) =>
    kind === 'file' && /\.docx$/iu.test(name) && !name.startsWith(LESSON_KEY_V1);
  const tests = things.filter(({ item }) => isTest(item));
  if (!tests.length) return new Map();
  const folders = [...new Set(tests.flatMap(({ item }) => item.parent ?? []))];
  const beside = (await entry.drive.insideOf(folders)).flat();
  const asked = new Set(things.map(({ item }) => item.id));
  const keys = new Map<string, DriveItemV1>();
  for (const { base, item } of tests) {
    const key = beside.find(
      ({ id, name, parent }) =>
        parent === item.parent && name === LESSON_KEY_V1 + item.name && !asked.has(id),
    );
    if (key && (await areTheirsV1(entry, base, [key.id]))) keys.set(item.id, key);
  }
  return keys;
}

const makeFolder: DoV1<'folder'> = async (entry, { into, name }, tell) => {
  const folder = await openFolderV1(entry, into);
  const [made] = await entry.drive.change([
    { kind: 'folder', into: folder.item.id, name: namedV1(name), clash: 'fail' },
  ]);
  if (made!.done) {
    const before = shownInV1(folder);
    if (before !== null) await keepTheirsV1(entry, [made!.item!.id]);
    await tell([{ kind: 'folder', name, before }]);
  }
  return doneV1([outcomeV1(made!, folder.base.opens)]);
};

const rename: DoV1<'rename'> = async (entry, { at, name }, tell) => {
  const things = await theirThingsV1(entry, [at]);
  const { item } = things[0]!;
  const calledV1 = async ({ id, tag, name: before }: DriveItemV1, to: string) => {
    const [result] = await entry.drive.change([{ kind: 'change', id, tag, name: to }]);
    if (result!.done) await tell([{ kind: 'rename', name: to, before }]);
    return result!;
  };
  const wanted = namedV1(name);
  const key = (await keysOfV1(entry, things)).get(item.id);
  const result = await calledV1(item, wanted);
  const its = LESSON_KEY_V1 + wanted;
  if (result.done && key && isCloudNameV1(its)) await calledV1(key, its);
  return doneV1([outcomeV1(result)]);
};

const move: DoV1<'move'> = async (entry, { items, into }, tell) => {
  const things = await theirThingsV1(entry, items);
  const folder = await openFolderV1(entry, into);
  const target = folder.item.id;
  const within = new Set([entry.folder, ...folder.way.map(({ id }) => id)]);
  const moving = things.filter(({ item }) => !within.has(item.id) && item.parent !== target);
  await mustGoAloneV1(entry, moving);
  const keys = await keysOfV1(entry, moving);
  // Before it goes: once there, what is not written down is of nobody.
  if (folder.base.changes === 'own')
    await keepTheirsV1(
      entry,
      await withInsideV1(entry, [...moving.map(({ item }) => item), ...keys.values()]),
    );
  const told = new Map<string, DriveResultV1>();
  const goV1 = async (some: readonly Pick<PlacedV1, 'item' | 'way'>[]) => {
    if (!some.length) return;
    const results = await entry.drive.change(
      some.map(({ item }) => ({ kind: 'change', id: item.id, tag: item.tag, into: target })),
    );
    for (const [index, { item }] of some.entries()) told.set(item.id, results[index]!);
    await tell(
      some.flatMap(({ item, way }) =>
        told.get(item.id)!.done
          ? [{ kind: 'move' as const, name: item.name, before: placeOf(way.slice(0, -1)) }]
          : [],
      ),
    );
  };
  await goV1(moving);
  await goV1(
    moving.flatMap(({ item, way }) => {
      const key = told.get(item.id)!.done && keys.get(item.id);
      return key ? [{ item: key, way }] : [];
    }),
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
  const target = await openFolderV1(entry, into);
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
  const before = shownInV1(target);
  if (before !== null) {
    // shortcut: a copy that takes longer than is waited for stays as of nobody, and only the school deletes it.
    const ids = await Promise.all(
      results.map(async (one) =>
        one.done && one.copying ? entry.drive.copied(one.copying) : null,
      ),
    );
    const made = things.flatMap(({ kind }, index) => {
      const id = ids[index];
      return id ? [{ id, kind }] : [];
    });
    await keepTheirsV1(entry, await withInsideV1(entry, made));
  }
  await tell(
    things.flatMap(({ name }, index) =>
      results[index]!.done ? [{ kind: 'copy' as const, name, before }] : [],
    ),
  );
  return doneV1(results.map((result) => outcomeV1(result)));
};

const drop: DoV1<'drop'> = async (entry, { items }, tell) => {
  const things = await theirThingsV1(entry, items);
  await mustGoAloneV1(entry, things);
  const bin = await binV1(entry);
  // Written down first: whatever happens next, where it came from is known.
  await entry.database.executeNative(
    `INSERT INTO gradebook.nuvem_lixeira(item,pasta,nome,inicio,de,onde,quem) SELECT x.item,$2,x.name,x.base,x.way,x.place,$3
    FROM jsonb_to_recordset($1::text::jsonb) AS x(item text,name text,base text,way text,place text)
    ON CONFLICT(item) DO UPDATE SET pasta=EXCLUDED.pasta,nome=EXCLUDED.nome,inicio=EXCLUDED.inicio,de=EXCLUDED.de,
      onde=EXCLUDED.onde,quem=EXCLUDED.quem,em=now()`,
    [
      JSON.stringify(
        things.map(({ item, way }, index) => ({
          item: item.id,
          name: item.name,
          base: items[index]!.from,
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
  await forgetDroppedV1(entry.database, stayed);
  await tell(
    things.flatMap(({ item }, index) =>
      results[index]!.done ? [{ kind: 'drop' as const, name: item.name }] : [],
    ),
  );
  return doneV1(results.map((result) => (result.done ? { done: true, item: null } : result)));
};
/** Things in the teacher's bin, each with what is known of it. */
async function droppedV1(entry: CloudEntryV1, ids: readonly string[]) {
  if (!entry.bin) throw new CloudRefusedV1('gone');
  const { followed } = await followV1(
    entry.drive,
    { ...entry.mine, ids: [entry.bin], within: null },
    ids.map((id) => [id]),
  );
  const rows = await entry.database.query<Row>(
    'SELECT item,nome,inicio,de FROM gradebook.nuvem_lixeira WHERE pasta=$1',
    [entry.folder],
  );
  const known = new Map(rows.map((row) => [String(row.item), row]));
  return followed.map(({ item }) => {
    const row = known.get(item.id);
    const way = row ? String(row.de as string) : '';
    const was: CloudTrailV1 = {
      from: row ? String(row.inicio) : CLOUD_MINE_V1,
      ids: way ? way.split('/') : [],
    };
    return { item, name: row ? String(row.nome) : item.name, was };
  });
}

const restore: DoV1<'restore'> = async (entry, { ids }, tell) => {
  const things = await droppedV1(entry, ids);
  // Each to where it was or, when that is not there any more, to the teacher's folder.
  const places = new Map<string, string>();
  const keyOf = ({ from, ids: way }: CloudTrailV1) => [from, ...way].join('/');
  for (const { was } of things) {
    if (places.has(keyOf(was))) continue;
    const place = await openFolderV1(entry, was).catch((cause: unknown) => {
      if (cause instanceof CloudRefusedV1) return null;
      throw cause;
    });
    places.set(keyOf(was), place?.item.id ?? entry.folder);
  }
  const back = (some: typeof things, end: string) =>
    entry.drive.change(
      some.map(({ item, name, was }) => {
        const [first, last] = splitNameV1(name);
        return {
          kind: 'change',
          id: item.id,
          tag: item.tag,
          into: places.get(keyOf(was))!,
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
  await forgetDroppedV1(
    entry.database,
    returned.map(({ item }) => item.id),
  );
  await tell(returned.map(({ name }) => ({ kind: 'restore', name })));
  return doneV1(results.map((result) => outcomeV1(result)));
};

const erase: DoV1<'erase'> = async (entry, { ids }, tell) => {
  const things = await droppedV1(entry, ids);
  const results = await entry.drive.change(
    things.map(({ item }) => ({ kind: 'remove', id: item.id, tag: item.tag })),
  );
  const gone = things.filter((_, index) => results[index]!.done);
  await forgetDroppedV1(
    entry.database,
    gone.map(({ item }) => item.id),
  );
  await tell(gone.map(({ name }) => ({ kind: 'erase', name })));
  return doneV1(results.map((result) => outcomeV1(result)));
};

const send: DoV1<'send'> = async (entry, { at, to }, tell) => {
  if (!entry.sends) throw new CloudRefusedV1('off');
  // What is in a folder of everybody, all of them see already.
  if (at.from !== CLOUD_MINE_V1) throw new CloudRefusedV1('read-only');
  const { item, way } = (await theirThingsV1(entry, [at]))[0]!;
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

const goToVersion: DoV1<'version'> = async (entry, { at, version, over }, tell) => {
  const { item } = (await theirThingsV1(entry, [at]))[0]!;
  if (item.kind !== 'file') throw new CloudRefusedV1('gone');
  // Somebody saved it after what is being undone: that is not for this to take.
  if (over !== undefined && (await entry.drive.versions(item.id))[0]?.id !== over)
    throw new CloudRefusedV1('changed');
  const results = await entry.drive.change([{ kind: 'version', id: item.id, version }]);
  if (results[0]!.done) await tell([{ kind: 'version', name: item.name }]);
  return doneV1(results.map((result) => outcomeV1(result)));
};

/** The school says whether the robot changes files. */
const mustTakeRobotV1 = ({ robot }: CloudEntryV1, isRobot: boolean) => {
  if (isRobot && !robot) throw new CloudRefusedV1('off');
};

/** Where the parts of a file go: sealed, because whoever has it writes in the school's drive. */
type PassV1 = {
  readonly to: string;
  readonly of: string;
  readonly name: string;
  readonly size: number;
  readonly isRobot: boolean;
  /** The folder of everybody it goes to, by its name; null for one of the teacher's own. */
  readonly shownIn: string | null;
  readonly opens: boolean;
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
  const folder = await openFolderV1(entry, into);
  const opened = await entry.drive.startUpload(
    await whereToV1(entry, folder, { name: namedV1(name), clash }),
  );
  if ('reason' in opened) throw new CloudRefusedV1(opened.reason);
  return {
    to: opened.to,
    of: ownerOfV1(entry),
    name,
    size,
    isRobot,
    shownIn: shownInV1(folder),
    opens: folder.base.opens,
    until: Date.now() + PASS_MS,
  };
}
/** In a folder of everybody, the one that has the name already is written over only when it is the teacher's. */
async function whereToV1(
  entry: CloudEntryV1,
  { item, base }: PlacedV1,
  { name, clash }: { name: string; clash: CloudClashV1 },
) {
  const isOver = base.changes === 'own' && clash === 'replace';
  const there = isOver ? await entry.drive.named(item.id, name) : null;
  if (!there) return { into: item.id, name, clash: isOver ? 'fail' : clash } as const;
  if (!(await areTheirsV1(entry, base, [there.id]))) throw new CloudRefusedV1('read-only');
  return { id: there.id, tag: there.tag };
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
  if (result.done) {
    if (pass.shownIn !== null && result.item) await keepTheirsV1(entry, [result.item.id]);
    const name = result.item?.name ?? pass.name;
    await tellCloudV1(entry, [{ kind, name, before: pass.shownIn }], pass.isRobot);
  }
  return doneV1([outcomeV1(result, pass.opens)]);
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
  const thing = (await theirThingsV1(entry, [at]))[0]!;
  const { item } = thing;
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
      name: item.name,
      size: bytes.length,
      isRobot,
      shownIn: shownInV1(thing),
      opens: thing.base.opens,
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
