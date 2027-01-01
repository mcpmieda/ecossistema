import type {
  CloudChangeLineV1,
  CloudFolderOfV1,
  CloudKindOfChangeV1,
  CloudPanelChangeV1,
  CloudPanelV1,
  CloudPickV1,
  CloudTeacherV1,
} from '../../../../../shared/teachers/cloud-v1';
import { isCloudNameV1 } from '../../../../../shared/teachers/cloud-v1';
import type { RuntimeEnv } from '../../../../env';
import { teachersGroupV1 } from '../../../../platform/groups/teachers-group-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../../persistence/postgres/postgres-database-v1';
import { textOrNullV1, yesV1 } from '../agenda-v1';
import type { ActorV1 } from '../class-changes-v1';
import { CLOUD_BIN_V1 } from './bin-v1';
import { cloudIndexV1, readOnV1 } from './cloud-index-v1';
import { isoSqlV1, SENT_SQL_V1, sentOfV1 } from './cloud-v1';
import type { DriveItemV1, SharingV1, TeachersDriveV1 } from './drive-v1';
import {
  accountsV1,
  isPersonsV1,
  linkAloneV1,
  looseOfV1,
  onlyPairsV1,
  pairsV1,
  teachersDriveV1,
  type PairV1,
} from './folders-v1';
import { climbV1, CloudRefusedV1 } from './trail-v1';

/* Painel dos Professores › OneDrive: whose each folder is, and what the Nuvem does. Only the administration. */
type DatabaseV1 = GradebookPostgresTransactionalPortV1;
type Row = Record<string, unknown>;
/** As many of the last changes as the panel shows, and for how long any is kept. */
const LAST = 40;
const KEPT = '180 days';
/** How long the panel waits for each part of the search. */
const INDEX_MS = 10_000;

const folderOfV1 = ({ id, name, web, children, changedAt }: DriveItemV1): CloudFolderOfV1 => ({
  id,
  name,
  web,
  children,
  changedAt,
});
const byName = (a: CloudFolderOfV1, b: CloudFolderOfV1) => a.name.localeCompare(b.name, 'pt-BR');

type PlaceV1 = { drive: TeachersDriveV1; root: string | null };
async function placeV1(env: RuntimeEnv, database: DatabaseV1): Promise<PlaceV1> {
  const drive = teachersDriveV1(env);
  const [row] = await database.query<Row>(
    'SELECT nuvem_pasta AS root FROM gradebook.painel_professores',
    [],
  );
  return { drive, root: textOrNullV1(row!.root) };
}
/** The folder that has those of the teachers, and the ones in it. */
async function rootFoldersV1({ drive, root }: PlaceV1) {
  if (!root) return { root: null, folders: [] };
  const { items, inside } = await drive.look([root], root);
  return {
    root: items[0] ?? null,
    folders: inside.filter(({ kind, parent }) => kind === 'folder' && parent === root),
  };
}

/** Whose the folders of nobody may be, and with whom each is shared. What leaves no doubt is linked here, when the
 * account is of the group and on. */
async function pairUpV1(
  env: RuntimeEnv,
  database: DatabaseV1,
  drive: TeachersDriveV1,
  folders: readonly DriveItemV1[],
): Promise<{ likely: PairV1[]; shared: Map<string, SharingV1> }> {
  const [accounts, staff] = await Promise.all([accountsV1(database), teachersGroupV1(env)]);
  const loose = looseOfV1(folders, accounts);
  const told = loose.length ? await drive.sharedWith(loose.map(({ id }) => id)) : [];
  const shared = new Map(loose.map(({ id }, index) => [id, told[index]!]));
  const people = new Map([...shared].map(([id, one]) => [id, one.people]));
  const { sure, likely } = pairsV1(loose, accounts, people);
  const on = new Set(staff?.filter(({ enabled }) => enabled).map(({ id }) => id));
  await linkAloneV1(
    database,
    sure.filter(({ oid }) => on.has(oid)),
    folders,
  );
  return { likely: [...likely, ...sure.filter(({ oid }) => !on.has(oid))], shared };
}

