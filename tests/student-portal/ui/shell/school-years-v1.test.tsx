import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  selfResponseV1,
  selfWaitingV1,
  type SelfResponseV1,
} from '../../../../shared/student-portal-contracts/self-v1';
import * as qrMediaV1 from '../../../../src/features/student-portal/auth/qr-media-v1';
import { createPortalSelfClientV1 } from '../../../../src/features/student-portal/shared/self-client-v1';
import { StudentPortalPageV1 } from '../../../../src/features/student-portal/shell/student-shell-v1';
import { createPortalStatusClientV1 } from '../../../../src/features/student-portal/shell/portal-notices-v1';
import { StudentPortalApp } from '../../../../src/student-portal/app';
import { enableStudentDiagnosticsV1 } from '../../../../src/student-portal/diagnostics-v1';
import {
  SYNTHETIC_ID_V1,
  SYNTHETIC_QR_V1,
  SYNTHETIC_SELF_V1,
} from '../../fixtures/contracts-fixtures-v1';

/** The Portal of one invented student over the server's routes, each school year with its own data. */
const meta = { contractVersion: 1, requestId: SYNTHETIC_ID_V1 };
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
const INCIDENT = {
  id: '66666666-6666-4666-8666-666666666666',
  kind: 'ADVERTÊNCIA',
  date: '2026-09-29',
  leave: null,
  description: 'Ocorrência inventada de 2026.',
  acknowledgedAt: null,
};
/** The page of a year: its class, a discipline of its own and the attendance only where the school shows it. */
const pageOf = (year: number, years?: number[], fields: Partial<SelfResponseV1> = {}) =>
  selfResponseV1.parse({
    ...SYNTHETIC_SELF_V1,
    requestId: crypto.randomUUID(),
    profile: {
      ...SYNTHETIC_SELF_V1.profile,
      classLabel: `Turma de ${year}`,
      link: { academicYear: year, studentId: year },
    },
    subjects: [
      {
        subjectId: year,
        label: `Disciplina de ${year}`,
        order: 1,
        periods: [
          {
            period: 'T1',
            final: { kind: 'score', value: year - 2010, maximum: 30, meetsMinimum: null },
          },
        ],
      },
    ],
    ...(years ? { years } : {}),
    ...(year === 2026 ? { showFrequency: true, showSchedule: true, showIncidents: true } : {}),
    ...fields,
  });

