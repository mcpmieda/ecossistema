import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  codeFromScan,
  codeNumber,
  codeSearch,
  coverCrop,
  LABEL_URL,
  labelNumbers,
} from '../../shared/library/library';
import type { Role } from '../../server/auth/roles';
import { createGradebookPostgresDatabaseV1 } from '../../server/gradebook/persistence/postgres/postgres-database-v1';
import { onRequest as onLabelPage } from '../../functions/l/[[path]]';
import { guardAdminOperationV1 } from '../../server/http/admin-rate-limit-v1';
import { serveLibrary } from '../../server/library/http';
import { REPORT_NAMES } from '../../server/library/reports';
import type { RuntimeEnv } from '../../server/env';
import { adminSessionCookieV1, testEnv } from '../fixtures';

// Invented school: two classes of 2026, four students. No real data.
const UID = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const GRADEBOOK = `
  CREATE SCHEMA gradebook;
  CREATE TABLE gradebook.student_identity (id uuid PRIMARY KEY);
  CREATE TABLE gradebook.turma (id int PRIMARY KEY, ano smallint, codigo text, nome text, etapa smallint, turno text);
  CREATE TABLE gradebook.aluno (id int PRIMARY KEY, ano smallint, nome text, student_uid uuid);
  CREATE TABLE gradebook.vinculo (ano smallint, turma_id int, numero smallint, aluno_id int, situacao smallint);
  CREATE TABLE gradebook.ano_letivo (ano smallint PRIMARY KEY);
  INSERT INTO gradebook.ano_letivo VALUES (2025), (2026);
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
let call: (
  path: string,
  init?: { method?: string; body?: unknown; bytes?: Uint8Array },
  roles?: Role[],
) => Promise<Response>;

beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(
    'CREATE ROLE gradebook_app; CREATE ROLE student_portal_app; CREATE SCHEMA student_portal;',
  );
  await pg.exec(readFileSync('migrations/student-portal/0029_school_calendar_v1.sql', 'utf8'));
  await pg.exec(GRADEBOOK);
  await pg.exec(readFileSync('migrations/student-portal/0054_school_year_v1.sql', 'utf8'));
  for (const file of [
    '0001_library_v1.sql',
    '0002_code_all_digits_v1.sql',
    '0003_photo_copy_v1.sql',
    '0004_grade_v1.sql',
    '0005_drop_genre_v1.sql',
    '0006_author_natural_order_v1.sql',
    '0007_label_printed_v1.sql',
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
  // No Entra in tests: the PROFESSORES group is empty.
  const env = {
    ...testEnv,
    GROUP_PROFESSOR_ID: '',
    GRADEBOOK_DATABASE: database,
    PHOTO_STORAGE_SERVICE_KEY: 'test-storage-key',
  } as unknown as RuntimeEnv;
  call = async (path, init = {}, roles = ['ADMINISTRADOR']) => {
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
  };
});
afterAll(async () => {
  await database.close();
  await server.stop();
  await pg.close();
});

const json = async <T = Record<string, unknown>>(
  response: Promise<Response>,
  status = 200,
): Promise<T> => {
  const answer = await response;
  const value = (await answer.json()) as T;
  expect(answer.status, JSON.stringify(value)).toBe(status);
  return value;
};
const copyId = async (code: string) => (await json<{ id: number }>(call('copies/' + code))).id;
const tomorrow = () => {
  const day = new Date(Date.now() + 2 * 86_400_000);
  return day.toISOString().slice(0, 10);
};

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

    const book = await copyId('LIT-00002');
    const ana = { type: 'student', id: UID(1) };
    await json(call('lend', { body: { person: ana, copyIds: [book] } }), 400);
    await json(call('lend', { body: { person: ana, copyIds: [book], dueOn: tomorrow() } }));
    const busy = await json<{ holders: { name: string }[] }>(
      call('lend', {
        body: { person: { type: 'student', id: UID(2) }, copyIds: [book], dueOn: tomorrow() },
      }),
      409,
    );
    expect(busy.holders[0]!.name).toBe('ANA LIMA (7º ANO A)');
    await json(
      call('lend', {
        body: {
          person: { type: 'student', id: UID(2) },
          copyIds: [book],
          dueOn: tomorrow(),
          replace: true,
        },
      }),
    );

    // Bruno (transferred) returns it worse: a sentence is required.
    await json(call('return', { body: { copyIds: [book], condition: 'ruim' } }), 400);
    await json(
      call('return', { body: { copyIds: [book], condition: 'ruim', note: 'capa rasgada' } }),
    );
    const back = await json<{
      status: string;
      condition: string;
      history: { name: string; note: string }[];
    }>(call('copies/LIT-00002'));
    expect([back.status, back.condition, back.history[0]!.name, back.history[0]!.note]).toEqual([
      'disponivel',
      'ruim',
      'BRUNO COSTA',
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
    const textbook = await copyId('MAT7-0001');
    await json(
      call('lend', { body: { person: { type: 'student', id: UID(2) }, copyIds: [textbook] } }),
    );
    const after = await json<{ students: { books: { code: string }[] }[] }>(
      call(`classes/${seventh.id}`),
    );
    expect(after.students[1]!.books.map((item) => item.code)).toEqual(['MAT7-0001']);

    const overview = await json<{ left: { name: string; books: string[] }[] }>(call('overview'));
    expect(overview.left).toEqual([
      expect.objectContaining({ name: 'BRUNO COSTA', books: ['MAT7-0001 · MATEMÁTICA 7º ANO'] }),
    ]);
  });

  it('"encontrado" não encerra um empréstimo comum', async () => {
    const book = await copyId('LIT-00001');
    const ana = { type: 'student', id: UID(1) };
    await json(call('lend', { body: { person: ana, copyIds: [book], dueOn: tomorrow() } }));
    const found = await json<{ changed: number }>(
      call('copies/status', { body: { copyIds: [book], status: 'found' } }),
    );
    expect(found.changed).toBe(0);
    expect((await json<{ status: string }>(call('copies/LIT-00001'))).status).toBe('emprestado');
    await json(call('return', { body: { copyIds: [book] } }));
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
  });

  it('pergunta o estado ao emprestar, guarda as duas anotações e renova pelo mesmo leitor', async () => {
    const textbook = await copyId('MAT7-0002');
    const ana = { type: 'student', id: UID(1) };
    await json(call('lend', { body: { person: ana, copyIds: [textbook], condition: 'bom' } }));
    expect((await json<{ condition: string }>(call('copies/MAT7-0002'))).condition).toBe('bom');
    await json(call('return', { body: { copyIds: [textbook] } }));

    const book = await copyId('LIT-00001');
    const later = new Date(Date.now() + 9 * 86_400_000).toISOString().slice(0, 10);
    await json(
      call('lend', {
        body: { person: ana, copyIds: [book], dueOn: tomorrow(), note: 'capa solta' },
      }),
    );
    await json(call('lend', { body: { person: ana, copyIds: [book], dueOn: later } }));
    const lent = await json<{ holder: { dueOn: string } }>(call('copies/LIT-00001'));
    expect(lent.holder.dueOn).toBe(later);
    await json(call('return', { body: { copyIds: [book], condition: 'ruim', note: 'molhou' } }));
    const back = await json<{ history: { note: string }[] }>(call('copies/LIT-00001'));
    expect(back.history[0]!.note).toBe('capa solta · molhou');
  });

  it('não apaga o que está com alguém; perdido e encontrado', async () => {
    const textbook = await copyId('MAT7-0001');
    const titles = await json<{ id: number }[]>(call('titles?kind=did'));
    await json(call('titles/delete', { body: { titleIds: [titles[0]!.id] } }), 409);
    await json(call('copies/status', { body: { copyIds: [textbook], status: 'perdido' } }));
    const reader = await json<{ open: { status: string }[] }>(call(`people/student/${UID(2)}`));
    expect(reader.open.map((row) => row.status)).toEqual(['perdido']);
    // The class return does not free a lost book: it leaves only as found or replaced.
    await json(call('return', { body: { copyIds: [textbook] } }));
    expect((await json<{ status: string }>(call('copies/MAT7-0001'))).status).toBe('perdido');
    await json(call('copies/status', { body: { copyIds: [textbook], status: 'found' } }));
    expect(
      (await json<{ status: string; holder: unknown }>(call('copies/MAT7-0001'))).holder,
    ).toBeNull();
  });

  it('exclui empréstimo lançado por engano sem deixar registro', async () => {
    const book = await copyId('LIT-00003');
    await json(
      call('lend', {
        body: { person: { type: 'student', id: UID(1) }, copyIds: [book], dueOn: tomorrow() },
      }),
    );
    const loan = (await json<{ holder: { loanId: number } }>(call('copies/LIT-00003'))).holder
      .loanId;
    await json(call(`loans/${loan}`, { method: 'DELETE' }));
    const copy = await json<{ status: string; history: unknown[] }>(call('copies/LIT-00003'));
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

  it('professor fora do grupo não recebe livro', async () => {
    const book = await copyId('LIT-00002');
    await json(
      call('lend', {
        body: { person: { type: 'teacher', id: UID(8) }, copyIds: [book], dueOn: tomorrow() },
      }),
      404,
    );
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
    const book = await copyId('LIT-00003');
    const ghost = { type: 'student', id: UID(5) };
    await json(call('lend', { body: { person: ghost, copyIds: [book], dueOn: tomorrow() } }), 404);
  });

  it('a ficha do aluno traz a foto pela linha da Relação do ano mais recente', async () => {
    const reader = await json<{ photo: unknown }>(call(`people/student/${UID(4)}`));
    expect(reader.photo).toEqual({ year: 2025, studentId: 4 });
  });

  it('devolução sem estado guarda o estado que o livro tinha', async () => {
    const book = await copyId('LIT-00003');
    await json(
      call('lend', {
        body: { person: { type: 'student', id: UID(1) }, copyIds: [book], dueOn: tomorrow() },
      }),
    );
    await json(call('return', { body: { copyIds: [book] } }));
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
      const title = await json<{ photos: unknown[] }>(call(`titles/${book.id}`));
      expect(title.photos).toEqual([{ id: photo.id, cover: true, fromReturn: false, code: null }]);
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
    const turma = await json<{ year: number; students: { number: number; studentId: number }[] }>(
      call('classes/2'),
    );
    expect(turma.year).toBe(2026);
    expect(turma.students.map((student) => [student.number, student.studentId])).toEqual([
      [1, 1],
      [2, 2],
      [3, 3],
    ]);
  });

  it('o ano seguinte, já aberto, só vale quando as aulas dele começam', async () => {
    const student = (n: number) => call(`people/student/${UID(n)}`);
    const classes = async () =>
      (await json<{ name: string }[]>(call('classes'))).map((item) => item.name);
    const kits = async () =>
      (await json<{ Turma: string }[]>(call('reports/didaticos-turma'))).map((row) => row.Turma);
    const { subjects } = await json<{ subjects: { id: number }[] }>(call('lists'));
    const book = await json<{ id: number }>(
      call('titles', {
        body: {
          kind: 'did',
          name: 'Ciências 8º ano',
          subjectId: subjects[0]!.id,
          grade: 8,
          cycleStart: 2026,
          cycleEnd: 2029,
          quantity: 1,
        },
      }),
    );
    // Ana was enrolled again, Eva is new and Caio did not come back.
    await pg.exec(`INSERT INTO gradebook.ano_letivo VALUES (9999);
      INSERT INTO gradebook.turma VALUES (4, 9999, '8A', '8º ANO A', 8, 'M');
      INSERT INTO gradebook.aluno VALUES (5, 9999, 'ANA LIMA', '${UID(1)}'), (6, 9999, 'EVA NUNES', '${UID(5)}');
      INSERT INTO gradebook.vinculo VALUES (9999, 4, 1, 5, NULL), (9999, 4, 2, 6, NULL);`);
    try {
      expect(await classes()).toEqual(['6º ANO A', '7º ANO A']);
      expect(await json(student(1))).toMatchObject({ photo: { year: 2026, studentId: 1 } });
      expect(await json(student(3))).toMatchObject({ left: false });
      // Who is new already borrows, and is not counted among this year's classes.
      expect(await json(student(5))).toMatchObject({ left: false, group: '8º ANO A' });
      expect(await kits()).not.toContain('8º ANO A');
      await pg.exec(`ALTER TABLE student_portal.school_calendar_v1 DROP CONSTRAINT school_calendar_v1_academic_year_check;
        INSERT INTO student_portal.school_calendar_v1
          VALUES (9999, '[]', 1, now(), gen_random_uuid(), '2000-02-01');`);
      expect(await classes()).toEqual(['8º ANO A']);
      expect(await json(student(1))).toMatchObject({ photo: { year: 9999, studentId: 5 } });
      expect(await json(student(3))).toMatchObject({ left: true });
    } finally {
      await json(call('titles/delete', { body: { titleIds: [book.id] } }));
      await pg.exec(`DELETE FROM student_portal.school_calendar_v1 WHERE academic_year = 9999;
        DELETE FROM gradebook.vinculo WHERE ano = 9999; DELETE FROM gradebook.aluno WHERE ano = 9999;
        DELETE FROM gradebook.turma WHERE ano = 9999; DELETE FROM gradebook.ano_letivo WHERE ano = 9999;`);
    }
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
    const missing = async () =>
      (
        await json<{ attention: { key: string; count: number }[] }>(call('overview'))
      ).attention.find((item) => item.key === 'label')?.count ?? 0;
    const before = await missing();
    const book = await labelBook('Etiquetas novas');
    const [first, second, third] = await book.copies();
    expect(await missing()).toBe(before + 3);
    await json(call('copies/labels', { body: { copyIds: [first!.id], printed: true } }));
    const labels = async (body: unknown) =>
      (await json<{ copies: { id: number; code: string }[] }>(call('labels', { body }))).copies;
    expect(await labels({ titleIds: [book.id] })).toEqual([
      { id: second!.id, code: second!.code },
      { id: third!.id, code: third!.code },
    ]);
    // A reprint of the copies given brings them even with a label.
    expect(await labels({ copyIds: [first!.id] })).toEqual([{ id: first!.id, code: first!.code }]);
    expect(await missing()).toBe(before + 2);
    // A copy lost with a reader is not on the shelf: no label to print.
    await json(
      call('lend', {
        body: {
          person: { type: 'student', id: UID(1) },
          copyIds: [third!.id],
          dueOn: '2099-12-31',
        },
      }),
    );
    await json(call('copies/status', { body: { copyIds: [third!.id], status: 'perdido' } }));
    expect(await labels({ titleIds: [book.id] })).toEqual([{ id: second!.id, code: second!.code }]);
    expect(await missing()).toBe(before + 1);
    await json(call('copies/status', { body: { copyIds: [third!.id], status: 'found' } }));
    await json(call('titles/delete', { body: { titleIds: [book.id] } }));
    expect(await missing()).toBe(before);
  });
});
