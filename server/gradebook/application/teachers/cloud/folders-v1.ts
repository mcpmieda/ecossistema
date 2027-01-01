import type { CloudClosedV1 } from '../../../../../shared/teachers/cloud-v1';
import { normalizeStudentNameV1 } from '../../../../../shared/student-identity/reconciliation-normalization-v1';
import type { RuntimeEnv } from '../../../../env';
import { HttpError } from '../../../../http/security';
import type { GradebookPostgresTransactionalPortV1 } from '../../../persistence/postgres/postgres-database-v1';
import { textOrNullV1, yesV1 } from '../agenda-v1';
import { mustBeOpenV1, type PortalPersonV1 } from '../portal-v1';
import { graphDriveV1, type DriveItemV1, type SharingV1, type TeachersDriveV1 } from './drive-v1';
import type { CloudBaseV1 } from './trail-v1';

/*
 * Which folder is whose. Each teacher has one in a folder of the Secretaria, called by their first name; the page
 * never says which one it wants: it is always the one of whoever is signed in.
 */
type DatabaseV1 = GradebookPostgresTransactionalPortV1;
type Row = Record<string, unknown>;

/** The one of the test year, at the beginning of the drive: in it the real ones are never touched. */
const TEST_ROOT = 'TESTE DO PORTAL';

export function teachersDriveV1(env: RuntimeEnv): TeachersDriveV1 {
  if (env.TEACHERS_DRIVE) return env.TEACHERS_DRIVE as TeachersDriveV1;
  if (!env.NOTAS_SITE_ID) throw new HttpError(503, 'Unavailable');
  return graphDriveV1(env, env.NOTAS_SITE_ID);
}
/** The folder that has those of the teachers; null while the school did not choose it. */
export async function rootOfV1(
  env: RuntimeEnv,
  drive: TeachersDriveV1,
  chosen: string | null,
): Promise<string | null> {
  return env.TEACHERS_CLOUD_TEST ? (await drive.ensure(null, TEST_ROOT)).id : chosen;
}

export type AccountV1 = {
  readonly oid: string;
  readonly name: string;
  readonly email: string | null;
  /** The folder of theirs; null while there is none. */
  readonly folder: string | null;
};
type NamedV1 = Pick<DriveItemV1, 'id' | 'name'>;
export type PairV1 = { readonly oid: string; readonly folder: string };

/** A folder of a teacher, and not the one that keeps those of who left. */
export const isPersonsV1 = (name: string) => !normalizeStudentNameV1(name).startsWith('PROFESSOR');
const beginsV1 = (name: string, wanted: string) =>
  `${normalizeStudentNameV1(name)} `.startsWith(`${wanted} `);
/** Whoever a folder may be of, by its name: the ones it is the beginning of the name of or, without any, those
 * with all of its words in their names. */
function calledV1(accounts: readonly AccountV1[], wanted: string): AccountV1[] {
  const begun = accounts.filter(({ name }) => beginsV1(name, wanted));
  if (begun.length) return begun;
  const words = wanted.split(' ');
  return accounts.filter(({ name }) => {
    const has = new Set(normalizeStudentNameV1(name).split(' '));
    return words.every((word) => has.has(word));
  });
}
/** Whoever has it in the name of the account: some go by another than their first. */
const signedV1 = (accounts: readonly AccountV1[], wanted: string): AccountV1[] =>
  accounts.filter(({ email }) =>
    beginsV1((email ?? '').split('@')[0]!.replaceAll(/[._-]+/gu, ' '), wanted),
  );

/**
 * Pairs the folders of nobody with the accounts without one. `sure`: the folder is shared with that teacher, and
 * they are the only one of those it is shared with who has its name; with whom else it is shared, as whoever
 * coordinates, says nothing. `likely`: the name, or that of the account, leaves one pair only, and somebody has to
 * say yes: a teacher who left may have had the same one.
 */