export async function openCloudPanelV1(
  env: RuntimeEnv,
  database: DatabaseV1,
): Promise<CloudPanelV1> {
  const { drive, root: rootId } = await placeV1(env, database);
  const { root, folders } = await rootFoldersV1({ drive, root: rootId });
  const { likely, shared } = await pairUpV1(env, database, drive, folders);
  const only = new Set(onlyPairsV1(likely).map(({ oid }) => oid));
  const [[settings], rows, school, changes] = await Promise.all([
    database.query<Row>(
      `SELECT nuvem::int AS is_on,nuvem_envios::int AS sends,assistente_nuvem::int AS robot
      FROM gradebook.painel_professores`,
      [],
    ),
    database.query<Row>(
      `SELECT c.oid::text,c.email,n.pasta AS folder,n.por,
        (SELECT count(*) FROM gradebook.nuvem_lixeira l WHERE l.pasta=n.pasta)::int AS dropped
      FROM gradebook.professor_conta c LEFT JOIN gradebook.nuvem_professor n ON n.oid=c.oid
      WHERE c.no_grupo ORDER BY c.nome`,
      [],
    ),
    database.query<Row>(`${SENT_SQL_V1} WHERE e.de IS NULL ORDER BY e.nome`, []),
    database.query<Row>(
      `SELECT id::text,${isoSqlV1('em')} AS at,quem,oid::text,tipo,nome,antes,robo::int AS robot
      FROM gradebook.nuvem_mudanca m ORDER BY m.id DESC LIMIT ${LAST}`,
      [],
    ),
    database.executeNative(
      `DELETE FROM gradebook.nuvem_mudanca WHERE em<now()-interval '${KEPT}'`,
      [],
    ),
  ]);
  const there = new Map(folders.map((folder) => [folder.id, folder]));
  const linked = rows.flatMap(({ folder }) => (there.has(String(folder)) ? [String(folder)] : []));
  const told = await drive.sharedWith(linked.filter((id) => !shared.has(id)));
  const sharing = new Map([
    ...shared,
    ...linked.filter((id) => !shared.has(id)).map((id, index) => [id, told[index]!] as const),
  ]);
  const teachers = rows.map((row): CloudTeacherV1 => {
    const oid = String(row.oid);
    const folder = there.get(String(row.folder));
    const suggested = likely.find((pair) => pair.oid === oid)?.folder;
    const people = sharing.get(folder?.id ?? suggested ?? '')?.people;
    return {
      oid,
      folder: folder ? folderOfV1(folder) : null,
      by: textOrNullV1(row.por),
      isShared: people
        ? people.includes(oid) || people.includes(String(row.email).toLowerCase())
        : null,
      suggested: folder || !suggested ? null : { id: suggested, isOnly: only.has(oid) },
      dropped: Number(row.dropped),
    };
  });
  const taken = new Set(linked);
  return {
    settings: {
      on: yesV1(settings!.is_on),
      sends: yesV1(settings!.sends),
      robot: yesV1(settings!.robot),
    },
    root: root ? folderOfV1(root) : null,
    teachers,
    loose: folders
      .filter(({ id, name }) => !taken.has(id) && isPersonsV1(name))
      .map(folderOfV1)
      .sort(byName),
    unread: [...sharing.values()].find(({ people }) => people === null)?.status ?? null,
    school: school.map(sentOfV1),
    index: await cloudIndexV1(database),
    changes: changes.map((row): CloudChangeLineV1 => ({
      id: String(row.id),
      at: String(row.at),
      by: String(row.quem),
      oid: textOrNullV1(row.oid),
      kind: row.tipo as CloudKindOfChangeV1,
      name: String(row.nome),
      before: textOrNullV1(row.antes),
      isRobot: yesV1(row.robot),
    })),
  };
}

/** The folders in one of the drive or, without one, at its beginning. */
export async function pickFolderV1(env: RuntimeEnv, id: string | null): Promise<CloudPickV1> {
  const inside = await teachersDriveV1(env).insideOf([id ?? 'root']);
  return {
    folders: inside[0]!
      .filter(({ kind, name }) => kind === 'folder' && name !== CLOUD_BIN_V1)
      .map(folderOfV1)
      .sort(byName),
  };
}

async function folderV1(drive: TeachersDriveV1, id: string): Promise<DriveItemV1> {
  const { items } = await drive.look([id]);
  if (items[0]?.kind !== 'folder') throw new CloudRefusedV1('gone');
  return items[0];
}
/** What goes to every teacher never has the folder of one of them or the bin in it, nor is in one: this is asked
 * again when the folder that has those of the teachers is another. */
async function mustBeOfTheSchoolV1({ drive, root }: PlaceV1, id: string): Promise<void> {
  if (!root) throw new CloudRefusedV1('off');
  const bin = await drive.named(null, CLOUD_BIN_V1);
  for (const own of [root, ...(bin ? [bin.id] : [])])
    if (id === own || (await climbV1(drive, own, id)) || (await climbV1(drive, id, own)))
      throw new CloudRefusedV1('inside-itself');
}
/** Gives a teacher one of the folders there are, or none; what it is called. */
async function linkV1(
  database: DatabaseV1,
  folders: readonly DriveItemV1[],
  oid: string,
  folder: string | null,
  by: string,
): Promise<string> {
  const found = folders.find(({ id }) => id === folder);
  // Only one of those in there, and never the one that keeps the folders of who left.
  if (folder && (!found || !isPersonsV1(found.name))) throw new CloudRefusedV1('gone');
  await database.transaction(async (tx) => {
    // A folder has one teacher: whoever had it stays without one.
    if (folder)
      await tx.executeNative(
        'UPDATE gradebook.nuvem_professor SET pasta=NULL,lixeira=NULL,por=$3,em=now() WHERE pasta=$1 AND oid<>$2::uuid',
        [folder, oid, by],
      );
    const { changes } = await tx.executeNative(
      `INSERT INTO gradebook.nuvem_professor AS n(oid,pasta,por) SELECT oid,$2::text,$3::text
      FROM gradebook.professor_conta WHERE oid=$1::uuid AND no_grupo
      ON CONFLICT(oid) DO UPDATE SET pasta=EXCLUDED.pasta,por=EXCLUDED.por,em=now(),
        lixeira=CASE WHEN n.pasta=EXCLUDED.pasta THEN n.lixeira END`,
      [oid, folder, by],
    );
    if (!changes) throw new CloudRefusedV1('gone');
  });
  return found?.name ?? '';
}

