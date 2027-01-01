import { TEST_YEAR_HEADER_V1, TEST_YEAR_PARAMETER_V1 } from '../../shared/test-year-v1';

/*
 * The school year of test (BN-DEC-187): a copy of the school's schemas in the same database, under the
 * prefix `teste_`, made and deleted by migrations/gradebook-simplified/0047. A request of a page that is in
 * it gets the same environment with what leads to the school marked: whoever opens a connection gives the
 * application the same SQL on the copy, and whoever keeps files only adds to them. Nothing else in the
 * server knows where it is, and what is not of a school year (accounts, groups, sessions, the Coletor and the
 * teachers' files in the OneDrive) is always the real one.
 */
const MARK = '#ano-teste';
const isMarked = (value: string | undefined): value is string => value?.endsWith(MARK) === true;
/** What leads to the school, leading to its copy. */
export const markedV1 = (value: string) => value + MARK;
const unmarkedV1 = (value: string) => (isMarked(value) ? value.slice(0, -MARK.length) : value);

const SCHEMAS = 'gradebook|student_portal|attendance|student_photos|library';
const NAMED = new RegExp(String.raw`\b(${SCHEMAS})\.`, 'gu');
const COMPARED = new RegExp(`((?:nspname|schemaname) ?= ?)'(${SCHEMAS})'`, 'gu');
const TODAY = /\b(now|clock_timestamp)\(\) AT TIME ZONE 'America\/Bahia'/gu;
/** A statement of the school on the copy, as `ano_teste.trocar_v1` has it: the schemas by their names there,
 * and the school's day some weeks behind. A schema in quotes stays the school's. */
export const testYearSqlV1 = (text: string): string =>
  text
    .replace(NAMED, 'teste_$1.')
    .replace(COMPARED, "$1'teste_$2'")
    .replace(TODAY, "($1()-ano_teste.atraso_v1()) AT TIME ZONE 'America/Bahia'");

type StatementsV1 = {
  unsafe(text: string, parameters?: readonly never[]): unknown;
  typed?(value: string, type: number): unknown;
};
type ClientV1 = StatementsV1 & {
  begin(work: (tx: never) => Promise<unknown>): Promise<unknown>;
  end?(options?: { timeout?: number }): Promise<void>;
};
const onCopyV1 = (sql: StatementsV1): StatementsV1 => ({
  unsafe: (text, parameters) => sql.unsafe(testYearSqlV1(text), parameters),
  ...(sql.typed && { typed: (value, type) => sql.typed!(value, type) }),
});
/** Opens a connection where the string says: on the school or on its copy. */
export function openSchoolSqlV1<Client>(
  connectionString: string,
  open: (address: string) => Client,
): Client {
  const client = open(unmarkedV1(connectionString));
  if (!isMarked(connectionString)) return client;
  const school = client as ClientV1;
  const copy: ClientV1 = {
    ...onCopyV1(school),
    begin: (work) => school.begin((tx: StatementsV1) => work(onCopyV1(tx) as never)),
    end: async (options) => school.end?.(options),
  };
  return copy as Client;
}

/** The key of the files of the school, and whether what is asked to go really goes: the files a copy
 * names are the school's own.
 * shortcut: a file sent in the test stays in the storage when the test is deleted, until there are enough of them to
 * be worth looking for. */
export const storageKeyV1 = (key: string) => ({ key: unmarkedV1(key), removes: !isMarked(key) });

type BindingV1 = { readonly connectionString: string };
type RoomsV1 = { idFromName(name: string): unknown; get(id: never): unknown };
const markedDatabaseV1 = (binding: unknown) =>
  binding ? { connectionString: markedV1((binding as BindingV1).connectionString) } : undefined;
const markedKeyV1 = (key: string | undefined) => (key ? markedV1(key) : undefined);
/** The same rooms, but the ones `apart` names. */
const roomsApartV1 = (binding: unknown, apart: (name: string) => string) => {
  const rooms = binding as RoomsV1 | undefined;
  return (
    rooms && {
      idFromName: (name: string) => rooms.idFromName(apart(name)),
      get: (id: never) => rooms.get(id),
    }
  );
};

/** The Portal do Aluno's Worker in the test year. */
export const portalOnTestYearV1 = <
  Env extends { PORTAL_DB?: BindingV1; PORTAL_LIVE?: unknown; PHOTO_STORAGE_SERVICE_KEY?: string },
>(
  env: Env,
): Env => ({
  ...env,
  PORTAL_DB: markedDatabaseV1(env.PORTAL_DB),
  PORTAL_LIVE: roomsApartV1(env.PORTAL_LIVE, (name) => `${name}:teste`),
  PHOTO_STORAGE_SERVICE_KEY: markedKeyV1(env.PHOTO_STORAGE_SERVICE_KEY),
});

/** What of the Portal's service is of a school year: these are told, in what they are given of who asks. */
const PORTAL_CALLS = [
  'query',
  'command',
  'reportCardQrs',
  'reportCardSeals',
  'drainLive',
  'limitOperation',
];
type PortalV1 = Record<string, (context: object, ...rest: unknown[]) => unknown>;
const portalServiceV1 = (binding: unknown) => {
  const portal = binding as PortalV1 | undefined;
  return (
    portal &&
    Object.fromEntries(
      PORTAL_CALLS.map((name) => [
        name,
        (context: object, ...rest: unknown[]) =>
          portal[name]!({ ...context, testYear: true }, ...rest),
      ]),
    )
  );
};

/** The Conselho ao vivo's one room of the school: the test has its own. */
const COUNCIL_POINTER = 'council-room:school';
/** The Centro and the teachers' portal in the test year. */
export const centroOnTestYearV1 = <
  Env extends {
    PROD_DB?: unknown;
    PORTAL_SERVICE?: unknown;
    COUNCIL_ROOM?: unknown;
    NOTAS_SYNC_SERVICE?: unknown;
    PHOTO_STORAGE_SERVICE_KEY?: string;
  },
>(
  env: Env,
): Env => ({
  ...env,
  PROD_DB: markedDatabaseV1(env.PROD_DB),
  PORTAL_SERVICE: portalServiceV1(env.PORTAL_SERVICE),
  COUNCIL_ROOM: roomsApartV1(env.COUNCIL_ROOM, (name) =>
    name === COUNCIL_POINTER ? `${name}-teste` : name,
  ),
  // The workbooks of the OneDrive are the real year's.
  NOTAS_SYNC_SERVICE: undefined,
  PHOTO_STORAGE_SERVICE_KEY: markedKeyV1(env.PHOTO_STORAGE_SERVICE_KEY),
});
/** Where their pages read and write what is of a school year. The Nuvem is not of one: the teachers' files are the
 * same in the test year. */
const SCHOOL_PATHS =
  /^\/api\/(?:gradebook\/(?!teachers-cloud)|library\/|student-photos\/|student-portal\/admin\/|student-reconciliation\/)/u;
/** Whether a request is of the test year: it says so itself, in the header of the page's own requests or in the
 * address of what opens by itself, and never by a cookie. */
export function saysTestYearV1(request: Request): boolean {
  return (
    request.headers.has(TEST_YEAR_HEADER_V1) ||
    new URL(request.url).searchParams.has(TEST_YEAR_PARAMETER_V1)
  );
}
export const asksTestYearV1 = (request: Request) =>
  SCHOOL_PATHS.test(new URL(request.url).pathname) && saysTestYearV1(request);
