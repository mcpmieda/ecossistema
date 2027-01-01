// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleTeachersPanelRequestV1 } from '../../../server/gradebook/http/teachers-panel-routes-v1';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import type { AskedLineV1, AskedV1 } from '../../../shared/teachers/assistant-v1';
import { TEACHERS_PANEL_PATH_V1 } from '../../../shared/teachers/panel-v1';
import { PAPER_BYTES_V1, PAPER_PATH_V1 } from '../../../shared/teachers/paper-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const HELENA = '22222222-2222-4222-8222-000000000001';
type Who = Parameters<typeof adminSessionCookieV1>[0];
const TEACHER: Who = { oid: HELENA, name: 'Helena Duarte', roles: ['PROFESSOR'] };
const OFFICE: Who = {
  oid: '11111111-1111-4111-8111-111111111111',
  name: 'Secretaria Inventada',
  roles: ['ADMINISTRADOR'],
};
const ASKED: AskedV1 = {
  from: 'paper',
  ears: null,
  text: 'Notas do 6º A.xlsx',
  said: 'Prova do 6A: 27 notas.',
  by: 'page',
  did: null,
  where: '6A, sala',
  cost: 0,
  opened: null,
  spoken: null,
  written: null,
  answered: 400,
  moment: null,
  instead: null,
};
const KEY = 'chave-inventada';
const latin = (text: string) => Uint8Array.from(text, (letter) => letter.codePointAt(0)!);
const WORKBOOK = latin('PK\u0003\u0004 as notas');

let school: PGlite;
/** The school's storage, by the address of each file, whether it answers and what happens as a file gets there. */
const stored = new Map<string, Uint8Array>();
let isAway = false;
let onStored = async () => 200;
const STORAGE = /^https:\/\/\w+\.supabase\.co\/storage\/v1\/object\/(?:authenticated\/)?/u;
async function storage(address: string, { method = 'GET', body, headers }: RequestInit = {}) {
  expect((headers as Record<string, string>).apikey).toBe(KEY);
  if (isAway) return new Response(null, { status: 500 });
  const path = address.replace(STORAGE, '');
  if (method === 'POST') {
    stored.set(path, new Uint8Array(await new Response(body).arrayBuffer()));
    return new Response(null, { status: await onStored() });
  }
  if (method === 'DELETE')
    for (const one of (JSON.parse(body as string) as { prefixes: string[] }).prefixes)
      stored.delete(`${path}/${one}`);
  const file = method === 'GET' ? stored.get(path) : new Uint8Array();
  return file ? new Response(new Uint8Array(file)) : new Response(null, { status: 404 });
}

const env = () =>
  ({
    ...testEnv,
    PHOTO_STORAGE_SERVICE_KEY: KEY,
    GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
  }) as never;
async function send(bytes: Uint8Array, more: Partial<AskedV1> = {}, who: Who = TEACHER) {
  const body = new FormData();
  body.append('pedido', JSON.stringify({ ...ASKED, ...more }));
  body.append('arquivo', new Blob([new Uint8Array(bytes)]), 'arquivo');
  const cookie = await adminSessionCookieV1(who);
  const response = await handleTeachersPortalRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${PAPER_PATH_V1}?registro=1`, {
      method: 'POST',
      headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN },
      body,
    }),
    env(),
  );
  return response!.status;
}
async function panel(what: string, who: Who = OFFICE): Promise<Response> {
  const cookie = await adminSessionCookieV1(who);
  const address = `${testEnv.OFFICIAL_ORIGIN}${TEACHERS_PANEL_PATH_V1}?ano=${YEAR}&${what}`;
  return (await handleTeachersPanelRequestV1(
    new Request(address, { headers: { cookie } }),
    env(),
  ))!;
}
const lines = async () => (await (await panel(`pedidos=${HELENA}`)).json()) as AskedLineV1[];

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,acesso) VALUES ('${HELENA}','Helena Duarte',true);
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true`);
  stored.clear();
  isAway = false;
  onStored = async () => 200;
  vi.stubGlobal('fetch', storage);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}, 60_000);
afterEach(() => vi.unstubAllGlobals());

