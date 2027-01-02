// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ACCOUNTS_PATH_V1, type AccountViewV1 } from '../../../shared/platform-accounts-v1';
import { LOCK_PATH_V1 } from '../../../shared/platform-lock-v1';
import type { AloudReadyV1, AloudSampleV1 } from '../../../shared/teachers/aloud-v1';
import type { AskedLineV1 } from '../../../shared/teachers/assistant-v1';
import type { CaseGroupV1, CaseWordsV1 } from '../../../shared/teachers/improve-v1';
import type {
  MarkHistoryV1,
  TeachersPanelChangeV1,
  TeachersPanelV1,
} from '../../../shared/teachers/panel-v1';
import { TeachersPage } from '../../../src/features/teachers/teachers-page';
import { passwordWindowV1 } from '../../support/lock-window-v1';
import { readQrV1 } from '../../support/read-qr-v1';

const scope = vi.hoisted(() => ({
  now: { year: 2027 as number | null, failure: null as string | null },
}));
vi.mock('../../../src/platform/gradebook-year-context', async (original) => ({
  ...(await original<object>()),
  useGradebookYear: () => ({ ...scope.now, retryAuthorization: vi.fn(), refreshYears: vi.fn() }),
}));

const [HELENA, CECILIA] = ['oid-helena', 'oid-cecilia'];
const teacher = (oid: string, name: string) => ({
  oid,
  name,
  email: '',
  access: true,
  lastSeen: null,
});
const group = (id: string, code: string, subject: string, code_: string) => ({
  id,
  code,
  shift: 'M' as const,
  room: null,
  offers: [{ subject, teachers: [code_] }],
  godparents: [],
});
let panel: TeachersPanelV1;
let sent: TeachersPanelChangeV1[];
/** How the school answers a change, when it does not take it. */
let refusesWith: number | null;
let history: { asked: URLSearchParams; answer: () => Response }[];
/** What is asked of the requests to the robot, and each page of them. */
let wanted: URLSearchParams[];
/** How many times the phrases it says the most were asked to be made. */
let readied: number;
let pages: AskedLineV1[][];
/** What there is to make better in the robot. */
let groups: CaseGroupV1[];

beforeEach(() => {
  scope.now = { year: 2027, failure: null };
  sent = [];
  history = [];
  [wanted, pages, readied, refusesWith, groups] = [[], [], 0, null, []];
  panel = {
    year: 2027,
    open: true,
    // The day of the last one never comes while this test is here.
    portalYears: [
      { year: 2028, since: '2028-12-02' },
      { year: 2026, since: '2026-01-02' },
      { year: 2025, since: '2025-01-02' },
    ],
    pastYears: true,
    source: 'portal',
    sourceLocked: false,
    teachers: [teacher(HELENA, 'Helena Duarte'), teacher(CECILIA, 'Cecília Barros')],
    smecel: [
      { code: '101', name: 'HELENA DUARTE', oid: HELENA },
      { code: '103', name: 'CECILIA DE BARROS LIMA', oid: null },
    ],
    classes: [group('1', '6A', 'PORTUGUÊS', '101'), group('2', '7A', 'ARTE', '103')],
    terms: ([1, 2, 3] as const).map((id) => ({
      id,
      closesOn: null,
      begun: id === 1,
      total: 30,
      activities: 16.5,
      first: 8.5,
      second: 5,
      secondName: 'Simulado',
    })),
    recoveryClosesOn: null,
    assessmentsBySchool: true,
    missing: [],
    releases: [],
    resources: [{ id: 'p1', name: 'Projetor 1', kind: 'projetor', active: true }],
    bookings: [
      {
        id: 'reserva',
        resource: 'p1',
        day: '2027-03-01',
        shift: 'M',
        lesson: 2,
        classId: '1',
        oid: HELENA,
      },
    ],
    notices: [],
    assistant: {
      on: true,
      grades: true,
      bookings: true,
      voice: true,
      keeps: true,
      way: 'claude',
      ears: 'browser',
      speaker: 'Puck',
      pace: 100,
      brief: false,
      sounds: true,
      letters: 12_345,
      tried: [],
      weeks: [],
      model: 'opus',
      lessons: '',
      perDay: 30,
      monthLimit: 20,
      spent: 0,
      used: [],
    },
  };
  vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
    const asked = new URL(address, 'https://centro.invalid').searchParams;
    // Not the panel's: a record asks Contas for the account of whoever it is of.
    if (address === ACCOUNTS_PATH_V1) return new Response(null, { status: 503 });
    if (asked.has('ouvir')) {
      wanted.push(asked);
      return Response.json({ state: 'away', letters: 12_404 } satisfies AloudSampleV1);
    }
    if (asked.has('frases')) {
      readied += 1;
      const left = 12 - readied * 6;
      return Response.json({ left, isAway: false, letters: 14_066 } satisfies AloudReadyV1);
    }
    if (asked.has('melhorar')) return Response.json(groups);
    if (asked.has('pedidos')) {
      wanted.push(asked);
      return Response.json(pages.shift() ?? []);
    }
    if (asked.has('historico')) {
      const next = history.shift();
      return next ? next.answer() : Response.json([]);
    }
    if (init?.method === 'POST') {
      if (refusesWith) return new Response(null, { status: refusesWith });
      sent.push(JSON.parse(String(init.body)) as TeachersPanelChangeV1);
    }
    return Response.json(panel);
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const open = async (section: string, waits: string) => {
  render(<TeachersPage section={section} />);
  await screen.findAllByText(waits);
  return userEvent.setup();
};
/** Says yes in the window that asks. */
const say = async (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name }));
const openRecord = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  await user.click(await screen.findByRole('button', { name: `Abrir ficha de ${name}` }));
  return screen.findByRole('dialog', { name: 'Ficha do professor' });
};
const pick = async (user: ReturnType<typeof userEvent.setup>, label: RegExp, option: string) => {
  await user.click(screen.getByRole('button', { name: label }));
  await user.click(await screen.findByRole('option', { name: option }));
};