type AnswerV1 = () => Response | Promise<Response>;
/** The server of one student: `years` in its order, the first one opening by itself. */
function serverV1(years: number[], pages: Record<number, unknown> = {}) {
  const calls: string[] = [];
  let signedIn = true;
  const answers: Record<string, AnswerV1 | undefined> = {};
  const attendance = { contractVersion: 1, state: 'ready' };
  const routes: Record<string, (year: number) => Response> = {
    '/api/student/session': () =>
      signedIn
        ? json({
            ...meta,
            state: 'authenticated',
            expiresAt: new Date(Date.now() + 3600_000).toISOString(),
            persistent: true,
          })
        : json({ ...meta, state: 'unauthenticated' }, 401),
    '/api/student/me': (year) =>
      years.includes(year)
        ? json(pages[year] ?? pageOf(year, years.length > 1 ? years : undefined))
        : json({ ...meta, state: 'invalid-request' }, 400),
    '/api/student/frequency': (year) =>
      json({
        contractVersion: 2,
        state: 'ready',
        academicYear: year,
        today: `${year}-10-22`,
        lastReadAt: null,
        months: [],
        schoolYear: null,
        comment: { kind: 'near-limit', tone: 'alert', text: `Muitas faltas em ${year}.` },
      }),
    '/api/student/schedule': (academicYear) =>
      json({
        ...attendance,
        academicYear,
        classes: [],
        now: new Date().toISOString(),
        daysOff: [],
        schoolYear: null,
      }),
    '/api/student/incidents': (academicYear) =>
      json({ ...attendance, academicYear, incidents: [INCIDENT] }),
    '/api/student/incidents/acknowledge': () =>
      json({ ...attendance, acknowledgedAt: '2026-10-29T12:40:00.000Z' }),
    '/api/student/photo': () => new Response(null, { status: 204 }),
    '/api/student/status': () =>
      json({
        ...meta,
        state: 'status',
        scope: 'student',
        serverNow: new Date().toISOString(),
        notices: {
          access: 'open',
          accessOpensAt: null,
          gradesReleaseAt: null,
          disclosureEnded: { period: 'T1', at: `${years[0]}-05-20T18:00:00-03:00` },
        },
      }),
    '/api/student/auth/challenge': () =>
      json({ ...meta, state: 'credential-required', next: 'password' }),
    '/api/student/auth/login': () => {
      signedIn = true;
      return routes['/api/student/session']!(0);
    },
    '/api/student/auth/logout': () => {
      signedIn = false;
      return json({ ...meta, state: 'logged-out' });
    },
  };
  const fetcher = vi.fn(async (input: string, init?: RequestInit) => {
    const url = new URL(input, 'https://aluno.escolaieda.com');
    const path = url.pathname + (url.pathname === '/api/student/session' ? '' : url.search);
    calls.push(path);
    const response =
      (await answers[path]?.()) ??
      routes[url.pathname]!(Number(url.searchParams.get('year') ?? years[0]));
    init?.signal?.throwIfAborted();
    return response;
  });
  return {
    calls,
    fetcher,
    /** Another answer for an address, until it is given back. */
    answer: (path: string, value?: AnswerV1) => {
      answers[path] = value;
    },
    /** The address answers only when it is released, late. */
    hold: (path: string) => {
      let release!: () => void;
      const waiting = new Promise<void>((resolve) => {
        release = resolve;
      });
      const url = new URL(path, 'https://aluno.escolaieda.com');
      answers[path] = async () => {
        await waiting;
        return routes[url.pathname]!(Number(url.searchParams.get('year') ?? years[0]));
      };
      return () => {
        answers[path] = undefined;
        release();
      };
    },
  };
}
type ServerV1 = ReturnType<typeof serverV1>;

function open(server: ServerV1) {
  vi.stubGlobal('fetch', server.fetcher);
  render(
    <StudentPortalApp
      client={createPortalSelfClientV1({ fetch: server.fetcher })}
      statusClient={createPortalStatusClientV1({ fetch: server.fetcher })}
    />,
  );
}
const yearTabs = () => screen.getByRole('tablist', { name: 'Ano letivo' });
const yearTab = (year: number) => within(yearTabs()).getByRole('tab', { name: String(year) });
const marked = () =>
  within(yearTabs())
    .getAllByRole('tab')
    .filter((tab) => tab.getAttribute('aria-selected') === 'true')
    .map((tab) => tab.textContent);
const menu = () =>
  within(screen.getByRole('navigation', { name: 'Menu do Portal' }))
    .getAllByRole('button')
    .map((item) => item.querySelector('.pa3-nav-label')?.textContent);
/** Chooses another year and waits for its page. */
const change = async (year: number) => {
  await userEvent.setup().click(yearTab(year));
  await screen.findByText(`Turma de ${year}`);
};
const shownPage = () =>
  document.querySelector('.pa3-nav-item[aria-current="page"] .pa3-nav-label')?.textContent;
const inDiscipline = () => screen.queryByRole('button', { name: 'Voltar para o boletim' }) !== null;
/** The phone's Back. */
const back = () =>
  act(async () => {
    const moved = new Promise((resolve) =>
      window.addEventListener('popstate', resolve, { once: true }),
    );
    window.history.back();
    await moved;
  });
const reads = (server: ServerV1, path: string) =>
  server.calls.filter((call) => call.startsWith(path));

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  globalThis.localStorage.clear();
  // The security channel is not under test: a socket that never opens.
  vi.stubGlobal(
    'WebSocket',
    class {
      send() {}
      close() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the student with one school year', () => {
  it('sees no choice of year, and each page asks for the one on screen', async () => {
    const server = serverV1([2026]);
    open(server);
    await screen.findByText('Turma de 2026');
    for (const page of ['frequency', 'schedule', 'incidents'])
      await waitFor(() =>
        expect(reads(server, `/api/student/${page}`)).toEqual([`/api/student/${page}?year=2026`]),
      );
    expect(screen.queryByRole('tablist', { name: 'Ano letivo' })).toBeNull();
    expect(reads(server, '/api/student/me')).toEqual(['/api/student/me']);
  });
});

