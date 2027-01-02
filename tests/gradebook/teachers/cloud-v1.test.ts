// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CLOUD_BIN_V1,
  emptyOldBinsV1,
} from '../../../server/gradebook/application/teachers/cloud/bin-v1';
import {
  memoryDriveV1,
  type MemoryDriveV1,
} from '../../../server/gradebook/application/teachers/cloud/memory-drive-v1';
import {
  handleTeachersCloudPanelRequestV1,
  handleTeachersCloudRequestV1,
} from '../../../server/gradebook/http/teachers-cloud-routes-v1';
import {
  CLOUD_MINE_V1,
  CLOUD_PART_BYTES_V1,
  CLOUD_PDF_BYTES_V1,
  TEACHERS_CLOUD_FILE_PATH_V1,
  TEACHERS_CLOUD_PANEL_PATH_V1,
  TEACHERS_CLOUD_PATH_V1,
  type CloudAnswerV1,
  type CloudDroppedV1,
  type CloudFolderV1,
  type CloudFoundV1,
  type CloudPanelChangeV1,
  type CloudPanelV1,
  type CloudRequestV1,
  type CloudSharedV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import {
  crc32V1,
  readZipPackageV1,
  zipEntryNamesV1,
} from '../../../server/gradebook/onedrive-sync/links/zip-package-v1';
import { GraphError } from '../../../server/graph/client';
import type { TeacherAccountV1 } from '../../../server/platform/groups/teachers-group-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const ID = (number: number) => `22222222-2222-4222-8222-00000000000${number}`;
const [HELENA, PAULO, PAULA] = [ID(1), ID(2), ID(3)];
type Who = Parameters<typeof adminSessionCookieV1>[0];
const teacher = (oid: string, name: string): Who => ({ oid, name, roles: ['PROFESSOR'] });
const IS = {
  helena: teacher(HELENA, 'Helena Duarte'),
  paulo: teacher(PAULO, 'Paulo Nunes'),
  paula: teacher(PAULA, 'Paula Reis'),
  office: {
    oid: '11111111-1111-4111-8111-111111111111',
    name: 'Secretaria Inventada',
    roles: ['ADMINISTRADOR'],
  } satisfies Who,
};
const text = (words: string) => new TextEncoder().encode(words);

let school: PGlite;
let drive: MemoryDriveV1;
/** The group of the teachers, as Microsoft tells it; null when it does not. */
let staff: TeacherAccountV1[] | null;
vi.mock('../../../server/platform/groups/teachers-group-v1', () => ({
  teachersGroupV1: async () => staff,
}));
/** What is in the invented OneDrive, by a name of its own. */
let at: Record<
  | 'root'
  | 'helena'
  | 'paulo'
  | 'old'
  | 'grades'
  | 'tests'
  | 'term'
  | 'exam'
  | 'photo'
  | 'secret'
  | 'oldFile'
  | 'workbook',
  string
>;
const env = () =>
  ({
    ...testEnv,
    TEACHERS_DRIVE: drive,
    GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
  }) as never;

async function ask(who: Who, path: string, init: RequestInit = {}): Promise<Response> {
  const cookie = await adminSessionCookieV1(who);
  const request = new Request(testEnv.OFFICIAL_ORIGIN + path, {
    ...init,
    headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, ...init.headers },
  });
  return ((await handleTeachersCloudRequestV1(request, env())) ??
    (await handleTeachersCloudPanelRequestV1(request, env())))!;
}
const json = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
const mine = (...ids: string[]): CloudTrailV1 => ({ from: CLOUD_MINE_V1, ids });
const queryOf = ({ from, ids }: CloudTrailV1) => `em=${from}&trilha=${ids.join('/')}`;
async function open(who: Who, trail: CloudTrailV1 = mine()) {
  const response = await ask(who, `${TEACHERS_CLOUD_PATH_V1}?${queryOf(trail)}`);
  return (await response.json()) as CloudFolderV1;
}
const names = ({ items }: CloudFolderV1) => items.map(({ name }) => name).sort();
async function change(who: Who, request: CloudRequestV1) {
  const response = await ask(who, TEACHERS_CLOUD_PATH_V1, json(request));
  return (await response.json()) as CloudAnswerV1;
}
const reasons = (answer: CloudAnswerV1) =>
  answer.state === 'done'
    ? answer.outcomes.map((one) => (one.done ? 'done' : one.reason))
    : [answer.state === 'refused' ? answer.reason : answer.state];
const REFUSED = { state: 'refused', reason: 'gone' };
async function panel(request?: CloudPanelChangeV1, who: Who = IS.office) {
  const response = await ask(who, TEACHERS_CLOUD_PANEL_PATH_V1, request ? json(request) : {});
  return (await response.json()) as CloudPanelV1;
}
const put = (who: Who, query: string, bytes: Uint8Array, headers = {}) =>
  ask(who, `${TEACHERS_CLOUD_FILE_PATH_V1}?${query}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/octet-stream', ...headers },
    body: new Uint8Array(bytes),
  });
const content = async (who: Who, trail: CloudTrailV1, how = 'file', headers = {}) =>
  ask(who, `${TEACHERS_CLOUD_FILE_PATH_V1}?${queryOf(trail)}&como=${how}`, { headers });

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  drive = memoryDriveV1();
  staff = [HELENA, PAULO, PAULA].map((id) => ({ id, name: id, email: null, enabled: true }));
  const root = drive.add(null, 'PASTA DOS PROFESSORES');
  const helena = drive.add(root, 'HELENA');
  const paulo = drive.add(root, 'PAULO');
  const old = drive.add(root, 'PROFESSORES ANTIGOS');
  const grades = drive.add(null, 'CONTROLE DE NOTAS');
  const tests = drive.add(helena, 'Provas');
  const term = drive.add(tests, '1º trimestre');
  at = {
    root,
    helena,
    paulo,
    old,
    grades,
    tests,
    term,
    exam: drive.add(term, 'Prova do 7A.docx', { bytes: text('a prova') }),
    photo: drive.add(helena, 'Passeio.jpg', { bytes: text('a foto') }),
    secret: drive.add(paulo, 'Diário do Paulo.docx', { bytes: text('do Paulo') }),
    oldFile: drive.add(drive.add(old, 'JOANA'), 'De outro tempo.docx', { bytes: text('antigo') }),
    workbook: drive.add(grades, 'Notas.xlsb', { bytes: text('as notas') }),
  };
  await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,email,acesso) VALUES
      ('${HELENA}','Helena Duarte','helena@example.invalid',true),('${PAULO}','Paulo Nunes','paulo@example.invalid',true),
      ('${PAULA}','Paula Reis','paula@example.invalid',true);
    INSERT INTO gradebook.nuvem_professor(oid,pasta,por) VALUES ('${HELENA}','${helena}',NULL),('${PAULO}','${paulo}',NULL);
    UPDATE gradebook.painel_professores SET portal_aberto=true,nuvem=true,nuvem_pasta='${root}'`);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}, 60_000);
afterEach(() => vi.restoreAllMocks());