it('links a teacher of the Smecel only when told to, and undoes the link after a yes', async () => {
  const user = await open('professores', 'CECILIA DE BARROS LIMA');
  await pick(user, /Conta de CECILIA/u, 'Cecília Barros');
  expect(sent).toEqual([]);
  await user.click(screen.getByRole('button', { name: 'Ligar' }));
  expect(sent).toEqual([{ operation: 'link', code: '103', oid: CECILIA }]);

  // Deleted and made again, her account is another one, and the link is of the one there was.
  cleanup();
  const { smecel } = panel;
  panel = { ...panel, smecel: smecel.map((item) => ({ ...item, oid: item.oid ?? 'de-antes' })) };
  await open('professores', 'CECILIA DE BARROS LIMA');
  expect(screen.getByRole('button', { name: /Conta de CECILIA/u })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Conta de HELENA/u })).toBeNull();

  cleanup();
  panel = { ...panel, smecel };
  panel = { ...panel, smecel: panel.smecel.map((item) => ({ ...item, oid: item.oid ?? CECILIA })) };
  await open('professores', 'Cecília Barros');
  // Helena has the same name on both sides: that link would be made again by itself.
  const hers = await openRecord(user, 'Helena Duarte');
  expect(within(hers).queryByRole('button', { name: /^Desligar de/u })).toBeNull();
  await user.click(within(hers).getByRole('button', { name: 'Fechar ficha' }));
  const record = await openRecord(user, 'Cecília Barros');
  const unlink = within(record).getByRole('button', { name: /^Desligar de/u });
  await user.click(unlink);
  await say(user, 'Voltar');
  expect(sent).toHaveLength(1);
  await user.click(unlink);
  await say(user, 'Desligar');
  await waitFor(() => expect(sent.at(-1)).toEqual({ operation: 'link', code: '103', oid: null }));
});

it('has the day the portal opens on each year still to come, and on the one it is on', async () => {
  const user = await open('professores', 'Ano do portal');
  const lineOf = (year: string) => screen.getByText(year, { selector: 'strong' }).closest('li')!;
  expect(lineOf('2026').textContent).toMatch(/Aberto desde/u);
  expect(within(lineOf('2028')).getByText('Entra em')).toBeTruthy();
  // Nobody asks for one that is over.
  expect(screen.queryByText('2025')).toBeNull();
  const [day] = within(lineOf('2028')).getAllByRole('spinbutton');
  await user.click(day!);
  await user.keyboard('{ArrowUp}');
  expect(sent).toEqual([]);
  await user.click(within(lineOf('2028')).getByRole('button', { name: 'Salvar' }));
  await waitFor(() =>
    expect(sent).toEqual([{ operation: 'since', year: 2028, since: '2028-12-03' }]),
  );
  await user.click(screen.getByRole('switch', { name: 'Ver anos anteriores' }));
  await waitFor(() => expect(sent.at(-1)).toEqual({ operation: 'past-years', on: false }));
});

it('opens on both shifts, the morning and then the afternoon, each with its own rooms', async () => {
  const [morning] = panel.classes;
  panel = {
    ...panel,
    classes: [
      { ...morning!, id: '3', code: '6C', shift: 'T', room: 1 },
      { ...morning!, room: 1 },
      // Two of the same shift in one room: these are together.
      { ...morning!, id: '4', code: '7C', shift: 'T', room: 2, offers: [] },
      { ...morning!, id: '5', code: '7D', shift: 'T', room: 2, offers: [] },
    ],
  };
  const user = await open('turmas', 'Turno');
  const rooms = () =>
    [...document.querySelectorAll('.desk-group__label')].slice(1).map((one) => one.textContent);
  const lines = () =>
    within(screen.getByRole('table', { name: 'Turmas' }))
      .getAllByRole('row')
      .slice(1)
      .map((line) => line.querySelector('th')!.textContent);
  const roomOne = () =>
    screen
      .getAllByText('Sala 1', { selector: 'small' })
      .map((room) => room.parentElement!.textContent);
  expect(screen.getByRole('tab', { name: 'Todos' }).getAttribute('aria-selected')).toBe('true');
  expect(rooms()).toEqual(['Salas da manhã', 'Salas da tarde']);
  expect(lines()).toEqual(['Manhã', '6A', 'Tarde', '6C', '7C', '7D']);
  // The same room in the two shifts is not two classes together.
  expect(roomOne()).toEqual(['Sala 16A', 'Sala 16C']);
  const together = screen.getByText('Turmas sem sala ou juntas').closest('li')!;
  expect(together.querySelector('strong')!.textContent).toBe('2');

  await pick(user, /Sala do 6C/u, 'Sala 3');
  expect(sent).toEqual([{ operation: 'room', classId: '3', room: 3 }]);

  await user.click(screen.getByRole('tab', { name: 'Tarde' }));
  expect(rooms()).toEqual(['Salas da tarde']);
  expect(lines()).toEqual(['Tarde', '6C', '7C', '7D']);
  expect(roomOne()).toEqual(['Sala 16C']);
  // The numbers are of the whole school, whatever is shown.
  expect(together.querySelector('strong')!.textContent).toBe('2');
});

