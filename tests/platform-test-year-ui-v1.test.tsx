// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TEST_YEAR_HEADER_V1, TEST_YEAR_PATH_V1, type TestYearV1 } from '../shared/test-year-v1';

const READY: TestYearV1 = { year: 2026, weeks: 15, done: 9, steps: 9 };
/** What the school was asked, and what it answers to each. */
const asked: Request[] = [];
let answer: (address: string) => Promise<unknown>;
/** The page opened at an address, as a new one: where it is, is read once. */
async function open(address: string) {
  vi.resetModules();
  history.replaceState(null, '', address);
  return import('../src/shared/test-year/test-year-v1');
}
beforeEach(() => {
  asked.length = 0;
  sessionStorage.clear();
  localStorage.clear();
  answer = async () => ({ testYear: null });
  window.fetch = async (input, init) => {
    const request = new Request(new URL(String(input), location.href), init);
    asked.push(request);
    const said = await answer(request.url);
    return said === undefined ? new Response(null, { status: 503 }) : Response.json(said);
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('is of the page: an address opens it, a reload keeps it, and every request of the page says so', async () => {
  const school = await open('/?r=1#/banco-de-notas');
  expect(school.isInTestYearV1).toBe(false);
  await fetch('/api/me');
  const test = await open('/?r=1&teste=15#/banco-de-notas');
  expect(test.TEST_WEEKS_V1).toBe(15);
  expect(location.href).toMatch(/\/\?r=1#\/banco-de-notas$/u);
  await fetch('/api/me');
  await fetch('https://outro.example/api/me');
  expect(asked.map((request) => request.headers.get(TEST_YEAR_HEADER_V1))).toEqual([
    null,
    '1',
    null,
  ]);
  expect(Math.round((Date.now() - test.schoolNowV1().getTime()) / 86_400_000)).toBe(105);
  expect((await open('/')).TEST_WEEKS_V1).toBe(15);
  // What opens in a tab of its own goes on in it: that tab knows nothing of this one.
  const portal = '/professores?professor=pessoa&ano=2026';
  expect(test.inThisYearV1(portal)).toBe(`${portal}&teste=15`);
  expect(school.inThisYearV1(portal)).toBe(portal);
  sessionStorage.clear();
  expect((await open('/')).TEST_WEEKS_V1).toBeNull();
  // An address somebody wrote by hand.
  expect((await open('/?teste=amanha')).isInTestYearV1).toBe(false);
});

/** The browser was closed, as Android does by itself, and opens the same address again. */
const comeBack = () => {
  sessionStorage.clear();
  return open(location.href);
};
it('is kept by the Centro as any other year, and not by the page of a teacher', async () => {
  (await open('/')).openTestYearV1(15);
  expect((await comeBack()).TEST_WEEKS_V1).toBe(15);
  // Opened from a tab that is in the school: its address says nothing of the test.
  sessionStorage.clear();
  expect((await open('/professores?ano=2026')).TEST_WEEKS_V1).toBeNull();
  (await open('/')).openTestYearV1(null);
  expect((await comeBack()).TEST_WEEKS_V1).toBeNull();
});

it('goes on in the address of the page of a teacher, until they leave it', async () => {
  await open('/professores?professor=pessoa&teste=15#notas');
  const again = await comeBack();
  expect(again.TEST_WEEKS_V1).toBe(15);
  again.openTestYearV1(null);
  expect(location.href).toMatch(/\/professores\?professor=pessoa#notas$/u);
  const school = await comeBack();
  expect(school.isInTestYearV1).toBe(false);
  // Who is only let in the test: the door sends them to it.
  school.openTestYearV1(15);
  expect((await comeBack()).TEST_WEEKS_V1).toBe(15);
});

it('says on every page where one is, and leaves only when asked to', async () => {
  await open('/?teste=15');
  const { TestYearBarV1 } = await import('../src/shared/test-year/test-year-bar-v1');
  render(<TestYearBarV1 />);
  expect(screen.queryByRole('button', { name: 'Sair do teste' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Ano de teste' }));
  expect(sessionStorage.getItem('ano-teste')).toBe('15');
  await userEvent.click(screen.getByRole('button', { name: 'Sair do teste' }));
  expect((await open('/')).isInTestYearV1).toBe(false);
});

async function openSetting() {
  await open('/');
  const { TestYearSettingV1 } = await import('../src/platform/test-year-setting-v1');
  render(<TestYearSettingV1 />);
  return userEvent.setup();
}
const operations = async () =>
  Promise.all(
    asked
      .filter(({ url, method }) => url.endsWith(TEST_YEAR_PATH_V1) && method === 'POST')
      .map(async (request) => ((await request.clone().json()) as { operation: string }).operation),
  );

it('makes the copy step after step, and goes on from where it stopped', async () => {
  const user = await openSetting();
  const steps = [{ ...READY, done: 0 }, { ...READY, done: 4 }, undefined, READY];
  answer = async () => {
    const next = steps.shift();
    return next && { testYear: next };
  };
  await user.click(await screen.findByRole('button', { name: 'Criar ano de teste' }));
  expect(await screen.findByText('Parou em 4 de 9 passos')).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toContain('Não deu certo agora');
  await user.click(screen.getByRole('button', { name: 'Continuar' }));
  expect(await screen.findByRole('button', { name: 'Abrir 2026 teste' })).toBeTruthy();
  expect(await operations()).toEqual(['create', 'continue', 'continue', 'continue']);
});

it('is only deleted after a question', async () => {
  answer = async () => ({ testYear: READY });
  const user = await openSetting();
  await user.click(await screen.findByRole('button', { name: 'Excluir' }));
  await user.click(await screen.findByRole('button', { name: 'Cancelar' }));
  expect(await operations()).toEqual([]);
  await user.click(screen.getByRole('button', { name: 'Excluir' }));
  answer = async () => ({ testYear: null });
  await user.click((await screen.findAllByRole('button', { name: 'Excluir' })).at(-1)!);
  expect(await screen.findByRole('button', { name: 'Criar ano de teste' })).toBeTruthy();
  expect(await operations()).toEqual(['remove']);
});

const years = {
  contractVersion: 2,
  state: 'ready',
  operation: 'bootstrap',
  currentYear: 2026,
  years: [
    { year: 2026, minimumApprovalMilli: 60000, maxCouncilComponents: 2 },
    { year: 2025, minimumApprovalMilli: 60000, maxCouncilComponents: 2 },
  ],
};
async function openSelector(address: string) {
  await open(address);
  answer = async (url) => (url.endsWith(TEST_YEAR_PATH_V1) ? { testYear: READY } : years);
  const { GradebookYearProvider, GradebookYearSelectV1 } =
    await import('../src/platform/gradebook-year-provider');
  render(
    <GradebookYearProvider>
      <GradebookYearSelectV1 />
    </GradebookYearProvider>,
  );
  return screen.findByRole('button', { name: /Ano letivo/u });
}
it('is one more in the list of the years, and the one chosen while the page is in it', async () => {
  const select = await openSelector('/');
  expect(select.textContent).toContain('2026');
  await waitFor(() => expect(asked.some(({ url }) => url.endsWith(TEST_YEAR_PATH_V1))).toBe(true));
  await userEvent.click(select);
  const options = await screen.findAllByRole('option');
  expect(options.map(({ textContent }) => textContent)).toEqual(['2026 teste', '2026', '2025']);
  cleanup();
  expect((await openSelector('/?teste=15')).textContent).toContain('2026 teste');
});
it('opens again on the day of the copy, when it was made again since', async () => {
  await openSelector('/?teste=14');
  await waitFor(() => expect(sessionStorage.getItem('ano-teste')).toBe('15'));
});
