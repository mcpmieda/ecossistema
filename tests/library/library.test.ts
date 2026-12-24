import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  codeFromScan,
  codeNumber,
  codeSearch,
  coverCrop,
  isbnForms,
  LABEL_URL,
  labelNumbers,
  type ClassDetail,
  type ClassRow,
  type CopyDetail,
  type Lent,
  type OpenLoan,
  type Overview,
  type PeopleFound,
  type Question,
  type Reader,
  type ReaderDetail,
  type ReportRow,
  type SearchResult,
  type TitleDetail,
  type TitleRow,
} from '../../shared/library/library';
import type { Role } from '../../server/auth/roles';
import { createGradebookPostgresDatabaseV1 } from '../../server/gradebook/persistence/postgres/postgres-database-v1';
import { onRequest as onLabelPage } from '../../functions/l/[[path]]';
import { guardAdminOperationV1 } from '../../server/http/admin-rate-limit-v1';
import * as catalog from '../../server/library/catalog';
import * as circulation from '../../server/library/circulation';
import type { Db, Tx } from '../../server/library/db';
import { serveLibrary } from '../../server/library/http';
import { setCover } from '../../server/library/photos';
import { REPORT_NAMES } from '../../server/library/reports';
import type { RuntimeEnv } from '../../server/env';
import { adminSessionCookieV1, testEnv } from '../fixtures';

/** The PROFESSORES group as Entra gives it; null: it cannot be read; slow: it never answers. */
type Group = { id: string; name: string }[] | null | 'slow';
let professors: Group = [];
let groupReads = 0;
vi.mock('../../server/platform/groups/groups-graph-v1', () => ({
  graphGroupsPortV1: () => ({
    members: async () => {
      groupReads += 1;
      if (professors === 'slow') return new Promise(() => undefined);
      if (!professors) throw new Error('Entra away');
      return professors;
    },
  }),
}));

// Invented school: two classes of 2026, four students. No real data.
const UID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const GRADEBOOK = `
  CREATE SCHEMA gradebook;
  CREATE TABLE gradebook.student_identity (id uuid PRIMARY KEY);
  CREATE TABLE gradebook.turma (id int PRIMARY KEY, ano smallint, codigo text, nome text, etapa smallint, turno text);
  CREATE TABLE gradebook.aluno (id int PRIMARY KEY, ano smallint, nome text, student_uid uuid);
  CREATE TABLE gradebook.vinculo (ano smallint, turma_id int, numero smallint, aluno_id int, situacao smallint);
  INSERT INTO gradebook.turma VALUES (1, 2026, '6A', '6º ANO A', 6, 'M'), (2, 2026, '7A', '7º ANO A', 7, 'M'),
    (3, 2025, '9A', '9º ANO A', 9, 'M');
  INSERT INTO gradebook.student_identity VALUES ('${UID(1)}'), ('${UID(2)}'), ('${UID(3)}'), ('${UID(4)}'), ('${UID(5)}');
  INSERT INTO gradebook.aluno VALUES (1, 2026, 'ANA LIMA', '${UID(1)}'), (2, 2026, 'BRUNO COSTA', '${UID(2)}'),
    (3, 2026, 'CAIO DIAS', '${UID(3)}'), (4, 2025, 'DORA REIS', '${UID(4)}');
  -- Caio moved from 6A to 7A (6 = "foi para", 7 = "estava no"); Bruno was transferred; Dora finished in 2025.
  INSERT INTO gradebook.vinculo VALUES (2026, 2, 1, 1, NULL), (2026, 2, 2, 2, 4), (2026, 1, 1, 3, 6),
    (2026, 2, 3, 3, 7), (2025, 3, 1, 4, NULL);
`;

let pg: PGlite;
let server: PGLiteSocketServer;
let database: Awaited<ReturnType<typeof createGradebookPostgresDatabaseV1>>;
let env: RuntimeEnv;

beforeAll(async () => {
  pg = new PGlite();
  // No school calendar here: the Biblioteca never reads one.
  await pg.exec('CREATE ROLE gradebook_app; CREATE ROLE student_portal_app;');
  await pg.exec(GRADEBOOK);
  for (const file of [
    '0001_library_v1.sql',
    '0002_code_all_digits_v1.sql',
    '0003_photo_copy_v1.sql',
    '0004_grade_v1.sql',
    '0005_drop_genre_v1.sql',
    '0006_author_natural_order_v1.sql',
    '0007_label_printed_v1.sql',
    '0008_loan_indexes_v1.sql',
  ])
    await pg.exec(readFileSync(`migrations/library/${file}`, 'utf8'));
  // The site's own driver (postgres.js) over the wire: it encodes parameters and reads results
  // unlike PGlite's, and a book once failed to save only on the site because of that.
  const port = await new Promise<number>((resolve) => {
    const probe = createServer().listen(0, '127.0.0.1', () => {
      const { port: free } = probe.address() as AddressInfo;
      probe.close(() => resolve(free));
    });
  });
  server = new PGLiteSocketServer({ db: pg, port, host: '127.0.0.1' });
  await server.start();
  database = await createGradebookPostgresDatabaseV1(
    `postgres://postgres@127.0.0.1:${port}/postgres`,
    { maximumConnections: 1 },
  );
  env = {
    ...testEnv,
    GRADEBOOK_DATABASE: database,
    PHOTO_STORAGE_SERVICE_KEY: 'test-storage-key',
  } as unknown as RuntimeEnv;
});
afterAll(async () => {
  await database.close();
  await server.stop();
  await pg.close();
});

async function call(
  path: string,
  init: { method?: string; body?: unknown; bytes?: Uint8Array } = {},
  roles: Role[] = ['ADMINISTRADOR'],
): Promise<Response> {
  const cookie = await adminSessionCookieV1({
    oid: UID(9),
    name: 'Bibliotecária Teste',
    username: 'b@escola.example',
    roles,
  });
  return serveLibrary(
    new Request(`${testEnv.OFFICIAL_ORIGIN}/api/library/${path}`, {
      method: init.method ?? (init.body || init.bytes ? 'POST' : 'GET'),
      headers: {
        Origin: testEnv.OFFICIAL_ORIGIN,
        Cookie: cookie,
        'Content-Type': init.bytes ? 'image/webp' : 'application/json',
      },
      body:
        init.bytes?.slice() ?? (init.body === undefined ? undefined : JSON.stringify(init.body)),
    }),
    env,
  );
}
/** From now on the group is another one, with nothing kept from the reads of the last. */
function newGroup(group: Group) {
  professors = group;
  groupReads = 0;
  env = { ...env, GROUP_PROFESSOR_ID: crypto.randomUUID() } as RuntimeEnv;
}

const json = async <T = Record<string, unknown>>(
  response: Promise<Response>,
  status = 200,
): Promise<T> => {
  const answer = await response;
  const value = (await answer.json()) as T;
  expect(answer.status, JSON.stringify(value)).toBe(status);
  return value;
};
const refusal = async (response: Promise<Response>, status: number) =>
  (await json<{ message: string }>(response, status)).message;
const copyOf = (code: string) => json<CopyDetail>(call('copies/' + code));
const copyId = async (code: string) => (await copyOf(code)).id;
/** Lends to a student by the codes; `more`: the date, the note, the state, what was confirmed. */
const lend = (n: number, codes: string | string[], more: object = {}) =>
  call('lend', {
    body: { person: { type: 'student', id: UID(n) }, codes: [codes].flat(), ...more },
  });
/** What is asked before a delivery. */
const questions = async (response: Promise<Response>) =>
  (await json<{ questions: Question[] }>(response, 409)).questions;
const keys = (asked: Question[]) => asked.map((question) => question.key);
/** The loan a copy has now, and its return. */
const loanId = async (code: string) => (await copyOf(code)).holder!.loanId;
const giveBack = async (code: string, more: object = {}, status = 200) =>
  json<{ loanIds: number[] }>(
    call('return', { body: { loanIds: [await loanId(code)], ...more } }),
    status,
  );
const setStatus = async (codes: string[], status: string, loanIds?: number[]) =>
  (
    await json<{ changed: number }>(
      call('copies/status', {
        body: { copyIds: await Promise.all(codes.map(copyId)), status, loanIds },
      }),
    )
  ).changed;
const inDays = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const tomorrow = () => inDays(2);
const ordered = (numbers: number[]) => [...numbers].sort((a, b) => a - b);

const portOf = (tx: Tx): Tx => ({
  query: tx.query.bind(tx),
  executeNative: tx.executeNative.bind(tx),
});
/**
 * One connection only: what another person finished while the lock was awaited is done right after
 * the statement that asks for it.
 */
function whileWaiting(other: (db: Db) => Promise<unknown>): Db {
  let waiting = true;
  return {
    ...database,
    transaction: (run) =>
      database.transaction((tx) => {
        const port = portOf(tx);
        return run({
          ...port,
          executeNative: async (sql, values) => {
            const result = await tx.executeNative<never>(sql, values);
            if (waiting && sql.includes('FOR UPDATE')) {
              waiting = false;
              await other({ ...port, transaction: (next) => next(port) });
            }
            return result;
          },
        });
      }),
  };
}
/** How many statements an action sends to the database. */
async function statementsOf(action: (db: Db) => Promise<unknown>): Promise<number> {
  let sent = 0;
  const counted = (tx: Tx): Tx => ({
    ...portOf(tx),
    executeNative: (sql, values) => {
      sent += 1;
      return tx.executeNative(sql, values);
    },
  });
  await action({
    ...counted(database),
    transaction: (run) => database.transaction((tx) => run(counted(tx))),
  });
  return sent;
}

describe('códigos', () => {
  it('lê os números das etiquetas a imprimir: 5-6, 7, 9', () => {
    expect(labelNumbers('5-6,7,9')).toEqual([5, 6, 7, 9]);
    expect(labelNumbers(' 9 ; 5 - 7, 6 ')).toEqual([5, 6, 7, 9]);
    expect(labelNumbers('3 a 5 e')).toBeNull();
    expect(labelNumbers('3 até 5')).toEqual([3, 4, 5]);
    expect(labelNumbers('')).toBeNull();
    expect(labelNumbers('7-5')).toBeNull();
    expect(labelNumbers('0')).toBeNull();
    expect(labelNumbers('1-5000')).toBeNull();
    expect(codeNumber('MAT7-0042')).toBe(42);
    expect(codeNumber('LIT-00042')).toBe(42);
  });

  it('lê o código do QR da etiqueta e o código digitado curto', () => {
    expect(codeFromScan(LABEL_URL + 'MAT7-0042')).toBe('MAT7-0042');
    // A USB reader set to an American keyboard, on a Brazilian one.
    expect(codeFromScan('httpsÇ;;admin.escolaieda.com;l;MAT7-0042')).toBe('MAT7-0042');
    expect(codeFromScan('lit-00042')).toBe('LIT-00042');
    expect(codeFromScan('lit6')).toBe('LIT-00006');
    expect(codeFromScan(' mat742 ')).toBe('MAT7-0042');
    expect(codeFromScan('mat7-42')).toBe('MAT7-0042');
    expect(codeFromScan('MAT7-10000')).toBe('MAT7-10000');
    expect(codeFromScan('mat7')).toBeNull();
    expect(codeFromScan('https://example.com/qualquer')).toBeNull();
    expect(codeSearch('mat7')).toEqual({ code: null, prefix: 'MAT7', letters: 'MAT', seq: null });
    expect(codeSearch('mat42')).toEqual({
      code: 'MAT4-0002',
      prefix: null,
      letters: 'MAT',
      seq: 42,
    });
    expect(codeSearch('42')).toEqual({ code: null, prefix: null, letters: '', seq: 42 });
    expect(codeSearch('pequeno')).toBeNull();
  });
});