it('has the godparents of a class chosen among its teachers, three at most, all at once', async () => {
  const people = ['Ana Reis', 'Bruno Alves', 'Caio Prado', 'Dalva Nunes'];
  const of = (name: string) => `oid-${name}`;
  panel = {
    ...panel,
    teachers: [...panel.teachers, ...people.map((name) => teacher(of(name), name))],
    smecel: people.map((name) => ({ code: name, name, oid: of(name) })),
    classes: [
      {
        ...panel.classes[0]!,
        offers: people.map((name) => ({ subject: name, teachers: [name] })),
        godparents: [of('Dalva Nunes')],
      },
    ],
  };
  const user = await open('turmas', 'Padrinhos de turma');
  const trigger = screen.getByRole('button', { name: /Padrinhos do 6A/u });
  expect(trigger.textContent).toContain('Dalva');
  await user.click(trigger);
  const options = () => screen.getAllByRole('option');
  // Nobody of another class.
  expect(options().map(({ textContent }) => textContent)).toEqual(people);
  await user.click(screen.getByRole('option', { name: 'Ana Reis' }));
  await user.click(screen.getByRole('option', { name: 'Caio Prado' }));
  expect(options().map((one) => one.getAttribute('aria-disabled'))).toEqual([
    null,
    'true',
    null,
    null,
  ]);
  expect(sent).toEqual([]);
  await user.keyboard('{Escape}');
  await waitFor(() =>
    expect(sent).toEqual([
      {
        operation: 'godparents',
        classId: '1',
        before: [of('Dalva Nunes')],
        oids: ['Dalva Nunes', 'Ana Reis', 'Caio Prado'].map(of),
      },
    ]),
  );
  expect(screen.queryByRole('alert')).toBeNull();
  // Somebody else chose first: what they chose is what is seen, and whoever asked knows it there.
  refusesWith = 409;
  panel = {
    ...panel,
    classes: [{ ...panel.classes[0]!, godparents: [of('Bruno Alves')] }],
  };
  await user.click(screen.getByRole('button', { name: /Padrinhos do 6A/u }));
  await user.click(screen.getByRole('option', { name: 'Ana Reis' }));
  await user.keyboard('{Escape}');
  expect((await screen.findByText(/^Não salvo/u)).closest('li')!.textContent).toMatch(
    /^6A.*Bruno/u,
  );
  expect(screen.getByText(/Outra pessoa pode ter mudado/u)).toBeTruthy();
});

it('has no deadlines in a year of workbooks: they would do nothing', async () => {
  panel = { ...panel, source: 'planilhas' };
  await open('lancamento', 'Notas de 2027');
  expect(screen.queryByText('Trimestres')).toBeNull();
  expect(screen.queryByText('Correções liberadas')).toBeNull();
});

it('says what goes away before the grades change place', async () => {
  const user = await open('lancamento', 'Trimestres');
  await user.click(screen.getByRole('tab', { name: 'Planilhas' }));
  expect(await screen.findByText(/são apagados e não voltam/u)).toBeTruthy();
  expect(sent).toEqual([]);
  await say(user, 'Mudar');
  await waitFor(() => expect(sent).toEqual([{ operation: 'source', source: 'planilhas' }]));
});

it('begins the history again with each class, and never keeps a subject the class does not have', async () => {
  const line = (id: string, student: string): MarkHistoryV1 => ({
    id,
    at: '2027-03-01T12:00:00Z',
    by: 'Helena Duarte',
    office: false,
    code: '6A',
    subject: 'PORTUGUÊS',
    term: 1,
    part: '1ª avaliação',
    student,
    before: null,
    after: 7,
  });
  const answers = (...answer: (() => Response)[]) =>
    history.push(...answer.map((one) => ({ asked: new URLSearchParams(), answer: one })));
  const asked: (string | null)[][] = [];
  const real = globalThis.fetch;
  vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
    const { searchParams } = new URL(address, 'https://centro.invalid');
    if (searchParams.has('historico'))
      asked.push(['turma', 'materia', 'antes'].map((name) => searchParams.get(name)));
    return real(address, init);
  });
  answers(
    () => Response.json([line('9', 'ALUNO DO SEXTO')]),
    () => Response.json([line('8', 'ALUNO DO SEXTO')]),
    () => new Response(null, { status: 503 }),
    () => Response.json([line('7', 'ALUNA DO SETIMO')]),
  );
  const user = await open('lancamento', 'ALUNO DO SEXTO');
  const [, card] = screen.getAllByRole('button', { name: /Matéria/u });
  await user.click(card!);
  await user.click(await screen.findByRole('option', { name: 'PORTUGUÊS' }));
  await waitFor(() => expect(asked).toHaveLength(2));
  const classes = screen.getAllByRole('button', { name: /Turma/u });
  await user.click(classes.at(-1)!);
  await user.click(await screen.findByRole('option', { name: '7A' }));
  // The class has no PORTUGUÊS: all of its subjects, and nothing of the one before stays on screen.
  await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
  await screen.findByText('ALUNA DO SETIMO');
  expect(screen.queryByText('ALUNO DO SEXTO')).toBeNull();
  expect(asked.slice(1)).toEqual([
    [null, 'PORTUGUÊS', null],
    ['2', null, null],
    ['2', null, null],
  ]);
});