describe("a teacher's own folder", () => {
  it('is what opens, and each folder in it by the way down', async () => {
    drive.add(at.helena, '~$Passeio.docx', { bytes: text('x') });
    const first = await open(IS.helena);
    expect([first.name, names(first), first.isReadOnly]).toEqual([
      'HELENA',
      ['Passeio.jpg', 'Provas'],
      false,
    ]);
    const deep = await open(IS.helena, mine(at.tests, at.term));
    expect([deep.way.map(({ name }) => name), names(deep)]).toEqual([
      ['Provas', '1º trimestre'],
      ['Prova do 7A.docx'],
    ]);
    // What never leaves the server.
    expect(Object.keys(deep.items[0]!)).not.toEqual(
      expect.arrayContaining(['content', 'tag', 'parent']),
    );
  });

  it('is the only one: nothing of anybody else is reached by any way', async () => {
    const ways: CloudTrailV1[] = [
      mine(at.paulo),
      mine(at.secret),
      mine(at.paulo, at.secret),
      mine(at.old),
      mine(at.oldFile),
      mine(at.grades),
      mine(at.grades, at.workbook),
      mine(at.root),
      mine(at.root, at.paulo),
      mine(at.helena),
      // Each is there, and not one in the other.
      mine(at.term),
      mine(at.term, at.tests),
      mine(at.tests, at.exam),
      mine(at.tests, at.paulo, at.secret),
      mine(at.tests, at.term, at.exam, at.term),
      mine('INVENTADO999999'),
    ];
    for (const way of ways) {
      expect(await open(IS.helena, way)).toEqual(REFUSED);
      for (const how of ['file', 'show', 'pdf', 'picture'])
        expect((await content(IS.helena, way, how)).status).toBe(409);
      expect((await content(IS.helena, way, 'file&versao=1.0')).status).toBe(409);
      for (const request of [
        { operation: 'rename', at: way, name: 'meu.docx' },
        { operation: 'move', items: [way], into: mine() },
        { operation: 'copy', items: [way], into: mine() },
        { operation: 'drop', items: [way] },
        { operation: 'send', at: way, to: [PAULA] },
        { operation: 'version', at: way, version: '1.0' },
        { operation: 'folder', into: way, name: 'Nova' },
        { operation: 'upload', into: way, name: 'a.txt', size: 9, clash: 'fail' },
      ] satisfies CloudRequestV1[])
        expect(await change(IS.helena, request)).toEqual(REFUSED);
      expect(await (await put(IS.helena, `${queryOf(way)}&nome=a.txt`, text('a'))).json()).toEqual(
        REFUSED,
      );
      expect(await (await put(IS.helena, `${queryOf(way)}&versao=v1`, text('a'))).json()).toEqual(
        REFUSED,
      );
      const search = { at: way, text: 'prova', next: null };
      expect(
        await (await ask(IS.helena, `${TEACHERS_CLOUD_PATH_V1}?procura=1`, json(search))).json(),
      ).toEqual(REFUSED);
    }
    // A way out of it, with what moves being theirs.
    for (const into of [at.paulo, at.grades, at.root, at.old])
      for (const operation of ['move', 'copy'] as const)
        expect(
          await change(IS.helena, { operation, items: [mine(at.photo)], into: mine(into) }),
        ).toEqual(REFUSED);
    // Something of another beside something of theirs takes the whole request down.
    expect(
      await change(IS.helena, {
        operation: 'drop',
        items: [mine(at.photo), mine(at.secret)],
      }),
    ).toEqual(REFUSED);
    // The folder itself stays as the Secretaria made it.
    for (const request of [
      { operation: 'rename', at: mine(), name: 'X' },
      { operation: 'drop', items: [mine()] },
      { operation: 'send', at: mine(), to: [PAULA] },
    ] satisfies CloudRequestV1[])
      expect(await change(IS.helena, request)).toEqual(REFUSED);
    expect([...drive.things.values()].map(({ name, parent }) => `${parent} ${name}`)).toHaveLength(
      13,
    );
    expect(drive.things.get(at.photo)!.parent).toBe(at.helena);
  });

  it('is never asked for by the page', async () => {
    const response = await ask(
      IS.helena,
      `${TEACHERS_CLOUD_PATH_V1}?professor=${PAULO}&${queryOf(mine())}`,
    );
    expect(response.status).toBe(403);
    // Only the administration is in the place of somebody else, who it says.
    const inPlace = await ask(IS.office, `${TEACHERS_CLOUD_PATH_V1}?professor=${PAULO}`);
    expect(names((await inPlace.json()) as CloudFolderV1)).toEqual(['Diário do Paulo.docx']);
    expect(await open(IS.office)).toEqual({ state: 'closed', reason: 'no-folder' });
  });

  it('closes with the portal, the access, the cloud and the folder taken out of its place', async () => {
    drive.move(at.helena, at.old);
    expect(await open(IS.helena)).toEqual(REFUSED);
    drive.move(at.helena, at.root);
    await school.exec('UPDATE gradebook.painel_professores SET nuvem=false');
    expect(await open(IS.helena)).toEqual({ state: 'closed', reason: 'off' });
    await school.exec(
      `UPDATE gradebook.painel_professores SET nuvem=true; UPDATE gradebook.professor_conta SET acesso=false`,
    );
    const response = await ask(IS.helena, TEACHERS_CLOUD_PATH_V1);
    expect([response.status, await response.json()]).toEqual([
      403,
      { state: 'closed', testWeeks: null },
    ]);
    expect(
      (await ask({ oid: HELENA, name: 'H', roles: ['ALUNO'] }, TEACHERS_CLOUD_PATH_V1)).status,
    ).toBe(403);
  });

  it('is the same for who has only the portal of the test year open', async () => {
    await school.exec(`UPDATE gradebook.painel_professores SET portal_aberto=false;
      INSERT INTO ano_teste.estado(ano,semanas,feitos,passos,por) VALUES (${YEAR},15,1,1,'${IS.office.oid}');
      CREATE OR REPLACE FUNCTION ano_teste.aberto_v1(quem uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT quem='${HELENA}'::uuid $$`);
    expect(names(await open(IS.helena))).toEqual(['Passeio.jpg', 'Provas']);
    expect(await open(IS.helena, mine(at.grades))).toEqual(REFUSED);
    expect((await ask(IS.paulo, TEACHERS_CLOUD_PATH_V1)).status).toBe(403);
  });
});