describe('the student with more than one school year', () => {
  it('opens on the year of the server, changes the whole page to another and comes back', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    expect(marked()).toEqual(['2027']);
    expect(menu()).toEqual(['Notas']);
    expect(server.calls.filter((call) => call.includes('year='))).toEqual([]);
    const cover = document.querySelector('.pa-student-hero');

    await user.click(yearTab(2026));
    await screen.findByText('Turma de 2026');
    expect(marked()).toEqual(['2026']);
    expect(screen.getByRole('option', { name: /Disciplina de 2026/u })).toBeTruthy();
    expect(screen.queryByText(/2027/u, { ignore: '[role="tab"] *, [role="tab"]' })).toBeNull();
    expect(menu()).toEqual(['Notas', 'Frequência', 'Horário', 'Ocorrências']);
    // Every read of the page is of the year on screen.
    await waitFor(() =>
      expect(server.calls).toEqual(
        expect.arrayContaining([
          '/api/student/me?year=2026',
          '/api/student/frequency?year=2026',
          '/api/student/schedule?year=2026',
          '/api/student/incidents?year=2026',
        ]),
      ),
    );
    await user.click(screen.getByRole('button', { name: /Ocorrências/u }));
    await user.click(
      await screen.findByRole('button', { name: 'Toque aqui para confirmar que leu' }),
    );
    await user.click(screen.getByRole('button', { name: 'Sim, li' }));
    await screen.findByText(/Você confirmou a leitura/u);
    expect(server.calls).toContain('/api/student/incidents/acknowledge?year=2026');

    await user.click(yearTab(2027));
    await screen.findByText('Turma de 2027');
    expect(screen.queryByText(/2026/u, { ignore: '[role="tab"] *, [role="tab"]' })).toBeNull();
    // 2027 has no Ocorrências yet: Notas, which every year has.
    expect(menu()).toEqual(['Notas']);
    expect(shownPage()).toBe('Notas');
    expect(screen.getByRole('option', { name: /Disciplina de 2027/u })).toBeTruthy();
    expect(reads(server, '/api/student/me')).toEqual([
      '/api/student/me',
      '/api/student/me?year=2026',
      '/api/student/me',
    ]);
    // The student is the same: the cover never left the page and the photo was read once.
    expect(document.querySelector('.pa-student-hero')).toBe(cover);
    expect(reads(server, '/api/student/photo')).toEqual(['/api/student/photo']);
  });

  it('comes back to the page it was on, unless Notas was chosen meanwhile', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    await change(2026);
    await user.click(screen.getByRole('button', { name: /^Horário/u }));
    await change(2027);
    expect(shownPage()).toBe('Notas');
    await change(2026);
    expect(shownPage()).toBe('Horário');
    await change(2027);
    await user.click(screen.getByRole('button', { name: /^Notas/u }));
    await change(2026);
    expect(shownPage()).toBe('Notas');
  });

  it('comes back to the page of the step the phone’s Back is on', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    await change(2026);
    await user.click(screen.getByRole('button', { name: /^Horário/u }));
    await change(2027);
    // Out of a discipline of 2027: still over the step of the Horário, which only 2026 has.
    await user.click(screen.getByRole('option', { name: /Disciplina de 2027/u }));
    await back();
    expect(inDiscipline()).toBe(false);
    expect(shownPage()).toBe('Notas');
    await change(2026);
    expect(shownPage()).toBe('Horário');
    // To the step of Notas, with a year on screen that was already showing it.
    await change(2027);
    await back();
    await change(2026);
    expect(shownPage()).toBe('Notas');
  });

  it('opens another year on its Boletim and keeps the place of the one left behind', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    await user.click(screen.getByRole('option', { name: /Disciplina de 2027/u }));
    expect(inDiscipline()).toBe(true);
    await change(2026);
    expect(inDiscipline()).toBe(false);
    expect(screen.getByRole('option', { name: /Disciplina de 2026/u })).toBeTruthy();
    await change(2027);
    expect(inDiscipline()).toBe(true);
    expect(screen.getByRole('heading', { name: 'Disciplina de 2027' })).toBeTruthy();
  });

  it('goes back to the Boletim with the phone’s Back from a discipline of any year', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    await user.click(screen.getByRole('option', { name: /Disciplina de 2027/u }));
    await change(2026);
    // To a step from before 2026 was opened: its Boletim is already the one on screen.
    await back();
    await user.click(screen.getByRole('option', { name: /Disciplina de 2026/u }));
    expect(inDiscipline()).toBe(true);
    await back();
    expect(inDiscipline()).toBe(false);
    expect(screen.getByRole('option', { name: /Disciplina de 2026/u })).toBeTruthy();
  });

  it('keeps the page in its place, faded and out of reach, until the other year comes', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    const release = server.hold('/api/student/me?year=2026');
    await user.click(yearTab(2026));

    expect(marked()).toEqual(['2026']);
    expect(screen.getByText('Turma de 2027')).toBeTruthy();
    expect(document.querySelector('.pa3-app')?.classList.contains('is-busy')).toBe(true);
    expect(document.querySelector('.pa3-stage')?.hasAttribute('inert')).toBe(true);
    expect(screen.getByRole('main').getAttribute('aria-busy')).toBe('true');
    release();
    await screen.findByText('Turma de 2026');
    expect(document.querySelector('.pa3-app')?.classList.contains('is-busy')).toBe(false);
    expect(document.querySelector('.pa3-stage')?.hasAttribute('inert')).toBe(false);
    expect(screen.getByRole('main').getAttribute('aria-busy')).toBe('false');
  });

  it('never lets the late answer of a year left behind into the page of another', async () => {
    const server = serverV1([2028, 2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2028');
    // Back to the year on screen: nothing to read, and the answer on its way is dropped.
    const releaseFirst = server.hold('/api/student/me?year=2026');
    await user.click(yearTab(2026));
    await user.click(yearTab(2028));
    expect(marked()).toEqual(['2028']);
    expect(document.querySelector('.pa3-app')?.classList.contains('is-busy')).toBe(false);
    releaseFirst();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.getByText('Turma de 2028')).toBeTruthy();
    expect(reads(server, '/api/student/me')).toEqual([
      '/api/student/me',
      '/api/student/me?year=2026',
    ]);
    // A third year chosen before the second came: only the last choice arrives.
    const releaseSecond = server.hold('/api/student/me?year=2026');
    await user.click(yearTab(2026));
    await user.click(yearTab(2027));
    await screen.findByText('Turma de 2027');
    releaseSecond();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.getByText('Turma de 2027')).toBeTruthy();
    expect(screen.queryByText('Turma de 2026')).toBeNull();
    expect(marked()).toEqual(['2027']);
  });

  it('keeps the page and says so when the other year cannot be read, and opens it on another try', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    // Long after the page was read, still nothing leaves the screen.
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 10 * 60_000);
    for (const failure of [
      () => Promise.reject(new TypeError('offline')),
      () => json({ ...meta, state: 'unavailable' }, 503),
      // Not an answer of the Portal: an error page on the way, or anything else.
      () => new Response('<h1>502</h1>', { status: 502, headers: { 'Content-Type': 'text/html' } }),
      () => json({ ...meta, state: 'ready' }),
    ]) {
      const report = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
      const stopReporting = enableStudentDiagnosticsV1(report);
      server.answer('/api/student/me?year=2026', failure);
      await user.click(yearTab(2026));
      expect((await screen.findByRole('alert')).textContent).toBe(
        'Não foi possível abrir 2026. Tente de novo.',
      );
      expect(screen.getByText('Turma de 2027')).toBeTruthy();
      expect(marked()).toEqual(['2027']);
      expect(document.querySelector('.pa3-app')?.classList.contains('is-busy')).toBe(false);
      await waitFor(() => expect(report).toHaveBeenCalledOnce());
      stopReporting();
    }
    server.answer('/api/student/me?year=2026');
    await user.click(yearTab(2026));
    await screen.findByText('Turma de 2026');
    expect(screen.queryByText(/Não foi possível abrir/u)).toBeNull();
  });

  it('starts over on the year of the server when the one chosen is no longer the student’s', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    server.answer('/api/student/me?year=2026', () =>
      json({ ...meta, state: 'invalid-request' }, 400),
    );
    await user.click(yearTab(2026));
    // Still signed in: a page to read again, never the login.
    await user.click(await screen.findByRole('button', { name: 'Tentar novamente' }));
    await screen.findByText('Turma de 2027');
    expect(reads(server, '/api/student/me').at(-1)).toBe('/api/student/me');
  });

  it('leaves the account from another year and opens the next sign-in on the year of the server', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    await user.click(yearTab(2026));
    await screen.findByText('Turma de 2026');
    await user.click(screen.getByRole('button', { name: 'Sair' }));
    await screen.findByRole('button', { name: 'Ler QR com câmera' });
    expect(screen.queryByText(/2026|2027/u)).toBeNull();

    vi.spyOn(qrMediaV1, 'readQrImageV1').mockResolvedValue(SYNTHETIC_QR_V1);
    await user.upload(
      screen.getByLabelText('Imagem do QR'),
      new File(['synthetic'], 'cartao.png', { type: 'image/png' }),
    );
    await user.type(await screen.findByLabelText('Senha de 6 números'), '482913');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await screen.findByText('Turma de 2027');
    expect(marked()).toEqual(['2027']);
    expect(reads(server, '/api/student/me').at(-1)).toBe('/api/student/me');
  });

  it('opens again on the year of the server after leaving the page and coming back', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    await user.click(yearTab(2026));
    await screen.findByText('Turma de 2026');
    window.dispatchEvent(new Event('pagehide'));
    window.dispatchEvent(new Event('pageshow'));
    await screen.findByText('Turma de 2027');
    expect(reads(server, '/api/student/me').at(-1)).toBe('/api/student/me');
  });

  it('shows the marks of the menu and the notices only on their own year', async () => {
    const server = serverV1([2027, 2026]);
    open(server);
    await screen.findByText('Turma de 2027');
    // The notices are of the year the server opens.
    expect(await screen.findByText('Lançamento de notas encerrado')).toBeTruthy();

    await change(2026);
    expect(screen.queryByText('Lançamento de notas encerrado')).toBeNull();
    await screen.findByText('Com aviso');
    await waitFor(() =>
      expect(document.querySelector('.pa3-nav-badge')?.textContent).toContain('1'),
    );

    await change(2027);
    expect(screen.queryByText('Com aviso')).toBeNull();
    expect(document.querySelector('.pa3-nav-badge')).toBeNull();
    expect(screen.getByText('Lançamento de notas encerrado')).toBeTruthy();
  });

  it('reads each page of its own year, never the one of the year left behind', async () => {
    // Both years with everything on, as it will be once the Coletor reads 2027.
    const on = { showFrequency: true, showSchedule: true, showIncidents: true };
    const years = [2027, 2026];
    const server = serverV1(years, { 2027: pageOf(2027, years, on) });
    open(server);
    const user = userEvent.setup();
    await screen.findByText('Turma de 2027');
    await user.click(screen.getByRole('button', { name: /^Frequência/u }));
    expect(await screen.findByText('Muitas faltas em 2027.')).toBeTruthy();
    const release = server.hold('/api/student/frequency?year=2026');
    await change(2026);
    expect(shownPage()).toBe('Frequência');
    // Until 2026 is read, nothing of 2027: neither its sentence nor its mark in the menu.
    expect(screen.queryByText('Muitas faltas em 2027.')).toBeNull();
    expect(screen.queryByText('Com aviso')).toBeNull();
    expect(screen.getByText('Carregando frequência…')).toBeTruthy();
    release();
    expect(await screen.findByText('Muitas faltas em 2026.')).toBeTruthy();
  });
});