it('asks before a teacher’s booking goes, and publishes no notice of a day gone by', async () => {
  const user = await open('agenda', 'Projetor 1');
  await user.click(screen.getByRole('button', { name: /^Cancelar Projetor 1/u }));
  expect(sent).toEqual([]);
  await say(user, 'Cancelar reserva');
  await waitFor(() => expect(sent).toEqual([{ operation: 'unbook', id: 'reserva' }]));
  await user.type(screen.getByRole('textbox', { name: 'Aviso' }), 'Reunião');
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Publicar' }).disabled).toBe(true);
});

it('asks the model of Claude the school touches', async () => {
  const user = await open('assistente', 'Modelo');
  expect(screen.getByRole('tab', { name: 'Opus 5.6' }).getAttribute('aria-selected')).toBe('true');
  await user.click(screen.getByRole('tab', { name: 'Haiku 5.5' }));
  await waitFor(() => expect(sent).toEqual([{ operation: 'assistant', model: 'haiku' }]));
});

it('has who understands a request chosen by the school, and says what each of them takes', async () => {
  const user = await open('assistente', 'Quem entende o pedido');
  expect(screen.getByRole('tab', { name: 'Só IA' }).getAttribute('aria-selected')).toBe('true');
  expect(screen.getByText(/^Todo pedido escrito ou falado vai à IA: .*US\$ 0,02/u)).toBeTruthy();
  await user.click(screen.getByRole('tab', { name: 'Grátis + IA' }));
  await waitFor(() => expect(sent).toEqual([{ operation: 'assistant', way: 'both' }]));
});

it('has who writes down what is said chosen by the school, with how each of them did', async () => {
  panel = {
    ...panel,
    assistant: {
      ...panel.assistant,
      tried: [
        { ears: 'browser', many: 40, free: 30, opened: 180, written: 320 },
        { ears: 'cloudflare', many: 20, free: 19, opened: 90, written: 1240 },
      ],
    },
  };
  const user = await open('assistente', 'Quem ouve melhor');
  const table = screen.getByRole('table', { name: 'Quem ouve melhor' });
  expect([...table.querySelectorAll('tr')].map((row) => row.textContent)).toEqual([
    'MedidaNavegadorCloudflare',
    'Falas4020',
    'Saíram grátis75%95%',
    'Abre o microfone em0,2 s0,1 s',
    'Escreve em0,3 s1,2 s',
  ]);
  await user.click(screen.getByRole('tab', { name: 'Cloudflare' }));
  await waitFor(() => expect(sent).toEqual([{ operation: 'assistant', ears: 'cloudflare' }]));
});

describe('what the school teaches the robot', () => {
  const [PROVA, CARD] = ['AV1 é a Prova.', 'Ver a nota de um aluno é abrir o cartão dele.'];
  /** The school's answers to what is taught: each comes only when it is let. */
  let answers: (() => void)[];
  let isAway: boolean;
  const box = () =>
    screen.getByRole<HTMLTextAreaElement>('textbox', { name: /sem nome de aluno/u });
  const rules = () =>
    within(screen.getByRole('list', { name: 'O que ele aprendeu' }))
      .getAllByRole('listitem')
      .map(({ textContent }) => textContent);
  const begin = async (lessons = '') => {
    panel = { ...panel, assistant: { ...panel.assistant, lessons } };
    const read = fetch;
    vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
      if (init?.method !== 'POST') return read(address, init);
      const asked = JSON.parse(String(init.body)) as Extract<
        TeachersPanelChangeV1,
        { operation: 'assistant' | 'lessons' }
      >;
      sent.push(asked);
      await new Promise<void>((done) => answers.push(done));
      if (isAway) return new Response(null, { status: 503 });
      const { lessons: now } = panel.assistant;
      if (asked.operation === 'lessons' && asked.before !== now)
        return new Response(null, { status: 409 });
      const { operation: _, ...changed } = asked;
      panel = { ...panel, assistant: { ...panel.assistant, ...changed } };
      return Response.json(panel);
    });
    return open('assistente', 'Ensinar o robô');
  };
  beforeEach(() => void ([answers, isAway] = [[], false]));

  it('is in the list at once, and says when the school has it', async () => {
    const user = await begin(PROVA);
    const teach = screen.getByRole<HTMLButtonElement>('button', { name: 'Ensinar' });
    expect(teach.disabled).toBe(true);
    await user.type(box(), `${CARD} `);
    await user.click(teach);
    expect(rules()).toEqual([CARD, PROVA]);
    expect(box().value).toBe('');
    expect(screen.getByText('Salvando…')).toBeTruthy();
    // Nothing else waits for it.
    await user.click(screen.getByRole('switch', { name: 'Reservar' }));
    expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Reservar' }).checked).toBe(false);
    expect(sent).toEqual([{ operation: 'lessons', before: PROVA, lessons: `${CARD}\n${PROVA}` }]);
    answers.shift()!();
    await screen.findByText('Salvo');
    // One change after the other: the answer to the first would undo the second.
    await waitFor(() => expect(sent.at(-1)).toEqual({ operation: 'assistant', bookings: false }));
    answers.shift()!();
    await waitFor(() => expect(panel.assistant.bookings).toBe(false));
    expect(rules()).toEqual([CARD, PROVA]);
  });
  it('is back in the box when the school did not keep it', async () => {
    isAway = true;
    const user = await begin(PROVA);
    await user.type(box(), CARD);
    await user.click(screen.getByRole('button', { name: 'Ensinar' }));
    answers.shift()!();
    expect(await screen.findByText('Não salvo')).toBeTruthy();
    expect(rules()).toEqual([PROVA]);
    expect(box().value).toBe(CARD);
  });
  it('takes nothing away that was taught in another window', async () => {
    const user = await begin(PROVA);
    panel = { ...panel, assistant: { ...panel.assistant, lessons: `${CARD}\n${PROVA}` } };
    await user.type(box(), 'AV2 é o Simulado.');
    await user.click(screen.getByRole('button', { name: 'Ensinar' }));
    answers.shift()!();
    expect(await screen.findByText(/Outra pessoa pode ter mudado/u)).toBeTruthy();
    expect(rules()).toEqual([CARD, PROVA]);
    await user.click(screen.getByRole('button', { name: 'Ensinar' }));
    answers.shift()!();
    await screen.findByText('Salvo');
    expect(rules()).toEqual(['AV2 é o Simulado.', CARD, PROVA]);
  });
  it('is put right where it is, or taken away once the school says yes', async () => {
    const user = await begin(`${CARD}\n${PROVA}`);
    await user.click(screen.getByRole('button', { name: `Mudar a regra: ${PROVA}` }));
    expect(box().value).toBe(PROVA);
    await user.clear(box());
    await user.type(box(), 'AV1 é o Teste.');
    await user.click(screen.getByRole('button', { name: 'Ensinar' }));
    expect(rules()).toEqual([CARD, 'AV1 é o Teste.']);
    answers.shift()!();
    await screen.findByText('Salvo');
    await user.click(screen.getByRole('button', { name: `Tirar a regra: ${CARD}` }));
    expect(sent).toHaveLength(1);
    await say(user, 'Tirar');
    await waitFor(() => expect(rules()).toEqual(['AV1 é o Teste.']));
    expect(sent.at(-1)).toMatchObject({ operation: 'lessons', lessons: 'AV1 é o Teste.' });
  });
});