describe('what a teacher changes', () => {
  it('makes, renames, moves and copies, and says what could not be done', async () => {
    const made = await change(IS.helena, { operation: 'folder', into: mine(), name: 'Aulas' });
    expect(reasons(made)).toEqual(['done']);
    const lessons =
      made.state === 'done' && made.outcomes[0]!.done ? made.outcomes[0]!.item!.id : '';
    expect(
      reasons(await change(IS.helena, { operation: 'folder', into: mine(), name: 'provas' })),
    ).toEqual(['taken']);
    for (const name of ['a/b', ' x', 'CON', 'a.', '..'])
      expect(await change(IS.helena, { operation: 'folder', into: mine(), name })).toEqual({
        state: 'refused',
        reason: 'name',
      });
    await change(IS.helena, { operation: 'rename', at: mine(at.photo), name: 'Passeio 2026.jpg' });
    const moved = await change(IS.helena, {
      operation: 'move',
      items: [mine(at.photo), mine(at.tests)],
      into: mine(lessons),
    });
    expect(reasons(moved)).toEqual(['done', 'done']);
    expect(names(await open(IS.helena, mine(lessons)))).toEqual(['Passeio 2026.jpg', 'Provas']);
    expect(
      reasons(
        await change(IS.helena, {
          operation: 'move',
          items: [mine(lessons)],
          into: mine(lessons, at.tests),
        }),
      ),
    ).toEqual(['inside-itself']);
    await change(IS.helena, {
      operation: 'copy',
      items: [mine(lessons, at.photo)],
      into: mine(lessons),
    });
    expect(names(await open(IS.helena, mine(lessons)))).toEqual([
      'Passeio 2026 1.jpg',
      'Passeio 2026.jpg',
      'Provas',
    ]);
    drive.things.get(at.exam)!.isLocked = true;
    expect(
      reasons(
        await change(IS.helena, {
          operation: 'drop',
          items: [mine(lessons, at.tests, at.term, at.exam)],
        }),
      ),
    ).toEqual(['locked']);
    const { rows } = await school.query(
      'SELECT tipo,nome,antes,quem FROM gradebook.nuvem_mudanca ORDER BY id',
    );
    expect(rows).toEqual([
      { tipo: 'folder', nome: 'Aulas', antes: null, quem: 'Helena Duarte' },
      { tipo: 'rename', nome: 'Passeio 2026.jpg', antes: 'Passeio.jpg', quem: 'Helena Duarte' },
      { tipo: 'move', nome: 'Passeio 2026.jpg', antes: '', quem: 'Helena Duarte' },
      { tipo: 'move', nome: 'Provas', antes: '', quem: 'Helena Duarte' },
      { tipo: 'copy', nome: 'Passeio 2026.jpg', antes: null, quem: 'Helena Duarte' },
    ]);
  });

  it('takes the answers of a test where it goes, called as it is, and nothing else', async () => {
    const key = drive.add(at.term, 'GABARITO - Prova do 7A.docx', { bytes: text('as respostas') });
    drive.add(at.term, 'GABARITO - Prova do 7B.docx', { bytes: text('de outra') });
    const term = mine(at.tests, at.term);
    const exam = mine(at.tests, at.term, at.exam);
    expect(
      reasons(await change(IS.helena, { operation: 'rename', at: exam, name: 'Prova nova.docx' })),
    ).toEqual(['done']);
    expect(names(await open(IS.helena, term))).toEqual([
      'GABARITO - Prova do 7B.docx',
      'GABARITO - Prova nova.docx',
      'Prova nova.docx',
    ]);
    const moved = await change(IS.helena, { operation: 'move', items: [exam], into: mine() });
    // What came of it is of what was asked alone.
    expect(reasons(moved)).toEqual(['done']);
    expect(drive.things.get(key)!.parent).toBe(at.helena);
    expect(names(await open(IS.helena, term))).toEqual(['GABARITO - Prova do 7B.docx']);
    // And back, as the undo of the page asks it.
    await change(IS.helena, { operation: 'move', items: [mine(at.exam)], into: term });
    expect(drive.things.get(key)!.parent).toBe(at.term);
    // Asked for with the test, they go once.
    const both = [exam, mine(at.tests, at.term, key)];
    expect(
      reasons(await change(IS.helena, { operation: 'move', items: both, into: mine() })),
    ).toEqual(['done', 'done']);
    // Alone they go alone.
    await change(IS.helena, { operation: 'move', items: [mine(key)], into: term });
    expect(drive.things.get(at.exam)!.parent).toBe(at.helena);
    const { rows } = await school.query<{ nome: string }>(
      `SELECT nome FROM gradebook.nuvem_mudanca WHERE tipo='rename' ORDER BY id`,
    );
    expect(rows.map(({ nome }) => nome)).toEqual(['Prova nova.docx', 'GABARITO - Prova nova.docx']);
  });
  it('deletes to a bin of its own, and brings back to where it was', async () => {
    const bin = async (who: Who) =>
      (await (await ask(who, `${TEACHERS_CLOUD_PATH_V1}?lixeira=1`)).json()) as CloudDroppedV1[];
    await change(IS.helena, { operation: 'drop', items: [mine(at.tests, at.term, at.exam)] });
    const [dropped] = await bin(IS.helena);
    expect(dropped).toMatchObject({
      name: 'Prova do 7A.docx',
      from: 'Provas › 1º trimestre',
      by: 'Helena Duarte',
    });
    // Out of every folder that is shared with a teacher, and of nobody else.
    const where = drive.things.get(drive.things.get(at.exam)!.parent!)!;
    expect(drive.things.get(where.parent!)).toMatchObject({
      name: 'LIXEIRA DO PORTAL DO PROFESSOR',
      parent: null,
    });
    await change(IS.paulo, { operation: 'drop', items: [mine(at.secret)] });
    expect((await bin(IS.paulo)).map(({ name }) => name)).toEqual(['Diário do Paulo.docx']);
    for (const operation of ['restore', 'erase'] as const)
      expect(await change(IS.paulo, { operation, ids: [at.exam] })).toEqual(REFUSED);

    // Another one took its name meanwhile.
    drive.add(at.term, 'Prova do 7A.docx', { bytes: text('outra') });
    expect(reasons(await change(IS.helena, { operation: 'restore', ids: [at.exam] }))).toEqual([
      'done',
    ]);
    expect(names(await open(IS.helena, mine(at.tests, at.term)))).toEqual([
      'Prova do 7A (de volta).docx',
      'Prova do 7A.docx',
    ]);
    // The folder it was in is not there any more.
    await change(IS.helena, { operation: 'drop', items: [mine(at.tests, at.term, at.exam)] });
    await change(IS.helena, { operation: 'drop', items: [mine(at.tests)] });
    await change(IS.helena, { operation: 'restore', ids: [at.exam] });
    expect(names(await open(IS.helena))).toEqual(['Passeio.jpg', 'Prova do 7A (de volta).docx']);
    // The robot never deletes for good.
    expect(await change(IS.helena, { operation: 'erase', ids: [at.tests], robot: true })).toEqual({
      state: 'refused',
      reason: 'off',
    });
    expect(reasons(await change(IS.helena, { operation: 'erase', ids: [at.tests] }))).toEqual([
      'done',
    ]);
    expect([await bin(IS.helena), drive.things.has(at.tests)]).toEqual([[], false]);
    expect((await school.query('SELECT 1 FROM gradebook.nuvem_lixeira')).rows).toHaveLength(1);
  });

  it('sends a file whole or in parts, and writes over only what it had read', async () => {
    const small = await put(IS.helena, `${queryOf(mine(at.tests))}&nome=Lista.txt`, text('um'));
    expect(reasons((await small.json()) as CloudAnswerV1)).toEqual(['done']);
    const again = async (clash: string) =>
      reasons(
        (await (
          await put(
            IS.helena,
            `${queryOf(mine(at.tests))}&nome=Lista.txt&repetido=${clash}`,
            text('dois'),
          )
        ).json()) as CloudAnswerV1,
      );
    expect([await again('fail'), await again('rename'), await again('replace')]).toEqual([
      ['taken'],
      ['done'],
      ['done'],
    ]);
    const folder = await open(IS.helena, mine(at.tests));
    expect(names(folder)).toEqual(['1º trimestre', 'Lista 1.txt', 'Lista.txt']);
    const list = folder.items.find(({ name }) => name === 'Lista.txt')!;
    const over = async (version: string) =>
      reasons(
        (await (
          await put(
            IS.helena,
            `${queryOf(mine(at.tests, list.id))}&versao=${version}`,
            text('três'),
          )
        ).json()) as CloudAnswerV1,
      );
    expect([await over(list.version), await over(list.version)]).toEqual([['done'], ['changed']]);
    expect(await (await content(IS.helena, mine(at.tests, list.id))).text()).toBe('três');
    // As it was in one of before, to go back on a change.
    const was = (version: string) =>
      content(IS.helena, mine(at.tests, list.id), `file&versao=${version}`);
    expect(await (await was('1.0')).text()).toBe('um');
    expect([(await was('99.0')).status, (await was('../1')).status]).toEqual([409, 400]);
    // What the robot wrote is undone only while nobody saved after it.
    const undo = async (over: string) =>
      reasons(
        await change(IS.helena, {
          operation: 'version',
          at: mine(at.tests, list.id),
          version: '1.0',
          over,
        }),
      );
    const [newest] = await drive.versions(list.id);
    expect([await undo('1.0'), await undo(newest!.id)]).toEqual([['changed'], ['done']]);
    expect(await (await content(IS.helena, mine(at.tests, list.id))).text()).toBe('um');
    expect(
      reasons((await (await put(IS.helena, 'nome=vazio.txt', text(''))).json()) as CloudAnswerV1),
    ).toEqual(['empty']);

    const whole = new Uint8Array(CLOUD_PART_BYTES_V1 + 3).fill(7);
    const way = await change(IS.helena, {
      operation: 'upload',
      into: mine(),
      name: 'Filme.mp4',
      size: whole.length,
      clash: 'fail',
    });
    const pass = { 'x-nuvem-envio': way.state === 'upload' ? way.pass : '' };
    const part = (who: Who, from: number, bytes: Uint8Array) => put(who, `de=${from}`, bytes, pass);
    // The way is of whoever asked for it, and takes only the parts it was made for.
    expect((await part(IS.paulo, 0, whole.subarray(0, CLOUD_PART_BYTES_V1))).status).toBe(409);
    expect((await part(IS.helena, 0, whole.subarray(0, 9))).status).toBe(400);
    expect((await part(IS.helena, 5, whole.subarray(0, CLOUD_PART_BYTES_V1))).status).toBe(400);
    const first = await part(IS.helena, 0, whole.subarray(0, CLOUD_PART_BYTES_V1));
    expect(await first.json()).toEqual({ state: 'part' });
    // Given another folder meanwhile, nothing more goes in the one before.
    const moveTo = (folder: string) =>
      school.exec(`UPDATE gradebook.nuvem_professor SET pasta='${folder}' WHERE oid='${HELENA}'`);
    await moveTo(drive.add(at.root, 'HELENA DUARTE'));
    const late = await part(IS.helena, CLOUD_PART_BYTES_V1, whole.subarray(CLOUD_PART_BYTES_V1));
    expect(late.status).toBe(409);
    await moveTo(at.helena);
    const last = await part(IS.helena, CLOUD_PART_BYTES_V1, whole.subarray(CLOUD_PART_BYTES_V1));
    expect(reasons((await last.json()) as CloudAnswerV1)).toEqual(['done']);
    const film = (await open(IS.helena)).items.find(({ name }) => name === 'Filme.mp4')!;
    expect(film.size).toBe(whole.length);
    const some = await content(IS.helena, mine(film.id), 'show', { Range: 'bytes=0-9' });
    expect([
      some.status,
      some.headers.get('Content-Range'),
      some.headers.get('Content-Type'),
    ]).toEqual([206, `bytes 0-9/${whole.length}`, 'video/mp4']);
  }, 30_000);

  it('takes back whole what was changed in a large file', async () => {
    const [exam] = (await open(IS.helena, mine(at.tests, at.term))).items;
    const large = new Uint8Array(CLOUD_PART_BYTES_V1 + 3).fill(7);
    const query = `${queryOf(mine(at.tests, at.term, at.exam))}&versao=${exam!.version}`;
    const answer = (await (await put(IS.helena, query, large)).json()) as CloudAnswerV1;
    expect(reasons(answer)).toEqual(['done']);
    expect(drive.things.get(at.exam)!.bytes).toHaveLength(large.length);
  });
  it('shows a large one out of a copy that is nowhere afterwards, whatever comes of it', async () => {
    const before = drive.things.size;
    const pages = vi.spyOn(drive, 'asPdf');
    const seen: string[] = [];
    pages.mockImplementation(async (id) => {
      const copy = drive.things.get(id)!;
      const way = [copy, drive.things.get(copy.parent!)!];
      seen.push([...way, drive.things.get(way[1]!.parent!)!].map(({ name }) => name).join(' < '));
      return new Response(copy.bytes);
    });
    const show = (who: Who, trail: CloudTrailV1, bytes = text('leve')) =>
      put(who, `${queryOf(trail)}&como=leve`, bytes);
    const exam = mine(at.tests, at.term, at.exam);
    const shown = await show(IS.helena, exam);
    expect([shown.status, await shown.text()]).toEqual([200, 'leve']);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatch(
      new RegExp(`^${at.exam} [-\\da-f]{36}\\.docx < PARA MOSTRAR < ${CLOUD_BIN_V1}$`, 'u'),
    );
    // Only the two folders stay, and the file of the teacher is as it was.
    expect(drive.things.size).toBe(before + 2);
    expect(await (await content(IS.helena, exam)).text()).toBe('a prova');

    // Of nobody else, and no larger than Microsoft takes.
    expect((await show(IS.paulo, exam)).status).toBe(409);
    const large = new Uint8Array(CLOUD_PDF_BYTES_V1 + 1);
    expect((await show(IS.helena, exam, large)).status).toBe(413);
    expect(await (await show(IS.helena, exam, text(''))).json()).toMatchObject({ reason: 'empty' });
    expect(seen).toHaveLength(1);

    // When Microsoft does not draw it, and where it does not let it be erased at once.
    pages.mockRejectedValueOnce(new GraphError(406, 'x'));
    expect((await show(IS.helena, exam)).status).toBe(503);
    expect(drive.things.size).toBe(before + 2);
    const change = drive.change.bind(drive);
    vi.spyOn(drive, 'change').mockImplementation((all) =>
      all[0]!.kind === 'erase'
        ? Promise.resolve(all.map(() => ({ done: false, reason: 'away' })))
        : change(all),
    );
    expect((await show(IS.helena, exam)).status).toBe(200);
    expect(drive.things.size).toBe(before + 2);

    // When it arrives, and only the answer does not.
    const sends = drive.sendPart.bind(drive);
    vi.spyOn(drive, 'sendPart').mockImplementationOnce(async (...part) => {
      await sends(...part);
      throw new GraphError(503, 'x');
    });
    expect((await show(IS.helena, exam)).status).toBe(503);
    expect(drive.things.size).toBe(before + 2);

    // Two see the same file at once, and one of them fails: the copy of the other is not taken from it.
    let other: Promise<Response> | undefined;
    vi.spyOn(drive, 'sendPart').mockImplementationOnce(async () => {
      await new Promise<void>((drawing) => {
        pages.mockImplementationOnce(async (id) => {
          drawing();
          await failed;
          return new Response(drive.things.get(id)!.bytes);
        });
        other = show(IS.helena, exam);
      });
      throw new GraphError(503, 'x');
    });
    let fails: () => void = () => undefined;
    const failed = new Promise<void>((done) => (fails = done));
    expect((await show(IS.helena, exam)).status).toBe(503);
    fails();
    expect((await other!).status).toBe(200);
    expect(drive.things.size).toBe(before + 2);

    // What one that was cut short left there goes with the next.
    const place = [...drive.things.values()].find(({ name }) => name === 'PARA MOSTRAR')!;
    drive.add(place.id, 'OUTRA.docx', { bytes: text('x'), changedAt: '2027-01-01T00:00:00Z' });
    expect((await show(IS.helena, exam)).status).toBe(200);
    expect(drive.things.size).toBe(before + 2);
  });
  it('only shows what cannot run: a page or a drawing with a script comes as a download', async () => {
    const page = drive.add(at.helena, "Aviso d'Ávila.html", { bytes: text('<script>') });
    const drawing = drive.add(at.helena, 'a.svg', { bytes: text('<svg onload>') });
    for (const id of [page, drawing])
      for (const how of ['file', 'show']) {
        const { headers } = await content(IS.helena, mine(id), how);
        expect(headers.get('Content-Type')).toBe('application/octet-stream');
        expect(headers.get('Content-Disposition')).toMatch(/^attachment;/u);
      }
    expect((await content(IS.helena, mine(page))).headers.get('Content-Disposition')).toBe(
      "attachment; filename*=UTF-8''Aviso%20d%27%C3%81vila.html",
    );
    const photo = await content(IS.helena, mine(at.photo), 'show');
    expect(photo.headers.get('Content-Type')).toBe('image/jpeg');
    expect((await content(IS.helena, mine(at.photo))).headers.get('Content-Type')).toBe(
      'application/octet-stream',
    );
  });
});