describe('the sky of a discipline’s year', () => {
  // A phone's page, which jsdom does not lay out: the paper over what the sheet holds (11px), the
  // school years (77px) and the bar of disciplines over the drawing (46px).
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.parentElement?.closest('.pa-slide-stage, .pa3-stage, .pa-shell-content') ?? null;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.matches('.pa3-stage')) return document.querySelector('.pa3-years') ? 11 + 77 : 11;
      return this.matches('.pa-year-stage') ? 46 : 0;
    });
  });
  it.each([
    { place: 'the top of the sheet', years: [2026], reach: 11 + 46 },
    { place: 'the school years over the pages', years: [2027, 2026], reach: 46 },
  ])('goes up to $place', async ({ years, reach }) => {
    const year = years[0]!;
    const finished = pageOf(year, years.length > 1 ? years : undefined);
    finished.subjects[0]!.annualTotal = {
      kind: 'score',
      value: 80,
      maximum: 100,
      meetsMinimum: true,
    };
    open(serverV1(years, { [year]: finished }));
    const user = userEvent.setup();
    await user.click(await screen.findByRole('tab', { name: /Nota final/u }));
    await user.click(
      screen.getByRole('option', { name: new RegExp(`Disciplina de ${year}`, 'u') }),
    );
    const stage = document.querySelector<HTMLElement>('.pa-year-stage')!;
    expect(stage.style.getPropertyValue('--pa-year-reach-top')).toBe(`${reach}px`);
  });
});