const OFFICE = '99999999-9999-4999-8999-999999999999';
const LEFT = '88888888-8888-4888-8888-888888888888';
it('shows what a teacher asked of the robot, who understood it and for how much', async () => {
  panel = {
    ...panel,
    assistant: {
      ...panel.assistant,
      used: [
        { oid: HELENA, name: 'Helena Duarte', free: 3, claude: 1, nobody: 0, spent: 0.0026 },
        // Only with something kept of the months before.
        { oid: OFFICE, name: null, free: 0, claude: 0, nobody: 0, spent: 0 },
        { oid: LEFT, name: 'Rui Prado', free: 1, claude: 0, nobody: 0, spent: 0 },
      ],
    },
  };
  const line: AskedLineV1 = {
    id: '7',
    at: '2027-03-10T12:00:00Z',
    from: 'voice',
    ears: 'cloudflare',
    text: 'quem melhorou mais',
    said: 'Ninguém ainda.',
    by: 'claude',
    where: '6A, sala',
    cost: 2600,
    opened: 120,
    spoken: 2100,
    written: 300,
    answered: 2500,
    file: null,
  };
  const paper: AskedLineV1 = {
    ...line,
    id: '6',
    from: 'paper',
    ears: null,
    text: 'notas 6A.xlsx',
    said: 'Prova do 6A: 27 notas.',
    by: 'page',
    cost: 0,
    file: 'xlsx',
  };
  pages = [[line, paper], []];
  const user = await open('assistente', 'Quem usou');
  expect(screen.getByText('80% grátis')).toBeTruthy();
  // No teacher any more, and still somebody.
  expect(screen.getByRole('button', { name: /Rui Prado.*1 pedido/u })).toBeTruthy();
  expect(screen.getByRole('button', { name: /Administração.*Nada neste mês/u })).toBeTruthy();
  await user.click(screen.getByRole('button', { name: /Helena Duarte.*4 pedidos · 75% grátis/u }));
  const asked = (await screen.findByText('quem melhorou mais')).closest('li')!;
  expect(asked.textContent).toMatch(
    /^IA US\$\s0,0026Falou · 6A, sala · Cloudflare.*Ninguém ainda\./u,
  );
  expect(asked.textContent).toContain(
    'abriu 0,1 s · falou 2,1 s · escreveu 0,3 s · respondeu 2,5 s',
  );
  // Only what was sent to the robot has a file to open.
  expect(within(asked).queryByRole('link')).toBeNull();
  const kept = screen.getByText('notas 6A.xlsx').closest('li')!;
  expect(kept.textContent).toMatch(/^GrátisMandou · 6A, sala.*Prova do 6A: 27 notas\./u);
  expect(within(kept).getByRole('link', { name: 'Abrir o arquivo' }).getAttribute('href')).toBe(
    `/api/gradebook/teachers-panel?ano=${panel.year}&arquivo=6`,
  );
  await user.click(screen.getByRole('tab', { name: 'Não entendidos' }));
  expect(await screen.findByText('Nenhum pedido.')).toBeTruthy();
  expect(wanted.map((one) => [one.get('pedidos'), one.get('quem')])).toEqual([
    [HELENA, null],
    [HELENA, 'nobody'],
  ]);
  await user.click(screen.getByRole('button', { name: 'Fechar ficha' }));
  // Who was in the place of a teacher has nothing else to be looked at.
  await user.click(await screen.findByRole('button', { name: /Administração/u }));
  const office = await screen.findByRole('dialog', { name: 'Ficha do professor' });
  expect(within(office).getByRole('heading', { name: 'Administração' })).toBeTruthy();
  expect(within(office).queryByRole('tab', { name: 'QR code' })).toBeNull();
  await user.click(within(office).getByRole('button', { name: 'Fechar ficha' }));
  await user.click(await screen.findByRole('switch', { name: /^Guardar os pedidos/u }));
  await waitFor(() => expect(sent).toEqual([{ operation: 'assistant', keeps: false }]));
});

