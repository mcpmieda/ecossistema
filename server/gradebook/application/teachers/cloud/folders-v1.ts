import type { CloudClosedV1 } from '../../../../../shared/teachers/cloud-v1';
import { normalizeStudentNameV1 } from '../../../../../shared/student-identity/reconciliation-normalization-v1';
import type { RuntimeEnv } from '../../../../env';
import { HttpError } from '../../../../http/security';
import type { GradebookPostgresTransactionalPortV1 } from '../../../persistence/postgres/postgres-database-v1';
import { textOrNullV1, yesV1 } from '../agenda-v1';
import { mustBeOpenV1, TeachersPortalClosedV1, type PortalPersonV1 } from '../portal-v1';
import { graphDriveV1, type DriveItemV1, type SharingV1, type TeachersDriveV1 } from './drive-v1';
import type { CloudBaseV1 } from './trail-v1';

/*
 * Which folder is whose. Each teacher has one in a folder of the Secretaria, called by their first name; the page
 * never says which one it wants: it is always the one of whoever is signed in.
 */
type DatabaseV1 = GradebookPostgresTransactionalPortV1;
type Row = Record<string, unknown>;

export function teachersDriveV1(env: RuntimeEnv): TeachersDriveV1 {
  if (env.TEACHERS_DRIVE) return env.TEACHERS_DRIVE as TeachersDriveV1;
  if (!env.NOTAS_SITE_ID) throw new HttpError(503, 'Unavailable');
  return graphDriveV1(env, env.NOTAS_SITE_ID);
}

export type AccountV1 = {
  readonly oid: string;
  readonly name: string;
  readonly email: string | null;
  /** The folder of theirs; null while there is none. */
  readonly folder: string | null;
  /** Nobody gave them one nor took it away: what the Secretaria did is worth more than the rule. */
  readonly isNew: boolean;
};
type NamedV1 = Pick<DriveItemV1, 'id' | 'name'>;
export type PairV1 = { readonly oid: string; readonly folder: string };
/** Of each folder, the accounts it is shared with, when Microsoft says it. */
type PeopleV1 = ReadonlyMap<string, readonly string[] | null>;

/** A folder of a teacher, and not the one that keeps those of who left. */
export const isPersonsV1 = (name: string) => !normalizeStudentNameV1(name).startsWith('PROFESSOR');
const wordsV1 = (text: string) =>
  normalizeStudentNameV1(text.replaceAll(/[._-]+/gu, ' ')).split(' ');
const beginsV1 = (text: string, wanted: readonly string[]) => {
  const words = wordsV1(text);
  return wanted.every((word, index) => word === words[index]);
};
/** Whoever a folder is called as: by their first name, with or without the others, or by the name of their account,
 * which is how everybody calls some of them. */
const calledV1 = (accounts: readonly AccountV1[], wanted: readonly string[]) =>
  accounts.filter(
    ({ name, email }) =>
      beginsV1(name, wanted) || (email !== null && beginsV1(email.split('@')[0]!, wanted)),
  );
/** The only one with all of these words somewhere in their name. */
function withWordsV1(accounts: readonly AccountV1[], wanted: readonly string[]): AccountV1[] {
  const some = accounts.filter(({ name }) => {
    const words = new Set(wordsV1(name));
    return wanted.every((word) => words.has(word));
  });
  return some.length === 1 ? some : [];
}

/**
 * Whose the folders of nobody may be. `sure`: called as one teacher and no other, who was never given one; they are
 * linked by themselves (responsável, 01/01/2027), and the Secretaria changes what came out wrong. `likely`: there is a
 * doubt, and somebody has to say yes. Of two, whoever it is shared with.
 */
