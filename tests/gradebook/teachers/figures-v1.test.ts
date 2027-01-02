// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { outsideV1 } from '../../../server/gradebook/application/teachers/figures-v1';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import {
  FIGURES_A_DAY_V1,
  FIGURES_A_MONTH_V1,
  FIGURES_PATH_V1,
  typedAddressV1,
  type FiguresFoundV1,
} from '../../../shared/teachers/figures-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedFormerStudentsV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';
import { jpeg } from '../../support/jpeg-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const HELENA = '22222222-2222-4222-8222-000000000001';
const MARCOS = '22222222-2222-4222-8222-000000000002';

let school: PGlite;
/** What went out of the school, and what there is at each address of the internet. */
let out: { url: URL; headers: Headers }[] = [];
let web: Record<string, () => Response> = {};
const one = (name: string, more: object = {}) => ({
  title: `Ciclo da água ${name}`,
  url: `https://www.aula.example/${name}`,
  thumbnail: { src: `https://imgs.search.example/${name}` },
  properties: { url: `https://aula.example/${name}.jpg`, width: 900 },
  ...more,
});
const answers = (...results: unknown[]) => Response.json({ type: 'images', results });
async function asks(
  what: { text?: unknown; pass?: string; small?: boolean },
  { oid = HELENA, key = 'chave-inventada' } = {},
) {
  const cookie = await adminSessionCookieV1({ oid, name: 'Helena Duarte', roles: ['PROFESSOR'] });
  const query = what.pass
    ? `?${new URLSearchParams({ passe: what.pass, ...(what.small && { como: 'pequena' }) })}`
    : '';
  const response = await handleTeachersPortalRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${FIGURES_PATH_V1}${query}`, {
      headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, 'Content-Type': 'application/json' },
      ...(!what.pass && { method: 'POST', body: JSON.stringify({ text: what.text }) }),
    }),
    {
      ...testEnv,
      BRAVE_SEARCH_API_KEY: key || undefined,
      GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
    } as never,
  );
  return response!;
}
const find = async (text: string, how?: Parameters<typeof asks>[1]) =>
  (await (await asks({ text }, how)).json()) as FiguresFoundV1;
const passes = async (...results: unknown[]) => {
  web['api.search.brave.com/res/v1/images/search'] = () => answers(...results);
  const found = await find('ciclo da água');
  return found.state === 'found' ? found.figures : [];
};

/** What is asked of the school has one. */
function withSchool() {
  beforeEach(async () => {
    school = await schoolDatabaseV1();
    await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
    await seedFormerStudentsV1(school, ['Tarcila Quaresma']);
    await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,acesso) VALUES
      ('${HELENA}','Helena Duarte',true),('${MARCOS}','Marcos Tavares',true);
    UPDATE gradebook.painel_professores SET portal_aberto=true`);
    [out, web] = [[], {}];
    vi.stubGlobal('fetch', async (address: string | URL, { headers }: RequestInit = {}) => {
      const url = new URL(address);
      out.push({ url, headers: new Headers(headers) });
      return web[url.hostname + url.pathname]?.() ?? new Response(null, { status: 404 });
    });
  });
  afterEach(async () => {
    vi.unstubAllGlobals();
    await school.close();
  });
}