export function pairsV1(
  folders: readonly NamedV1[],
  accounts: readonly AccountV1[],
  /** Of each folder, the accounts it is shared with, when Microsoft says it. */
  shared: ReadonlyMap<string, readonly string[] | null>,
): { sure: PairV1[]; likely: PairV1[] } {
  const found = folders
    .filter(({ name }) => isPersonsV1(name))
    .map(({ id, name }) => {
      const wanted = normalizeStudentNameV1(name);
      const people = shared.get(id) ?? [];
      const sharers = accounts.filter(
        ({ oid, email }) =>
          people.includes(oid) || (email !== null && people.includes(email.toLowerCase())),
      );
      const named = calledV1(accounts, wanted);
      const theirs = named.filter((one) => sharers.includes(one));
      const guessed = named.length ? named : signedV1(accounts, wanted);
      return {
        folder: id,
        isSure: theirs.length === 1,
        // Shared with others, and not with whoever has the name: it is not theirs.
        may: guessed.filter(
          (one) => one.folder === null && (!sharers.length || sharers.includes(one)),
        ),
      };
    });
  const alone = found.flatMap(({ folder, isSure, may }) => {
    const [one] = may;
    if (!one || may.length > 1) return [];
    const isOnly = found.every((other) => other.folder === folder || !other.may.includes(one));
    return isOnly ? [{ oid: one.oid, folder, isSure }] : [];
  });
  const pairs = (sure: boolean) =>
    alone.filter((one) => one.isSure === sure).map(({ oid, folder }) => ({ oid, folder }));
  return { sure: pairs(true), likely: pairs(false) };
}

export async function accountsV1(database: DatabaseV1): Promise<AccountV1[]> {
  const rows = await database.query<Row>(
    `SELECT c.oid::text,c.nome,c.email,n.pasta FROM gradebook.professor_conta c
    LEFT JOIN gradebook.nuvem_professor n ON n.oid=c.oid WHERE c.no_grupo ORDER BY c.nome`,
    [],
  );
  return rows.map((row) => ({
    oid: String(row.oid),
    name: String(row.nome),
    email: textOrNullV1(row.email),
    folder: textOrNullV1(row.pasta),
  }));
}
type PairsV1 = ReturnType<typeof pairsV1> & {
  /** Of the folders of nobody, as Microsoft told it. */
  readonly shared: ReadonlyMap<string, SharingV1>;
};
/** The pairs there are to make among these folders. */
export async function pairsOfV1(
  drive: TeachersDriveV1,
  folders: readonly DriveItemV1[],
  accounts: readonly AccountV1[],
): Promise<PairsV1> {
  const taken = new Set(accounts.map(({ folder }) => folder));
  const loose = folders.filter(({ id, kind }) => kind === 'folder' && !taken.has(id));
  if (!loose.length || accounts.every(({ folder }) => folder !== null))
    return { sure: [], likely: [], shared: new Map() };
  const told = await drive.sharedWith(loose.map(({ id }) => id));
  const shared = new Map(loose.map(({ id }, index) => [id, told[index]!]));
  const people = new Map([...shared].map(([id, one]) => [id, one.people]));
  return { ...pairsV1(loose, accounts, people), shared };
}
/** Links what is not linked: a teacher whose folder the Secretaria took away stays without one, and a folder that
 * is of somebody stays theirs. */
export async function linkPairsV1(
  database: DatabaseV1,
  pairs: readonly PairV1[],
  by: string | null,
): Promise<void> {
  if (!pairs.length) return;
  await database.executeNative(
    `INSERT INTO gradebook.nuvem_professor(oid,pasta,por) SELECT x.oid,x.folder,$2::text
    FROM jsonb_to_recordset($1::text::jsonb) AS x(oid uuid,folder text) ON CONFLICT DO NOTHING`,
    [JSON.stringify(pairs), by],
  );
}