describe('the voice of the robot', () => {
  beforeEach(() =>
    vi.stubGlobal(
      'AudioContext',
      class {
        resume = async () => undefined;
        close = async () => undefined;
      },
    ),
  );
  it('is heard at a touch, and is of every teacher only when it is the one', async () => {
    const user = await open('assistente', 'Voz do robô');
    expect(screen.getByText(/Voz do Google · 12\.345 de 900\.000 letras/u)).toBeTruthy();
    const use = screen.getByRole('button', { name: 'Usar esta voz' });
    expect(use.hasAttribute('disabled')).toBe(true);
    await user.click(screen.getByRole('radio', { name: 'Leda' }));
    await user.click(screen.getByRole('tab', { name: 'Devagar' }));
    await user.click(screen.getByRole('tab', { name: 'Curta' }));
    expect(wanted.map(String)).toEqual(
      ['ouvir=Leda&ritmo=100', 'ouvir=Leda&ritmo=85', 'ouvir=Leda&ritmo=85&curta=1'].map(
        (query) => `ano=${panel.year}&${query}`,
      ),
    );
    expect(await screen.findByText('O Google não respondeu. Toque de novo.')).toBeTruthy();
    expect(sent).toEqual([]);
    await user.click(use);
    await waitFor(() => expect(readied).toBe(2));
    expect(await screen.findByText(/14\.066 de 900\.000 letras/u)).toBeTruthy();
    expect(sent).toEqual([{ operation: 'assistant', speaker: 'Leda', pace: 85, brief: true }]);
  });
  it('says whose it is while it is not Google’s, and has nothing to be heard', async () => {
    panel.assistant = { ...panel.assistant, sounds: false };
    const user = await open('assistente', 'Voz do robô');
    expect(screen.getByText(/falta a chave do Google/u)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ouvir' }).hasAttribute('disabled')).toBe(true);
    await user.click(screen.getByRole('radio', { name: 'Kore' }));
    expect(wanted).toEqual([]);
  });
});

describe('the record of a teacher', () => {
  /** What is asked of Configurações › Contas, which answers for these accounts. */
  let asked: { operation: string }[];
  const account = (locked: AccountViewV1['locked']): AccountViewV1 => ({
    id: HELENA,
    name: 'Helena Duarte',
    email: 'helena.duarte@escola.example',
    jobTitle: 'professor',
    department: null,
    enabled: true,
    licensed: true,
    locked,
    titleGroups: [],
  });
  const answering = (accounts: AccountViewV1[] | null) => {
    asked = [];
    const school = fetch;
    vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
      if (address !== ACCOUNTS_PATH_V1 && address !== LOCK_PATH_V1) return school(address, init);
      const call = JSON.parse(String(init!.body)) as { operation: string };
      asked.push(call);
      const answers: Record<string, object> = {
        list: { connected: true, accounts, jobTitles: [], groups: [] },
        methods: { methods: [{ kind: 'phone', ending: '88' }] },
        'sign-in': { authorizeUrl: 'https://login.example/senha' },
        'reset-password': { account: accounts?.[0], password: 'Exemplo482715', mustChange: false },
      };
      return accounts
        ? Response.json({ state: 'ok', ...call, ...answers[call.operation] })
        : Response.json({ state: 'unavailable' }, { status: 503 });
    });
  };
  const button = (record: HTMLElement, name: string) =>
    within(record).getByRole<HTMLButtonElement>('button', { name });

  it('has the address of the portal in a QR, the way into it and the access', async () => {
    answering([account(null)]);
    const user = await open('professores', 'Helena Duarte');
    // The list keeps the switch, to give the access to many at once.
    expect(screen.getByRole('switch', { name: 'Acesso de Helena Duarte' })).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
    const record = await openRecord(user, 'Helena Duarte');
    const qr = within(record).getByRole('img', { name: /^QR: Portal do Professor/u });
    expect(readQrV1(qr)).toBe('https://pro.escolaieda.com');
    const portal = within(record).getByRole('link', { name: 'Abrir o portal' });
    expect(portal.getAttribute('href')).toBe(`/professores?professor=${HELENA}&ano=2027`);
    expect(within(record).getByText('Liberado')).toBeTruthy();
    await user.click(button(record, 'Tirar o acesso'));
    await waitFor(() =>
      expect(sent).toEqual([{ operation: 'access', oid: HELENA, access: false }]),
    );
    // On a phone the record hides the page, and what the page says.
    refusesWith = 503;
    await user.click(button(record, 'Tirar o acesso'));
    expect(await within(record).findByText(/A mudança não foi salva/u)).toBeTruthy();
  });

  it('shows only what this teacher typed', async () => {
    answering([account(null)]);
    const user = await open('professores', 'Helena Duarte');
    const record = await openRecord(user, 'Helena Duarte');
    const read = vi.spyOn(globalThis, 'fetch');
    await user.click(within(record).getByRole('tab', { name: 'Notas lançadas' }));
    expect(await within(record).findByText('Nenhuma nota lançada no portal.')).toBeTruthy();
    expect(read.mock.calls.map(([address]) => address)).toEqual([
      `/api/gradebook/teachers-panel?ano=2027&historico=1&professor=${HELENA}`,
    ]);
  });

  it('changes the password by the same lock as Contas, typed at Microsoft', async () => {
    answering([account(null)]);
    const password = passwordWindowV1();
    const user = await open('professores', 'Helena Duarte');
    const record = await openRecord(user, 'Helena Duarte');
    await waitFor(() => expect(button(record, 'Trocar senha').disabled).toBe(false));
    await user.click(button(record, 'Trocar senha'));
    expect(password.open).not.toHaveBeenCalled();
    await say(user, 'Trocar senha');
    const given = await screen.findByRole('dialog', { name: 'Senha da conta' });
    expect(within(given).getByText('Exemplo482715')).toBeTruthy();
    expect(asked.filter(({ operation }) => operation !== 'list')).toEqual([
      expect.objectContaining({ operation: 'sign-in', act: `reset-password:${HELENA}` }),
      expect.objectContaining({ operation: 'reset-password', accountId: HELENA }),
    ]);
  });

  it.each([
    [[account('admin')], /só pode ser mudada no portal da Microsoft/u],
    [[account('self')], /Ninguém muda a própria conta/u],
    [[], /Esta conta não existe mais/u],
    [null, /./u],
  ])('changes nothing in an account that is not to be changed here (%#)', async (accounts, why) => {
    answering(accounts);
    const user = await open('professores', 'Helena Duarte');
    const record = await openRecord(user, 'Helena Duarte');
    await waitFor(() => expect(record.querySelector('.pa-record__note')?.textContent).toMatch(why));
    expect(button(record, 'Trocar senha').disabled).toBe(true);
    expect(button(record, 'Encerrar sessões').disabled).toBe(true);
    await user.click(within(record).getByRole('tab', { name: 'Conta da Microsoft' }));
    expect(within(record).queryByRole('button', { name: 'Refazer o MFA' })).toBeNull();
    expect(asked.map(({ operation }) => operation)).toEqual(['list']);
  });
});