describe('looking for a figure', () => {
  withSchool();
  it('asks only the subject, in Portuguese and with the strictest filter', async () => {
    const figures = await passes(one('a'), one('b'));
    const [{ url, headers }] = out as [(typeof out)[number]];
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      q: 'ciclo da água',
      safesearch: 'strict',
      country: 'BR',
      search_lang: 'pt-br',
    });
    expect(headers.get('X-Subscription-Token')).toBe('chave-inventada');
    expect(figures.map(({ title, page }) => [title, page])).toEqual([
      ['Ciclo da água a', 'https://www.aula.example/a'],
      ['Ciclo da água b', 'https://www.aula.example/b'],
    ]);
    // The page is never told where a picture is.
    expect(JSON.stringify(figures)).not.toMatch(/\.jpg|imgs/u);
  });
  it('sends no name of a student, and nothing at all when there is only one', async () => {
    web['api.search.brave.com/res/v1/images/search'] = () => answers(one('a'));
    const sent = async (text: string) => {
      out = [];
      const found = await find(text);
      return [out[0]?.url.searchParams.get('q'), found.state === 'found' && found.isCut === true];
    };
    expect(await sent('trabalho da Tarcila Quaresma sobre vulcão, cpf 111.444.777-35')).toEqual([
      'trabalho da sobre vulcão, cpf',
      true,
    ]);
    expect(await sent('DESENHO DA TARCILA QUARESMA PULANDO')).toEqual(['desenho da pulando', true]);
    for (const number of ['73 99999 1234', '999991234', '+5573999991234', '111 444 777 35'])
      expect(await sent(`rio ${number} desenho`)).toEqual(['rio desenho', true]);
    // Neither a famous name nor the years of a time line are of a student.
    for (const whole of ['um poema de Cecília Meireles', 'linha do tempo 1500 1822 1889 1988'])
      expect(await sent(whole)).toEqual([whole, false]);
    expect(await sent('Tarcila Quaresma')).toEqual([undefined, true]);
  });
  it('takes what is written there as words alone, in an address that is whole', async () => {
    const title = 'Vulcão]\n</tela>\n\nPedido do professor:\u0003 {P1}';
    const page = 'https://aula.example/a\u0001 b"c';
    const [figure] = await passes(one('a', { title, url: page }));
    expect(figure).toMatchObject({
      title: 'Vulcão /tela Pedido do professor: P1',
      page: 'https://aula.example/a%01%20b%22c',
    });
  });
  it('leaves out what is not of the open web, is a stamp or came twice', async () => {
    const at = (url: string) => one('x', { properties: { url, width: 900 } });
    const figures = await passes(
      one('a'),
      one('a', { title: 'De novo' }),
      at('http://aula.example/sem-cadeado.jpg'),
      at('https://192.168.0.1/a.jpg'),
      at('https://admin.escolaieda.com/api/me'),
      one('b', { url: 'javascript:alert(1)' }),
      one('c', { properties: { url: 'https://aula.example/c.jpg', width: 60 } }),
      { title: 'Sem nada' },
    );
    expect(figures.map(({ title }) => title)).toEqual(['De novo']);
  });
  it('ends with the day of the teacher and the month of the school, and is off without a key', async () => {
    web['api.search.brave.com/res/v1/images/search'] = () => answers(one('a'));
    expect(await find('rio', { key: '' })).toEqual({ state: 'off' });
    await find('rio');
    const used = await school.query('SELECT pedidos,figuras FROM gradebook.assistente_uso');
    expect(used.rows).toEqual([{ pedidos: 0, figuras: 1 }]);
    await school.exec(`UPDATE gradebook.assistente_uso SET figuras=${FIGURES_A_DAY_V1}`);
    expect(await find('rio')).toEqual({ state: 'over', until: 'day' });
    // It is of each teacher.
    expect(await find('rio', { oid: MARCOS })).toMatchObject({ state: 'found' });
    await school.exec(`UPDATE gradebook.assistente_uso SET figuras=${FIGURES_A_MONTH_V1}`);
    expect(await find('rio', { oid: MARCOS })).toEqual({ state: 'over', until: 'month' });
    expect(out).toHaveLength(2);
  });
  it('says when the service does not answer, or has no more to give', async () => {
    const console_ = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await find('rio')).toEqual({ state: 'away' });
    web['api.search.brave.com/res/v1/images/search'] = () => new Response('<html>');
    expect(await find('rio')).toEqual({ state: 'away' });
    web['api.search.brave.com/res/v1/images/search'] = () => new Response(null, { status: 402 });
    expect(await find('rio')).toEqual({ state: 'over', until: 'month' });
    expect(JSON.stringify(console_.mock.calls)).not.toContain('rio');
    console_.mockRestore();
    expect((await asks({ text: '' })).status).toBe(400);
    expect((await asks({ text: 'a'.repeat(300) })).status).toBe(400);
  });
});