const SETTINGS = { on: 'nuvem', sends: 'nuvem_envios', robot: 'assistente_nuvem' } as const;
async function setV1(
  database: DatabaseV1,
  asked: Extract<CloudPanelChangeV1, { operation: 'settings' }>,
): Promise<void> {
  for (const key of ['on', 'sends', 'robot'] as const)
    if (asked[key] !== undefined)
      await database.executeNative(
        `UPDATE gradebook.painel_professores SET ${SETTINGS[key]}=$1::integer::boolean`,
        [Number(asked[key])],
      );
}
/** A folder for a teacher, among the ones of the others. */
async function newFolderV1({ drive, root }: PlaceV1, name: string): Promise<string> {
  if (!root) throw new CloudRefusedV1('off');
  if (!isCloudNameV1(name) || !isPersonsV1(name)) throw new CloudRefusedV1('name');
  const [made] = await drive.change([{ kind: 'folder', into: root, name, clash: 'fail' }]);
  if (!made!.done) throw new CloudRefusedV1(made!.reason);
  return made!.item!.id;
}

export async function changeCloudPanelV1(
  env: RuntimeEnv,
  database: DatabaseV1,
  change: CloudPanelChangeV1,
  actor: ActorV1,
): Promise<CloudPanelV1> {
  const place = await placeV1(env, database);
  const { drive } = place;
  const tell = (oid: string | null, kind: CloudKindOfChangeV1, name: string) =>
    database.executeNative(
      `INSERT INTO gradebook.nuvem_mudanca(oid,por,quem,tipo,nome) VALUES($1::uuid,$2::uuid,$3,$4,$5)`,
      [oid, actor.oid, actor.name, kind, name],
    );
  switch (change.operation) {
    case 'settings':
      await setV1(database, change);
      break;
    case 'root': {
      const { id } = await folderV1(drive, change.id);
      const given = await database.query<Row>(
        'SELECT item FROM gradebook.nuvem_envio WHERE de IS NULL',
        [],
      );
      for (const { item } of given) await mustBeOfTheSchoolV1({ drive, root: id }, String(item));
      const { folders } = await rootFoldersV1({ drive, root: id });
      await database.transaction(async (tx) => {
        await tx.executeNative('UPDATE gradebook.painel_professores SET nuvem_pasta=$1', [id]);
        // A folder that is not in the new one opens to nobody, and would keep its teacher from having another.
        await tx.executeNative(
          `DELETE FROM gradebook.nuvem_professor WHERE pasta IS NOT NULL
            AND pasta NOT IN(SELECT jsonb_array_elements_text($1::text::jsonb))`,
          [JSON.stringify(folders.map((folder) => folder.id))],
        );
      });
      break;
    }
    case 'link': {
      const { folders } = await rootFoldersV1(place);
      const name = await linkV1(database, folders, change.oid, change.folder, actor.name);
      await tell(change.oid, change.folder ? 'link' : 'unlink', name);
      break;
    }
    case 'link-suggested': {
      const { folders } = await rootFoldersV1(place);
      for (const { oid, folder } of change.pairs)
        await tell(oid, 'link', await linkV1(database, folders, oid, folder, actor.name));
      break;
    }
    case 'create': {
      const made = await newFolderV1(place, change.name);
      const { folders } = await rootFoldersV1(place);
      await linkV1(database, folders, change.oid, made, actor.name);
      await tell(change.oid, 'link', change.name);
      break;
    }
    case 'give': {
      const folder = await folderV1(drive, change.id);
      await mustBeOfTheSchoolV1(place, folder.id);
      await database.executeNative(
        `INSERT INTO gradebook.nuvem_envio(de,para,item,trilha,nome,pasta) VALUES(NULL,NULL,$1,'',$2,true)
        ON CONFLICT(de,para,item) DO UPDATE SET nome=EXCLUDED.nome`,
        [folder.id, folder.name],
      );
      await tell(null, 'send', folder.name);
      break;
    }
    case 'index':
      await readOnV1(drive, database, INDEX_MS, change.again);
      break;
    case 'take-back': {
      const { rows } = await database.executeNative<Row>(
        'DELETE FROM gradebook.nuvem_envio WHERE id=$1::uuid AND de IS NULL RETURNING nome',
        [change.id],
      );
      if (!rows.length) throw new CloudRefusedV1('gone');
      await tell(null, 'unsend', String(rows[0]!.nome));
      break;
    }
  }
  return openCloudPanelV1(env, database);
}