export function pairsV1(
  folders: readonly NamedV1[],
  accounts: readonly AccountV1[],
  shared: PeopleV1,
): { sure: PairV1[]; likely: PairV1[] } {
  const found = folders
    .filter(({ name }) => isPersonsV1(name))
    .map(({ id, name }) => {
      const wanted = wordsV1(name);
      const called = calledV1(accounts, wanted);
      const may = (called.length ? called : withWordsV1(accounts, wanted)).filter(
        ({ folder }) => folder === null,
      );
      const people = shared.get(id) ?? [];
      const told = may.filter(
        ({ oid, email }) =>
          people.includes(oid) || (email !== null && people.includes(email.toLowerCase())),
      );
      return { folder: id, isOne: called.length === 1, may: told.length ? told : may };
    });
  const pairs = found.flatMap(({ folder, isOne, may }) =>
    may.map((one) => {
      const isOnly = found.every((other) => other.folder === folder || !other.may.includes(one));
      return { oid: one.oid, folder, isSure: isOne && one.isNew && isOnly };
    }),
  );
  const which = (sure: boolean) =>
    pairs.filter(({ isSure }) => isSure === sure).map(({ oid, folder }) => ({ oid, folder }));
  return { sure: which(true), likely: which(false) };
}
/** The ones with no other teacher for the folder nor other folder for the teacher. */
export const onlyPairsV1 = (pairs: readonly PairV1[]): PairV1[] =>
  pairs.filter((one) =>
    pairs.every((other) => other === one || (other.oid !== one.oid && other.folder !== one.folder)),
  );

export async function accountsV1(database: DatabaseV1): Promise<AccountV1[]> {
  const rows = await database.query<Row>(
    `SELECT c.oid::text,c.nome,c.email,n.pasta,(n.oid IS NULL)::int AS is_new FROM gradebook.professor_conta c
    LEFT JOIN gradebook.nuvem_professor n ON n.oid=c.oid WHERE c.no_grupo ORDER BY c.nome`,
    [],
  );
  return rows.map((row) => ({
    oid: String(row.oid),
    name: String(row.nome),
    email: textOrNullV1(row.email),
    folder: textOrNullV1(row.pasta),
    isNew: yesV1(row.is_new),
  }));
}
/** The folders of nobody. */
export function looseOfV1(
  folders: readonly DriveItemV1[],
  accounts: readonly AccountV1[],
): DriveItemV1[] {
  const taken = new Set(accounts.map(({ folder }) => folder));
  return folders.filter(({ id, kind }) => kind === 'folder' && !taken.has(id));
}
/** Links what is not linked: a teacher whose folder the Secretaria took away stays without one, and a folder that
 * is of somebody stays theirs. It is told in what changed. */
export async function linkAloneV1(
  database: DatabaseV1,
  pairs: readonly PairV1[],
  folders: readonly NamedV1[],
): Promise<void> {
  if (!pairs.length) return;
  const names = new Map(folders.map(({ id, name }) => [id, name]));
  await database.executeNative(
    `WITH x AS (SELECT * FROM jsonb_to_recordset($1::text::jsonb) AS x(oid uuid,folder text,name text)),
      linked AS (INSERT INTO gradebook.nuvem_professor(oid,pasta) SELECT oid,folder FROM x
        ON CONFLICT DO NOTHING RETURNING oid)
    INSERT INTO gradebook.nuvem_mudanca(oid,por,quem,tipo,nome)
      SELECT x.oid,x.oid,'Portal','found',x.name FROM x JOIN linked USING(oid)`,
    [JSON.stringify(pairs.map((pair) => ({ ...pair, name: names.get(pair.folder)! })))],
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

/** The folder of who has none yet: the one that can only be theirs, as soon as it is there. */
async function findFolderV1(
  drive: TeachersDriveV1,
  database: DatabaseV1,
  oid: string,
  root: string,
): Promise<string | null> {
  const [{ inside }, accounts] = await Promise.all([drive.look([], root), accountsV1(database)]);
  const { sure } = pairsV1(looseOfV1(inside, accounts), accounts, new Map());
  // Of the others it is not known here whether their accounts are on.
  await linkAloneV1(
    database,
    sure.filter((pair) => pair.oid === oid),
    inside,
  );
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
    await mustBeOpenV1(tx, person, oid, found).catch((cause: unknown) => {
      // The files are the same in the test year: who has only that portal open has them too.
      if (!(cause instanceof TeachersPortalClosedV1) || cause.testWeeks === null) throw cause;
    });
    return found!;
  });
  const name = textOrNullV1(row.nome);
  if (name === null) return { state: 'closed', reason: 'no-folder' };
  if (!yesV1(row.is_on) && !person.admin) return { state: 'closed', reason: 'off' };
  const drive = teachersDriveV1(env);
  const root = textOrNullV1(row.root);
  if (!root) return { state: 'closed', reason: 'off' };
  // One the Secretaria took away, only they give back.
  const folder =
    textOrNullV1(row.folder) ??
    (yesV1(row.is_new) ? await findFolderV1(drive, database, oid, root) : null);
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
    mine: { ids: [folder], within: root, only: null, changes: 'all', opens: true, hides: null },
  };
}