describe('what one teacher sends to another', () => {
  const shared = async (who: Who) =>
    (await (await ask(who, `${TEACHERS_CLOUD_PATH_V1}?enviados=1`)).json()) as CloudSharedV1;

  it('is read and copied by who got it, never changed, and follows the file where it goes', async () => {
    await panel({ operation: 'create', oid: PAULA, name: 'PAULA' });
    expect((await shared(IS.helena)).people!.map(({ name }) => name)).toEqual([
      'Paula Reis',
      'Paulo Nunes',
    ]);
    await change(IS.helena, { operation: 'send', at: mine(at.tests), to: [PAULO, HELENA] });
    const [got] = (await shared(IS.paulo)).received;
    expect(got).toMatchObject({ name: 'Provas', isFolder: true, by: { name: 'Helena Duarte' } });
    expect((await shared(IS.helena)).sent.map(({ to }) => to?.name)).toEqual(['Paulo Nunes']);
    expect((await shared(IS.paula)).received).toEqual([]);
    const from = got!.id;
    expect(got!.item).toBe(at.tests);
    expect(names(await open(IS.paulo, { from, ids: [] }))).toEqual(['Provas']);
    const inside = await open(IS.paulo, { from, ids: [at.tests, at.term] });
    expect([names(inside), inside.isReadOnly, inside.items[0]!.web]).toEqual([
      ['Prova do 7A.docx'],
      true,
      null,
    ]);
    const exam = { from, ids: [at.tests, at.term, at.exam] };
    expect(await (await content(IS.paulo, exam)).text()).toBe('a prova');
    // Of nobody else, nothing beside it and nothing above it.
    expect(await open(IS.paula, { from, ids: [] })).toEqual(REFUSED);
    for (const ids of [
      [at.photo],
      [at.helena],
      [at.term],
      [at.tests, at.exam],
      [at.tests, at.photo],
    ])
      expect(await open(IS.paulo, { from, ids })).toEqual(REFUSED);
    for (const request of [
      { operation: 'rename', at: exam, name: 'x.docx' },
      { operation: 'drop', items: [exam] },
      { operation: 'move', items: [exam], into: mine() },
      { operation: 'send', at: exam, to: [PAULA] },
      { operation: 'folder', into: { from, ids: [] }, name: 'x' },
      { operation: 'upload', into: { from, ids: [] }, name: 'x', size: 1, clash: 'fail' },
    ] satisfies CloudRequestV1[])
      expect(await change(IS.paulo, request)).toEqual({ state: 'refused', reason: 'read-only' });
    await change(IS.paulo, { operation: 'copy', items: [exam], into: mine() });
    expect(names(await open(IS.paulo))).toEqual(['Diário do Paulo.docx', 'Prova do 7A.docx']);

    // Moved by its teacher, it is still found; out of their folder, it is not.
    const other = drive.add(at.helena, '2026');
    drive.move(at.tests, other);
    expect(names(await open(IS.paulo, { from, ids: [at.tests] }))).toEqual(['1º trimestre']);
    drive.move(at.tests, at.grades);
    expect(await open(IS.paulo, { from, ids: [] })).toEqual(REFUSED);
    drive.move(at.tests, other);
    await change(IS.paulo, { operation: 'unsend', id: from });
    expect(await open(IS.paulo, { from, ids: [] })).toEqual(REFUSED);
  });

  it('is off when the school says so', async () => {
    await panel({ operation: 'settings', sends: false });
    expect((await shared(IS.helena)).people).toBeNull();
    expect(await change(IS.helena, { operation: 'send', at: mine(at.photo), to: [PAULO] })).toEqual(
      {
        state: 'refused',
        reason: 'off',
      },
    );
  });
});