it('takes only limits the school can have', async () => {
  const user = await open('assistente', 'Limites');
  const perDay = screen.getByRole<HTMLInputElement>('textbox', { name: /Pedidos por dia/u });
  const save = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Salvar' }).disabled;
  for (const [typed, isShut] of [
    ['0', true],
    ['12,5', true],
    ['40', false],
    ['50000', false],
  ] as const) {
    await user.clear(perDay);
    await user.type(perDay, typed);
    expect([typed, save()]).toEqual([typed, isShut]);
  }
});

it('says when the school year could not be read', async () => {
  scope.now = { year: null, failure: 'Não foi possível ler os anos letivos.' };
  render(<TeachersPage section="professores" />);
  expect(await screen.findByText('Não foi possível ler os anos letivos.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
});

describe('what to make better in the robot', () => {
  const words: CaseWordsV1 = {
    text: 'a Camila tem aula no porão com o Zoroastro?',
    said: 'Não sei qual é essa sala.',
    before: 'e a Camila?',
    next: null,
    others: ['a Camila tem aula no pulmão'],
    unknown: ['porão', 'Zoroastro'],
    extra: 'no porão com o Zoroastro',
    did: '{"do":"ask","line":"Qual sala?"}',
  };
  const group: CaseGroupV1 = {
    reason: 'unknown',
    words: ['porão'],
    as: 'lessons',
    many: 3,
    people: 2,
    cost: 7500,
    solvedAt: null,
    isBack: false,
    ids: ['12', '9', '4'],
    cases: [
      {
        id: '12',
        oid: HELENA,
        at: '2027-03-01T12:00:00Z',
        from: 'voice',
        by: 'claude',
        where: '6A, notas',
        cost: 2500,
        answered: 2400,
        words,
        safe: {
          ...words,
          text: 'a {6A:3} tem aula no porão com o (palavra)?',
          before: 'e a {6A:3}?',
          others: ['a {6A:3} tem aula no pulmão'],
          unknown: ['porão', '(palavra)'],
          extra: 'no porão com o (palavra)',
        },
        sinceBefore: 40,
        untilNext: null,
        moment: {
          v: 1,
          at: {
            ...{ page: 'notas', class: '6A', subject: 'Português', term: 1, student: '6A:3' },
            ...{ window: null, file: null, waits: 'grades' },
          },
          read: { as: 'lessons', extra: null, unknown: [], several: false },
          voice: { others: [], quiet: 900 },
          device: { kind: 'phone', system: 'Android', browser: 'Chrome 143', version: 'abc12345' },
          after: { did: 'went', to: { page: 'mapa', class: '6A', student: false }, in: 7 },
        },
      },
    ],
  };
  const card = async () => {
    const title = await screen.findByRole('heading', { name: 'O que melhorar' });
    return within(title.closest('section')!);
  };
  const begin = async () => {
    const user = await open('assistente', 'O que melhorar');
    const box = await card();
    await user.click(await box.findByRole('button', { name: /^Palavra/u }));
    return { user, box };
  };

  it('tells of the Nuvem how far down the folder was and how much was in it', async () => {
    const [one] = group.cases;
    const { moment } = one!;
    const at = {
      ...moment!.at,
      page: 'nuvem',
      class: null,
      subject: null,
      student: null,
      waits: null,
    };
    const inFolder = { ...moment!, at: { ...at, folder: { deep: 2, many: 14 } } };
    groups = [{ ...group, cases: [{ ...one!, moment: inFolder }] }];
    const { box } = await begin();
    expect(box.getByText('Nuvem · 1º trimestre · 2 pastas abaixo, 14 itens')).toBeTruthy();
  });
  it('has each case with what there was around it, in plain words', async () => {
    groups = [group];
    const { box } = await begin();
    const told = box.getByRole('button', { name: /^Palavra/u }).textContent;
    expect(told).toMatch(/^Palavra desconhecida“porão”3 vezes · 2 pessoas · US\$\s0,0075$/u);
    const lines = box.getAllByRole('definition').map(({ textContent }) => textContent);
    expect(lines.map((line) => line!.replace(/\s/gu, ' '))).toEqual([
      'Notas do 6A · Português · 1º trimestre · aluno 6A:3 aberto · notas esperando o sim',
      '“e a Camila?”, há 40 s',
      'Não conhece “porão”, “Zoroastro” · Sem “no porão com o Zoroastro”, ia mostrar as aulas',
      'Escolheu perguntar · US$ 0,0025',
      'Também ouviu “a Camila tem aula no pulmão”',
      '0,9 s até responder',
      'Abriu o Mapa de Sala do 6A com o dedo, 7 s depois',
      'Celular · Android · Chrome 143 · site abc12345',
    ]);
  });
  it('is copied for an AI with nobody in it, and says how many words were left out', async () => {
    groups = [group];
    const { user, box } = await begin();
    await user.click(box.getByRole('button', { name: 'Copiar para a IA' }));
    await box.findByText('Copiado. 3 palavras que pareciam nome saíram.');
    const copied = await navigator.clipboard.readText();
    expect(copied).toContain('1. Pedido: “a {6A:3} tem aula no porão com o (palavra)?”');
    expect(copied).toContain('A IA: {"do":"ask","line":"Qual sala?"}');
    expect(copied).toContain('docs/teachers/README.md');
    expect(copied).not.toMatch(/camila|zoroastro|helena/iu);
  });
  it('begins a rule of the school with the word', async () => {
    groups = [group];
    const { user, box } = await begin();
    await user.click(box.getByRole('button', { name: 'Ensinar ao robô' }));
    const field = screen.getByRole<HTMLTextAreaElement>('textbox', { name: /Regra nova/u });
    expect(field.value).toBe('“porão” é ');
    expect(document.activeElement).toBe(field);
  });
  it('is solved, and opened again, and says when it came back', async () => {
    groups = [
      group,
      { ...group, reason: 'nobody', words: [], ids: ['2'], solvedAt: 'x', isBack: true },
    ];
    const { user, box } = await begin();
    expect(box.getByText('Voltou')).toBeTruthy();
    await user.click(box.getByRole('button', { name: 'Resolvido' }));
    await waitFor(() => expect(box.queryByRole('button', { name: /^Palavra/u })).toBeNull());
    expect(sent).toEqual([{ operation: 'solved', ids: ['12', '9', '4'], isSolved: true }]);
    await user.click(box.getByRole('tab', { name: 'Resolvidos' }));
    await user.click(await box.findByRole('button', { name: /^Palavra/u }));
    await user.click(box.getByRole('button', { name: 'Reabrir' }));
    await box.findByText('Nada resolvido ainda.');
    expect(sent.at(-1)).toMatchObject({ operation: 'solved', isSolved: false });
  });
});

describe('how many requests cost nothing', () => {
  const weeks = [
    { week: '2027-02-15', many: 0, free: 0 },
    { week: '2027-02-22', many: 10, free: 4 },
    { week: '2027-03-01', many: 0, free: 0 },
    { week: '2027-03-08', many: 25, free: 18 },
  ];
  const told = () => screen.getByText('Saíram de graça').parentElement!.textContent;
  it('is told of this week, and of any other by its bar, from the first one with any', async () => {
    panel = { ...panel, assistant: { ...panel.assistant, weeks } };
    const user = await open('assistente', 'Saíram de graça');
    expect(told()).toBe('Saíram de graça72%Esta semana · 18 de 25 pedidos');
    const bars = within(
      screen.getByRole('region', { name: 'Pedidos que saíram de graça, por semana' }),
    ).getAllByRole('button');
    expect(bars.map((bar) => bar.getAttribute('aria-label'))).toEqual([
      'Semana de 22/02: 40%, 4 de 10 pedidos',
      'Semana de 01/03: nenhum pedido',
      'Esta semana: 72%, 18 de 25 pedidos',
    ]);
    await user.click(bars[1]!);
    expect(told()).toBe('Saíram de graça–Semana de 01/03 · nenhum pedidoNa semana anterior, 40%');
    expect(bars.map((bar) => bar.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
  });
  it('is only the number in the first week, and nothing before there is any', async () => {
    panel = { ...panel, assistant: { ...panel.assistant, weeks: weeks.slice(3) } };
    await open('assistente', 'Saíram de graça');
    expect(screen.queryByRole('button', { name: /^Esta semana/u })).toBeNull();
    cleanup();
    panel = { ...panel, assistant: { ...panel.assistant, weeks: weeks.slice(0, 1) } };
    await open('assistente', 'O que melhorar');
    expect(screen.queryByText('Saíram de graça')).toBeNull();
  });
});