/** Who is in the Nuvem, whose folder it is and what the school lets them do. */
export type CloudEntryV1 = {
  readonly env: RuntimeEnv;
  readonly drive: TeachersDriveV1;
  readonly database: DatabaseV1;
  readonly person: PortalPersonV1;
  readonly oid: string;
  readonly email: string | null;
  readonly root: string;
  readonly folder: string;
  /** Where what they delete waits, once there is something. */
  readonly bin: string | null;
  readonly sends: boolean;
  readonly robot: boolean;
  readonly mine: CloudBaseV1;
};

/** Of whom something sealed is: whoever gets another folder does not go on in the one before. */
export const ownerOfV1 = ({ oid, folder }: CloudEntryV1) => `${oid} ${folder}`;

/** The folder of who has none yet: the one that can only be theirs or, in the test year, a new one. */
async function findFolderV1(
  env: RuntimeEnv,
  drive: TeachersDriveV1,
  database: DatabaseV1,
  { oid, name, root, isNew }: { oid: string; name: string; root: string; isNew: boolean },
): Promise<string | null> {
  if (env.TEACHERS_CLOUD_TEST) {
    const { id } = await drive.ensure(root, normalizeStudentNameV1(name));
    await linkPairsV1(database, [{ oid, folder: id }], null);
  } else {
    // The Secretaria took it away: only they give another.
    if (!isNew) return null;
    const { inside } = await drive.look([], root);
    const { sure } = await pairsOfV1(drive, inside, await accountsV1(database));
    await linkPairsV1(database, sure, null);
  }
  // What was linked, and not what was asked for: the folder may have become of somebody else meanwhile.
  const [linked] = await database.query<Row>(
    'SELECT pasta FROM gradebook.nuvem_professor WHERE oid=$1::uuid',
    [oid],
  );
  return linked ? textOrNullV1(linked.pasta) : null;
}

/** The administration also comes in while the school has the cloud off. */
export async function enterCloudV1(
  env: RuntimeEnv,
  database: DatabaseV1,
  person: PortalPersonV1,
): Promise<CloudEntryV1 | CloudClosedV1> {
  const oid = (person.admin && person.as) || person.oid;
  const row = await database.transaction(async (tx) => {
    const [found] = await tx.query<Row>(
      `SELECT c.nome,c.email,c.acesso::int AS access,p.portal_aberto::int AS open,p.nuvem::int AS is_on,p.nuvem_pasta AS root,
        p.nuvem_envios::int AS sends,p.assistente_nuvem::int AS robot,n.pasta AS folder,n.lixeira AS bin,
        (n.oid IS NULL)::int AS is_new
      FROM gradebook.painel_professores p LEFT JOIN gradebook.professor_conta c ON c.oid=$1::uuid AND c.no_grupo
      LEFT JOIN gradebook.nuvem_professor n ON n.oid=c.oid`,
      [oid],
    );
    await mustBeOpenV1(tx, person, oid, found);
    return found!;
  });
  const name = textOrNullV1(row.nome);
  if (name === null) return { state: 'closed', reason: 'no-folder' };
  if (!yesV1(row.is_on) && !person.admin) return { state: 'closed', reason: 'off' };
  const drive = teachersDriveV1(env);
  const root = await rootOfV1(env, drive, textOrNullV1(row.root));
  if (!root) return { state: 'closed', reason: 'off' };
  const folder =
    textOrNullV1(row.folder) ??
    (await findFolderV1(env, drive, database, {
      oid,
      name,
      root,
      isNew: yesV1(row.is_new),
    }));
  if (!folder) return { state: 'closed', reason: 'no-folder' };
  return {
    env,
    drive,
    database,
    person,
    oid,
    email: textOrNullV1(row.email),
    root,
    folder,
    bin: textOrNullV1(row.bin),
    sends: yesV1(row.sends),
    robot: yesV1(row.robot),
    mine: { ids: [folder], within: root, only: null, changes: 'all', opens: true },
  };
}