describe('a folder of everybody', () => {
  let all: string;
  let books: string;
  let book: string;
  let from: string;
  const inAll = (...ids: string[]): CloudTrailV1 => ({ from, ids: [all, ...ids] });
  const sent = async (who: Who, name: string, into = inAll(), clash = 'fail') =>
    (await (
      await put(
        who,
        `${queryOf(into)}&nome=${encodeURIComponent(name)}&repetido=${clash}`,
        text(name),
      )
    ).json()) as CloudAnswerV1;
  const idOf = (name: string) => [...drive.things.values()].find((one) => one.name === name)!.id;
  const canChange = async (who: Who, trail = inAll()) =>
    (await open(who, trail)).items.filter((one) => one.canChange).map(({ name }) => name);
  const bin = async (who: Who) =>
    (await (await ask(who, `${TEACHERS_CLOUD_PATH_V1}?lixeira=1`)).json()) as CloudDroppedV1[];
  beforeEach(async () => {
    all = drive.add(null, 'NUVEM DOS PROFESSORES');
    books = drive.add(all, 'Livros');
    book = drive.add(books, 'Livro do 7º ano.pdf', { bytes: text('livro') });
    from = (await panel({ operation: 'give', id: all })).school[0]!.id;
    expect(await sent(IS.helena, 'Da Helena.txt')).toMatchObject({
      outcomes: [{ item: { canChange: true, web: null } }],
    });
    await sent(IS.paulo, 'Do Paulo.txt', inAll(books));
  });

  it('takes what each teacher sends, and lets them change only that', async () => {
    const seen = await open(IS.helena, inAll());
    expect([names(seen), seen.isReadOnly]).toEqual([['Da Helena.txt', 'Livros'], false]);
    expect(seen.items.find(({ name }) => name === 'Da Helena.txt')).toMatchObject({
      changedBy: 'Helena Duarte',
      canChange: true,
      web: null,
    });
    expect(await canChange(IS.paulo)).toEqual([]);
    expect(await canChange(IS.paulo, inAll(books))).toEqual(['Do Paulo.txt']);

    const [hers, his] = [inAll(idOf('Da Helena.txt')), inAll(books, idOf('Do Paulo.txt'))];
    const top = drive.things.get(all)!.tag;
    for (const at of [his, inAll(books), inAll(books, book), inAll()])
      for (const request of [
        { operation: 'rename', at, name: 'x' },
        { operation: 'drop', items: [at] },
        { operation: 'move', items: [at], into: mine() },
        { operation: 'move', items: [at], into: inAll() },
        { operation: 'version', at, version: '1.0' },
      ] satisfies CloudRequestV1[])
        expect(reasons(await change(IS.helena, request))).toEqual(['read-only']);
    expect(drive.things.get(all)!.tag).toBe(top);
    // With one of hers beside it, neither goes.
    expect(reasons(await change(IS.helena, { operation: 'drop', items: [hers, his] }))).toEqual([
      'read-only',
    ]);
    expect(reasons(await sent(IS.helena, 'Do Paulo.txt', inAll(books), 'replace'))).toEqual([
      'read-only',
    ]);
    // What is somebody else's may be seen, and not what it was before.
    expect((await content(IS.helena, his, 'file')).status).toBe(200);
    expect((await content(IS.helena, his, 'file&versao=1.0')).status).toBe(409);
    const over = `${queryOf(his)}&versao=v1`;
    expect(await (await put(IS.helena, over, text('x'))).json()).toMatchObject({
      reason: 'read-only',
    });
    expect(reasons(await change(IS.helena, { operation: 'send', at: hers, to: [PAULO] }))).toEqual([
      'read-only',
    ]);
    // Nothing beside the folder is reached by it, to read or to write.
    for (const ids of [[], [at.grades], [at.helena], [all, at.grades]])
      expect(
        await change(IS.helena, { operation: 'folder', into: { from, ids }, name: 'x' }),
      ).toEqual(REFUSED);

    expect(reasons(await sent(IS.helena, 'Da Helena.txt', inAll(), 'replace'))).toEqual(['done']);
    expect(
      reasons(await change(IS.helena, { operation: 'rename', at: hers, name: 'Da 7A.txt' })),
    ).toEqual(['done']);
    expect(await canChange(IS.helena)).toEqual(['Da 7A.txt']);
    expect(
      reasons(await change(IS.helena, { operation: 'copy', items: [his], into: mine() })),
    ).toEqual(['done']);
    expect(names(await open(IS.helena))).toContain('Do Paulo.txt');
    const { changes } = await panel();
    expect(changes.filter(({ kind }) => kind === 'upload').at(-1)).toMatchObject({
      name: 'Da Helena.txt',
      before: 'NUVEM DOS PROFESSORES',
    });
    // Taken back by the school, nothing of it opens.
    await panel({ operation: 'take-back', id: from });
    expect(await open(IS.helena, inAll())).toEqual(REFUSED);
  });

  it('never lets go of what others put in a folder of somebody', async () => {
    await change(IS.helena, { operation: 'folder', into: inAll(), name: 'Feira' });
    const fair = idOf('Feira');
    await sent(IS.helena, 'Cartaz.txt', inAll(fair));
    await sent(IS.paulo, 'Maquete.txt', inAll(fair));
    for (const request of [
      { operation: 'drop', items: [inAll(fair)] },
      { operation: 'move', items: [inAll(fair)], into: mine() },
    ] satisfies CloudRequestV1[])
      expect(reasons(await change(IS.helena, request))).toEqual(['has-others']);
    await change(IS.paulo, {
      operation: 'move',
      items: [inAll(fair, idOf('Maquete.txt'))],
      into: mine(),
    });
    expect(names(await open(IS.paulo))).toContain('Maquete.txt');
    // What the Secretaria put there by the OneDrive is not of the teacher either.
    const note = drive.add(fair, 'Aviso.txt', { bytes: text('aviso') });
    expect(reasons(await change(IS.helena, { operation: 'drop', items: [inAll(fair)] }))).toEqual([
      'has-others',
    ]);
    drive.move(note, books);
    expect(reasons(await change(IS.helena, { operation: 'drop', items: [inAll(fair)] }))).toEqual([
      'done',
    ]);
    expect(await bin(IS.helena)).toMatchObject([{ name: 'Feira', from: 'NUVEM DOS PROFESSORES' }]);
    expect(await bin(IS.paulo)).toEqual([]);
    await change(IS.helena, { operation: 'restore', ids: [fair] });
    expect(names(await open(IS.helena, inAll(fair)))).toEqual(['Cartaz.txt']);
    expect(await canChange(IS.helena)).toContain('Feira');
  });

  it('keeps as theirs what is moved or copied there, with all there is in it', async () => {
    await change(IS.helena, { operation: 'copy', items: [mine(at.tests)], into: inAll() });
    const copied = (await open(IS.helena, inAll())).items.find(({ name }) => name === 'Provas')!;
    expect(copied).toMatchObject({ canChange: true });
    expect(
      reasons(await change(IS.helena, { operation: 'drop', items: [inAll(copied.id)] })),
    ).toEqual(['done']);
    await change(IS.helena, { operation: 'move', items: [mine(at.tests)], into: inAll() });
    expect(await canChange(IS.helena, inAll(at.tests, at.term))).toEqual(['Prova do 7A.docx']);
    expect(await canChange(IS.paulo, inAll(at.tests, at.term))).toEqual([]);
    await panel({ operation: 'take-back', id: from });
    // From a bin to a folder that is not of everybody any more, it goes to the teacher's own.
    await change(IS.helena, { operation: 'restore', ids: [copied.id] });
    expect(names(await open(IS.helena))).toContain('Provas');
  });

  it('is found by its name, with what each may change', async () => {
    const response = await ask(
      IS.paulo,
      `${TEACHERS_CLOUD_PATH_V1}?procura=1`,
      json({ at: inAll(), text: 'do', next: null }),
    );
    const { found } = (await response.json()) as CloudFoundV1;
    expect(found.map(({ item }) => [item.name, item.canChange])).toEqual([
      ['Livro do 7º ano.pdf', false],
      ['Do Paulo.txt', true],
    ]);
  });
});