describe('a paper sent to the robot', () => {
  it('is kept with what came of it, and opened as it was sent, only by the administration', async () => {
    expect(await send(WORKBOOK)).toBe(200);
    expect(await send(latin('%PDF-1.7'), { text: "lista d'Ávila" })).toBe(200);
    const [pdf, workbook] = await lines();
    expect(workbook).toMatchObject({ from: 'paper', text: 'Notas do 6º A.xlsx', file: 'xlsx' });
    expect([...stored.keys()].every((path) => path.startsWith(`teacher-papers/${HELENA}/`))).toBe(
      true,
    );
    const opened = await panel(`arquivo=${workbook!.id}`);
    expect(new Uint8Array(await opened.arrayBuffer())).toEqual(WORKBOOK);
    expect(opened.headers.get('Content-Type')).toContain('spreadsheetml.sheet');
    expect(opened.headers.get('Content-Disposition')).toBe(
      "attachment; filename*=UTF-8''Notas%20do%206%C2%BA%20A.xlsx",
    );
    expect(opened.headers.get('Cache-Control')).toContain('no-store');
    expect((await panel(`arquivo=${pdf!.id}`)).headers.get('Content-Disposition')).toBe(
      "inline; filename*=UTF-8''lista%20d%27%C3%81vila.pdf",
    );
    // What is only called a workbook is never opened as a page of the site.
    expect(await send(latin('<table>'), { text: 'sistema.html' })).toBe(200);
    const page = (await panel(`arquivo=${(await lines())[0]!.id}`)).headers;
    expect([page.get('Content-Type'), page.get('Content-Disposition')]).toEqual([
      'application/vnd.ms-excel',
      "attachment; filename*=UTF-8''sistema.html.xls",
    ]);
    expect((await panel(`arquivo=${workbook!.id}`, TEACHER)).status).toBe(403);
    expect((await panel('arquivo=999')).status).toBe(404);
    expect((await panel('arquivo=1;2')).status).toBe(400);
  });
  it('is not kept when the school keeps nothing, and what came of it is, when only the storage is away', async () => {
    isAway = true;
    expect(await send(WORKBOOK)).toBe(200);
    expect(await lines()).toMatchObject([{ text: 'Notas do 6º A.xlsx', file: null }]);
    isAway = false;
    await school.exec('UPDATE gradebook.painel_professores SET assistente_registro=false');
    expect(await send(WORKBOOK)).toBe(200);
    expect(await lines()).toHaveLength(1);
    expect(stored.size).toBe(0);
  });
  it('is not left where nobody would find it', async () => {
    // It got there, and the storage did not say so.
    onStored = async () => 504;
    expect(await send(WORKBOOK)).toBe(200);
    expect(await lines()).toMatchObject([{ text: 'Notas do 6º A.xlsx', file: null }]);
    // The school stops keeping them in the meantime.
    onStored = async () => {
      await school.exec('UPDATE gradebook.painel_professores SET assistente_registro=false');
      return 200;
    };
    expect(await send(WORKBOOK)).toBe(200);
    expect(await lines()).toHaveLength(1);
    expect(stored.size).toBe(0);
  });
  it('is only a document or a photo, of a size the page sends, by who may come in', async () => {
    expect(await send(latin('MZ um programa'))).toBe(400);
    expect(await send(new Uint8Array())).toBe(400);
    expect(await send(WORKBOOK, { answered: -1 })).toBe(400);
    const heavy = new Uint8Array(PAPER_BYTES_V1 + 100_000);
    heavy.set(WORKBOOK);
    expect(await send(heavy)).toBe(413);
    expect(await send(WORKBOOK, {}, { ...TEACHER, roles: ['ALUNO'] })).toBe(403);
    await school.exec('UPDATE gradebook.professor_conta SET acesso=false');
    expect(await send(WORKBOOK)).toBe(403);
    expect(stored.size).toBe(0);
  });
  it('goes after its days, and its line only once the file is gone', async () => {
    const age = () =>
      school.exec("UPDATE gradebook.assistente_pedido SET em=now()-interval '91 days'");
    await send(WORKBOOK);
    await age();
    isAway = true;
    expect(await send(WORKBOOK, { text: 'outra.xlsx' })).toBe(200);
    expect(await lines()).toHaveLength(2);
    isAway = false;
    await send(WORKBOOK, { text: 'mais uma.xlsx' });
    expect((await lines()).map(({ text }) => text)).toEqual(['mais uma.xlsx', 'outra.xlsx']);
    expect(stored.size).toBe(1);
    // In the holidays nobody asks the robot for anything, and they go when the panel is opened.
    await age();
    expect((await panel('')).status).toBe(200);
    expect(await lines()).toHaveLength(0);
    expect(stored.size).toBe(0);
  });
});
// Each one is some 100 MB, kept until the file ends.
afterEach(() => school.close());