describe('Biblioteca', () => {
  it('o corte da capa é 3×4 e fica dentro da foto, também girada', () => {
    // A photo lying down: the most that fits, in the middle.
    expect(coverCrop({ width: 4000, height: 3000 }, { x: 0.5, y: 0.5, zoom: 1, angle: 0 })).toEqual(
      { x: 0, y: 0, width: 2250, height: 3000, travelX: 1750, travelY: 0 },
    );
    // Standing, zoomed twice, at the bottom right corner.
    expect(coverCrop({ width: 3000, height: 4000 }, { x: 1, y: 1, zoom: 2, angle: 0 })).toEqual({
      x: 750,
      y: 1000,
      width: 1500,
      height: 2000,
      travelX: 1500,
      travelY: 2000,
    });
    // The photo lying down, turned to stand: all of it.
    const standing = coverCrop({ width: 4000, height: 3000 }, { x: 0, y: 1, zoom: 1, angle: -90 });
    expect(standing.width).toBeCloseTo(3000);
    expect(standing.height).toBeCloseTo(4000);
    expect(standing.x).toBeCloseTo(0);
    expect(standing.y).toBeCloseTo(0);
    // Any turn, zoom and place: the cover's corners stay in the photo.
    const size = { width: 4000, height: 3000 };
    for (const angle of [-170, -33, 12, 45, 101])
      for (const zoom of [1, 2.5])
        for (const [x, y] of [
          [0, 0],
          [1, 0],
          [0.3, 1],
        ] as const) {
          const crop = coverCrop(size, { x, y, zoom, angle });
          const turn = (angle * Math.PI) / 180;
          for (const [u, v] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ] as const) {
            // A corner on the screen, back along the photo's sides.
            const [dx, dy] = [(u * crop.width) / 2, (v * crop.height) / 2];
            const px = crop.x + dx * Math.cos(turn) + dy * Math.sin(turn);
            const py = crop.y - dx * Math.sin(turn) + dy * Math.cos(turn);
            expect(Math.abs(px)).toBeLessThanOrEqual(size.width / 2 + 1e-6);
            expect(Math.abs(py)).toBeLessThanOrEqual(size.height / 2 + 1e-6);
          }
        }
  });

  it('recusa quem não tem a área', async () => {
    expect((await call('overview', {}, ['PROFESSOR'])).status).toBe(403);
  });

  it('cadastra, empresta, devolve e entrega pela turma', async () => {
    await json(call('lists/subjects', { body: { name: 'Matemática', code: 'mat' } }));
    await json(call('lists/subjects', { body: { name: 'Literatura', code: 'LIT' } }), 400);
    const { subjects } = await json<{ subjects: { id: number }[] }>(call('lists'));
    const lit = await json<{ id: number }>(
      call('titles', {
        body: {
          kind: 'lit',
          name: 'o pequeno príncipe',
          authors: ['saint-exupéry'],
          quantity: 3,
          conditions: { ruim: 1 },
        },
      }),
    );
    await json(
      call('titles', {
        body: {
          kind: 'did',
          name: 'Matemática 7º ano',
          subjectId: subjects[0]!.id,
          grade: 7,
          cycleStart: 2026,
          cycleEnd: 2029,
          quantity: 2,
        },
      }),
    );
    const title = await json<{
      name: string;
      authors: string[];
      copyList: { code: string; condition: string }[];
    }>(call(`titles/${lit.id}`));
    expect(title.name).toBe('O PEQUENO PRÍNCIPE');
    expect(title.authors).toEqual(['SAINT-EXUPÉRY']);
    expect(title.copyList.map((copy) => [copy.code, copy.condition])).toEqual([
      ['LIT-00001', 'ruim'],
      ['LIT-00002', 'bom'],
      ['LIT-00003', 'bom'],
    ]);
    for (const q of ['mat7', 'mat71']) {
      const found = await json<{ titles: { name: string }[] }>(call('search?q=' + q));
      expect(found.titles.map((item) => item.name)).toEqual(['MATEMÁTICA 7º ANO']);
    }
    expect((await json<{ code: string }>(call('copies/lit2'))).code).toBe('LIT-00002');
    expect((await json<{ message: string }>(call('copies/xyz'), 404)).message).toContain('XYZ');

    await json(lend(1, 'LIT-00002', { dueOn: tomorrow() }));
    const busy = await questions(lend(2, 'LIT-00002', { dueOn: tomorrow() }));
    expect(busy.map((question) => question.name)).toEqual(['ANA LIMA (7º ANO A)']);
    await json(lend(2, 'LIT-00002', { dueOn: tomorrow(), confirmed: keys(busy) }));

    // Bruno (transferred) returns it worse: a sentence is required.
    await giveBack('LIT-00002', { condition: 'ruim' }, 400);
    await giveBack('LIT-00002', { condition: 'ruim', note: 'capa rasgada' });
    const back = await json<{
      status: string;
      condition: string;
      history: { name: string; note: string }[];
    }>(call('copies/LIT-00002'));
    expect([back.status, back.condition, back.history[0]!.name, back.history[0]!.note]).toEqual([
      'disponivel',
      'ruim',
      'BRUNO COSTA (7º ANO A)',
      'capa rasgada',
    ]);

    const classes = await json<{ id: number; name: string }[]>(call('classes'));
    const seventh = classes.find((item) => item.name === '7º ANO A')!;
    const before = await json<{
      kit: { subject: string }[];
      students: { name: string; left: boolean }[];
    }>(call(`classes/${seventh.id}`));
    expect(before.kit.map((item) => item.subject)).toEqual(['MAT']);
    expect(before.students.map((item) => [item.name, item.left])).toEqual([
      ['ANA LIMA', false],
      ['BRUNO COSTA', true],
      ['CAIO DIAS', false],
    ]);
    await json(lend(2, 'MAT7-0001'));
    const after = await json<{ students: { books: { code: string }[] }[] }>(
      call(`classes/${seventh.id}`),
    );
    expect(after.students[1]!.books.map((item) => item.code)).toEqual(['MAT7-0001']);

    const overview = await json<{ away: { name: string; books: string[] }[] }>(call('overview'));
    expect(overview.away).toEqual([
      expect.objectContaining({ name: 'BRUNO COSTA', books: ['MAT7-0001 · MATEMÁTICA 7º ANO'] }),
    ]);
  });

  it('"encontrado" não encerra um empréstimo comum', async () => {
    await json(lend(1, 'LIT-00001', { dueOn: tomorrow() }));
    expect(await setStatus(['LIT-00001'], 'found')).toBe(0);
    expect((await copyOf('LIT-00001')).status).toBe('emprestado');
    await giveBack('LIT-00001');
  });

  it('um local não fica dentro de outro que está dentro dele', async () => {
    const places = async () =>
      (await json<{ places: { id: number; name: string }[] }>(call('lists'))).places;
    await json(call('lists/places', { body: { name: 'Sala' } }));
    const room = (await places()).find((place) => place.name === 'SALA')!;
    await json(call('lists/places', { body: { name: 'Estante', parentId: room.id } }));
    const shelf = (await places()).find((place) => place.name === 'SALA > ESTANTE')!;
    const moved = { method: 'PUT', body: { name: 'Sala', parentId: shelf.id } };
    await json(call(`lists/places/${room.id}`, moved), 400);
    await json(
      call(`lists/places/${room.id}`, { ...moved, body: { name: 'Sala', parentId: room.id } }),
      400,
    );
    await json(call('lists/places', { body: { name: 'Sala > Estante 2' } }), 400);
    // Each place right after the one it is in, whatever the names around it.
    await json(call('lists/places', { body: { name: 'Sala 2' } }));
    const other = (await places()).find((place) => place.name === 'SALA 2')!;
    await json(call('lists/places', { body: { name: 'Estante', parentId: other.id } }));
    expect(
      (await places()).map((place) => place.name).filter((name) => name.startsWith('SALA')),
    ).toEqual(['SALA', 'SALA > ESTANTE', 'SALA 2', 'SALA 2 > ESTANTE']);
  });

  it('pergunta o estado ao emprestar; ao mesmo leitor de novo, vale o prazo novo e ficam as anotações', async () => {
    await json(lend(1, 'MAT7-0002', { condition: 'bom' }));
    expect((await copyOf('MAT7-0002')).condition).toBe('bom');
    await giveBack('MAT7-0002');

    await json(lend(1, 'LIT-00001', { dueOn: tomorrow(), note: 'capa solta' }));
    const loan = await loanId('LIT-00001');
    // The same request sent again, as after a lost connection, writes nothing twice.
    for (let time = 0; time < 2; time += 1) {
      const again = lend(1, 'LIT-00001', { dueOn: inDays(9), note: 'sem a folha 3' });
      expect((await json<{ loans: Lent[] }>(again)).loans.map((item) => item.loanId)).toEqual([
        loan,
      ]);
    }
    expect((await copyOf('LIT-00001')).holder!.dueOn).toBe(inDays(9));
    await giveBack('LIT-00001', { condition: 'ruim', note: 'molhou' });
    expect((await copyOf('LIT-00001')).history[0]!.note).toBe(
      'capa solta · sem a folha 3 · molhou',
    );
  });

  describe('o livro que foi para outro aluno enquanto a tela estava parada', () => {
    const CODE = 'MAT7-0002';
    const [caio, ana] = [3, 1];
    /** The copy, who has it now, and who had it before with the state it came back in. */
    const now = async () => {
      const { status, condition, holder, history } = await copyOf(CODE);
      return [status, condition, holder?.name, history[0]!.name, history[0]!.condition];
    };
    const withAna = ['emprestado', 'bom', 'ANA LIMA', 'CAIO DIAS (7º ANO A)', null];

    it('devolver o empréstimo antigo não mexe no novo', async () => {
      await json(lend(caio, CODE));
      const old = await loanId(CODE);
      await json(lend(ana, CODE, { confirmed: [`holder:${old}`] }));
      const late = (body: object) => json<{ loanIds: number[] }>(call('return', { body }));
      expect(await late({ loanIds: [old], condition: 'ruim' })).toEqual({ loanIds: [] });
      expect(await now()).toEqual(withAna);
      // Of several, only the ones still open end.
      const open = await loanId(CODE);
      expect(await late({ loanIds: [old, open] })).toEqual({ loanIds: [open] });
      expect(await now()).toEqual(['disponivel', 'bom', undefined, 'ANA LIMA (7º ANO A)', 'bom']);
    });

    it('nem quando a devolução esperou a entrega nova terminar', async () => {
      await json(lend(caio, CODE));
      const old = await loanId(CODE);
      const awaited = whileWaiting((db) =>
        circulation.lend(
          db,
          { codes: [CODE], confirmed: [`holder:${old}`] },
          { person: { type: 'student', id: UID(ana) }, name: 'ANA LIMA', grade: 7 },
          'OUTRA PESSOA',
        ),
      );
      expect(await circulation.giveBack(awaited, { loanIds: [old] }, 'TESTE')).toEqual({
        loanIds: [],
      });
      expect(await now()).toEqual(withAna);
      await giveBack(CODE);
    });
  });

  it('não apaga o que está com alguém; perdido e encontrado', async () => {
    const titles = await json<{ id: number }[]>(call('titles?kind=did'));
    await json(call('titles/delete', { body: { titleIds: [titles[0]!.id] } }), 409);
    expect(await setStatus(['MAT7-0001'], 'perdido')).toBe(1);
    const reader = await json<{ open: { status: string }[] }>(call(`people/student/${UID(2)}`));
    expect(reader.open.map((row) => row.status)).toEqual(['perdido']);
    // The class return does not free a lost book: it leaves only as found or replaced.
    expect(await giveBack('MAT7-0001')).toEqual({ loanIds: [] });
    expect((await copyOf('MAT7-0001')).status).toBe('perdido');
    expect(await setStatus(['MAT7-0001'], 'found')).toBe(1);
    expect((await copyOf('MAT7-0001')).holder).toBeNull();
  });

  it('exclui empréstimo lançado por engano sem deixar registro', async () => {
    const { loans } = await json<{ loans: Lent[] }>(lend(1, 'LIT-00003', { dueOn: tomorrow() }));
    const loan = loans[0]!.loanId;
    expect(await json(call(`loans/${loan}`, { method: 'DELETE' }))).toEqual({ reopened: false });
    // Sent again, or already returned: only an open loan goes.
    await json(call(`loans/${loan}`, { method: 'DELETE' }), 409);
    const copy = await copyOf('LIT-00003');
    expect([copy.status, copy.history]).toEqual(['disponivel', []]);
  });

  it('inventário marca como SUMIU só o que está livre e foi escolhido', async () => {
    const [first, second] = [await copyId('LIT-00001'), await copyId('LIT-00002')];
    await json(
      call('inventory', {
        body: { found: [{ id: second, condition: 'regular' }], missing: [first] },
      }),
    );
    expect((await json<{ status: string }>(call('copies/LIT-00001'))).status).toBe('sumiu');
    expect((await json<{ condition: string }>(call('copies/LIT-00002'))).condition).toBe('regular');
  });

  it('passa pela cota do Centro, menos as fotos', async () => {
    const asked: string[] = [];
    const env = {
      ...testEnv,
      PORTAL_SERVICE: {
        limitOperation: async (_: unknown, operation: string) => (asked.push(operation), null),
      },
    };
    const cookie = await adminSessionCookieV1({
      oid: UID(9),
      name: 'Teste',
      username: 't@escola.example',
      roles: ['ADMINISTRADOR'],
    });
    const guard = (path: string, method = 'GET') =>
      guardAdminOperationV1(
        new Request(`${testEnv.OFFICIAL_ORIGIN}/api/library/${path}`, {
          method,
          headers: { Origin: testEnv.OFFICIAL_ORIGIN, Cookie: cookie },
        }),
        env,
      );
    expect(await guard('copies/MAT7-0042')).toBeNull();
    expect(await guard('loans/3', 'DELETE')).toBeNull();
    expect(await guard('photos/3')).toBeNull();
    expect(asked).toEqual(['read', 'write']);
  });

  it('avisa livro repetido e cadastra se confirmar', async () => {
    const book = { kind: 'lit', name: 'O Pequeno Principe' };
    const warned = await json<{ similar: string[] }>(call('titles', { body: book }), 409);
    expect(warned.similar).toEqual(['O PEQUENO PRÍNCIPE']);
    await json(call('titles', { body: { ...book, confirmed: true } }));
  });

  it('só empresta a aluno que está na Relação', async () => {
    await json(lend(5, 'LIT-00003', { dueOn: tomorrow() }), 404);
  });

  it('a ficha do aluno traz a foto pela linha da Relação do ano mais recente', async () => {
    const reader = await json<{ photo: unknown }>(call(`people/student/${UID(4)}`));
    expect(reader.photo).toEqual({ year: 2025, studentId: 4 });
  });

  it('devolução sem estado guarda o estado que o livro tinha', async () => {
    await json(lend(1, 'LIT-00003', { dueOn: tomorrow() }));
    await giveBack('LIT-00003');
    const copy = await json<{ history: { condition: string }[] }>(call('copies/LIT-00003'));
    expect(copy.history[0]!.condition).toBe('bom');
  });

  it('o código guarda todos os números depois do nº 9999', async () => {
    await database.executeNative(
      "UPDATE library.counter SET last = 9999 WHERE prefix = 'MAT7'",
      [],
    );
    const [book] = await json<{ id: number; copies: number }[]>(call('titles?kind=did'));
    const total = book!.copies + 1;
    // The number typed is the total: saved twice, it still creates one copy.
    const made = [];
    for (let time = 0; time < 2; time += 1)
      made.push(
        await json<{ codes: string[] }>(call(`titles/${book!.id}/copies`, { body: { total } })),
      );
    // The codes of the copies just made come back, for their labels; saved again, none.
    expect(made.map((answer) => answer.codes)).toEqual([['MAT7-10000'], []]);
    expect((await json<{ code: string }>(call('copies/MAT7-10000'))).code).toBe('MAT7-10000');
    await json(call('copies/MAT7-10001'), 404);
    await json(call(`titles/${book!.id}/copies`, { body: { total: total - 1 } }), 409);
  });

  it('a página do QR é pública e igual para todos os livros', async () => {
    const page = await onLabelPage({} as Parameters<typeof onLabelPage>[0]);
    expect(page.status).toBe(200);
    expect(await page.text()).toContain('Este livro pertence à Escola Iêda');
    expect(codeFromScan('https://admin.escolaieda.com/l/MAT7-0042')).toBe('MAT7-0042');
  });

  it('todos os relatórios respondem', async () => {
    for (const name of REPORT_NAMES)
      await json(call(`reports/${name}?from=2026-01-01&to=2026-12-31`));
  });

  it('a capa vem só pelo ISBN, da mesma edição; sem ela, nada de capa de outra edição', async () => {
    const asked: string[] = [];
    const web = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input instanceof Request ? input.url : input);
      asked.push(url);
      if (url.startsWith('https://brasilapi.com.br/'))
        return Response.json({
          title: 'GEOGRAFIA DE DONA BENTA',
          authors: ['LOBATO, MONTEIRO', 'TRADUTOR'],
          publisher: 'Editora Brasiliense',
          cover_url: null,
        });
      return new Response(null, { status: 404 });
    });
    try {
      const book = await json<{ authors: string[]; cover: string | null }>(
        call('isbn/9788511190083'),
      );
      expect(book.authors).toEqual(['MONTEIRO LOBATO']);
      expect(book.cover).toBeNull();
      expect(asked.some((url) => url.includes('/b/isbn/9788511190083-'))).toBe(true);
      expect(asked.some((url) => url.includes('search.json'))).toBe(false);
    } finally {
      web.mockRestore();
    }
  });

  it('"Buscar capa" acha pelo ISBN e pede o ISBN', async () => {
    const web = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = new URL(String(input instanceof Request ? input.url : input));
      if (url.pathname === '/b/isbn/9788535914849-L.jpg')
        return new Response(new Uint8Array([1, 2, 3]), {
          headers: { 'Content-Type': 'image/png' },
        });
      return new Response(null, { status: 404 });
    });
    try {
      const cover = (search: string) => json<{ cover: string }>(call('cover?' + search));
      expect((await cover('isbn=9788535914849')).cover).toBe('data:image/png;base64,AQID');
      await json(call('cover?isbn=9788511190083'), 404);
      await json(call('cover?title=REINA%C3%87%C3%95ES%20DE%20NARIZINHO'), 400);
    } finally {
      web.mockRestore();
    }
  });

  it('séries de 6º a 9º ano, com cadastro; a que tem livro não sai', async () => {
    const grades = async () => (await json<{ grades: number[] }>(call('lists'))).grades;
    expect(await grades()).toEqual([6, 7, 8, 9]);
    await json(call('lists/grades', { body: { number: 5 } }));
    await json(call('lists/grades', { body: { number: 13 } }), 400);
    expect(await grades()).toEqual([5, 6, 7, 8, 9]);
    await json(call('lists/grades/5', { method: 'DELETE' }));
    // A textbook of the 7º ano exists.
    await json(call('lists/grades/7', { method: 'DELETE' }), 409);
    expect(await grades()).toEqual([6, 7, 8, 9]);
    // The same for a subject a textbook uses.
    const { subjects } = await json<{ subjects: { id: number }[] }>(call('lists'));
    await json(call(`lists/subjects/${subjects[0]!.id}`, { method: 'DELETE' }), 409);
  });

  it('a foto do estado fica no exemplar, com o dia, e sai com ele', async () => {
    const storage = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 200 }));
    try {
      const book = await json<{ id: number }>(
        call('titles', {
          body: { kind: 'lit', name: 'Estado de teste', authors: [], quantity: 2 },
        }),
      );
      const { copyList } = await json<{ copyList: { id: number; code: string }[] }>(
        call(`titles/${book.id}`),
      );
      const [first, second] = copyList;
      const webp = new TextEncoder().encode('RIFF0000WEBPVP8 ');
      const photo = await json<{ id: number }>(
        call(`photos?title=${book.id}&copy=${second!.id}`, { bytes: webp }),
      );
      // A copy of another book is refused.
      await json(call(`photos?title=${book.id}&copy=999999`, { bytes: webp }), 404);
      const copy = await json<{ photos: { id: number; fromReturn: boolean; takenOn: string }[] }>(
        call(`copies/${second!.code}`),
      );
      expect(copy.photos).toEqual([
        { id: photo.id, fromReturn: false, takenOn: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/u) },
      ]);
      expect((await json<{ photos: unknown[] }>(call(`copies/${first!.code}`))).photos).toEqual([]);
      const title = await json<{ photos: unknown[] }>(call(`titles/${book.id}`));
      expect(title.photos).toEqual([
        { id: photo.id, cover: false, fromReturn: false, code: second!.code },
      ]);
      storage.mockClear();
      await json(call('copies/delete', { body: { copyIds: [second!.id] } }));
      // The file goes too.
      expect(storage).toHaveBeenCalledWith(
        expect.stringContaining('/library-photos'),
        expect.objectContaining({ method: 'DELETE' }),
      );
      await json(call(`titles/delete`, { body: { titleIds: [book.id] } }));
    } finally {
      storage.mockRestore();
    }
  });

  it('a foto enviada como capa fica como capa', async () => {
    const storage = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 200 }));
    try {
      const book = await json<{ id: number }>(
        call('titles', { body: { kind: 'lit', name: 'Capa de teste', authors: [], quantity: 1 } }),
      );
      const webp = new TextEncoder().encode('RIFF0000WEBPVP8 ');
      const photo = await json<{ id: number }>(
        call(`photos?title=${book.id}&cover=1`, { bytes: webp }),
      );
      const title = await json<TitleDetail>(call(`titles/${book.id}`));
      expect(title.photos).toEqual([{ id: photo.id, cover: true, fromReturn: false, code: null }]);
      expect((await copyOf(title.copyList[0]!.code)).title).toEqual({
        id: book.id,
        kind: 'lit',
        name: 'CAPA DE TESTE',
        subject: null,
        grade: null,
        coverId: photo.id,
      });
      await json(call(`titles/delete`, { body: { titleIds: [book.id] } }));
    } finally {
      storage.mockRestore();
    }
  });

  it('o autor fica na ordem normal (MONTEIRO LOBATO)', async () => {
    const book = await json<{ id: number }>(
      call('titles', {
        body: { kind: 'lit', name: 'Ordem do autor', authors: ['lobato, monteiro'], quantity: 1 },
      }),
    );
    const title = await json<{ authors: string[] }>(call(`titles/${book.id}`));
    expect(title.authors).toEqual(['MONTEIRO LOBATO']);
    await json(call('titles/delete', { body: { titleIds: [book.id] } }));
  });

  it('a turma diz o ano e a linha de cada aluno, para a foto', async () => {
    const turma = await json<ClassDetail>(call('classes/2'));
    expect(turma.year).toBe(2026);
    expect(turma.students.map((student) => [student.number, student.photo])).toEqual([
      [1, { year: 2026, studentId: 1 }],
      [2, { year: 2026, studentId: 2 }],
      [3, { year: 2026, studentId: 3 }],
    ]);
  });

  it('a matéria cadastrada na hora volta com o número, para já ficar escolhida', async () => {
    const { id } = await json<{ id: number }>(
      call('lists/subjects', { body: { name: 'ROBÓTICA', code: 'rob' } }),
    );
    const { subjects } = await json<{ subjects: { id: number; code?: string }[] }>(call('lists'));
    expect(subjects.find((item) => item.id === id)?.code).toBe('ROB');
  });

  type LabelCopy = { id: number; code: string; labelPrinted: boolean };
  const labelBook = async (name: string) => {
    const book = await json<{ id: number }>(
      call('titles', { body: { kind: 'lit', name, authors: [], quantity: 3 } }),
    );
    const copies = async () =>
      (await json<{ copyList: LabelCopy[] }>(call(`titles/${book.id}`))).copyList;
    return { id: book.id, copies };
  };

  it('a etiqueta impressa fica no exemplar; o chip marca e desmarca', async () => {
    const book = await labelBook('Etiqueta marcada');
    const printed = async () => (await book.copies()).map((copy) => copy.labelPrinted);
    const [first, second, third] = await book.copies();
    // A new copy starts without a label.
    expect(await printed()).toEqual([false, false, false]);
    await json(
      call('copies/labels', { body: { copyIds: [first!.id, second!.id], printed: true } }),
    );
    expect(await printed()).toEqual([true, true, false]);
    await json(call('copies/labels', { body: { copyIds: [second!.id], printed: false } }));
    expect(await printed()).toEqual([true, false, false]);
    // The copy's own record says it too.
    const copy = await json<{ labelPrinted: boolean }>(call(`copies/${first!.code}`));
    expect(copy.labelPrinted).toBe(true);
    await json(call('copies/labels', { body: { copyIds: [], printed: true } }), 400);
    await json(call('copies/labels', { body: { copyIds: [third!.id] } }), 400);
    await json(call('titles/delete', { body: { titleIds: [book.id] } }));
  });

  it('as etiquetas novas trazem só as que faltam; o Início conta os exemplares sem etiqueta', async () => {
    const missing = async () => (await json<Overview>(call('overview'))).lit.noLabel;
    const before = await missing();
    const book = await labelBook('Etiquetas novas');
    const [first, second, third] = await book.copies();
    expect(await missing()).toBe(before + 3);
    await json(call('copies/labels', { body: { copyIds: [first!.id], printed: true } }));
    const labels = async () =>
      (await json<{ codes: string[] }>(call('labels', { body: { titleIds: [book.id] } }))).codes;
    expect(await labels()).toEqual([second!.code, third!.code]);
    expect(await missing()).toBe(before + 2);
    // Neither lost with a reader nor missing from the shelf has where to stick one.
    await json(lend(1, third!.code, { dueOn: '2099-12-31' }));
    for (const [code, status] of [
      [third!.code, 'perdido'],
      [second!.code, 'sumiu'],
    ] as const) {
      expect(await labels()).toContain(code);
      expect(await setStatus([code], status)).toBe(1);
      expect(await labels()).not.toContain(code);
    }
    expect(await missing()).toBe(before);
    expect((await json<TitleDetail>(call(`titles/${book.id}`))).unlabeled).toBe(0);
    await setStatus([third!.code], 'found');
    await json(call('titles/delete', { body: { titleIds: [book.id] } }));
    expect(await missing()).toBe(before);
  });

  describe('com livros próprios de cada teste', () => {
    let subjectId: number;
    let made: number[] = [];
    /** A book registered for the test, with its copies' codes. */
    const book = async (more: object = {}) => {
      const body = { kind: 'lit', name: 'Livro inventado', confirmed: true, ...more };
      const { id } = await json<{ id: number }>(call('titles', { body }));
      made.push(id);
      return { id, codes: (await titleOf(id)).copyList.map((copy) => copy.code) };
    };
    const titleOf = (id: number) => json<TitleDetail>(call(`titles/${id}`));
    const textbook = (grade: number, cycleStart: number, cycleEnd: number, more: object = {}) =>
      book({
        kind: 'did',
        name: `Ciências ${grade}º ano`,
        subjectId,
        grade,
        cycleStart,
        cycleEnd,
        ...more,
      });
    const due = { dueOn: tomorrow() };

    beforeAll(async () => {
      const body = { name: 'Ciências', code: 'cie' };
      subjectId = (await json<{ id: number }>(call('lists/subjects', { body }))).id;
    });
    // The books go with their loans: every test starts with nothing out.
    afterEach(async () => {
      await pg.query('DELETE FROM library.title WHERE id = ANY($1)', [made]);
      made = [];
    });

    describe('matéria ou série cadastrada errada', () => {
      const correct = (id: number, grade: number, status = 200) =>
        json<{ message?: string }>(
          call(`titles/${id}`, {
            method: 'PUT',
            body: {
              kind: 'did',
              name: `Ciências ${grade}º ano`,
              subjectId,
              grade,
              cycleStart: 2026,
              cycleEnd: 2029,
            },
          }),
          status,
        );

      it('sem etiqueta nem empréstimo, cada exemplar ganha um código novo, que ninguém usou', async () => {
        const right = await textbook(8, 2026, 2029, { quantity: 2 });
        const wrong = await textbook(9, 2026, 2029, { quantity: 3 });
        await correct(wrong.id, 8);
        const { grade, copyList } = await titleOf(wrong.id);
        const last = Number(right.codes.at(-1)!.split('-')[1]);
        expect(grade).toBe(8);
        expect(copyList.map((copy) => copy.code)).toEqual(
          [1, 2, 3].map((n) => `CIE8-${String(last + n).padStart(4, '0')}`),
        );
        // The old codes are not given again.
        const next = await textbook(9, 2026, 2029);
        expect(wrong.codes).not.toContain(next.codes[0]);
      });

      it('com uma etiqueta impressa, ou um exemplar que já saiu, não muda nada', async () => {
        const labelled = await textbook(8, 2026, 2029, { quantity: 2 });
        const [copy] = (await titleOf(labelled.id)).copyList;
        await json(call('copies/labels', { body: { copyIds: [copy!.id], printed: true } }));
        const lent = await textbook(7, 2026, 2029);
        await json(lend(1, lent.codes[0]!));
        await giveBack(lent.codes[0]!, { condition: 'bom' });
        for (const [title, grade] of [
          [labelled, 9],
          [lent, 9],
        ] as const) {
          expect((await correct(title.id, grade, 409)).message).toContain('não mudam mais');
          expect((await titleOf(title.id)).copyList.map((item) => item.code)).toEqual(title.codes);
        }
      });
    });

    describe('entrega', () => {
      it('pergunta tudo de uma vez e só entrega com cada resposta', async () => {
        const [sixth] = (await textbook(6, 2026, 2029)).codes;
        const [old] = (await textbook(7, 2022, 2025)).codes;
        const [hers, mine] = (await textbook(7, 2026, 2029, { quantity: 2 })).codes;
        await json(lend(1, hers!));
        const holder = await loanId(hers!);
        const codes = [sixth!, old!, hers!, mine!];
        const asked = await questions(lend(3, codes));
        expect(asked).toEqual([
          {
            key: `grade:${sixth}`,
            title: `${sixth} é do 6º ano`,
            name: null,
            detail: 'CAIO DIAS está no 7º ano.',
          },
          {
            key: `cycle:${old}`,
            title: `${old} é do ciclo 2022–2025`,
            name: null,
            detail: 'O ciclo não é o de 2026.',
          },
          {
            key: `holder:${holder}`,
            title: 'Este livro ainda está com outra pessoa',
            name: 'ANA LIMA (7º ANO A)',
            detail: `${hers}: marcar como devolvido e entregar para o novo leitor?`,
          },
          // The two copies of one book asked for together.
          {
            key: `same:${mine}`,
            title: 'CAIO DIAS já tem este livro',
            name: null,
            detail: hers,
          },
        ]);
        // One answer missing: only it is asked, and nothing went out.
        const [, ...rest] = keys(asked);
        expect(keys(await questions(lend(3, codes, { confirmed: rest })))).toEqual([
          `grade:${sixth}`,
        ]);
        expect((await copyOf(old!)).status).toBe('disponivel');
        const { loans } = await json<{ loans: Lent[] }>(lend(3, codes, { confirmed: keys(asked) }));
        expect(loans.map((loan) => [loan.code, loan.titleId])).toEqual(
          await Promise.all(codes.map(async (code) => [code, (await copyOf(code)).title.id])),
        );
        expect(await Promise.all(codes.map(loanId))).toEqual(loans.map((loan) => loan.loanId));
        expect((await copyOf(hers!)).history[0]!.name).toBe('ANA LIMA (7º ANO A)');
        // They are all with him by now: nothing to ask, and the loans are the same.
        expect((await json<{ loans: Lent[] }>(lend(3, codes))).loans).toEqual(loans);
      });

      it('se o livro mudou de mãos depois da pergunta, pergunta de novo com o nome novo', async () => {
        const [code] = (await textbook(7, 2026, 2029)).codes;
        await json(lend(1, code!));
        const shown = keys(await questions(lend(3, code!)));
        await json(lend(2, code!, { confirmed: shown }));
        const asked = await questions(lend(3, code!, { confirmed: shown }));
        expect(asked.map((question) => question.name)).toEqual(['BRUNO COSTA (7º ANO A)']);
        expect((await copyOf(code!)).holder!.name).toBe('BRUNO COSTA');
      });

      it('avisa que o aluno perdeu este livro e que o perdido é de outra pessoa', async () => {
        const [lost, other] = (await textbook(7, 2026, 2029, { quantity: 2 })).codes;
        await json(lend(3, lost!));
        await setStatus([lost!], 'perdido');
        const said = async (n: number, code: string) =>
          (await questions(lend(n, code))).map(({ title, name, detail }) => [title, name, detail]);
        expect(await said(3, other!)).toEqual([
          ['CAIO DIAS perdeu este livro', null, `${lost} está como PERDIDO.`],
        ]);
        expect(await said(1, lost!)).toEqual([
          [
            'Este livro está como PERDIDO com outra pessoa',
            'CAIO DIAS (7º ANO A)',
            `${lost}: marcar como devolvido e entregar para o novo leitor?`,
          ],
        ]);
        // Found by the very student who had it: with him again, and nothing to ask.
        await json(lend(3, lost!));
        expect((await copyOf(lost!)).status).toBe('emprestado');
      });

      it('recusa antes de perguntar: código, professor com didático, literário sem data, data passada', async () => {
        const [novel] = (await book()).codes;
        const [did] = (await textbook(6, 2026, 2029)).codes;
        expect(await refusal(lend(1, [did!, 'cie6-77']), 404)).toBe(
          'Nenhum livro com o código CIE6-0077.',
        );
        expect(await refusal(lend(1, [did!, 'xyz']), 404)).toBe('Nenhum livro com o código XYZ.');
        expect(await refusal(lend(1, [did!, novel!]), 400)).toBe(
          `${novel} é literário: informe a data de devolução.`,
        );
        expect(await refusal(lend(1, novel!, { dueOn: '2026-01-02' }), 400)).toBe(
          'A data de devolução já passou.',
        );
        // A day that does not exist is a wrong form, never "a Biblioteca não respondeu".
        expect(await refusal(lend(1, novel!, { dueOn: '2099-02-30' }), 400)).toBe(
          'Confira o campo Prazo.',
        );
        newGroup([{ id: UID(8), name: 'Nair Prado' }]);
        const teacher = { person: { type: 'teacher', id: UID(8) }, codes: [did] };
        expect(await refusal(call('lend', { body: teacher }), 400)).toBe(
          'Livro didático é entregue só a alunos.',
        );
        // By the label's link, literary and textbook together, each with its own rule.
        await json(lend(3, [LABEL_URL + novel!, did!], { ...due, confirmed: [`grade:${did}`] }));
        expect((await copyOf(novel!)).holder!.dueOn).toBe(tomorrow());
        expect((await copyOf(did!)).holder!.dueOn).toBeNull();
      });

      it('entrega e devolve 35 livros com os mesmos comandos de um só', async () => {
        const { codes } = await book({ quantity: 36 });
        const ana = {
          person: { type: 'student' as const, id: UID(1) },
          name: 'ANA LIMA',
          grade: 7,
        };
        const lent = (some: string[]) =>
          statementsOf((db) => circulation.lend(db, { codes: some, ...due }, ana, 'TESTE'));
        const [one, ...many] = codes;
        expect(await lent(many)).toBe(await lent([one!]));
        // By the page too, all of them in one request.
        await json(lend(1, codes, due));
        const { open } = await json<ReaderDetail>(call(`people/student/${UID(1)}`));
        expect(open).toHaveLength(36);
        const loanIds = open.map((loan) => loan.loanId);
        expect(await statementsOf((db) => circulation.giveBack(db, { loanIds }, 'TESTE'))).toBe(3);
        expect((await titleOf(made[0]!)).available).toBe(36);
      });

      it('"lançado por engano" devolve o livro a quem estava com ele, se a pessoa quiser', async () => {
        const [code] = (await textbook(7, 2026, 2029)).codes;
        const undo = (loan: number, previous?: number) =>
          call(`loans/${loan}${previous === undefined ? '' : `?previous=${previous}`}`, {
            method: 'DELETE',
          });
        await json(lend(3, code!));
        const his = await loanId(code!);
        const exchange = async () => {
          await json(lend(1, code!, { confirmed: [`holder:${his}`] }));
          return loanId(code!);
        };
        const mistake = await exchange();
        const asked = { loanId: his, name: 'CAIO DIAS (7º ANO A)' };
        const answer = await json<{ message: string; previous: object }>(undo(mistake), 409);
        expect(answer).toEqual({
          message: 'Antes deste empréstimo o livro estava com CAIO DIAS (7º ANO A).',
          previous: asked,
        });
        // An answer about another loan is no answer.
        expect((await json(undo(mistake, his + 1000), 409)).previous).toEqual(asked);
        expect(await json(undo(mistake, his))).toEqual({ reopened: true });
        const back = await copyOf(code!);
        expect([back.status, back.holder!.loanId, back.history]).toEqual(['emprestado', his, []]);
        // The other answer: on the shelf, and his loan stays ended.
        expect(await json(undo(await exchange(), 0))).toEqual({ reopened: false });
        const shelf = await copyOf(code!);
        expect([shelf.status, shelf.holder, shelf.history.map((loan) => loan.name)]).toEqual([
          'disponivel',
          null,
          ['CAIO DIAS (7º ANO A)'],
        ]);
      });

      it('a tela antiga não marca como PERDIDO o livro que já é de outro aluno', async () => {
        const [code, second] = (await textbook(7, 2026, 2029, { quantity: 2 })).codes;
        await json(lend(3, [code!, second!], { confirmed: [`same:${second}`] }));
        const shown = await Promise.all([code!, second!].map(loanId));
        await json(lend(1, code!, { confirmed: [`holder:${shown[0]}`] }));
        expect(await setStatus([code!, second!], 'perdido', shown)).toBe(1);
        const copies = await Promise.all([code!, second!].map(copyOf));
        expect(copies.map((copy) => [copy.status, copy.holder!.name])).toEqual([
          ['emprestado', 'ANA LIMA'],
          ['perdido', 'CAIO DIAS'],
        ]);
      });

      it('renova vários de uma vez e diz quais; o já devolvido fica de fora', async () => {
        const { codes } = await book({ quantity: 3 });
        const { loans } = await json<{ loans: Lent[] }>(lend(1, codes, due));
        const loanIds = loans.map((loan) => loan.loanId);
        await giveBack(codes[1]!);
        const renew = (dueOn: string) => call('loans/renew', { body: { loanIds, dueOn } });
        expect(ordered((await json<{ loanIds: number[] }>(renew(inDays(20)))).loanIds)).toEqual([
          loanIds[0],
          loanIds[2],
        ]);
        expect((await copyOf(codes[2]!)).holder!.dueOn).toBe(inDays(20));
        expect(await refusal(renew('2026-01-02'), 400)).toBe('A nova data já passou.');
      });

      it('os empréstimos abertos vêm por prazo, com o leitor; o perdido não conta como atrasado', async () => {
        const { codes } = await book({ quantity: 3 });
        await textbook(7, 2026, 2029).then(({ codes: [did] }) => json(lend(1, did!)));
        newGroup([{ id: UID(8), name: 'Nair Prado' }]);
        const teacher = { type: 'teacher', id: UID(8) };
        await json(
          call('lend', { body: { person: teacher, codes: [codes[0]], dueOn: inDays(9) } }),
        );
        await json(lend(1, [codes[1]!, codes[2]!], due));
        await setStatus([codes[2]!], 'perdido');
        await pg.query("UPDATE library.loan SET due_on = '2026-01-05' WHERE id = ANY($1)", [
          await Promise.all([codes[1]!, codes[2]!].map(loanId)),
        ]);
        const loans = await json<OpenLoan[]>(call('loans'));
        expect(loans.map((loan) => [loan.code, loan.dueOn, loan.status, loan.overdue])).toEqual([
          [codes[1], '2026-01-05', 'emprestado', true],
          [codes[2], '2026-01-05', 'perdido', false],
          [codes[0], inDays(9), 'emprestado', false],
        ]);
        expect(loans.map((loan) => loan.copyId)).toEqual(
          await Promise.all(loans.map((loan) => copyId(loan.code))),
        );
        expect(loans[0]!.reader).toEqual({
          person: { type: 'student', id: UID(1) },
          name: 'ANA LIMA',
          group: '7º ANO A',
          left: false,
          withoutClassIn: null,
          photo: { year: 2026, studentId: 1 },
        });
        expect(loans[2]!.reader).toEqual({
          person: teacher,
          name: 'NAIR PRADO',
          group: 'PROFESSOR',
          left: false,
          withoutClassIn: null,
          photo: null,
        });
        expect((await json<Overview>(call('overview'))).lit.overdue).toBe(1);
      });

      it('o exemplar diz de que livro é e traz a foto de quem está com ele', async () => {
        const { id, codes } = await textbook(7, 2026, 2029);
        await json(lend(1, codes[0]!));
        const { title, holder } = await copyOf(codes[0]!);
        expect(title).toEqual({
          id,
          kind: 'did',
          name: 'CIÊNCIAS 7º ANO',
          subject: 'CIE',
          grade: 7,
          coverId: null,
        });
        expect(holder!.photo).toEqual({ year: 2026, studentId: 1 });
        expect((await titleOf(id)).copyList[0]!.holder).toEqual(holder);
        newGroup([{ id: UID(8), name: 'Nair Prado' }]);
        const [novel] = (await book()).codes;
        const person = { type: 'teacher', id: UID(8) };
        await json(call('lend', { body: { person, codes: [novel], ...due } }));
        expect((await copyOf(novel!)).holder).toMatchObject({ name: 'NAIR PRADO', photo: null });
      });
    });

    describe('grupo PROFESSORES', () => {
      const nair = { id: UID(8), name: 'Nair de Abreu Prado' };
      const names = async (path: string) =>
        (await json<PeopleFound>(call(`people?q=${path}`))).people.map((item) => item.name);
      const lendToNair = (code: string) =>
        call('lend', { body: { person: { type: 'teacher', id: nair.id }, codes: [code], ...due } });
      afterEach(() => {
        vi.useRealTimers();
        newGroup([]);
      });
      const minutesLater = (minutes: number) =>
        vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + minutes * 60_000 });

      it('é lido uma vez para várias buscas; código, ISBN e busca só de alunos não o leem', async () => {
        newGroup([nair]);
        await json(call('search?q=lit1'));
        await json(call('search?q=9788535914849'));
        expect(await names('ana&only=students')).toEqual(['ANA LIMA']);
        await json(call('overview'));
        await json(call('loans'));
        expect(groupReads).toBe(0);
        expect(await Promise.all([names('nair prado'), names('nair'), names('abreu')])).toEqual([
          ['NAIR DE ABREU PRADO'],
          ['NAIR DE ABREU PRADO'],
          ['NAIR DE ABREU PRADO'],
        ]);
        expect(await names('nair&only=students')).toEqual([]);
        expect(groupReads).toBe(1);
        // Some minutes later it is read again: who left the group is no longer found.
        professors = [];
        minutesLater(6);
        expect(await names('nair')).toEqual([]);
        expect(groupReads).toBe(2);
      });

      it('sem ler o grupo, diz isso e tenta de novo em segundos; quem não é do grupo é outra coisa', async () => {
        const [code] = (await book()).codes;
        newGroup(null);
        const unread = 'Não deu para ler o grupo PROFESSORES agora. Tente de novo.';
        expect(await refusal(lendToNair(code!), 503)).toBe(unread);
        expect(await refusal(call(`people/teacher/${nair.id}`), 503)).toBe(unread);
        expect(await names('ana')).toEqual(['ANA LIMA']);
        professors = [nair];
        minutesLater(0.5);
        await json(lendToNair(code!));
        await giveBack(code!);
        expect((await copyOf(code!)).history[0]!.name).toBe('NAIR DE ABREU PRADO (PROFESSOR)');
        newGroup([]);
        expect(await refusal(lendToNair(code!), 404)).toBe(
          'Este professor não está no grupo PROFESSORES.',
        );
      });

      it('se a Microsoft não responde, a busca segue sem os professores', async () => {
        newGroup('slow');
        // Who arrives meanwhile takes the same answer, without a wait of their own.
        const start = performance.now();
        const wait = new Promise((resolve) => setTimeout(resolve, 1500));
        const [first, second] = await Promise.all([names('ana'), wait.then(() => names('ana'))]);
        expect([first, second]).toEqual([['ANA LIMA'], ['ANA LIMA']]);
        expect(performance.now() - start).toBeLessThan(4500);
        expect(groupReads).toBe(1);
      }, 20_000);
    });

    describe('acervo e busca', () => {
      const search = (q: string) => json<SearchResult>(call(`search?q=${encodeURIComponent(q)}`));
      const found = async (q: string) => (await search(q)).titles.map((title) => title.id);

      it('a busca acha a matéria, a sigla e palavras com outras no meio, e diz quantos ficaram de fora', async () => {
        const did = await textbook(6, 2026, 2029, { name: 'Terra e universo' });
        const novel = await book({ name: 'O mistério da casa verde', authors: ['Moacyr Scliar'] });
        for (const q of ['ciências', 'cien', 'CIE', 'cie6', did.codes[0]!, 'terra universo'])
          expect(await found(q), q).toEqual([did.id]);
        // A code that is not in the subject's name.
        const body = { name: 'Educação Física', code: 'edf' };
        const sport = await json<{ id: number }>(call('lists/subjects', { body }));
        const moves = await textbook(6, 2026, 2029, { name: 'Corpo', subjectId: sport.id });
        expect(await found('edf')).toEqual([moves.id]);
        for (const q of ['misterio verde', 'scliar moacyr', novel.codes[0]!])
          expect(await found(q), q).toEqual([novel.id]);
        expect(await search('  ')).toEqual({
          copy: null,
          titles: [],
          more: 0,
          people: [],
          morePeople: 0,
        });
        const { copy } = await search(LABEL_URL + novel.codes[0]!);
        expect([copy?.code, copy?.title, copy?.kind]).toEqual([
          novel.codes[0],
          'O MISTÉRIO DA CASA VERDE',
          'lit',
        ]);
        const { rows } = await pg.query<{ id: number }>(
          `INSERT INTO library.title (kind, name) SELECT 'lit', 'COLEÇÃO AZUL ' || n
           FROM generate_series(1, 22) n RETURNING id`,
        );
        made.push(...rows.map((row) => row.id));
        const many = await search('colecao azul');
        expect([many.titles.length, many.more]).toEqual([20, 2]);
        // Of a number, all of them: the list of textbooks narrows itself by it.
        await pg.query(
          `INSERT INTO library.copy (title_id, prefix, seq)
           SELECT id, 'AZ' || id, 9017 FROM library.title WHERE name LIKE 'COLEÇÃO AZUL %'`,
        );
        const numbered = await search('9017');
        expect([numbered.titles.length, numbered.more]).toEqual([22, 0]);
      });

      it('o texto colado com os acentos separados é guardado e achado como o digitado', async () => {
        const { id } = await book({ name: 'Coração de papel'.normalize('NFD') });
        expect((await titleOf(id)).name).toBe('CORAÇÃO DE PAPEL');
        expect(await found('coracao')).toEqual([id]);
      });

      it('a recusa diz qual campo conferir', async () => {
        const { id } = await book();
        const said = (path: string, body: object) => refusal(call(path, { body }), 400);
        const novel = { kind: 'lit', name: 'Livro' };
        for (const [more, field] of [
          [{ year: 26 }, 'Ano'],
          [{ isbn: '978853590' }, 'ISBN'],
          [{ cycleStart: 26 }, 'Início do ciclo'],
          [{ cycleEnd: 29 }, 'Fim do ciclo'],
          [{ name: 'A'.repeat(201) }, 'Título'],
          [{ authors: ['Ana', 'A'.repeat(121)] }, 'Autor'],
          [{ conditions: { ruim: 1.5 } }, 'RUIM'],
        ] as const)
          expect(await said('titles', { ...novel, ...more })).toBe(`Confira o campo ${field}.`);
        expect(await said(`titles/${id}/copies`, { total: 1500 })).toBe(
          'Confira o campo Novo total.',
        );
        expect(await said('lists/places', { name: 'A'.repeat(61) })).toBe('Confira o campo Nome.');
        expect(await said('lists/grades', { number: 13 })).toBe('Confira o campo Ano.');
        // Nothing a person typed.
        expect(await said('titles', { ...novel, genre: 'conto' })).toBe(
          'Dados inválidos. Confira o formulário.',
        );
      });

      it('o ISBN vale com 10 ou 13 números, com traços e com X, na busca e no aviso de repetido', async () => {
        // The same number in its two forms; the first digits of the second are not 978.
        expect(isbnForms('85-7326-988-X')).toEqual(['857326988X', '9788573269888']);
        expect(isbnForms('978 85 359 0277 8')).toEqual(['9788535902778', '8535902775']);
        expect(isbnForms('9791234567896')).toEqual(['9791234567896']);
        expect([isbnForms('42'), isbnForms('85732698X8')]).toEqual([[], []]);
        const short = await book({ name: 'Edição antiga', isbn: '857326988X' });
        const long = await book({ name: 'Edição nova', isbn: '9788535902778' });
        for (const q of ['857326988x', '85-7326-988-X', '9788573269888'])
          expect(await found(q), q).toEqual([short.id]);
        for (const q of ['8535902775', '978-85-359-0277-8'])
          expect(await found(q), q).toEqual([long.id]);
        const again = { kind: 'lit', name: 'Outro nome', isbn: '9788573269888' };
        expect(
          (await json<{ similar: string[] }>(call('titles', { body: again }), 409)).similar,
        ).toEqual(['EDIÇÃO ANTIGA']);
      });

      it('a lista traz o ciclo, os locais, as situações e as etiquetas que faltam, sempre na mesma ordem', async () => {
        await json(call('lists/places', { body: { name: 'Armário' } }));
        const { places } = await json<{ places: { id: number; name: string }[] }>(call('lists'));
        const place = places.find((item) => item.name === 'ARMÁRIO')!.id;
        const own = places.find((item) => item.name === 'SALA > ESTANTE')!.id;
        const before = (await json<Overview>(call('overview'))).lit;
        const novel = await book({ quantity: 4, isbn: '9788535902778' });
        const row = async (kind: string, id: number) =>
          (await json<TitleRow[]>(call(`titles?kind=${kind}`))).find((item) => item.id === id)!;
        expect(await row('lit', novel.id)).toEqual({
          id: novel.id,
          kind: 'lit',
          name: 'LIVRO INVENTADO',
          authors: [],
          isbn: '9788535902778',
          subject: null,
          grade: null,
          cycleStart: null,
          cycleEnd: null,
          place: null,
          placeIds: [],
          copies: 4,
          available: 4,
          out: 0,
          missing: 0,
          lost: 0,
          unlabeled: 4,
          placeless: true,
          expired: false,
          coverId: null,
        });
        const counts = async () => {
          const { lit } = await json<Overview>(call('overview'));
          const { placeless } = await row('lit', novel.id);
          return [placeless, lit.noPlace - before.noPlace, lit.noPhoto - before.noPhoto];
        };
        expect(await counts()).toEqual([true, 1, 1]);
        const [out, lost, gone, shelf] = novel.codes;
        await json(lend(1, [out!, lost!], due));
        await setStatus([lost!], 'perdido');
        await setStatus([gone!], 'sumiu');
        // A place of its own for three copies: the title still has one with none.
        const some = await Promise.all([out!, lost!, gone!].map(copyId));
        const move = (copyIds: number[], placeId: number | null = own) =>
          json(call('copies', { method: 'PATCH', body: { copyIds, placeId } }));
        await move(some);
        expect(await counts()).toEqual([true, 1, 1]);
        // For all of them: it needs none any more.
        const last = [await copyId(shelf!)];
        await move(last);
        expect(await counts()).toEqual([false, 0, 1]);
        await move(last, null);
        await json(
          call('titles', { method: 'PATCH', body: { titleIds: [novel.id], placeId: place } }),
        );
        const now = await row('lit', novel.id);
        expect([now.place, ordered(now.placeIds)]).toEqual(['ARMÁRIO', ordered([place, own])]);
        expect([now.available, now.out, now.missing, now.lost, now.unlabeled]).toEqual([
          1, 1, 1, 1, 2,
        ]);
        expect(await counts()).toEqual([false, 0, 1]);
        // A form opened before the move did not change the place: it stays where it was put.
        const save = (more: object) =>
          json(
            call(`titles/${novel.id}`, {
              method: 'PUT',
              body: { kind: 'lit', name: now.name, ...more },
            }),
          );
        await save({});
        expect((await row('lit', novel.id)).place).toBe('ARMÁRIO');
        await save({ placeId: null });
        expect((await row('lit', novel.id)).place).toBeNull();
        await save({ placeId: place });
        // No copy is in the title's own place any more.
        await move(last);
        expect((await row('lit', novel.id)).placeIds).toEqual([own]);

        // Two cycles of one book: the newest first, however they were registered.
        const past = await textbook(7, 2022, 2025);
        const next = await textbook(7, 2026, 2029);
        const mine = (await json<TitleRow[]>(call('titles?kind=did')))
          .filter((item) => item.subject === 'CIE')
          .map((item) => [item.id, item.cycleStart, item.cycleEnd, item.expired, item.placeless]);
        // A textbook has no place to be missing.
        expect(mine).toEqual([
          [next.id, 2026, 2029, false, false],
          [past.id, 2022, 2025, true, false],
        ]);
        expect(await found('ciencias')).toEqual([next.id, past.id]);
      });

      it('o mesmo total salvo por duas pessoas ao mesmo tempo cria os exemplares uma vez', async () => {
        const { id } = await book({ quantity: 5 });
        const db = whileWaiting((other) => catalog.setCopyTotal(other, id, 8));
        expect((await catalog.setCopyTotal(db, id, 8)).created).toBe(0);
        expect((await titleOf(id)).copies).toBe(8);
      });

      it('marcar o estado, a etiqueta ou a capa espera quem já mexe no mesmo livro', async () => {
        // Written with no lock first, they and another person's action stopped each other.
        const { id, codes } = await book({ quantity: 2 });
        const copyIds = await Promise.all(codes.map(copyId));
        const { rows } = await pg.query<{ id: number }>(
          'INSERT INTO library.photo (title_id, path) VALUES ($1, $2) RETURNING id',
          [id, `t${id}/${crypto.randomUUID()}.webp`],
        );
        const photo = rows[0]!.id;
        let waited = 0;
        const db = () => whileWaiting(async () => (waited += 1));
        await catalog.updateCopies(db(), { copyIds, condition: 'ruim' });
        await catalog.setLabelPrinted(db(), { copyIds, printed: true });
        await setCover(db(), photo);
        expect(waited).toBe(3);
        const { coverId, copyList } = await titleOf(id);
        expect(coverId).toBe(photo);
        expect(copyList.map((copy) => [copy.condition, copy.labelPrinted])).toEqual([
          ['ruim', true],
          ['ruim', true],
        ]);
      });

      it('o didático só parece repetido no mesmo ciclo, matéria e série, e o aviso diz qual é', async () => {
        await textbook(7, 2024, 2027, { name: 'Coleção Araribá' });
        const register = (cycleStart: number, cycleEnd: number, grade = 7) =>
          call('titles', {
            body: {
              kind: 'did',
              name: 'Coleção Arariba',
              subjectId,
              grade,
              cycleStart,
              cycleEnd,
            },
          });
        const warned = await json<{ similar: string[] }>(register(2026, 2029), 409);
        expect(warned.similar).toEqual(['COLEÇÃO ARARIBÁ (CIE7 · 2024–2027)']);
        for (const answer of [register(2028, 2031), register(2024, 2027, 8)])
          made.push((await json<{ id: number }>(answer)).id);
      });

      it('ao excluir, a recusa diz quantos exemplares ainda estão com alguém', async () => {
        const { id, codes } = await book({ quantity: 7 });
        const remove = () => call('titles/delete', { body: { titleIds: [id] } });
        await json(lend(1, codes[0]!, due));
        expect(await refusal(remove(), 409)).toBe(
          `1 exemplar ainda está com alguém: ${codes[0]}. Devolva ou resolva antes de excluir.`,
        );
        await json(lend(1, codes, due));
        expect(await refusal(remove(), 409)).toBe(
          `7 exemplares ainda estão com alguém: ${codes.slice(0, 5).join(', ')} e mais 2. Devolva ou resolva antes de excluir.`,
        );
      });

      it('o local que outra pessoa apagou é dito, no livro novo e ao mudar de local', async () => {
        const { id, codes } = await book();
        const gone =
          'O local, a matéria, a série ou o livro escolhido não existe mais. Atualize a tela.';
        const novel = { kind: 'lit', name: 'Sem lugar', placeId: 9999 };
        expect(await refusal(call('titles', { body: novel }), 409)).toBe(gone);
        const move = { method: 'PATCH', body: { titleIds: [id], placeId: 9999 } };
        expect(await refusal(call('titles', move), 409)).toBe(gone);
        const copyIds = [await copyId(codes[0]!)];
        const copies = { method: 'PATCH', body: { copyIds, placeId: 9999 } };
        expect(await refusal(call('copies', copies), 409)).toBe(gone);
      });

      it('a busca pelo ISBN sem resposta, ou com a resposta pela metade, diz isso', async () => {
        const silent = 'A busca pelo ISBN não respondeu. Tente de novo ou preencha à mão.';
        const web = vi.spyOn(globalThis, 'fetch');
        try {
          for (const answer of [
            () => Promise.reject(new DOMException('timed out', 'TimeoutError')),
            () => Promise.resolve(new Response('{"title": "MEIA RES')),
            () => Promise.resolve(new Response(null, { status: 500 })),
          ]) {
            web.mockImplementation(answer);
            expect(await refusal(call('isbn/9788511190083'), 502)).toBe(silent);
          }
          web.mockImplementation(async () => new Response(null, { status: 404 }));
          expect(await refusal(call('isbn/9788511190083'), 404)).toContain('não está nas bases');
        } finally {
          web.mockRestore();
        }
      });
    });

    describe('contas', () => {
      const report = (name: string) =>
        json<ReportRow[]>(call(`reports/${name}?from=2026-01-01&to=2099-12-31`));
      const sum = (rows: ReportRow[], column: string) =>
        rows.reduce((total, row) => total + Number(row[column]), 0);

      it('as situações de cada linha fecham com os exemplares, no Início e nos relatórios', async () => {
        const start = await json<Overview>(call('overview'));
        const novel = await book({ name: 'Conta literária', quantity: 4 });
        const did = await textbook(7, 2026, 2029, { quantity: 4 });
        for (const { codes } of [novel, did]) {
          const [out, lost, gone] = codes;
          await json(lend(3, [out!, lost!], { ...due, confirmed: [`same:${lost}`] }));
          await setStatus([lost!], 'perdido');
          await setStatus([gone!], 'sumiu');
        }
        const now = await json<Overview>(call('overview'));
        const more = (kind: 'lit' | 'did') =>
          Object.fromEntries(
            Object.entries(now[kind]).map(([name, count]) => [
              name,
              count - (start[kind] as Record<string, number>)[name]!,
            ]),
          );
        expect(more('lit')).toEqual({
          titles: 1,
          copies: 4,
          available: 1,
          out: 1,
          overdue: 0,
          missing: 1,
          lost: 1,
          noPhoto: 1,
          noPlace: 1,
          noLabel: 2,
        });
        expect(more('did')).toEqual({
          titles: 1,
          copies: 4,
          available: 1,
          delivered: 1,
          missing: 1,
          lost: 1,
          expired: 0,
          noLabel: 2,
        });
        const places = await report('local');
        for (const { Exemplares, Disponíveis, Emprestados, Sumiram, Perdidos } of places)
          expect(Exemplares).toBe(
            [Disponíveis, Emprestados, Sumiram, Perdidos].reduce<number>(
              (sum, count) => sum + Number(count),
              0,
            ),
          );
        expect(sum(places, 'Sumiram')).toBe(now.lit.missing);
        // The lost one has a report of its own.
        const codes = async (name: string) => (await report(name)).map((row) => row.Código);
        expect(await codes('ativos')).toEqual([novel.codes[0]]);
        expect(await codes('perdidos')).toEqual([did.codes[1], novel.codes[1]]);
        const books = await report('didaticos-titulo');
        expect(books.filter((row) => row.Sigla === 'CIE7')).toEqual([
          {
            Sigla: 'CIE7',
            Livro: 'CIÊNCIAS 7º ANO',
            Ciclo: '2026–2029',
            Exemplares: 4,
            Entregues: 1,
            'Na escola': 1,
            Sumiram: 1,
            Perdidos: 1,
            // Ana: Bruno left the school.
            Faltam: 1,
          },
        ]);
        expect(REPORT_NAMES).not.toContain('situacao');
      });

      it('na turma, o PERDIDO não conta como entregue; quem saiu não conta', async () => {
        const [with1, lost, spare] = (await textbook(7, 2026, 2029, { quantity: 4 })).codes;
        await json(lend(1, with1!));
        await json(lend(3, lost!));
        await setStatus([lost!], 'perdido');
        const seventh = async () => {
          const row = (await json<ClassRow[]>(call('classes'))).find((item) => item.code === '7A')!;
          return [row.name, row.year, row.returnOnly, row.expected, row.missing, row.open];
        };
        const line = async () =>
          (await report('didaticos-turma')).find((row) => row.Turma === '7º ANO A');
        // Ana and Caio, with the Matemática of the start and this one; Bruno left.
        expect(await seventh()).toEqual(['7º ANO A', 2026, false, 4, 2, 1]);
        expect(await line()).toEqual({
          Turma: '7º ANO A',
          Alunos: 2,
          'Livros previstos': 4,
          Entregues: 1,
          Perdidos: 1,
          Faltam: 2,
        });
        // The same by book: who lost the only copy is not still to receive it.
        const books = await report('didaticos-titulo');
        expect(sum(books, 'Faltam')).toBe(sum(await report('didaticos-turma'), 'Faltam'));
        // Another copy in its place: delivered once, however many the student has.
        await json(lend(3, spare!, { confirmed: [`same:${spare}`] }));
        expect(await seventh()).toEqual(['7º ANO A', 2026, false, 4, 2, 2]);
        expect(await line()).toMatchObject({ Entregues: 2, Perdidos: 0, Faltam: 2 });
        // Of another grade: to give back, but not of the kit.
        const [sixth] = (await textbook(6, 2026, 2029)).codes;
        await json(lend(1, sixth!, { confirmed: [`grade:${sixth}`] }));
        expect(await seventh()).toEqual(['7º ANO A', 2026, false, 4, 2, 3]);
      });

      it('leitores de mesmo nome são duas pessoas; o professor que mudou de nome é uma', async () => {
        const { codes } = await book({ quantity: 5 });
        await pg.exec(`INSERT INTO gradebook.aluno VALUES (90, 2025, 'ANA LIMA', '${UID(5)}');
          INSERT INTO gradebook.vinculo VALUES (2025, 3, 2, 90, NULL)`);
        await json(lend(1, codes.slice(0, 2), due));
        await json(lend(5, codes[2]!, due));
        for (const [at, name] of ['Nair Prado', 'Nair Prado Reis'].entries()) {
          newGroup([{ id: UID(8), name }]);
          const person = { type: 'teacher', id: UID(8) };
          await json(call('lend', { body: { person, codes: [codes[3 + at]], ...due } }));
        }
        const mine = await report('leitores');
        await pg.exec('DELETE FROM gradebook.vinculo WHERE aluno_id = 90');
        await pg.exec('DELETE FROM gradebook.aluno WHERE id = 90');
        newGroup([]);
        expect(mine).toContainEqual({
          Leitor: 'NAIR PRADO REIS',
          Turma: 'PROFESSOR',
          Empréstimos: 2,
        });
        expect(mine.filter((row) => row.Leitor === 'ANA LIMA')).toHaveLength(2);
      });
    });
  });

  describe('de um ano para o outro', () => {
    const lendTo = (n: number, code: string, confirmed: string[] = []) =>
      lend(n, code, { dueOn: tomorrow(), confirmed });
    const reader = async (n: number) => {
      const { name, group, left, withoutClassIn } = await json<Reader>(
        call(`people/student/${UID(n)}`),
      );
      return [name, group, left, withoutClassIn];
    };
    const classes = () => json<ClassRow[]>(call('classes'));
    const classNames = async () => (await classes()).map((item) => item.name);
    /** The class opened by its name, and the books each student shows in it. */
    const openClass = async (name: string) => {
      const { id } = (await classes()).find((item) => item.name === name)!;
      const data = await json<ClassDetail>(call(`classes/${id}`));
      const books = data.students.map((item) => [
        item.name,
        item.books.map((book) => book.code).sort(),
      ]);
      return { ...data, books: Object.fromEntries(books) as Record<string, string[]> };
    };
    /** The books of História whose cycle is over, in the list and on the start page. */
    const expired = async () => {
      const titles = await json<TitleRow[]>(call('titles?kind=did'));
      return [
        titles.filter((item) => item.expired).map((item) => `${item.subject}${item.grade}`),
        (await json<Overview>(call('overview'))).did.expired,
      ];
    };
    const away = async () =>
      (await json<Overview>(call('overview'))).away.map((item) => [
        item.name,
        item.left,
        item.withoutClassIn,
      ]);
    let novels: string[];

    beforeAll(async () => {
      const { id: subjectId } = await json<{ id: number }>(
        call('lists/subjects', { body: { name: 'História', code: 'his' } }),
      );
      const title = { kind: 'did', subjectId, cycleStart: 2024, quantity: 4 };
      for (const [grade, cycleEnd] of [
        [7, 2026],
        [8, 2027],
        [9, 2027],
      ])
        await json(
          call('titles', { body: { ...title, name: `História ${grade}º ano`, grade, cycleEnd } }),
        );
      const { id } = await json<{ id: number }>(
        call('titles', { body: { kind: 'lit', name: 'Romance inventado', quantity: 4 } }),
      );
      novels = (await json<{ copyList: { code: string }[] }>(call(`titles/${id}`))).copyList.map(
        (copy) => copy.code,
      );
      // Hugo repeats the 7º ano in 2026 and again in 2027; Ana came from the 6º; Lia moved from
      // 7B to 7A during 2026.
      await pg.exec(`
        INSERT INTO gradebook.student_identity VALUES ('${UID(6)}'), ('${UID(7)}'), ('${UID(10)}'), ('${UID(11)}'), ('${UID(12)}'), ('${UID(13)}');
        INSERT INTO gradebook.turma VALUES (4, 2025, '7A', '7º ANO A', 7, 'M'), (5, 2025, '6A', '6º ANO A', 6, 'M'), (6, 2026, '7B', '7º ANO B', 7, 'M');
        INSERT INTO gradebook.aluno VALUES (10, 2025, 'HUGO REIS', '${UID(10)}'), (11, 2025, 'ANA LIMA', '${UID(1)}'),
          (12, 2026, 'HUGO REIS', '${UID(10)}'), (13, 2026, 'ÍRIS COSTA', '${UID(11)}'), (14, 2026, 'JÚLIO PAZ', '${UID(12)}'),
          (15, 2026, 'FABI COSTA', '${UID(6)}'), (16, 2026, 'LIA MOTA', '${UID(13)}');
        INSERT INTO gradebook.vinculo VALUES (2025, 4, 1, 10, NULL), (2025, 5, 1, 11, NULL),
          (2026, 2, 4, 12, NULL), (2026, 1, 2, 13, NULL), (2026, 1, 3, 14, 4), (2026, 1, 4, 15, NULL),
          (2026, 6, 1, 16, 6), (2026, 2, 5, 16, 7);`);
      for (const [n, code] of [
        [1, 'HIS7-0001'],
        [10, 'HIS7-0002'],
        [10, 'MAT7-0001'],
        [3, 'HIS7-0003'],
        [13, 'HIS7-0004'],
      ] as const)
        await json(lendTo(n, code));
    });

    it('sem a lista de 2027, nenhuma turma de 2025 aparece, nem a de quem repete a série', async () => {
      expect(await classNames()).toEqual(['6º ANO A', '7º ANO A', '7º ANO B']);
      expect((await openClass('7º ANO A')).returnOnly).toBe(false);
      expect(await reader(4)).toEqual(['DORA REIS', '9º ANO A de 2025', false, 2026]);
      expect(await expired()).toEqual([[], 0]);
    });

    describe('com a lista de 2027 aplicada em janeiro', () => {
      beforeAll(async () => {
        await pg.exec(`
          INSERT INTO gradebook.turma VALUES (8, 2027, '8A', '8º ANO A', 8, 'M'), (7, 2027, '7A', '7º ANO A', 7, 'M');
          INSERT INTO gradebook.aluno VALUES (20, 2027, 'ANA LIMA', '${UID(1)}'), (21, 2027, 'BRUNO COSTA', '${UID(2)}'),
            (22, 2027, 'EVA NUNES', '${UID(5)}'), (23, 2027, 'FABI COSTA', '${UID(6)}'), (24, 2027, 'GIL PAZ', '${UID(7)}'),
            (25, 2027, 'HUGO REIS', '${UID(10)}'), (26, 2027, 'ÍRIS COSTA', '${UID(11)}'), (27, 2027, 'LIA MOTA', '${UID(13)}');
          -- Fabi was transferred in January; Gil and Íris were marked "Não estuda aqui": no line at all.
          INSERT INTO gradebook.vinculo VALUES (2027, 8, 1, 20, NULL), (2027, 8, 2, 21, NULL), (2027, 8, 3, 27, NULL),
            (2027, 7, 1, 22, NULL), (2027, 7, 2, 25, NULL), (2027, 7, 3, 23, 4);`);
      });

      it('cada leitor vem com a turma mais nova: saiu da escola, sem turma em 2027 ou nada', async () => {
        const found = [];
        for (const n of [1, 2, 3, 4, 5, 6, 7, 10, 11, 12]) found.push(await reader(n));
        expect(found).toEqual([
          ['ANA LIMA', '8º ANO A', false, null],
          // Transferred in 2026, and back.
          ['BRUNO COSTA', '8º ANO A', false, null],
          // Finished the school, or not enrolled yet.
          ['CAIO DIAS', '7º ANO A de 2026', false, 2027],
          ['DORA REIS', '9º ANO A de 2025', false, 2027],
          ['EVA NUNES', '7º ANO A', false, null],
          ['FABI COSTA', '7º ANO A', true, null],
          ['GIL PAZ', null, false, 2027],
          ['HUGO REIS', '7º ANO A', false, null],
          ['ÍRIS COSTA', '6º ANO A de 2026', false, 2027],
          // Transferred in 2026, and not back.
          ['JÚLIO PAZ', '6º ANO A de 2026', true, null],
        ]);
        // The photo is read by the row of that class.
        const ana = await json<{ photo: unknown }>(call(`people/student/${UID(1)}`));
        expect(ana.photo).toEqual({ year: 2027, studentId: 20 });
      });

      it('a busca traz primeiro quem tem turma no ano', async () => {
        const { people } = await json<PeopleFound>(call('people?q=costa'));
        expect(people.map((item) => item.name)).toEqual([
          'BRUNO COSTA',
          'ÍRIS COSTA',
          'FABI COSTA',
        ]);
      });

      it('a busca diz quantos leitores não couberam: alunos e professores', async () => {
        await pg.exec(`
          INSERT INTO gradebook.student_identity
            SELECT ('00000000-0000-4000-8000-0000000009' || lpad(n::text, 2, '0'))::uuid
            FROM generate_series(1, 22) n;
          INSERT INTO gradebook.aluno
            SELECT 900 + n, 2027, 'ZILDA ' || n,
              ('00000000-0000-4000-8000-0000000009' || lpad(n::text, 2, '0'))::uuid
            FROM generate_series(1, 22) n;`);
        newGroup(
          Array.from({ length: 12 }, (_, n) => ({ id: UID(700 + n), name: `Zilda P ${n}` })),
        );
        const found = async (path: string) => {
          const { people, morePeople } = await json<PeopleFound>(call(path));
          return [people.length, morePeople];
        };
        expect(await found('people?q=zilda')).toEqual([30, 4]);
        expect(await found('people?q=zilda&only=students')).toEqual([20, 2]);
        expect(await found('search?q=zilda')).toEqual([30, 4]);
        expect(await found('people?q=costa&only=students')).toEqual([3, 0]);
        newGroup([]);
        await pg.exec(`DELETE FROM gradebook.aluno WHERE id > 900;
          DELETE FROM gradebook.student_identity WHERE id::text LIKE '%-0000000009__'`);
      });

      it('a turma nova já recebe os livros; a de 2026 só devolve, até o último didático da série dela', async () => {
        // Dora's class is older than the year before: her book does not bring it back.
        await json(lendTo(4, 'HIS9-0001'));
        expect(await classNames()).toEqual(['7º ANO A', '8º ANO A', '7º ANO A de 2026']);
        await giveBack('HIS9-0001');

        await json(lendTo(1, 'HIS8-0001'));
        const eighth = await openClass('8º ANO A');
        expect([eighth.year, eighth.returnOnly, eighth.kit.map((book) => book.name)]).toEqual([
          2027,
          false,
          ['HISTÓRIA 8º ANO'],
        ]);
        expect(eighth.books).toEqual({
          'ANA LIMA': ['HIS7-0001', 'HIS8-0001'],
          'BRUNO COSTA': [],
          'LIA MOTA': ['HIS7-0004'],
        });

        // The kit is the one of 2026, and so are the books: giving all of them back takes neither
        // Ana's book of the 8º ano nor the one Hugo keeps for the 7º ano of 2027. The other one he
        // has left the kit with its cycle, so it still comes back by the class of 2026.
        const old = await openClass('7º ANO A de 2026');
        expect([old.year, old.returnOnly, old.kit.map((book) => book.subject)]).toEqual([
          2026,
          true,
          ['HIS', 'MAT'],
        ]);
        expect(old.books).toEqual({
          'ANA LIMA': ['HIS7-0001'],
          'BRUNO COSTA': [],
          'CAIO DIAS': ['HIS7-0003'],
          'HUGO REIS': ['HIS7-0002'],
          'LIA MOTA': ['HIS7-0004'],
        });
        const seventh = await openClass('7º ANO A');
        expect(seventh.kit.map((book) => book.subject)).toEqual(['MAT']);
        expect(seventh.books['HUGO REIS']).toEqual(['HIS7-0002', 'MAT7-0001']);
        // Each student is who they are now, not who they were in 2026.
        expect(old.students.map((item) => [item.name, item.group, item.left])).toEqual([
          ['ANA LIMA', '8º ANO A', false],
          ['BRUNO COSTA', '8º ANO A', false],
          ['CAIO DIAS', '7º ANO A de 2026', false],
          ['HUGO REIS', '7º ANO A', false],
          ['LIA MOTA', '8º ANO A', false],
        ]);

        for (const code of ['HIS7-0001', 'HIS7-0003', 'HIS7-0004']) await giveBack(code);
        // The last one, by the loan the class shows.
        const last = await openClass('7º ANO A de 2026');
        const loanIds = last.students.flatMap((item) => item.books.map((book) => book.loanId));
        expect(await json(call('return', { body: { loanIds } }))).toEqual({ loanIds });
        expect(await classNames()).toEqual(['7º ANO A', '8º ANO A']);
        expect((await openClass('7º ANO A')).books['HUGO REIS']).toEqual(['MAT7-0001']);
        // Out of the list, any class still opens by its number.
        expect((await json<ClassDetail>(call('classes/3'))).year).toBe(2025);
        await json(call('classes/99'), 404);
      });

      it('um didático PERDIDO não segura a turma de 2026; a pendência fica com o aluno', async () => {
        // No class in 2027 asks nothing of the grade; the cycle ended in 2026.
        const asked = await questions(lendTo(3, 'HIS7-0003'));
        expect(asked.map((question) => [question.title, question.detail])).toEqual([
          ['HIS7-0003 é do ciclo 2024–2026', 'O ciclo não é o de 2027.'],
        ]);
        await json(lendTo(3, 'HIS7-0003', keys(asked)));
        expect(await classNames()).toContain('7º ANO A de 2026');
        await setStatus(['HIS7-0003'], 'perdido');
        expect(await classNames()).not.toContain('7º ANO A de 2026');
        expect(await away()).toEqual([['CAIO DIAS', false, 2027]]);
        await setStatus(['HIS7-0003'], 'found');
        expect(await away()).toEqual([]);
      });

      it('empresta a quem saiu ou está sem turma, e o Início traz os dois casos', async () => {
        await json(lendTo(3, novels[0]!));
        await json(lendTo(6, novels[1]!));
        await json(lendTo(7, novels[2]!));
        // Who has no class at all is still named.
        const busy = await questions(lendTo(1, novels[2]!));
        expect(busy.map((question) => question.name)).toEqual(['GIL PAZ']);
        expect(await away()).toEqual([
          ['CAIO DIAS', false, 2027],
          ['FABI COSTA', true, null],
          ['GIL PAZ', false, 2027],
        ]);
        // The year where he existed was deleted: the book still shows.
        await pg.exec('DELETE FROM gradebook.aluno WHERE id = 24');
        expect(await away()).toContainEqual(['SEM CADASTRO NA RELAÇÃO', false, 2027]);
      });

      it('o professor que saiu do grupo também aparece no Início; sem ler o grupo, ninguém saiu', async () => {
        const nair = { id: UID(8), name: 'Nair Prado' };
        const gone = async () => (await away()).filter(([name]) => name === 'NAIR PRADO');
        const teacher = { type: 'teacher', id: nair.id };
        newGroup([nair]);
        await json(
          call('lend', { body: { person: teacher, codes: [novels[3]], dueOn: tomorrow() } }),
        );
        expect(await gone()).toEqual([]);
        newGroup([]);
        expect(await gone()).toEqual([['NAIR PRADO', true, null]]);
        newGroup(null);
        expect(await gone()).toEqual([]);
        newGroup([]);
      });

      it('o ciclo que terminou em 2026 venceu com a lista de 2027, seja qual for o dia', async () => {
        expect(await expired()).toEqual([['HIS7'], 1]);
      });

      it('os relatórios de didáticos são os das turmas de 2027; o ciclo encerrado não falta a ninguém', async () => {
        const report = (name: string) => json<ReportRow[]>(call(`reports/${name}`));
        const classes = await report('didaticos-turma');
        expect(classes.map((row) => [row.Turma, row.Alunos, row.Faltam])).toEqual([
          ['7º ANO A', 2, 1],
          ['8º ANO A', 3, 2],
        ]);
        const books = await report('didaticos-titulo');
        expect(books.map((row) => [row.Sigla, row.Faltam])).toEqual([
          ['HIS7', 0],
          ['MAT7', 1],
          ['HIS8', 2],
          ['HIS9', 0],
        ]);
      });
    });
  });
});