describe('a whole folder', () => {
  const whole = async (who: Who, trail: CloudTrailV1) =>
    (await ask(who, `${TEACHERS_CLOUD_PATH_V1}?${queryOf(trail)}&inteira=1`)).json();
  it('comes in one .zip, with the folders in it', async () => {
    const empty = drive.add(at.tests, 'Recuperação');
    drive.add(at.tests, '~$aberto.docx', { bytes: text('x') });
    const large = new Uint8Array(3 * 1024 * 1024).fill(7);
    drive.add(at.term, 'Vídeo.mp4', { bytes: large });
    expect(await whole(IS.helena, mine(at.tests))).toEqual({
      bytes: large.length + 'a prova'.length,
      files: 2,
      notebooks: 0,
    });
    const response = await content(IS.helena, mine(at.tests), 'zip');
    expect(response.headers.get('Content-Disposition')).toContain('Provas.zip');
    const pack = readZipPackageV1(new Uint8Array(await response.arrayBuffer()));
    expect(zipEntryNamesV1(pack).sort()).toEqual([
      '1º trimestre/',
      '1º trimestre/Prova do 7A.docx',
      '1º trimestre/Vídeo.mp4',
      'Recuperação/',
    ]);
    const exam = pack.entries.find(({ name }) => name.endsWith('.docx'))!;
    expect(new TextDecoder().decode(exam.data)).toBe('a prova');
    expect(exam.crc32).toBe(crc32V1(text('a prova')));
    expect(pack.entries.find(({ name }) => name.endsWith('.mp4'))).toMatchObject({
      size: large.length,
      crc32: crc32V1(large),
    });
    for (const ids of [[at.grades], [at.paulo], [at.term], [at.photo]])
      expect(await (await content(IS.helena, mine(...ids), 'zip')).json()).toEqual(REFUSED);
    expect(await (await content(IS.helena, mine(empty), 'zip')).json()).toEqual(REFUSED);
    expect(await (await content(IS.helena, mine(at.tests, empty), 'zip')).json()).toMatchObject({
      reason: 'empty',
    });
  });

  it('is refused when it is too much, and says how much it is', async () => {
    for (let index = 0; index < 501; index += 1)
      drive.add(at.term, `${index}.txt`, { bytes: text('x') });
    expect(await whole(IS.helena, mine(at.tests))).toMatchObject({ files: null });
    expect(await (await content(IS.helena, mine(at.tests), 'zip')).json()).toMatchObject({
      reason: 'too-large',
    });
  });
});

describe('the bin', () => {
  it('lets go by itself of what waited for thirty days, and of nothing else', async () => {
    const lists = [1, 2, 3].map((index) =>
      drive.add(at.helena, `Lista ${index}`, { bytes: text('x') }),
    );
    const [old, taken, recent] = lists as [string, string, string];
    await change(IS.helena, { operation: 'drop', items: lists.map((id) => mine(id)) });
    await school.exec(
      `UPDATE gradebook.nuvem_lixeira SET em=now()-interval '30 days 1 minute' WHERE item<>'${recent}'`,
    );
    // Somebody took it out of the bin, in the OneDrive.
    drive.move(taken, at.helena);
    const database = gradebookDatabaseV1(school) as never;
    expect(await emptyOldBinsV1(drive, database, IS.office.oid)).toBe(1);
    expect(lists.map((id) => drive.things.has(id))).toEqual([false, true, true]);
    const { rows } = await school.query('SELECT item FROM gradebook.nuvem_lixeira');
    expect(rows).toEqual([{ item: recent }]);
    expect((await panel()).changes[0]).toMatchObject({
      by: 'Portal',
      oid: HELENA,
      kind: 'erase',
      name: 'Lista 1',
    });
    expect(await emptyOldBinsV1(drive, database, IS.office.oid)).toBe(0);
    expect(drive.things.has(old)).toBe(false);
  });
});

describe('looking for a name', () => {
  it('goes down folder by folder, with a pass only of this teacher', async () => {
    let into = at.term;
    for (let depth = 0; depth < 6; depth += 1) into = drive.add(into, `Pasta ${depth}`);
    drive.add(into, 'PROVA final.pdf', { bytes: text('x') });
    const search = async (who: Who, body: object) =>
      (await (
        await ask(
          who,
          `${TEACHERS_CLOUD_PATH_V1}?procura=1`,
          json({ at: mine(), text: 'prova', ...body }),
        )
      ).json()) as CloudFoundV1;
    const first = await search(IS.helena, { next: null });
    expect(first.found.map(({ item }) => item.name)).toEqual(['Provas', 'Prova do 7A.docx']);
    expect(await search(IS.paulo, { next: first.next })).toEqual(REFUSED);
    let { next } = first;
    const found: CloudFoundV1['found'][number][] = [];
    while (next) {
      const more = await search(IS.helena, { next });
      found.push(...more.found);
      next = more.next;
    }
    expect(found.map(({ item }) => item.name)).toEqual(['PROVA final.pdf']);
    const way = found[0]!.way.map(({ id }) => id);
    expect(names(await open(IS.helena, mine(...way)))).toEqual(['PROVA final.pdf']);
  });
});