describe('what the device remembers of a school year', () => {
  const summary = {
    period: 'T1' as const,
    mode: 'conclusion' as const,
    message: { code: 'summary.all-good' as const, variant: 0 },
    attentionSubjectIds: [],
  };
  const seen = `${SYNTHETIC_SELF_V1.profile.accountId}|summary|T1|conclusion`;
  const show = (year: number) => {
    render(
      <StudentPortalPageV1
        load={{
          state: 'ready',
          data: pageOf(year, undefined, {
            closingSummaries: [summary],
            showFrequency: false,
            showSchedule: false,
            showIncidents: false,
          }),
        }}
      />,
    );
    const isNew = screen.queryByText('Novo') !== null;
    cleanup();
    return isNew;
  };
  it('keeps the "Novo" already seen in 2026 and has another for each year', () => {
    // As the devices have it since before the Portal had another year.
    localStorage.setItem('studentPortalTermClosingSeenV1', JSON.stringify([seen]));
    expect(show(2026)).toBe(false);
    expect(show(2027)).toBe(true);
    expect(show(2027)).toBe(false);
    expect(show(2028)).toBe(true);
    expect(show(2026)).toBe(false);
    expect(JSON.parse(localStorage.getItem('studentPortalTermClosingSeenV1')!)).toEqual([seen]);
  });
});

describe('the student whose lessons are still to begin', () => {
  const waiting = selfWaitingV1.parse({
    ...meta,
    state: 'not-started',
    profile: { accountId: SYNTHETIC_ID_V1, name: 'Estudante de exemplo' },
    startsOn: '2027-02-15',
  });
  it('is told only the name and the day, asks for nothing else and can sign out', async () => {
    const server = serverV1([2027], { 2027: waiting });
    open(server);
    const user = userEvent.setup();
    expect(await screen.findByText('Suas aulas começam em 15/02/2027.')).toBeTruthy();
    expect(screen.getByText('Estudante de exemplo')).toBeTruthy();
    expect(screen.queryAllByRole('tab')).toEqual([]);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.queryByText(/turma|nota|selo/iu)).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(server.calls).toEqual(['/api/student/session', '/api/student/me']);

    await user.click(screen.getByRole('button', { name: 'Sair' }));
    expect(await screen.findByRole('button', { name: 'Ler QR com câmera' })).toBeTruthy();
    expect(screen.queryByText('Estudante de exemplo')).toBeNull();
  });
});