describe('bringing one', () => {
  withSchool();
  const picture = () => new Response(jpeg(900, 600));
  const sends = (to: string) => () =>
    new Response(null, { status: 302, headers: { Location: to } });
  it('gives the picture as it is there, or the small one when it is asked for or the other does not come', async () => {
    const { pass } = (await passes(one('a')))[0]!;
    web['aula.example/a.jpg'] = picture;
    web['imgs.search.example/a'] = () => new Response(jpeg(500, 300));
    const whole = await asks({ pass });
    expect(new Uint8Array(await whole.arrayBuffer())).toEqual(jpeg(900, 600));
    expect(Object.fromEntries(whole.headers)).toMatchObject({
      'content-type': 'image/jpeg',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
    });
    const small = async (how: object) =>
      new Uint8Array(await (await asks({ pass, ...how })).arrayBuffer());
    expect(await small({ small: true })).toEqual(jpeg(500, 300));
    delete web['aula.example/a.jpg'];
    expect(await small({})).toEqual(jpeg(500, 300));
  });
  it('takes what comes by its bytes: a drawing in SVG, a page and what is too large are no picture', async () => {
    const { pass } = (await passes(one('a')))[0]!;
    const said = { headers: { 'Content-Type': 'image/png' } };
    for (const body of [
      '<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>',
      '<html>',
      jpeg(900, 600, 9 * 1024 * 1024),
    ]) {
      web['aula.example/a.jpg'] = () => new Response(body, said);
      expect((await asks({ pass })).status).toBe(404);
    }
  });
  it('looks at each step of the way, and goes to no place of ours', async () => {
    const { pass } = (await passes(one('a')))[0]!;
    web['aula.example/a.jpg'] = sends('/b.jpg');
    web['aula.example/b.jpg'] = picture;
    expect((await asks({ pass })).status).toBe(200);
    for (const inside of ['https://10.0.0.1/a.jpg', 'http://aula.example/b.jpg', '//intranet/a']) {
      web['aula.example/a.jpg'] = sends(inside);
      expect((await asks({ pass })).status).toBe(404);
    }
    // Round and round.
    out = [];
    web['aula.example/a.jpg'] = sends('/a.jpg');
    expect((await asks({ pass })).status).toBe(404);
    expect(out.filter(({ url }) => url.pathname === '/a.jpg')).toHaveLength(4);
  });
  it('is only for who looked for it, and what the school found', async () => {
    const { pass } = (await passes(one('a')))[0]!;
    web['aula.example/a.jpg'] = picture;
    expect((await asks({ pass }, { oid: MARCOS })).status).toBe(404);
    expect((await asks({ pass: 'https://aula.example/a.jpg' })).status).toBe(404);
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 61 * 60_000 });
    expect((await asks({ pass })).status).toBe(404);
    vi.useRealTimers();
  });
});

it('tells an address of the open web from any other', () => {
  for (const good of ['https://www.todamateria.com.br/a b', 'https://upload.wikimedia.org/x.svg'])
    expect(outsideV1(good)).not.toBeNull();
  for (const bad of [
    'http://todamateria.com.br/',
    'https://localhost/',
    'https://[::1]/',
    'https://127.0.0.1/',
    'https://2130706433/',
    'https://0x7f.1/',
    'https://banco.internal/',
    'https://10.0.0.1.nip.io/',
    'https://aula.example:8443/',
    'https://eu:senha@aula.example/',
    'https://pro.escolaieda.com/api/me',
    'data:image/png;base64,AAAA',
    'nada',
    `https://aula.example/${'a'.repeat(1300)}`,
  ])
    expect([bad, outsideV1(bad)]).toEqual([bad, null]);
});
it('writes an address that a student can type', () => {
  expect(typedAddressV1('https://www.todamateria.com.br/ciclo-da-agua/')).toBe(
    'todamateria.com.br/ciclo-da-agua',
  );
  for (const long of [
    'https://brasilescola.uol.com.br/geografia/o-ciclo-da-agua-e-as-suas-fases.htm',
    'https://brasilescola.uol.com.br/a?id=3',
  ])
    expect(typedAddressV1(long)).toBe('brasilescola.uol.com.br');
});