describe('the panel of the Centro', () => {
  const folderOf = (value: CloudPanelV1, oid: string) =>
    value.teachers.find((one) => one.oid === oid)!;

  it('links by itself the folder called as one teacher, by the name or the account, and says so', async () => {
    await school.exec(`DELETE FROM gradebook.nuvem_professor;
      UPDATE gradebook.professor_conta SET nome='Juvenal Costa',email='ZÉCA@example.invalid' WHERE oid='${PAULA}'`);
    // Who coordinates has every one of them, and it is shared with nobody else yet.
    drive.things.get(at.helena)!.people = ['coordena@example.invalid'];
    const nick = drive.add(at.root, 'Zeca');
    const first = await panel();
    expect([HELENA, PAULO, PAULA].map((oid) => folderOf(first, oid).folder?.name)).toEqual([
      'HELENA',
      'PAULO',
      'Zeca',
    ]);
    expect(folderOf(first, PAULA)).toMatchObject({ by: null, suggested: null });
    expect(first.changes.filter(({ kind }) => kind === 'found')).toHaveLength(3);
    expect(first.changes.find(({ name }) => name === 'Zeca')).toMatchObject({
      by: 'Portal',
      oid: PAULA,
    });
    // It was not theirs: what the Secretaria does stays.
    await panel({ operation: 'link', oid: PAULA, folder: null });
    expect(folderOf(await panel(), PAULA)).toMatchObject({
      folder: null,
      suggested: { id: nick, isOnly: true },
    });
    expect(await open(IS.paula)).toEqual({ state: 'closed', reason: 'no-folder' });
    await panel({ operation: 'link-suggested', pairs: [{ oid: PAULA, folder: nick }] });
    expect(folderOf(await panel(), PAULA)).toMatchObject({
      folder: { name: 'Zeca' },
      by: 'Secretaria Inventada',
    });
  });

  it('opens the folder of a new teacher as soon as there is one', async () => {
    expect(await open(IS.paula)).toEqual({ state: 'closed', reason: 'no-folder' });
    const folder = drive.add(at.root, 'PAULA');
    drive.add(folder, 'Boas-vindas.txt', { bytes: text('oi') });
    expect(names(await open(IS.paula))).toEqual(['Boas-vindas.txt']);
    // Theirs by now, whatever it is called after.
    drive.things.get(folder)!.name = 'PAULO NUNES';
    expect(names(await open(IS.paula))).toEqual(['Boas-vindas.txt']);
    expect(folderOf(await panel(), PAULO).folder?.name).toBe('PAULO');
  });

  it('links nothing by itself to an account that is off or out of the group, nor without knowing', async () => {
    await school.exec('DELETE FROM gradebook.nuvem_professor');
    staff = [
      { id: HELENA, name: 'Helena Duarte', email: null, enabled: false },
      { id: PAULA, name: 'Paula Reis', email: null, enabled: true },
    ];
    const value = await panel();
    expect(value.teachers.map(({ folder }) => folder)).toEqual([null, null, null]);
    expect(folderOf(value, HELENA).suggested).toEqual({ id: at.helena, isOnly: true });
    staff = null;
    expect((await panel()).teachers.every(({ folder }) => folder === null)).toBe(true);
  });

  it('leaves to somebody the folder that may be of two, or the two that may be of one', async () => {
    await school.exec(`DELETE FROM gradebook.nuvem_professor;
      INSERT INTO gradebook.professor_conta(oid,nome,email,acesso) VALUES ('${ID(4)}','Helena Prado','hprado@example.invalid',true)`);
    staff!.push({ id: ID(4), name: 'Helena Prado', email: null, enabled: true });
    const other = drive.add(at.root, 'PAULO NUNES');
    const value = await panel();
    expect(value.teachers.every(({ folder }) => folder === null)).toBe(true);
    expect([HELENA, ID(4)].map((oid) => folderOf(value, oid).suggested)).toEqual([
      { id: at.helena, isOnly: false },
      { id: at.helena, isOnly: false },
    ]);
    expect(folderOf(value, PAULO).suggested).toMatchObject({ isOnly: false });
    expect(await open(IS.helena)).toEqual({ state: 'closed', reason: 'no-folder' });
    expect(await open(IS.paulo)).toEqual({ state: 'closed', reason: 'no-folder' });
    // With whom it is shared says which of the two.
    drive.things.get(at.helena)!.people = ['hprado@example.invalid', 'paulo@example.invalid'];
    drive.things.get(other)!.name = 'DIVERSOS';
    const clear = await panel();
    expect(folderOf(clear, ID(4)).suggested).toEqual({ id: at.helena, isOnly: true });
    expect(folderOf(clear, HELENA).suggested).toBeNull();
    expect(folderOf(clear, PAULO).folder?.name).toBe('PAULO');
    // Of a name in the middle, there is only a guess.
    await panel({ operation: 'link', oid: PAULO, folder: null });
    drive.things.get(at.paulo)!.name = 'NUNES';
    expect(folderOf(await panel(), PAULO).suggested).toEqual({ id: at.paulo, isOnly: true });
  });

  it('takes a folder from one teacher when it goes to another, with its bin', async () => {
    await change(IS.helena, { operation: 'drop', items: [mine(at.photo)] });
    await panel({ operation: 'link', oid: PAULA, folder: at.helena });
    expect(await open(IS.helena)).toEqual({ state: 'closed', reason: 'no-folder' });
    expect(names(await open(IS.paula))).toEqual(['Provas']);
    // Taken away by somebody, it does not come back by itself.
    drive.things.get(at.helena)!.people = ['helena@example.invalid'];
    await panel({ operation: 'link', oid: PAULA, folder: null });
    expect(folderOf(await panel(), HELENA).folder).toBeNull();
    for (const folder of [at.old, at.grades, at.tests, at.root])
      expect(await panel({ operation: 'link', oid: HELENA, folder })).toEqual(REFUSED);
  });

  it('gives a folder of the school to everybody, and never one that has those of the teachers', async () => {
    await panel({ operation: 'create', oid: PAULA, name: 'PAULA' });
    const models = drive.add(null, 'MODELOS');
    drive.add(models, 'Plano de aula.docx', { bytes: text('modelo') });
    const { school: given } = await panel({ operation: 'give', id: models });
    const from = given[0]!.id;
    expect(names(await open(IS.paula, { from, ids: [models] }))).toEqual(['Plano de aula.docx']);
    await change(IS.helena, { operation: 'drop', items: [mine(at.photo)] });
    const bin = [...drive.things.values()].find(
      ({ name }) => name === 'LIXEIRA DO PORTAL DO PROFESSOR',
    )!;
    for (const id of [at.root, at.helena, at.term, at.old, bin.id])
      expect(await panel({ operation: 'give', id })).toMatchObject({ reason: 'inside-itself' });
    await panel({ operation: 'take-back', id: from });
    expect(await open(IS.paula, { from, ids: [] })).toEqual(REFUSED);
  });

  it('never reaches the folders of the teachers by one shown to all, wherever it is put', async () => {
    const shown = drive.add(null, 'NUVEM');
    drive.add(shown, 'HELENA.txt', { bytes: text('x') });
    const from = (await panel({ operation: 'give', id: shown })).school[0]!.id;
    // The Secretaria moves it in there, in the OneDrive.
    drive.things.get(at.root)!.parent = shown;
    expect(names(await open(IS.paulo, { from, ids: [shown] }))).toEqual(['HELENA.txt']);
    for (const ids of [
      [shown, at.root],
      [shown, at.root, at.helena],
      [shown, at.root, at.helena, at.photo],
    ]) {
      expect(await open(IS.paulo, { from, ids })).toEqual(REFUSED);
      expect(await (await content(IS.paulo, { from, ids }, 'zip')).json()).toEqual(REFUSED);
    }
    const pack = await content(IS.paulo, { from, ids: [shown] }, 'zip');
    const inside = readZipPackageV1(new Uint8Array(await pack.arrayBuffer()));
    expect(zipEntryNamesV1(inside)).toEqual(['HELENA.txt']);
    const search = json({ at: { from, ids: [shown] }, text: 'helena', next: null });
    const found = await ask(IS.paulo, `${TEACHERS_CLOUD_PATH_V1}?procura=1`, search);
    expect(((await found.json()) as CloudFoundV1).found.map(({ item }) => item.name)).toEqual([
      'HELENA.txt',
    ]);
    // Each in their own goes on.
    expect(names(await open(IS.paulo))).toEqual(['Diário do Paulo.docx']);
  });

  it('lets go of the links when the folder of the teachers is another, but of those that are in it', async () => {
    const other = drive.add(null, 'PROFESSORES 2027');
    drive.things.get(at.paulo)!.parent = other;
    const helena = drive.add(other, 'HELENA');
    const value = await panel({ operation: 'root', id: other });
    expect(folderOf(value, PAULO).folder).toMatchObject({ id: at.paulo });
    // The new one is hers, and not the one she had.
    expect(folderOf(value, HELENA).folder).toMatchObject({ id: helena });
    expect(names(await open(IS.helena))).toEqual([]);
    expect(names(await open(IS.paulo))).toEqual(['Diário do Paulo.docx']);
  });

  it('asks again what every teacher sees when the folder of the teachers is another', async () => {
    const pedagogy = drive.add(null, 'PEDAGÓGICO');
    const inside = drive.add(pedagogy, 'PASTA NOVA DOS PROFESSORES');
    // Before that folder is chosen, nothing is given to everybody.
    await school.exec('UPDATE gradebook.painel_professores SET nuvem_pasta=NULL');
    expect(await panel({ operation: 'give', id: pedagogy })).toMatchObject({ reason: 'off' });
    await panel({ operation: 'root', id: at.root });
    expect((await panel({ operation: 'give', id: pedagogy })).school).toHaveLength(1);
    for (const id of [inside, pedagogy])
      expect(await panel({ operation: 'root', id })).toMatchObject({ reason: 'inside-itself' });
    expect((await panel()).root).toMatchObject({ id: at.root });
  });

  it('is only of the administration', async () => {
    for (const request of [undefined, { operation: 'settings', on: true } as const]) {
      const response = await ask(
        IS.helena,
        TEACHERS_CLOUD_PANEL_PATH_V1,
        request ? json(request) : {},
      );
      expect(response.status).toBe(403);
    }
  });
});

describe('what the OneDrive itself shares', () => {
  const shared = async (who: Who) =>
    (await (await ask(who, `${TEACHERS_CLOUD_PATH_V1}?enviados=1`)).json()) as CloudSharedV1;
  const seen = async (who: Who) => (await shared(who)).onDrive.items.map(({ name }) => name);
  const from = (...ids: string[]): CloudTrailV1 => ({ from: `onedrive.${ids[0]}`, ids });
  const withThem = (id: string, ...people: string[]) => {
    drive.things.get(id)!.people = people.map((name) => `${name}@example.invalid`);
  };
  let books: string;
  let chapter: string;
  beforeEach(async () => {
    books = drive.add(null, 'LIVROS');
    chapter = drive.add(books, 'Capítulo 1.pdf', { bytes: text('livro') });
    withThem(books, 'helena', 'de-fora');
    withThem(at.helena, 'helena');
    withThem(at.exam, 'helena', 'paulo');
    withThem(at.workbook, 'paulo');
    await panel({ operation: 'create', oid: PAULA, name: 'PAULA' });
    const answer = await panel({ operation: 'index' });
    expect(answer.index).toMatchObject({ shared: 4, next: null });
  });

  it('shows each teacher what is shared with their account, out of their own folder', async () => {
    expect(await seen(IS.helena)).toEqual(['LIVROS']);
    expect(await seen(IS.paulo)).toEqual(['Notas.xlsb', 'Prova do 7A.docx']);
    expect(await seen(IS.paula)).toEqual([]);
    const { onDrive } = await shared(IS.paulo);
    // It opens at Microsoft, with the account it is shared with.
    expect(onDrive.items.every(({ web }) => web !== null)).toBe(true);
    expect(onDrive.isCut).toBe(false);
    expect(names(await open(IS.helena, from(books)))).toEqual(['Capítulo 1.pdf']);
    expect(await (await content(IS.helena, from(books, chapter))).text()).toBe('livro');
  });

  it('opens nothing that is not shared with who asks, whatever is written down', async () => {
    for (const [who, id] of [
      [IS.paulo, books],
      [IS.helena, at.workbook],
      [IS.paula, at.exam],
      [IS.helena, at.root],
    ] as const)
      expect(await open(who, from(id))).toEqual(REFUSED);
    // Nor what is beside what is shared.
    expect(await open(IS.paulo, { from: `onedrive.${at.exam}`, ids: [at.term] })).toEqual(REFUSED);
    // Microsoft is asked at each request: no longer shared, it does not open, nor is it seen.
    withThem(books, 'de-fora');
    expect(await open(IS.helena, from(books))).toEqual(REFUSED);
    expect(await seen(IS.helena)).toEqual([]);
  });

  it('is only seen and copied: nothing in it changes by the portal', async () => {
    const page = from(books, chapter);
    for (const request of [
      { operation: 'rename', at: page, name: 'Outro.pdf' },
      { operation: 'drop', items: [page] },
      { operation: 'move', items: [page], into: mine() },
      { operation: 'folder', into: from(books), name: 'Nova' },
      { operation: 'send', at: page, to: [PAULO] },
    ] as const)
      expect(await change(IS.helena, request)).toEqual({ state: 'refused', reason: 'read-only' });
    const over = await put(IS.helena, `${queryOf(page)}&versao=v1`, text('x'));
    expect(await over.json()).toEqual({ state: 'refused', reason: 'read-only' });
    await change(IS.helena, { operation: 'copy', items: [page], into: mine() });
    expect(names(await open(IS.helena))).toContain('Capítulo 1.pdf');
  });

  it('leaves out what waits in a bin, and begins again when Microsoft lost the place', async () => {
    await change(IS.helena, { operation: 'drop', items: [mine(at.tests, at.term, at.exam)] });
    expect((await panel({ operation: 'index' })).index!.next).toBeNull();
    expect(await seen(IS.paulo)).toEqual(['Notas.xlsb']);
    const changes = vi.spyOn(drive, 'changes').mockResolvedValueOnce(null);
    expect((await panel({ operation: 'index' })).index).toMatchObject({ read: 0, next: 0 });
    // What is known is used until the new one ends.
    expect(await seen(IS.paulo)).toEqual(['Notas.xlsb']);
    await panel({ operation: 'index' });
    expect(changes.mock.calls.map(([place]) => place)).toEqual([expect.any(String), null]);
    expect(await seen(IS.paulo)).toEqual(['Notas.xlsb']);
  });

  it('reads everything again beside what is known, and lets go at the end of what is gone', async () => {
    const gone = drive.add(null, 'AVISOS');
    withThem(gone, 'helena');
    await panel({ operation: 'index' });
    expect(await seen(IS.helena)).toEqual(['AVISOS', 'LIVROS']);
    const whole = await drive.changes(null);
    drive.things.get(books)!.people = ['paula@example.invalid'];
    const [first, rest] = [whole!.items.slice(0, 3), whole!.items.slice(3)];
    const changes = vi.spyOn(drive, 'changes');
    changes.mockResolvedValueOnce({ items: first, next: 'https://daqui', isLast: false });
    changes.mockRejectedValueOnce(new GraphError(429, 'teste'));
    // Halfway, and left there.
    expect((await panel({ operation: 'index', again: true })).index!.next).toBeGreaterThan(50);
    const known = await school.query(
      'SELECT 1 FROM gradebook.nuvem_indice WHERE cardinality(contas)>0',
    );
    expect(known.rows.length).toBeGreaterThan(3);
    await school.exec('UPDATE gradebook.nuvem_leitura SET vez_ate=NULL');
    changes.mockResolvedValueOnce({
      items: rest.filter(({ id }) => id !== gone),
      next: 'https://fim',
      isLast: true,
    });
    expect((await panel({ operation: 'index' })).index!.next).toBeNull();
    expect(changes.mock.calls.map(([place]) => place)).toEqual([
      null,
      'https://daqui',
      'https://daqui',
    ]);
    expect(await seen(IS.helena)).toEqual([]);
    expect(await seen(IS.paula)).toEqual(['LIVROS']);
  });

  it('has one line for a folder, whatever in it is shared too, and asks nothing of a lot of those', async () => {
    withThem(chapter, 'helena');
    await panel({ operation: 'index' });
    expect(await seen(IS.helena)).toEqual(['LIVROS']);
    for (let index = 0; index < 601; index += 1)
      withThem(drive.add(books, `Página ${index}.jpg`, { bytes: text('x') }), 'helena');
    const answer = await panel({ operation: 'index' });
    expect(answer.index).toMatchObject({ shared: 4, next: null });
    expect(await seen(IS.helena)).toEqual(['LIVROS']);
  });

  it('has what is shared with the group of the teachers, and not with another', async () => {
    drive.things.get(books)!.people = [testEnv.GROUP_PROFESSOR_ID];
    drive.things.get(at.workbook)!.people = [testEnv.GROUP_ADMIN_ID];
    await panel({ operation: 'index' });
    for (const who of [IS.helena, IS.paula]) expect(await seen(who)).toEqual(['LIVROS']);
    expect(names(await open(IS.paula, from(books)))).toEqual(['Capítulo 1.pdf']);
    expect(await open(IS.paula, from(at.workbook))).toEqual(REFUSED);
  });

  it('asks some at a time, with a rest between them, and a longer one when it is too much', async () => {
    for (let index = 0; index < 40; index += 1)
      withThem(drive.add(null, `Livro ${index}`), 'paula');
    const asks = vi.spyOn(drive, 'sharedWith');
    const first = await panel({ operation: 'index' });
    expect(first.index!.next).toBeGreaterThan(10);
    // Of the folders of the teachers, as in any other look at the panel, and of thirty of the index.
    expect(asks.mock.calls.filter(([ids]) => ids.length === 30)).toHaveLength(1);
    // While it rests nobody goes on with it.
    const calls = vi.spyOn(drive, 'changes');
    await panel({ operation: 'index' });
    expect(calls).not.toHaveBeenCalled();
    const wake = () => school.exec('UPDATE gradebook.nuvem_leitura SET vez_ate=NULL');
    await wake();
    calls.mockRejectedValueOnce(new GraphError(429, 'teste'));
    expect((await panel({ operation: 'index' })).index!.next).toBeGreaterThan(50);
    await wake();
    expect((await panel({ operation: 'index' })).index!.next).toBeGreaterThan(10);
    // More than are shown are not left out in silence.
    await school.exec(
      `UPDATE gradebook.nuvem_indice SET contas='{paula@example.invalid}' WHERE partilhada`,
    );
    const { onDrive } = await shared(IS.paula);
    expect([onDrive.items.length > 20, onDrive.isCut]).toEqual([true, true]);
  });
});
