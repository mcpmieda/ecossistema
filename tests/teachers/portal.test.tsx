// @vitest-environment jsdom
import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { Blob } from 'node:buffer';
import type { ComponentType } from 'react';
import { utils, write } from 'xlsx';
import { RELEASE_MS_V1 } from '../../src/platform/back-closes-overlay-v1';
import { lendHand } from '../../src/teachers/cloud/robot/hand';
import { GradesPhone } from '../../src/teachers/grades';
import { factsOf } from '../../src/teachers/home/facts';
import { Stage } from '../../src/teachers/home/stage';
import { settled } from '../../src/teachers/home/touch/hand';
import { touchablesNow } from '../../src/teachers/home/touch/screen';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';
import { readAgain } from '../../src/teachers/server';
import type {
  ActionV1,
  AskedV1,
  AsksLeftV1,
  AssistantActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantStepV1,
} from '../../shared/teachers/assistant-v1';
import type { PaperPhotoV1, PaperReadV1 } from '../../shared/teachers/paper-v1';
import type {
  PortalClassV1,
  ClassHistoryV1,
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
  TeachersPortalV1,
} from '../../shared/teachers/portal-v1';

// Neither the robot nor the school is drawn here: there is no 3D in the page of a test.
vi.mock('../../src/teachers/home/robot/scene', () => ({
  mountRobot: () => ({
    feel: vi.fn(),
    touch: vi.fn(),
    tick: vi.fn(),
    look: vi.fn(),
    live: vi.fn(),
    dispose: vi.fn(),
  }),
}));

/** The page of another year is another page. */
const openYear = vi.fn();
vi.mock('../../src/teachers/session', () => ({
  openYear: (year: number) => void openYear(year),
}));

/** The browser's own listening, which the test speaks through. */
const ears = {
  onstart: () => undefined,
  onaudiostart: () => undefined,
  onresult: (_event: object) => undefined,
  onend: () => undefined,
  // The microphone was let before: the browser has nothing to ask.
  start: () => {
    ears.onstart();
    ears.onaudiostart();
  },
  stop: () => ears.onend(),
  abort: () => ears.onend(),
};
function Listener() {
  return ears;
}

/** What the school was asked to save, and what it answers. */
const sent: TeachersPortalChangeV1[] = [];
const answer = vi.fn((change: TeachersPortalChangeV1): TeachersPortalAnswerV1 =>
  change.operation === 'book' ? { state: 'saved', booking: 'nova' } : { state: 'saved' },
);
const absences = { 1: { 1005: 6 } };
/** How the year ended, each time the page reads it. */
const ENDED = {
  1: { 1001: { result: 'passed', total: 62 }, 1002: { result: 'failed', total: 40 } },
};
const finals = vi.fn((): object | Promise<object> => ENDED);
/** What the school has, when the page reads it again. */
let school = invented();
/** What the school was told of each request, and the papers it was shown. */
const told: AskedV1[] = [];
const papers: File[] = [];
/** The photos that Claude was asked to copy, and what it wrote down. */
const photos: string[] = [];
let copied: PaperReadV1 = { state: 'off' };
/** What Claude was asked, and what it answers. */
const asked: AssistantRequestV1[] = [];
/** Nothing is that the school is not reached. */
let claude: AssistantAnswerV1 | null = { state: 'off' };
/** What it says next, each time that it hears what came of the step before, and what it heard. */
let after: AssistantAnswerV1[] = [];
const went: AssistantStepV1[] = [];
/** While it reads. */
let reads: Promise<void> | undefined;
/** What was changed in the 6A, from the newest. */
const HISTORY = ((): ClassHistoryV1 => {
  const helena = { name: 'Helena Duarte', as: 'self' as const, oid: 'helena' };
  const office = { name: 'Secretaria Inventada', as: 'office' as const, oid: null };
  const breno = { kind: 'mark', term: 1, student: '1026', name: 'BRENO FIGUEIRA LIMA' } as const;
  const prova = { ...breno, part: '111', partName: 'Prova' };
  const caderno = { name: 'Caderno', max: 5, from: '2027-03-01', to: '2027-03-05' };
  return [
    {
      id: 't2',
      at: '2027-03-10T12:30:00Z',
      by: helena,
      term: null,
      kind: 'seats',
      before: ['1002', '1001'],
    },
    { id: 't1', at: '2027-03-10T12:29:00Z', by: helena, term: null, kind: 'seats', before: null },
    { ...prova, id: 'n3', at: '2027-03-10T12:20:00Z', by: office, before: 6, after: 7.5 },
    { ...prova, id: 'n2', at: '2027-03-09T13:00:00Z', by: helena, before: null, after: 6 },
    {
      id: 't0',
      at: '2027-03-01T12:00:00Z',
      by: helena,
      term: 1,
      kind: 'activity',
      part: '114',
      before: { ...caderno, max: 4 },
      after: caderno,
    },
    {
      ...breno,
      id: 'n1',
      at: '2027-03-01T11:00:00Z',
      by: helena,
      part: '114',
      partName: 'Caderno',
      before: 3,
      after: 4,
    },
    // Of another trimester.
    { ...prova, id: 'n0', at: '2027-02-10T12:00:00Z', by: helena, term: 2, before: null, after: 1 },
  ];
})();
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (url.includes('/teachers-paper?registro=1')) {
    const form = options!.body as FormData;
    told.push(JSON.parse(form.get('pedido') as string) as AskedV1);
    papers.push(form.get('arquivo') as File);
    return Response.json({ state: 'kept' });
  }
  if (url.includes('/teachers-paper')) {
    photos.push((JSON.parse(String(options!.body)) as PaperPhotoV1).photo);
    if (!claude) throw new TypeError('offline');
    return Response.json(copied);
  }
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (url.includes('registro')) {
    told.push(JSON.parse(String(options!.body)) as AskedV1);
    return Response.json({ state: 'kept' });
  }
  if (url.includes('pedido')) {
    const request = JSON.parse(String(options!.body)) as AssistantRequestV1;
    asked.push(request);
    await reads;
    if (!claude) throw new TypeError('offline');
    return Response.json(claude);
  }
  if (url.includes('passo')) {
    went.push(JSON.parse(String(options!.body)) as AssistantStepV1);
    return Response.json(after.shift() ?? { state: 'away' });
  }
  if (options?.method !== 'POST') {
    if (url.includes('historico')) return Response.json(HISTORY);
    if (url.includes('finais')) return Response.json(await finals());
    return Response.json(url.includes('faltas') ? absences : school);
  }
  const change = JSON.parse(String(options.body)) as TeachersPortalChangeV1;
  sent.push(change);
  return Response.json(answer(change));
});

let isPhone = false;
let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      get matches() {
        return query.includes('reduce') || (isPhone && query.includes('759px'));
      },
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.assign(window, { SpeechRecognition: Listener });
  Element.prototype.setPointerCapture = () => undefined;
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
/** Without the address's own events, which would come after the page is drawn. */
const address = (page: string) => history.replaceState(null, '', `#${page}`);
const onLeave = vi.fn();
const open = (page: string) => {
  address(page);
  render(<Portal now={NOW} onLeave={onLeave} />);
};
const offline = () =>
  answer.mockImplementation(() => {
    throw new TypeError('offline');
  });
const go = async (page: string) => {
  await act(async () => {
    address(page);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};
beforeEach(() => {
  address('');
  localStorage.clear();
  sent.length = 0;
  told.length = 0;
  papers.length = 0;
  photos.length = 0;
  claude = { state: 'off' };
  onLeave.mockClear();
  openYear.mockClear();
});
afterEach(() => {
  cleanup();
  answer.mockReset();
});

const [CADERNO, PROVA, SIMULADO] = ['114', '111', '112'] as const;
const field = (name: string, column: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-mark-column="${column}"]`)]
    .find((cell) => within(cell).queryByLabelText(`Nota de ${name}`))!
    .querySelector('input')!;
/** The last three of the class have no Prova yet. */
const LATE = 'Breno Figueira Lima';
const type = (name: string, column: string, value: string) => {
  fireEvent.focus(field(name, column));
  fireEvent.change(field(name, column), { target: { value } });
};

describe('the year', () => {
  const pill = () => screen.getByRole('button', { name: 'Ano letivo de 2027: trocar' });
  const choose = async (year: string) => {
    await act(async () => void fireEvent.click(pill()));
    await act(async () => void fireEvent.click(await screen.findByRole('radio', { name: year })));
  };
  afterEach(() => Object.assign(SCHOOL, { years: [2027] }));

  it('is only written while there is no other', () => {
    open('notas');
    expect(screen.getByText('2027')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Ano letivo/u })).toBeNull();
  });
  it('changes once the school has every grade that was typed', async () => {
    SCHOOL.years = [2027, 2026];
    offline();
    open('notas');
    type(LATE, PROVA, '7');
    await choose('2026');
    expect(openYear).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/ainda não foi gravada/u);
    answer.mockReset();
    await choose('2026');
    expect(sent.at(-1)).toMatchObject({ marks: [{ student: '1026', to: 7 }] });
    expect(openYear).toHaveBeenCalledExactlyOnceWith(2026);
  });
});

describe('a trimester that is only looked at', () => {
  const states = (state: 'open' | 'closed') =>
    Object.assign(SCHOOL.terms[0]!, { state, closesOn: state === 'closed' ? '2027-03-01' : null });
  beforeEach(() => void states('closed'));
  afterEach(() => void states('open'));

  it('says so, and asks for no grade', () => {
    open('notas');
    expect(screen.getByText('Só consulta')).toBeTruthy();
    expect(field(LATE, PROVA).readOnly).toBe(true);
    for (const missing of [/Nova atividade/u, /Faltam \d+ notas/u])
      expect(screen.queryByRole('button', { name: missing })).toBeNull();
    expect(screen.queryByLabelText('Para digitar rápido')).toBeNull();
    expect(document.querySelector('.tr-classes em:not([data-now])')).toBeNull();
    expect(screen.getByLabelText('Peça ao portal').getAttribute('placeholder')).not.toMatch(
      /tirou/u,
    );
  });
  it('does not ask for one in the room either', () => {
    open('sala');
    expect(screen.getByRole('button', { name: 'Ver a tabela' })).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Falta nota' }));
    expect(screen.getByText(/^Quem ficou sem nota: /u)).toBeTruthy();
    expect(screen.queryByText(/para lançar/u)).toBeNull();
  });
  it('has nothing left to guess on the ruler', () => {
    open('sala');
    fireEvent.click(screen.getByRole('tab', { name: 'Régua' }));
    expect(document.querySelector('.tr-ruler[data-on="true"]')).toBeTruthy();
    expect(screen.queryByRole('slider')).toBeNull();
  });
});

describe('the ruler', () => {
  it('guesses what is still to be graded, and no number touches the next', () => {
    open('sala');
    fireEvent.click(screen.getByRole('tab', { name: 'Régua' }));
    expect(screen.getByRole('slider')).toBeTruthy();
    const at = [...document.querySelectorAll('.tr-ruler text')]
      .map((number) => Number(number.getAttribute('x')))
      .sort((a, b) => a - b);
    // A "30,0" is 62 thousandths of the ruler wide.
    for (const [index, x] of at.slice(1).entries()) expect(x - at[index]!).toBeGreaterThan(62);
  });
});

const ask = async (text: string) => {
  fireEvent.change(screen.getByLabelText('Peça ao portal'), { target: { value: text } });
  await act(async () => {
    fireEvent.click(screen.getByLabelText('Enviar'));
  });
};
describe('the card of a student', () => {
  const card = () => document.querySelector<HTMLElement>('.sc-card[data-at="now"]');
  const name = () => card()?.querySelector('h2')?.textContent;
  const openCard = async (index: number) => {
    open('sala');
    const seats = [...document.querySelectorAll('.tr-students li > button')];
    await act(async () => void fireEvent.click(seats[index]!));
  };
  const first = () => document.querySelector<HTMLElement>('.tr-students button')!.title;
  const press = (name: RegExp) =>
    act(async () => void fireEvent.click(screen.getByRole('button', { name })));
  it('passes by its buttons, and is told to who listens', async () => {
    await openCard(1);
    const second = name();
    await press(/^Aluno anterior: /u);
    expect(name()).toBe(first());
    expect(screen.getByRole('button', { name: 'Aluno anterior' })).toHaveProperty('disabled', true);
    expect(document.querySelector('.sc [aria-live]')!.textContent).toMatch(/^.+, 1 de \d+$/u);
    await press(/^Próximo aluno: /u);
    expect(name()).toBe(second);
  });
  it('is the same by the robot, from the one that is open', async () => {
    await openCard(0);
    await ask('próximo');
    const second = name();
    expect(second).not.toBe(first());
    await ask('passa');
    await ask('volta um');
    expect([name(), location.hash]).toEqual([second, '#sala']);
    await ask('o anterior');
    await ask('o anterior');
    expect(name()).toBe(first());
    expect(screen.getByText('Não há mais ninguém antes.')).toBeTruthy();
  });
  it.each([
    ['', false],
    [', without internet', true],
  ])('slid away right after a grade is typed, loses nothing%s', async (_, isOffline) => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300);
    await openCard(0);
    if (isOffline) offline();
    const typed = () => card()!.querySelector<HTMLInputElement>('.tp-field')!;
    const slide = async (x: number) => {
      const on = typed();
      const finger = {
        pointerId: 1,
        isPrimary: true,
        pointerType: 'touch',
        button: 0,
        clientY: 300,
      };
      await act(async () => {
        fireEvent.pointerDown(on, { ...finger, clientX: 150 });
        fireEvent.pointerMove(on, { ...finger, clientX: 150 + x / 2 });
        fireEvent.pointerMove(on, { ...finger, clientX: 150 + x });
        fireEvent.pointerUp(on, { ...finger, clientX: 150 + x });
      });
    };
    act(() => typed().focus());
    fireEvent.change(typed(), { target: { value: '5' } });
    const student = card()!.dataset.card!;
    await slide(-200);
    expect(name()).not.toBe(first());
    expect(typed().value).not.toBe('5,0');
    await vi.waitFor(() => expect(sent).not.toHaveLength(0), 3000);
    expect(sent[0]).toMatchObject({ marks: [{ student, to: 5 }] });
    // Not taken by the school, it waits on the device.
    expect(JSON.stringify({ ...localStorage }).includes(student)).toBe(isOffline);
    await slide(200);
    expect([name(), typed().value]).toEqual([first(), '5,0']);
    vi.restoreAllMocks();
  });
});

describe('the robot’s field', () => {
  it('is on every page, the school’s too', async () => {
    open('hoje');
    for (const page of ['sala', 'mapa', 'notas', 'semana', 'escola']) {
      await go(page);
      expect(screen.getByLabelText('Peça ao portal')).toBeTruthy();
    }
  });
  /** An answer with no page of its own is drawn on one: what is over it, and what goes with it. */
  const onPage = async (title: RegExp, line = /./u) => {
    const heading = await screen.findByRole(
      'heading',
      { level: 2, name: title },
      { timeout: 3000 },
    );
    expect(heading.parentElement!.querySelector('p')!.textContent).toMatch(line);
    expect(location.hash).toMatch(/^#resposta-/u);
  };
  it('shows only some of an answer, and everybody again, by words and on the same page', async () => {
    window.scrollBy = () => undefined;
    open('hoje');
    await ask('quais alunos estão abaixo da média?');
    await onPage(/^\d+ alunos abaixo/u);
    const at = location.hash;
    const cards = () => document.querySelectorAll('.la-blocks[data-state="in"] .la-card').length;
    const all = cards();
    const part = document.querySelector('.la-choice')!;
    const [label, many] = ['span', 'b'].map((one) => part.querySelector(one)!.textContent);
    await ask(`só os do ${label}`);
    expect([part.getAttribute('aria-pressed'), cards()]).toEqual(['true', Number(many)]);
    await ask('volta todo mundo');
    expect([part.getAttribute('aria-pressed'), cards()]).toEqual(['false', all]);
    expect(location.hash).toBe(at);
  });
  it('shows who the page is of in the room, on a phone, and not their card', async () => {
    isPhone = true;
    window.scrollBy = () => undefined;
    onTestFinished(() => void (isPhone = false));
    const student = school.classes[0]!.students.find(({ number }) => number === 9)!;
    const lit = () =>
      [...document.querySelectorAll<HTMLElement>('.tr-students li[data-lit="true"]')].map(
        ({ dataset }) => dataset.student,
      );
    open('hoje');
    await ask('como está a Alana Prado do 6A?');
    await screen.findByText(/^De quem você fala\?/u, {}, { timeout: 3000 });
    await ask('a segunda');
    await onPage(/^Alana de Moura Prado$/u, /^6A, número 9\./u);
    fireEvent.click(screen.getByText('Ver na Sala'));
    await vi.waitFor(() => expect(lit()).toEqual([student.id]));
    expect(location.hash).toBe('#sala');
    expect(document.querySelector('.tr-drawer')).toBeNull();
    // The floor puts the lights on again, and the card is a touch on the student away.
    fireEvent.click(document.querySelector('.tr-photo')!);
    expect(lit()).toEqual([]);
    fireEvent.click(document.querySelector(`.tr-students [data-student="${student.id}"] button`)!);
    await vi.waitFor(() => expect(document.querySelector('.tr-drawer')).not.toBeNull());
  });
  it('answers of every class on a page of its own, and goes on from it', async () => {
    asked.length = 0;
    open('hoje');
    await ask('quais alunos tiveram a maior nota?');
    await onPage(/^Os 5 com mais pontos no 1º trimestre$/u, /^81 alunos, 3 turmas$/u);
    expect(document.querySelector('.la-card')!.textContent).toMatch(/6A.*11,0/u);
    // The trimester at the top is of the answer: with no grade in another, it stays as it was asked.
    fireEvent.click(screen.getByRole('radio', { name: /^2º/u }));
    expect(await screen.findByText('Ainda não há nota no 2º trimestre.')).toBeTruthy();
    expect(screen.getByRole('radio', { name: /^1º/u, checked: true })).toBeTruthy();
    await ask('e no 8A?');
    // In one class they are lit in its room, which takes the place of the answer.
    expect(await screen.findByText(/^Maior soma no 1º trimestre, no 8A: /u)).toBeTruthy();
    expect(location.hash).toBe('#sala');
    await ask('quem mais faltou nas minhas turmas?');
    await onPage(/^O aluno com mais faltas no mês$/u);
    expect(document.querySelector('.la-card')!.textContent).toMatch(/Elisa.*6A.*6faltas/u);
    expect(asked).toHaveLength(0);
  });
  /** The final recovery is over, and nobody read how the year ended yet. */
  const endYear = async () => {
    openSchool(invented({ recovery: { closesOn: null, state: 'closed' } }));
    onTestFinished(() => openSchool(invented()));
    await readAgain();
    finals.mockClear();
    asked.length = 0;
  };
  it('reads how the year ended when somebody asks, and again only once something is sent', async () => {
    await endYear();
    open('hoje');
    await ask('quem tirou a maior nota?');
    await onPage(/^Os 5 com mais pontos no 1º trimestre$/u);
    expect(finals).not.toHaveBeenCalled();
    await ask('quantos alunos ficaram de recuperação em 2027');
    await onPage(
      /^2 alunos de recuperação final$/u,
      /^2 de 81 alunos \(2%\), 1 aprovado e 1 reprovado, nas suas 3 turmas\./u,
    );
    await ask('desses alunos aí quem foi aprovado');
    await onPage(
      /^1 aluno de recuperação final e aprovado na matéria$/u,
      /^1 de 2 que ficaram nela \(50%\)/u,
    );
    expect(finals).toHaveBeenCalledOnce();
    expect(asked).toHaveLength(0);
    await go('notas');
    type(LATE, PROVA, '7');
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    await ask('quem reprovou na recuperação?');
    expect(
      await screen.findByText(
        /^De recuperação final e reprovados na matéria, no 6A: 1 de 2 que ficaram nela/u,
      ),
    ).toBeTruthy();
    expect(finals).toHaveBeenCalledTimes(2);
  });
  it('gives up on it at once, takes nothing that is typed next, and does not read it twice', async () => {
    await endYear();
    let arrive = (_: object) => {};
    finals.mockImplementationOnce(() => new Promise((done) => (arrive = done)));
    open('hoje');
    await ask('quem passou?');
    fireEvent.click(await screen.findByRole('button', { name: 'Parar' }));
    const box = screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal');
    await vi.waitFor(() => expect(box.value).toBe('quem passou?'), 3000);
    fireEvent.change(box, { target: { value: 'na prova o Davi tirou 8' } });
    await ask('quem reprovou?');
    await vi.waitFor(() => expect(finals).toHaveBeenCalled(), 3000);
    await act(async () => arrive(ENDED));
    await onPage(/^1 aluno reprovado na matéria$/u, /^1 de 81/u);
    expect(finals).toHaveBeenCalledOnce();
    expect(box.value).toBe('');
  });
  it('takes a request out of the hesitation of who speaks, and has none in the sound alone', async () => {
    asked.length = 0;
    open('hoje');
    await ask('éeee quem quem é que tá abaixo da média no 8A, quem tá abaixo da média');
    expect(await screen.findByText(/^Abaixo de 60% no 1º trimestre, no 8A: /u)).toBeTruthy();
    await ask('éee... hum');
    expect(await screen.findByText('Não ouvi um pedido. Pode repetir?')).toBeTruthy();
    expect(asked).toHaveLength(0);
  });
  it('closes what it said of a class when the teacher goes to another one', async () => {
    open('sala');
    await ask('quem tirou a maior nota?');
    expect(await screen.findByText(/^Maior soma no 1º trimestre, no 6A: /u)).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /^9A/u }));
    expect(screen.queryByText(/^Maior soma/u)).toBeNull();
  });
  describe('who sits where', () => {
    const said = () => document.querySelector('.ta-answer p')?.textContent ?? '';
    /** Where each of the first two in the call sits, in the map. */
    const places = () =>
      ['1001', '1002'].map(
        (id) =>
          document
            .querySelector(`.tm-seats [data-student="${id}"] button`)
            ?.getAttribute('aria-label')
            ?.split(':')[0],
      );
    const saved = () => sent.filter(({ operation }) => operation === 'seats');
    const ALL_OF_THEM = 'põe todo mundo em ordem alfabética';
    const ASKED = /ordem alfabética.*Posso mudar\?$/u;

    it('is done at once of one or two, in the map, and goes back', async () => {
      open('mapa');
      const [first, second] = places();
      await go('notas');
      await ask('troca o 1 de lugar com o 2');
      await vi.waitFor(() => expect(said()).toMatch(/trocam de lugar: /u), 3000);
      expect(location.hash).toBe('#mapa');
      await vi.waitFor(() => expect(places()).toEqual([second, first]), 3000);
      expect(saved()).toHaveLength(1);

      await ask('desfaz');
      await vi.waitFor(() => expect(places()).toEqual([first, second]), 3000);
      await vi.waitFor(() => expect(saved()).toHaveLength(2), 3000);
    });
    it('is shown in the map of the whole class, and saved only with a yes', async () => {
      open('mapa');
      await ask('troca o 1 de lugar com o 2');
      await vi.waitFor(() => expect(saved()).toHaveLength(1), 3000);
      const before = places();
      await ask(ALL_OF_THEM);
      await vi.waitFor(() => expect(said()).toMatch(ASKED), 3000);
      await vi.waitFor(() => expect(places()).not.toEqual(before), 3000);
      // Touched instead, the class is as it was, and nobody has moved.
      fireEvent.click(document.querySelector('.tr-caption')!);
      expect(said()).toBe('');
      expect(places()).toEqual(before);
      expect(saved()).toHaveLength(1);

      await ask(ALL_OF_THEM);
      await vi.waitFor(() => expect(said()).toMatch(ASKED), 3000);
      await ask('sim');
      await vi.waitFor(() => expect(said()).toBe('Lugares mudados.'), 3000);
      expect(saved()).toHaveLength(2);
    });
    it('keeps two at one desk until the teacher says where each one goes, and only then saves', async () => {
      onTestFinished(() => {
        localStorage.clear();
        openSchool(invented());
      });
      sent.length = 0;
      open('mapa');
      const [first, second] = document.querySelectorAll('.tm-seats button[data-taken="true"]');
      const names = [first, second].map(
        (seat) => seat!.getAttribute('aria-label')!.split(': ')[1]!,
      );
      fireEvent.click(first!);
      fireEvent.click(second!);
      expect(second!.getAttribute('aria-label')).toMatch(/2 alunos na mesma carteira$/u);
      for (const name of names) expect(second!.getAttribute('aria-label')).toContain(name);
      const caption = document.querySelector('.tr-caption')!;
      expect(caption.textContent).toMatch(
        /na mesma carteira: leve um para outra\. O mapa ainda não/u,
      );
      await act(() => new Promise((done) => setTimeout(done, 1100)));
      expect(sent.filter(({ operation }) => operation === 'seats')).toEqual([]);

      // The page closes, and opens again as it was left.
      cleanup();
      open('mapa');
      expect(document.querySelector('.tm-seats [data-shared="true"]')).not.toBeNull();
      await ask('qual tá vazia?');
      await screen.findByText(/^Vazias: /u, {}, { timeout: 3000 });
      await ask('põe ele no fundo');
      await screen.findByText(/vai para a 6ª carteira/u, {}, { timeout: 3000 });
      expect(document.querySelector('.tm-seats [data-shared="true"]')).toBeNull();
      expect(sent.filter(({ operation }) => operation === 'seats')).toHaveLength(1);
    });
    it('stays as it was with a no, and while the school does not take it', async () => {
      open('mapa');
      await ask('troca o 1 de lugar com o 2');
      await vi.waitFor(() => expect(saved()).toHaveLength(1), 3000);
      const before = places();
      for (const no of ['não', 'deixa como estava']) {
        await ask(ALL_OF_THEM);
        await vi.waitFor(() => expect(said()).toMatch(ASKED), 3000);
        await ask(no);
        expect(said()).toBe('');
        expect(places()).toEqual(before);
      }
      answer.mockReturnValueOnce({ state: 'refused', reason: 'not-godparent' });
      await ask('põe o 1 no fundo');
      await vi.waitFor(() => expect(said()).toMatch(/^Os lugares não foram gravados/u), 3000);
      expect(places()).toEqual(before);
    });
    it('is told to any teacher of the class, and changed only by a godparent', async () => {
      const [group, ...others] = invented().classes;
      const godparents = [{ oid: 'outra', name: 'MARCOS TAVARES' }];
      openSchool(invented({ classes: [{ ...group!, godparents }, ...others] }));
      onTestFinished(() => openSchool(invented()));
      open('mapa');
      const before = places();
      await ask('troca o 1 de lugar com o 2');
      await vi.waitFor(
        () => expect(said()).toMatch(/^Só quem é padrinho.*Marcos Tavares\.$/u),
        3000,
      );
      expect(places()).toEqual(before);
      await ask('onde senta o 1?');
      await vi.waitFor(() => expect(said()).toMatch(/ senta na \d/u), 3000);
      expect(saved()).toEqual([]);
    });
    it('waits for the grades that were not saved, which are in the room', async () => {
      open('notas');
      await ask('na prova o 26 tirou 8');
      await screen.findByRole('button', { name: 'Gravar' });
      await ask('troca o 1 de lugar com o 2');
      await vi.waitFor(() => expect(said()).toMatch(/Antes de abrir o mapa/u), 3000);
      expect(said()).not.toContain('{');
      fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
      await vi.waitFor(() => expect(said()).toMatch(/trocam de lugar: /u), 3000);
    });
  });
  describe('once the teacher goes on to something else', () => {
    const box = () => screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal');
    const said = () => document.querySelector('.ta-answer p')?.textContent ?? '';
    const lose = async () => {
      await ask('quem vai viajar?');
      await vi.waitFor(() => expect(said()).toMatch(/^Não entendi/u), 3000);
    };
    const leave = (isAway: boolean) => {
      const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(isAway);
      act(() => void document.dispatchEvent(new Event('visibilitychange')));
      hidden.mockRestore();
    };

    it('goes when the page is touched, and not when the robot is', async () => {
      open('notas');
      await lose();
      fireEvent.click(document.querySelector('.ta-answer p')!);
      fireEvent.click(box());
      expect(said()).toMatch(/^Não entendi/u);
      fireEvent.click(document.querySelector('.ts-sheet')!);
      expect(said()).toBe('');
      expect(box().value).toBe('');
    });
    it('goes when the page is left, but not what is typed next, nor the grades that wait', async () => {
      open('notas');
      await ask('na prova o 26 tirou 8');
      await screen.findByRole('button', { name: 'Gravar' });
      await lose();
      fireEvent.change(box(), { target: { value: 'qual a média da prova?' } });
      leave(true);
      leave(false);
      expect(said()).toMatch(/^Breno Figueira 8,0/u);
      expect(box().value).toBe('qual a média da prova?');
    });
    it('waits when it came with the page out of sight', async () => {
      await endYear();
      let arrive = (_: object) => {};
      finals.mockImplementationOnce(() => new Promise((done) => (arrive = done)));
      open('sala');
      await ask('quem passou?');
      await vi.waitFor(() => expect(finals).toHaveBeenCalled(), 3000);
      leave(true);
      await act(async () => arrive(ENDED));
      await vi.waitFor(() => expect(said()).toMatch(/^Aprovados na matéria/u), 3000);
      leave(false);
      expect(said()).toMatch(/^Aprovados na matéria/u);
      leave(true);
      expect(said()).toBe('');
    });
    it('stays in the room while the students are looked at, until the floor is touched', async () => {
      open('sala');
      await ask('quem tirou a maior nota?');
      await vi.waitFor(() => expect(said()).toMatch(/^Maior soma/u), 3000);
      const room = document.querySelector('.tr-room')!;
      fireEvent.click(room.querySelector('[data-lit="true"] button')!);
      expect(said()).toMatch(/^Maior soma/u);
      fireEvent.click(room);
      expect(said()).toBe('');
      expect(room.querySelector('[data-lit]')).toBeNull();
    });
  });
  it('goes into a class when it is told to, from a page of every class, and asks nobody', async () => {
    asked.length = 0;
    open('semana');
    await ask('Abre o 9A');
    await vi.waitFor(() => expect(location.hash).toBe('#sala'), 3000);
    await go('sala');
    expect(document.querySelector('h1.tr-letters')?.textContent).toBe('9A');
    // From a page of the class it is seen right there.
    await go('notas');
    await ask('vai para a turma 6A');
    await vi.waitFor(
      () => expect(document.querySelector('.ts-sheet h1')?.textContent).toMatch(/^6A/u),
      3000,
    );
    expect(location.hash).toBe('#notas');
    expect(asked).toHaveLength(0);
  });
  const finger = (type: string, clientX = 0, clientY = 0) =>
    Object.assign(new MouseEvent(type, { bubbles: true, clientX, clientY }), { pointerId: 1 });
  const hold = async () => {
    const microphone = await screen.findByLabelText('Segure para falar');
    await act(async () => void fireEvent(microphone, finger('pointerdown')));
  };
  const drag = (clientX: number, clientY: number) =>
    act(async () => {
      const microphone = screen.getByLabelText('Solte para enviar');
      fireEvent(microphone, finger('pointermove', clientX, clientY));
    });
  const say = (...guesses: string[]) =>
    act(async () => {
      const result = guesses.map((transcript) => ({ transcript }));
      ears.onresult({ resultIndex: 0, results: [Object.assign(result, { isFinal: true })] });
    });
  it('listens while the microphone is held, through a pause, and sends when it is let go', async () => {
    open('notas');
    await hold();
    await say('abrir');
    // The browser stops at a silence, but the finger is still there.
    await act(async () => ears.onend());
    await say('a semana');
    const microphone = screen.getByLabelText('Solte para enviar');
    await act(async () => void fireEvent(microphone, finger('pointerup')));
    await vi.waitFor(() => expect(location.hash).toBe('#semana'), 3000);
  });
  const speak = async (...guesses: string[]) => {
    await hold();
    await say(...guesses);
    const microphone = screen.getByLabelText('Solte para enviar');
    await act(async () => void fireEvent(microphone, finger('pointerup')));
  };
  const touch = async (name: string) => {
    const card = await screen.findByRole('button', { name }, { timeout: 3000 });
    await act(async () => void fireEvent.click(card));
  };
  it('talks live from the clip, or when it is asked to', async () => {
    vi.stubGlobal('AudioContext', class {});
    open('notas');
    const field = screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal');
    await userEvent.click(screen.getByRole('button', { name: 'Voz, foto ou documento' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Voz ao vivo' }));
    await vi.waitFor(() => expect(field.placeholder).toBe('Pode falar'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Desligar o ao vivo' }));
    });
    expect(field.placeholder).toBe('Peça algo aqui');

    await ask('liga o modo ao vivo');
    await vi.waitFor(() => expect(field.placeholder).toBe('Pode falar'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Desligar o ao vivo' }));
    });
  });
  it('does what the microphone was not sure of, when only that makes sense', async () => {
    open('notas');
    await speak('abrir a cimeira', 'abrir a semana');
    await vi.waitFor(() => expect(location.hash).toBe('#semana'), 3000);
    expect(asked).toHaveLength(0);
  });
  it('asks what was meant, by the sound, when Claude is away, who has not to read what is touched', async () => {
    asked.length = 0;
    open('hoje');
    await speak('Quem não fez a prova no norma água?');
    expect(await screen.findByText('Você quis dizer?', {}, { timeout: 3000 })).toBeTruthy();
    await touch('9A');
    expect(await screen.findByText(/no 9A/u, {}, { timeout: 3000 })).toBeTruthy();
    expect(asked).toHaveLength(1);
  });
  it('says that a class is not of the teacher, and asks nobody', async () => {
    asked.length = 0;
    open('hoje');
    for (const request of ['me fala do 7B', 'faz um resumo do 6A e do 7B pra reunião']) {
      await ask(request);
      await screen.findByText(/^Você não dá aula no 7º B\./u, {}, { timeout: 3000 });
      fireEvent.click(screen.getByLabelText('Fechar'));
    }
    expect(asked).toHaveLength(0);
    // Out loud, it may have been another one: without Claude, the teacher says which.
    await speak('quem está abaixo da média no nono b');
    await screen.findByText(
      /^Você não dá aula no 9º B\. .*Você quis dizer\?$/u,
      {},
      { timeout: 3000 },
    );
    await touch('9A');
    expect(await screen.findByText(/no 9A/u, {}, { timeout: 3000 })).toBeTruthy();
    expect(asked).toHaveLength(1);
  });
  it('says it live too, and asks nobody', async () => {
    asked.length = 0;
    vi.stubGlobal('AudioContext', class {});
    open('hoje');
    await ask('voz ao vivo');
    await screen.findByLabelText('Pausar');
    await act(async () =>
      ears.onresult({
        resultIndex: 0,
        results: [Object.assign([{ transcript: 'abre o 7B' }], { isFinal: true })],
      }),
    );
    await screen.findByText(/^Você não dá aula no 7º B\./u, {}, { timeout: 5000 });
    await act(async () => void fireEvent.click(screen.getByLabelText('Desligar o ao vivo')));
    expect(asked).toHaveLength(0);
  }, 20_000);
  const bar = () => document.querySelector('.ta-answer strong')?.textContent;
  it('puts a grade right with the microphone held, and nobody else has to read it', async () => {
    asked.length = 0;
    open('notas');
    await speak('na prova o 26 tirou 7');
    await vi.waitFor(() => expect(bar()).toBe('Breno Figueira 7,0'), 3000);
    await speak('não foi o 27');
    await vi.waitFor(() => expect(bar()).toBe('Camila Figueira 7,0'), 3000);
    await speak('grava');
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    expect(sent[0]).toMatchObject({ marks: [{ student: '1027', to: 7 }] });
    await speak('errei era o 28');
    const moves = 'Tiro o 7,0 de Camila Figueira e ponho em Davi Figueira?';
    await vi.waitFor(() => expect(bar()).toBe(moves), 3000);
    await speak('sim');
    await vi.waitFor(() => expect(sent).toHaveLength(2), 3000);
    expect(asked).toHaveLength(0);
  }, 10_000);
  it('saves with the microphone held, in whatever words it is told to', async () => {
    asked.length = 0;
    open('notas');
    await speak('na prova o 26 tirou 7');
    await vi.waitFor(() => expect(bar()).toBe('Breno Figueira 7,0'), 3000);
    await speak('espera grava');
    await act(() => new Promise((done) => setTimeout(done, 300)));
    expect(sent).toHaveLength(0);
    fireEvent.click(screen.getByLabelText('Fechar'));
    await speak('Pronto pode gravar?');
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    // "Não grava" may have been what was said.
    await speak('na prova o 27 tirou 5');
    await vi.waitFor(() => expect(bar()).toBe('Camila Figueira 5,0'), 3000);
    await speak('pode gravar isso', 'não grava isso');
    await act(() => new Promise((done) => setTimeout(done, 300)));
    expect(sent).toHaveLength(1);
  }, 15_000);
  it('saves live what waits, the first time it is told to, and Claude is not asked', async () => {
    asked.length = 0;
    vi.stubGlobal('AudioContext', class {});
    open('notas');
    await ask('voz ao vivo');
    await screen.findByLabelText('Pausar');
    const heard: string[] = [];
    const hears = (said: string) =>
      act(async () => {
        heard.push(said);
        const results = heard.map((transcript) =>
          Object.assign([{ transcript }], { isFinal: true }),
        );
        ears.onresult({ resultIndex: heard.length - 1, results });
      });
    await hears('na prova o 26 tirou 7');
    await vi.waitFor(() => expect(bar()).toBe('Breno Figueira 7,0'), 6000);
    await hears('pode gravar essa nota');
    await vi.waitFor(() => expect(sent).toHaveLength(1), 6000);
    await hears('cria uma atividade chamada leitura valendo 5 pontos pra sexta');
    await screen.findByRole('dialog', { name: 'Nova atividade' }, { timeout: 6000 });
    const { parts } = SCHOOL.classes[0]!;
    answer.mockReturnValueOnce({
      state: 'saved',
      parts: { 1: [...parts, { ...parts[0]!, id: '1900', name: 'Leitura', max: 5 }] },
    });
    onTestFinished(() => openSchool(invented()));
    await hears('pode estar gravando atividade');
    await vi.waitFor(() => expect(sent).toHaveLength(2), 6000);
    expect(sent[1]).toMatchObject({ operation: 'activity', max: 5 });
    await act(async () => void fireEvent.click(screen.getByLabelText('Desligar o ao vivo')));
    expect(asked).toHaveLength(0);
  }, 40_000);
  it('puts a grade right live too', async () => {
    asked.length = 0;
    vi.stubGlobal('AudioContext', class {});
    open('notas');
    await ask('voz ao vivo');
    await screen.findByLabelText('Pausar');
    const heard: string[] = [];
    const hears = (said: string) =>
      act(async () => {
        heard.push(said);
        const results = heard.map((transcript) =>
          Object.assign([{ transcript }], { isFinal: true }),
        );
        ears.onresult({ resultIndex: heard.length - 1, results });
      });
    await hears('na prova o 26 tirou 7');
    await vi.waitFor(() => expect(bar()).toBe('Breno Figueira 7,0'), 6000);
    await hears('não foi o 27');
    await vi.waitFor(() => expect(bar()).toBe('Camila Figueira 7,0'), 6000);
    expect(sent).toHaveLength(0);
    await hears('grava');
    await vi.waitFor(() => expect(sent).toHaveLength(1), 6000);
    // And once it is saved, which is asked again: it is not to see him, and a no leaves it as it was.
    const moves = 'Tiro o 7,0 de Camila Figueira e ponho em Davi Figueira?';
    await hears('não foi o Davi Figueira');
    await vi.waitFor(() => expect(bar()).toBe(moves), 6000);
    expect(location.hash).toBe('#notas');
    await hears('não');
    await screen.findByText('Ficou como estava.', {}, { timeout: 6000 });
    await hears('era o 28');
    await vi.waitFor(() => expect(bar()).toBe(moves), 6000);
    expect(sent).toHaveLength(1);
    await hears('pode');
    await vi.waitFor(() => expect(sent).toHaveLength(2), 6000);
    expect(sent[1]).toMatchObject({
      marks: [
        { student: '1027', from: 7, to: null },
        { student: '1028', from: null, to: 7 },
      ],
    });
    await act(async () => void fireEvent.click(screen.getByLabelText('Desligar o ao vivo')));
    expect(asked).toHaveLength(0);
  }, 40_000);
  it('takes out loud a yes, a no or the name of what it asks about', async () => {
    asked.length = 0;
    open('hoje');
    const doubt = async () => {
      await speak('Quem não fez a prova no norma água?');
      await screen.findByText('Você quis dizer?', {}, { timeout: 3000 });
    };
    for (const yes of ['Isso mesmo.', 'Nono A.']) {
      await doubt();
      await speak(yes);
      expect(await screen.findByText(/no 9A/u, {}, { timeout: 3000 })).toBeTruthy();
      expect(location.hash).toBe('#hoje');
    }
    // Only what was not sure, and never the answer.
    expect(asked).toHaveLength(2);
    // Of none of those Claude reads it.
    await doubt();
    await speak('Não.');
    await vi.waitFor(() => expect(asked).toHaveLength(4), 3000);
    expect(asked[3]).toMatchObject({
      text: 'Quem não fez a prova no norma água?',
      refused: 'Você quis dizer? 9A',
    });
  });
  it('changes a file only with a yes that was heard first, and not with what it may have been', async () => {
    const yes = vi.fn(async () => ({ line: 'Na lixeira.', by: 'page' as const, cost: 0 }));
    const question = vi.fn(async () => ({
      line: 'Mandar Prova.docx para a lixeira. Posso?',
      ways: [
        { label: 'Sim, excluir', act: yes },
        { label: 'Não', act: async () => ({ line: 'Nada mudou.', by: 'page' as const, cost: 0 }) },
      ],
      by: 'page' as const,
      cost: 0,
    }));
    lendHand({
      ask: question,
      isOfFiles: () => true,
      mayBeOfFiles: () => true,
      isAtOnce: () => false,
      hasOpen: () => false,
      notice: () => null,
      review: () => null,
      folder: () => null,
      drop: vi.fn(),
    });
    onTestFinished(() => lendHand(null));
    open('hoje');
    await speak('exclui a prova');
    await screen.findByText(/Posso\?$/u, {}, { timeout: 3000 });
    await speak('não exclui', 'sim', 'excluir');
    await vi.waitFor(() => expect(question).toHaveBeenCalledTimes(2), 3000);
    expect(yes).not.toHaveBeenCalled();
    await speak('Sim.');
    await vi.waitFor(() => expect(yes).toHaveBeenCalledTimes(1), 3000);
    expect(await screen.findByText('Na lixeira.')).toBeTruthy();
  });
  it('keeps the class it opened when the teacher says that it was no other', async () => {
    asked.length = 0;
    open('sala');
    await speak('Abre as notas do nono ano árabe');
    await vi.waitFor(() => expect(location.hash).toBe('#notas'), 3000);
    await go('notas');
    await screen.findByText('Abri o 9A. Era outra?');
    await speak('Não.');
    await vi.waitFor(() => expect(screen.queryByText('Abri o 9A. Era outra?')).toBeNull());
    expect(document.querySelector('.ts-sheet h1')?.textContent).toMatch(/^9A/u);
    expect(asked).toHaveLength(1);
  });
  it('opens what it heard, on the page that was said, and still asks if it was another class', async () => {
    open('sala');
    await speak('Abre as notas do nono ano árabe');
    await vi.waitFor(() => expect(location.hash).toBe('#notas'), 3000);
    await go('notas');
    expect(await screen.findByText('Abri o 9A. Era outra?')).toBeTruthy();
  });
  it('gives what was heard to Claude when it was none of those', async () => {
    asked.length = 0;
    open('hoje');
    await speak('Quem não fez a prova no norma água?');
    await screen.findByText('Você quis dizer?', {}, { timeout: 3000 });
    claude = claudeSays({ do: 'say', line: 'Não achei.' });
    await touch('Outra coisa');
    await vi.waitFor(() => expect(asked).toHaveLength(2), 3000);
    expect(asked[1]).toMatchObject({
      text: 'Quem não fez a prova no norma água?',
      isSpoken: true,
      refused: 'Você quis dizer? 9A',
    });
    expect(asked[1]!.maybe).not.toContain('9A');
  });
  it('tells the school what was asked, who understood it, for how much and how fast', async () => {
    open('hoje');
    await speak('Quem não fez a prova no norma água?');
    await touch('9A');
    await vi.waitFor(() => expect(told).toHaveLength(2), 3000);
    const [spoken, card] = told;
    expect(spoken).toMatchObject({
      from: 'voice',
      ears: 'browser',
      text: 'Quem não fez a prova no norma água?',
      said: 'Você quis dizer? 9A',
      by: 'page',
      did: null,
      where: 'Hoje',
      cost: 0,
      // What the page answers by itself has nothing to be looked into.
      moment: {
        at: { page: 'hoje', class: null, student: null },
        read: null,
        voice: { quiet: null },
      },
    });
    for (const ms of [spoken!.opened, spoken!.spoken, spoken!.written, spoken!.answered])
      expect(ms).toBeGreaterThanOrEqual(0);
    expect(card).toMatchObject({ from: 'card', ears: null, by: 'page', opened: null, cost: 0 });
    expect(card!.said).toMatch(/no 9A/u);
    // What Claude reads costs, and has the names back.
    claude = claudeSays({ do: 'say', line: 'Fale com {6A:2}.' }, { cost: 2600 });
    await ask('com quem eu falo disso');
    await vi.waitFor(() => expect(told).toHaveLength(3), 3000);
    expect(told[2]).toMatchObject({ from: 'typed', by: 'claude', cost: 2600 });
    expect(told[2]!.said).toMatch(/^Fale com Breno/u);
    claude = { state: 'off' };
    await ask('com quem eu falo disso agora');
    await vi.waitFor(() => expect(told).toHaveLength(4), 3000);
    expect(told[3]).toMatchObject({ by: 'nobody', cost: 0 });
    await ask('me diz por obséquio quem mais faltou');
    await vi.waitFor(() => expect(told).toHaveLength(5), 3000);
    expect(told[4]!.moment).toMatchObject({
      at: { page: 'hoje', waits: null },
      read: { as: 'students', extra: 'por obséquio', unknown: ['obséquio'] },
      voice: null,
    });
    // Good manners teach nothing.
    await ask('obrigado');
    expect(told).toHaveLength(5);
  });
  it('sends nothing when the microphone is dragged to the left', async () => {
    open('notas');
    await hold();
    await say('abrir a semana');
    await drag(-200, 0);
    expect(screen.getByText(/Áudio cancelado/u)).toBeTruthy();
    expect(screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal').value).toBe('');
    expect(location.hash).toBe('#notas');
  });
  it('goes on listening by itself when the microphone is dragged up, until it is sent', async () => {
    open('notas');
    await hold();
    await drag(0, -200);
    await say('abrir a semana');
    expect(location.hash).toBe('#notas');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    });
    await vi.waitFor(() => expect(location.hash).toBe('#semana'), 3000);
  });
  it('sends by itself what was said when its two minutes are over', async () => {
    open('notas');
    const microphone = await screen.findByLabelText('Segure para falar');
    vi.useFakeTimers();
    try {
      await act(async () => void fireEvent(microphone, finger('pointerdown')));
      // It may be only a touch.
      expect(document.querySelector('.ta-hearing')).toBeNull();
      await act(() => vi.advanceTimersByTimeAsync(300));
      const row = document.querySelector('.ta-hearing')!;
      expect(row.textContent).toContain('0:00');
      await say('abrir a semana');
      await act(() => vi.advanceTimersByTimeAsync(115_000));
      expect(row.textContent).toMatch(/1:55.*Envia sozinho em 5 s/u);
      expect(location.hash).toBe('#notas');
      await act(() => vi.advanceTimersByTimeAsync(7000));
      expect(location.hash).toBe('#semana');
    } finally {
      vi.useRealTimers();
    }
  });
  it('goes on asking for a grade over the most, and never takes the saved one away', async () => {
    open('sala');
    await ask('na prova o 1 tirou 9');
    const list = await vi.waitFor(() => {
      const found = document.querySelector<HTMLElement>('.ta-list');
      expect(found).not.toBeNull();
      return found!;
    }, 3000);
    const own = () => list.querySelector('input')!;
    expect(own().value).toBe('9,0');
    act(() => own().focus());
    fireEvent.change(own(), { target: { value: '9,5' } });
    expect(screen.getByText(/1 nota para corrigir/u)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Gravar' })).toBeNull();
    fireEvent.change(own(), { target: { value: '8' } });
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Gravar' })));
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    expect(sent[0]).toMatchObject({ marks: [{ student: '1001', from: 3, to: 8 }] });
  });
  it('keeps an answer until it is closed, and gives a notice its time', async () => {
    open('notas');
    fireEvent.click(screen.getByLabelText(/^Robô da turma/u));
    expect(document.querySelector('.ta .th-time')).toBeTruthy();

    await ask('quem vai viajar?');
    expect(await screen.findByText(/^Não entendi/u)).toBeTruthy();
    expect(document.querySelector('.ta .th-time')).toBeNull();
    // What was typed is still there, to be put right.
    expect(screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal').value).toBe(
      'quem vai viajar?',
    );
    fireEvent.click(screen.getByLabelText('Fechar'));
    expect(screen.queryByText(/^Não entendi/u)).toBeNull();
  });

  it('clears the field with the answer when it is closed', async () => {
    open('notas');
    await ask('quem vai viajar?');
    await screen.findByText(/^Não entendi/u);
    fireEvent.click(screen.getByLabelText('Fechar'));
    expect(screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal').value).toBe('');
  });
  it('says where the grades that wait go, and takes none to a trimester out of sight', async () => {
    open('notas');
    await ask('na prova o 1 tirou 7');
    expect(await screen.findByText(/Prova, 1º tri/u)).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /^2º/u }));
    await ask('o 2 tirou 6');
    expect(
      await screen.findByText(/não recebe notas agora|Antes, grave ou descarte/u),
    ).toBeTruthy();
  });
  it('offers no way back when nothing was new', async () => {
    open('notas');
    // Another grade, and back to the one that is there.
    await ask('na prova o 1 tirou 8');
    await screen.findByText('Mudar Alana Barreto de 3,0 para 8,0?');
    await ask('na prova o 1 tirou 3');
    await vi.waitFor(() =>
      expect(screen.queryByText(/^Mudar Alana Barreto de 3,0 para 8/u)).toBeNull(),
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Gravar' }));
    expect(await screen.findByText('Essas notas já estavam lançadas.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
    expect(sent).toHaveLength(0);
  });

  describe('with Claude', () => {
    beforeEach(() => void (asked.length = 0));
    afterEach(() => {
      claude = { state: 'off' };
      went.length = 0;
      after = [];
    });
    const answers = (action: AssistantActionV1) => void (claude = claudeSays(action));
    const say = (line: string) => answers({ do: 'say', line });
    const GRADE: ActionV1<'grade'> = {
      do: 'grade',
      class: '',
      part: 'prova',
      when: '',
      marks: [],
      rest: null,
      all: false,
      except: [],
      doubt: '',
    };

    describe('with what there is on the page to be touched', () => {
      // Nothing takes any room here, and so nothing would be seen.
      beforeEach(() => {
        const seen = vi
          .spyOn(Element.prototype, 'getClientRects')
          .mockReturnValue([{}] as unknown as DOMRectList);
        onTestFinished(() => seen.mockRestore());
      });
      // Each step waits for the page to be quiet, and here it takes long to be read.
      const SLOW = { timeout: 20_000 };
      const numberOf = (name: string) => touchablesNow().findIndex((one) => one.name === name) + 1;
      /** Claude touches it, by the number that it has in the page when Claude answers. */
      const touching = (name: string, line = ''): AssistantAnswerV1 => ({
        ...claudeSays({ do: 'undo' }),
        get calls() {
          return claudeSays({ do: 'touch', n: numberOf(name), text: '' }, { line }).calls;
        },
      });
      const touches = (name: string, line = '') => void (claude = touching(name, line));
      const ends = (line: string | RegExp) => vi.waitFor(() => expect(said()).toMatch(line), SLOW);
      const HISTORY_OF = 'Histórico da turma';
      const isOpen = () => screen.findByRole('dialog', { name: 'Histórico do 6A' }, SLOW);
      const said = () => document.querySelector('.ta-answer p')?.textContent;

      it('touches what it chose, by its number', async () => {
        open('notas');
        touches(HISTORY_OF);
        await ask('quem foi que andou fuçando nisso aqui');
        expect(await isOpen()).toBeTruthy();
        await ends(`Pronto: ${HISTORY_OF}.`);
        expect(asked[0]!.touch.join('\n')).toMatch(/Páginas: .*“Notas” \(escolhido\)/u);
        // Nobody of the class is there to be touched.
        expect(asked[0]!.touch.join()).not.toMatch(/Breno|Camila/u);
      });
      it('sees the page again after each step, and goes on', async () => {
        open('sala');
        const notes = { do: 'open', page: 'notas', class: '6A', term: 0, lens: '', day: '' };
        claude = claudeSays(notes as AssistantActionV1, { ends: false });
        after = [touching(HISTORY_OF)];
        await ask('quero saber quem andou fuçando nas notas daqui');
        expect(await isOpen()).toBeTruthy();
        expect([asked.length, went.length]).toEqual([1, 1]);
        expect(went[0]).toMatchObject({
          thread: 'assinada',
          came: [{ id: 'call-open', isDone: true }],
        });
        expect(went[0]!.touch.join('\n')).toMatch(/^Na tela: a tabela de notas do 6A/u);
        // However many steps it took, it is one request, and goes so with the next one.
        await ends(`Pronto: ${HISTORY_OF}.`);
        say('Foi você.');
        await ask('e antes disso quem andou fuçando');
        await vi.waitFor(() => expect(asked).toHaveLength(2), 3000);
        expect(asked[1]!.before).toHaveLength(1);
      });
      it.each([`Toque em ${HISTORY_OF}.`, 'Não consigo abrir o histórico.'])(
        'is asked to do it when it would leave it to the teacher, who never reads: %s',
        async (line) => {
          open('notas');
          say(line);
          after = [touching(HISTORY_OF)];
          await ask('quem foi que andou fuçando nisso aqui');
          await ends(`Pronto: ${HISTORY_OF}.`);
          expect(went).toEqual([{ thread: 'assinada', came: [], touch: [], seen: [] }]);
        },
      );
      it('hears that nothing came of it, and tries another way', async () => {
        open('notas');
        // The absences come a moment later: a change that no touch made.
        await act(settled);
        touches('Notas');
        after = [touching(HISTORY_OF)];
        await ask('quem foi que andou fuçando nisso aqui');
        expect(await isOpen()).toBeTruthy();
        expect(went[0]!.came).toEqual([
          { id: 'call-touch', told: 'Toquei em “Notas”, e nada mudou.', isDone: false },
        ]);
      });
      it('saves nothing that it made ready in the same request, by no way', async () => {
        open('notas');
        claude = claudeSays({ ...GRADE, marks: [{ who: '6A:26', value: 7 }] }, { ends: false });
        after = [claudeSays({ do: 'save' }), claudeSays({ do: 'say', line: 'Confira antes.' })];
        await ask('o Breno Figueira mandou bem, sete redondo pra ele, e já joga no sistema');
        await ends('Confira antes.');
        expect(went[1]!.came[0]).toMatchObject({ isDone: false });
        expect(went[1]!.came[0]!.told).toMatch(/^Não gravei/u);
        expect(sent).toHaveLength(0);
      });
      it('says what it did with the words of Claude, and the names back', async () => {
        open('notas');
        touches(HISTORY_OF, 'Foi a {6A:2} que mudou por último.');
        await ask('quem foi que andou fuçando nisso aqui');
        await vi.waitFor(() => expect(said()).toMatch(/^Foi a Breno.* que mudou por último\.$/u));
      });
      it('offers only what there is for the teacher, and takes any answer to what it asks', async () => {
        open('hoje');
        answers({ do: 'ask', line: 'Qual turma?', choices: ['Abre o 7D', 'Abre o 8A'] });
        after = [
          claudeSays({ do: 'ask', line: 'Qual delas?', choices: ['Abre o 6A', 'Abre o 8A'] }),
        ];
        await ask('bota aí aquela turma difícil');
        await vi.waitFor(() => expect(said()).toBe('Qual delas?'), 3000);
        expect(went[0]!.came[0]).toMatchObject({
          told: 'Não perguntei: o 7D não é turma dele.',
          isDone: false,
        });
        // Nothing that was offered, and still the answer.
        answers({ do: 'open', page: 'notas', class: '9A', term: 0, lens: '', day: '' });
        await ask('nono A');
        await vi.waitFor(() => expect(location.hash).toBe('#notas'), 3000);
        expect(asked[1]!.now.at(-1)).toBe(
          'Você está perguntando a ele: “Qual delas?” Opções, na ordem da tela: 1) Abre o 6A; 2) Abre o 8A.',
        );
      });
      it('keeps what is to be told to who takes care of the portal', async () => {
        open('hoje');
        told.length = 0;
        answers({ do: 'note', text: 'a tela de notas está pequena' });
        await ask('avisa aí o pessoal que faz isso que a tela de notas está pequena');
        await vi.waitFor(() => expect(said()).toBe('Anotei, e quem cuida do portal vai ler.'));
        await vi.waitFor(() => expect(told).toHaveLength(1), 3000);
        expect(told[0]).toMatchObject({ by: 'claude', did: { do: 'note' } });
      });
      it('asks before what has no way back', async () => {
        open('notas');
        touches('Sair');
        await ask('chega por hoje, me tira daqui');
        await ends('Toco em “Sair”?');
        expect(onLeave).not.toHaveBeenCalled();
        await ask('não');
        expect(onLeave).not.toHaveBeenCalled();
      });
      it('gives up on what waits, and goes back on what was done', async () => {
        open('notas');
        await ask('na prova o 26 tirou 7');
        await screen.findByRole('button', { name: 'Gravar' });
        answers({ do: 'drop' });
        await ask('larga isso aí de mão, faço amanhã');
        expect(await screen.findByText('1 nota descartada.')).toBeTruthy();
        answers({ do: 'undo' });
        await ask('ih volta aquilo que eu joguei fora');
        expect(await screen.findByRole('button', { name: 'Gravar' })).toBeTruthy();
        expect(sent).toHaveLength(0);
      });
    });
    it('waits when it is told to, and so does what waits for a yes', async () => {
      const said = () => document.querySelector('.ta-answer p')?.textContent;
      open('notas');
      await ask('na prova o 26 tirou 7');
      await screen.findByRole('button', { name: 'Gravar' });
      for (const one of ['espera', 'peraí, um minuto', 'agora não, deixa eu conferir']) {
        await ask(one);
        expect(said()).toBe('Tá, eu espero.');
      }
      await ask('grava');
      await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
      expect(asked).toHaveLength(0);
    });
    it('asks it only what the robot does not understand', async () => {
      open('notas');
      await ask('na prova o 1 tirou 7');
      await screen.findByRole('button', { name: 'Gravar' });
      expect(asked).toHaveLength(0);
    });
    it('puts what it read on the page, and saves nothing before the teacher says so', async () => {
      answers({ ...GRADE, marks: [{ who: '6A:2', value: 6.5 }] });
      open('notas');
      await ask('a Breno mandou bem, dá seis e meio pra ele na prova');
      await screen.findByRole('button', { name: 'Gravar' });
      const [request] = asked;
      expect(request).toMatchObject({ before: [], about: '1' });
      expect(request!.now[0]).toMatch(/^Agora: quarta-feira, 10\/03\/2027, 08:5/u);
      expect(request!.now.join('\n')).toMatch(
        /6A \(28, sala 6, \d+ abaixo, \d+ por lançar\), 8A \(24, sala 8, /u,
      );
      expect(request!.now.at(-1)).toMatch(
        /a tabela de notas do 6A, no 1º trimestre.*Prova \(8,5\)/u,
      );
      // Nobody's name goes, nor any grade.
      expect(JSON.stringify({ ...request, text: '' })).not.toMatch(/alana|breno|camila|helena/iu);
      expect(sent).toHaveLength(0);
    });
    it('tells it the grades that wait, with nobody’s name, and takes out who it says', async () => {
      const bar = () => document.querySelector('.ta-answer strong')?.textContent;
      open('notas');
      await ask('na prova o 26 tirou 7');
      await vi.waitFor(() => expect(bar()).toBe('Breno Figueira 7,0'));
      answers({
        ...GRADE,
        part: '',
        marks: [
          { who: '6A:26', value: 'tirar' },
          { who: '6A:27', value: 7 },
        ],
      });
      await ask('ih falei o nome errado, essa aí era da Camila Figueira');
      await vi.waitFor(() => expect(bar()).toBe('Camila Figueira 7,0'));
      const told = asked[0]!.now.at(-1);
      expect(told).toBe('Notas que esperam o sim, em Prova e ainda sem gravar: {6A:26} 7,0.');
      expect(sent).toHaveLength(0);
    });
    it('saves when Claude understands that it is the yes, and asks only over a "não"', async () => {
      const bar = () => document.querySelector('.ta-answer strong')?.textContent;
      const said = () => document.querySelector('.ta-answer p')?.textContent;
      answers({ do: 'save' });
      open('notas');
      await ask('manda isso aí pro sistema de uma vez');
      await vi.waitFor(() => expect(said()).toBe('Não há nada esperando para gravar.'));
      await ask('na prova o 26 tirou 7');
      await vi.waitFor(() => expect(bar()).toBe('Breno Figueira 7,0'));
      await ask('manda isso aí pro sistema de uma vez');
      await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
      await ask('na prova o 27 tirou 5');
      await vi.waitFor(() => expect(bar()).toBe('Camila Figueira 5,0'));
      await ask('não carece de perguntar, joga no sistema');
      await vi.waitFor(() => expect(said()).toBe('Gravo agora?'));
      expect(sent).toHaveLength(1);
      await ask('sim');
      await vi.waitFor(() => expect(sent).toHaveLength(2), 3000);
    });
    it('tells it the ones just saved too, and what it takes back is asked before', async () => {
      const bar = () => document.querySelector('.ta-answer strong')?.textContent;
      open('notas');
      await ask('na prova o 2 tirou 8');
      await vi.waitFor(() => expect(bar()).toBe('Mudar Breno Barreto de 7,0 para 8,0?'));
      await ask('grava');
      await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
      answers({
        ...GRADE,
        part: '',
        marks: [
          { who: '6A:2', value: 'tirar' },
          { who: '6A:27', value: 8 },
        ],
      });
      await ask('ih falei o nome errado, essa aí era da Camila Figueira');
      const moves = 'Tiro o 8,0 de Breno Barreto, que volta a 7,0, e ponho em Camila Figueira?';
      await vi.waitFor(() => expect(bar()).toBe(moves));
      expect(asked[0]!.now.at(-1)).toBe('Notas que ele acabou de gravar, em Prova: {6A:2} 8,0.');
      expect(sent).toHaveLength(1);
    });
    it('takes a grade to the class of whoever was named, whatever is in sight', async () => {
      answers({ ...GRADE, marks: [{ who: '9A:29', value: 7 }] });
      open('notas');
      await ask('o último da chamada do nono merece sete na prova');
      await screen.findByRole('button', { name: 'Gravar' });
      expect(document.querySelector('.ta-answer strong')?.textContent).toBe('Elisa Figueira 7,0');
      expect(document.querySelector('.ts-sheet h1')?.textContent).toMatch(/^9A/u);
    });
    it('answers a question, and says when the requests are over', async () => {
      say('A festa da escola é em dezembro.');
      open('notas');
      await ask('quando é a festa da escola?');
      expect(await screen.findByText(/é em dezembro/u)).toBeTruthy();
      claude = { state: 'over', left: { many: 0, until: 'day', ending: true } };
      await ask('e a do ano passado, quando foi?');
      expect(await screen.findByText(/Voltam à meia-noite/u)).toBeTruthy();
      // The next question goes with what was asked, done and said.
      expect(asked[1]!.before).toEqual([
        {
          asked: 'quando é a festa da escola?',
          did: { do: 'say', line: 'A festa da escola é em dezembro.' },
          said: 'A festa da escola é em dezembro.',
        },
      ]);
    });
    it('sees the grades only when it asks for them, by the number, and then answers', async () => {
      answers({ do: 'study', classes: [], who: ['6A:2'], when: '' });
      after = [claudeSays({ do: 'say', line: 'A Prova pesa em {6A:2}.' })];
      open('notas');
      await ask('o que eu faço pra ajudar o Breno Lima?');
      expect(await screen.findByText('A Prova pesa em Breno Barreto.')).toBeTruthy();
      expect(JSON.stringify(asked[0])).not.toContain('11,0');
      expect(went[0]!.came[0]!.told).toMatch(/^\{6A:2\}: 1º 11,0 \(Caderno 4,0, Prova 7,0\)/u);
      // It may never answer: that is said, and nothing is made up.
      await ask('e o que eu faço com a Camila Esteves?');
      expect(await screen.findByText(/^Não consegui ler o pedido agora/u)).toBeTruthy();
    });
    it('asks back with ways to go on, and takes the one that is touched', async () => {
      answers({ do: 'ask', line: 'Lançar ou ver?', choices: ['Abre as notas do 9A', 'Nada'] });
      open('hoje');
      await ask('as notas do nono, por gentileza, se der');
      expect(await screen.findByText('Lançar ou ver?')).toBeTruthy();
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Abre as notas do 9A' }));
      });
      await vi.waitFor(() => expect(location.hash).toBe('#notas'), 3000);
      expect(asked).toHaveLength(1);
    });
    it('says that there is no internet, and keeps what was asked', async () => {
      claude = null;
      open('notas');
      await ask('como eu ajudo quem vai mal?');
      expect(await screen.findByText(/^Sem internet/u)).toBeTruthy();
      expect(screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal').value).toBe(
        'como eu ajudo quem vai mal?',
      );
    });
    it('lets go of a request when another class is chosen while it is read', async () => {
      answers({ ...GRADE, marks: [{ who: '6A:2', value: 6 }] });
      open('notas');
      let isRead = () => {};
      reads = new Promise((done) => (isRead = done));
      await ask('dá seis pra segunda da chamada, na prova');
      fireEvent.click(screen.getByRole('radio', { name: /^9A/u }));
      reads = undefined;
      await act(async () => isRead());
      expect(screen.queryByRole('button', { name: 'Gravar' })).toBeNull();
      expect(document.querySelector('.ta-answer')?.textContent).toBe('');
    });
    it('has the one that was touched on a page of their own', async () => {
      open('hoje');
      await ask('abre a ficha da Alana Prado do 6A');
      const line = await screen.findByText(/^De quem você fala\?/u, {}, { timeout: 3000 });
      expect(line).toBeTruthy();
      await act(async () => {
        fireEvent.click(screen.getAllByRole('button', { name: /^Alana .*\(6A\)/u })[0]!);
      });
      await onPage(/^Alana Barreto/u, /^6A, número 1\./u);
      // The page says it all.
      expect(document.querySelector('.ta-answer')?.textContent ?? '').toBe('');
      expect(asked).toHaveLength(0);
    });
    it('takes the second of those it asks about by its order, and not for a trimester', async () => {
      open('hoje');
      await ask('como está a Alana Prado do 6A?');
      await screen.findByText(/^De quem você fala\?/u);
      await ask('a segunda');
      await onPage(/^Alana de Moura Prado$/u, /^6A, número 9\./u);
      expect(asked).toHaveLength(0);
      // The school keeps what was said, and what it was understood as.
      expect(told.at(-1)).toMatchObject({
        text: 'a segunda',
        by: 'page',
        did: { do: 'student', who: ['6A:9'], when: '' },
      });
    });
    it('goes to what it was asked about, in the light until somebody touches the page', async () => {
      // Nothing takes any room here, and so nothing would be seen.
      const seen = vi
        .spyOn(Element.prototype, 'getClientRects')
        .mockReturnValue([{}] as unknown as DOMRectList);
      onTestFinished(() => seen.mockRestore());
      open('notas');
      await ask('quanto o Breno Barreto tirou na prova?');
      await vi.waitFor(() => expect(document.querySelector('.tl-light')).toBeTruthy());
      const place = document.querySelector('.tl-light')!.parentElement!;
      expect(place.dataset.markColumn).toBe(PROVA);
      expect(place.closest('tr')!.dataset).toMatchObject({ student: '1002', found: 'true' });
      fireEvent.click(document.body);
      expect(document.querySelector('.tl-light')).toBeNull();
      expect(document.querySelector('[data-found]')).toBeNull();
    });
    it('lights a student in the room, with the grade, from a page of every class', async () => {
      open('hoje');
      await ask('como está o Breno Barreto do 6A?');
      await vi.waitFor(() => expect(location.hash).toBe('#sala'), 3000);
      const lit = await screen.findByText('11,0');
      expect(lit.dataset.spot).toBe('found');
      expect(lit.closest('button')!.title).toBe('Breno Barreto Lima');
    });
    it('goes to a trimester of another class by itself', async () => {
      open('notas');
      await ask('9a 2 tri');
      expect(await screen.findByText('9A, 2º trimestre.')).toBeTruthy();
      expect(asked).toHaveLength(0);
    });
    it('takes a grade away only after the teacher says so', async () => {
      answers({ ...GRADE, marks: [{ who: '6A:1', value: 'apagar' }] });
      open('notas');
      await ask('tira a nota da Alana na prova, foi engano');
      const save = await screen.findByRole('button', { name: 'Gravar' });
      expect(sent).toHaveLength(0);
      fireEvent.click(save);
      expect(await screen.findByText(/1 nota apagada/u)).toBeTruthy();
    });
    it('greets back by the name, asks nobody and suggests nothing', async () => {
      open('notas');
      await ask('Oi, bom dia!');
      const hello = 'Oi, Helena! Pergunte das suas turmas ou diga as notas.';
      expect(await screen.findByText(hello)).toBeTruthy();
      expect(document.querySelectorAll('.ta-answer button')).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Fechar' })).toBeTruthy();
      expect(asked).toHaveLength(0);
    });
    it('keeps the cursor for the next request, also on the page it opens, with nothing over the answer', async () => {
      open('hoje');
      const field = () => screen.getByLabelText('Peça ao portal');
      field().focus();
      await ask('quem tá abaixo no 6A?');
      await vi.waitFor(() =>
        expect(document.querySelector('.ta-answer p')!.textContent).toMatch(/^Abaixo de 60%/u),
      );
      expect(document.activeElement).toBe(field());
      expect(document.querySelector('.ta-examples')).toBeNull();
      await ask('abre a semana');
      await vi.waitFor(() => expect(location.hash).toBe('#semana'));
      expect(document.activeElement).toBe(field());
      expect(document.querySelector('.ta-examples')).toBeNull();
    });
    it('has something to tell only when it is touched', async () => {
      vi.useFakeTimers();
      try {
        open('hoje');
        await act(() => vi.advanceTimersByTimeAsync(10_000));
        expect(document.querySelector('.ta-answer')!.textContent).toBe('');
        fireEvent.click(screen.getByRole('button', { name: /^Robô da turma/u }));
        await act(() => vi.advanceTimersByTimeAsync(100));
        expect(document.querySelector('.ta-answer p')!.textContent).toMatch(/\S+/u);
      } finally {
        vi.useRealTimers();
      }
    });
    it('says in the suggestions that the requests are ending, and only then', async () => {
      say('Certo.');
      open('notas');
      const suggestions = () => {
        act(() => screen.getByLabelText('Peça ao portal').blur());
        fireEvent.focus(screen.getByLabelText('Peça ao portal'));
        return document.querySelector('.ta-examples')?.textContent;
      };
      await ask('me conta uma novidade');
      await screen.findByText('Certo.');
      fireEvent.click(screen.getByLabelText('Fechar'));
      expect(suggestions()).not.toMatch(/perguntas à IA/u);
      claude = { ...claude, left: { many: 9, until: 'day', ending: true } } as AssistantAnswerV1;
      await ask('me conta uma novidade');
      await screen.findByText('Certo.');
      fireEvent.click(screen.getByLabelText('Fechar'));
      expect(suggestions()).toMatch(/Restam 9 perguntas à IA hoje/u);
    });
  });

  describe('with grades that were said', () => {
    const TWO = 'Breno Figueira 8,0 e Camila Figueira 7,0';
    const THREE = 'Breno Figueira 8,0, Camila Figueira 7,0 e Davi Figueira 5,0';
    const waiting = () => document.querySelector('.ta-answer strong')?.textContent;
    const press = (name: string) =>
      act(async () => void fireEvent.click(screen.getByRole('button', { name })));
    const say = async (text: string, now: string) => {
      await ask(text);
      await vi.waitFor(() => expect(waiting()).toBe(now));
    };

    it.each([
      ['o 2 tirou 7 na prova?', 'Sim, Breno tem 7,0 em Prova.', null],
      ['o 2 tirou 7 na prova', 'Breno já tem 7,0 em Prova.', null],
      ['o 2 tirou 8 na prova?', 'Não, Breno tem 7,0 em Prova.', 'Mudar para 8,0'],
      ['o 27 tirou 8 na prova?', 'Camila ainda não tem nota em Prova.', 'Lançar 8,0'],
      ['o 2 e o 3 tiraram 7 na prova?', 'Sim, essas notas já estão lançadas.', null],
      [
        'o 2 tirou 7 e o 1 tirou 9 na prova?',
        'Não. Está diferente em Prova: Alana 3,0.',
        'Lançar essas notas',
      ],
    ])('says what there is of what was asked, and takes nothing: %s', async (said, line, way) => {
      open('notas');
      await ask(said);
      expect(await screen.findByText(line)).toBeTruthy();
      expect(document.querySelector('.tr-field[data-waiting]')).toBeNull();
      if (way) expect(screen.getByRole('button', { name: way })).toBeTruthy();
      else expect(document.querySelector('.ta-cards')).toBeNull();
    });
    it('answers what is asked while grades wait, and changes none of them', async () => {
      open('notas');
      await say('na prova o 2 tirou 8', 'Mudar Breno Barreto de 7,0 para 8,0?');
      await ask('o 2 tirou 7 na prova?');
      expect(await screen.findByText('Sim, Breno tem 7,0 em Prova.')).toBeTruthy();
      await press('Fechar');
      expect(waiting()).toBe('Mudar Breno Barreto de 7,0 para 8,0?');
    });
    /** Each grade that went to the school. */
    const wentIn = async () => {
      await press('Gravar');
      await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
      return (sent[0] as Extract<TeachersPortalChangeV1, { operation: 'marks' }>).marks.map(
        ({ student, to }) => `${student}=${to}`,
      );
    };
    it.each([
      ['não, era o 27', 'Camila Figueira 7,0', ['1027=7']],
      ['não, foi a Camila Figueira', 'Camila Figueira 7,0', ['1027=7']],
      ['errei, é a Camila Figueira', 'Camila Figueira 7,0', ['1027=7']],
      ['não, foi o 27 que tirou oito', 'Camila Figueira 8,0', ['1027=8']],
      ['e foi oito e meio', 'Breno Figueira 8,5', ['1026=8.5']],
      ['foi o 27 também', 'Breno Figueira 7,0 e Camila Figueira 7,0', ['1026=7', '1027=7']],
    ])('takes a grade from who it was not: %s', async (said, now, marks) => {
      asked.length = 0;
      open('notas');
      await say('na prova o 26 tirou 7', 'Breno Figueira 7,0');
      await say(said, now);
      expect(await wentIn()).toEqual(marks);
      expect(asked).toHaveLength(0);
    });
    it('puts right only the last one that was said, or who is named, and not the others', async () => {
      open('notas');
      await say('na prova o 26 tirou 8', 'Breno Figueira 8,0');
      await say('o 27 tirou 7', TWO);
      await say('não, foi o 28', 'Breno Figueira 8,0 e Davi Figueira 7,0');
      await say('não, o 26 foi 6', 'Breno Figueira 6,0 e Davi Figueira 7,0');
      expect(await wentIn()).toEqual(['1026=6', '1028=7']);
    });
    it('asks who leaves when it may be either, and saves none before', async () => {
      open('notas');
      await say('na prova o 26 tirou 8 e o 27 tirou 7', TWO);
      await ask('não, foi o 28');
      expect(await screen.findByText('Quem sai, para Davi Figueira entrar?')).toBeTruthy();
      await ask('grava');
      expect(screen.getByText('Quem sai, para Davi Figueira entrar?')).toBeTruthy();
      expect(sent).toEqual([]);
      await say('a Camila', 'Breno Figueira 8,0 e Davi Figueira 7,0');
      expect(await wentIn()).toEqual(['1026=8', '1028=7']);
    });
    it.each([
      ['sim', 'Davi Figueira 5,0', ['1028=5']],
      ['não', 'Breno Figueira 7,0 e Davi Figueira 5,0', ['1026=7', '1028=5']],
    ])(
      'asks whether the one before leaves, after a no with another grade: %s',
      async (reply, now, marks) => {
        open('notas');
        await say('na prova o 26 tirou 7', 'Breno Figueira 7,0');
        await ask('não, o 28 tirou 5');
        expect(await screen.findByText('Tiro a nota de Breno Figueira?')).toBeTruthy();
        await ask('grava');
        expect(sent).toEqual([]);
        await say(reply, now);
        expect(await wentIn()).toEqual(marks);
      },
    );
    it('takes one more grade with no no before it', async () => {
      open('notas');
      await say('na prova o 26 tirou 7', 'Breno Figueira 7,0');
      await say('o 28 tirou 5', 'Breno Figueira 7,0 e Davi Figueira 5,0');
    });
    it('still asks which of them, when more than one is called so, and who it was not is out', async () => {
      open('notas');
      await say('na prova o 26 tirou 7', 'Breno Figueira 7,0');
      await ask('não, foi a Camila');
      expect(await screen.findByText('Qual Camila tirou 7,0?')).toBeTruthy();
      expect(document.querySelector('.tr-field[data-waiting]')).toBeNull();
      await say('Camila Figueira', 'Camila Figueira 7,0');
      expect(await wentIn()).toEqual(['1027=7']);
    });
    it('gives up on one alone, and can have it back', async () => {
      open('notas');
      await say('na prova o 26 tirou 8 e o 27 tirou 7', TWO);
      await ask('tira a Camila Figueira');
      expect(await screen.findByText('Tirei a nota de Camila Figueira.')).toBeTruthy();
      await press('Desfazer');
      expect(waiting()).toBe(TWO);
    });
    it('goes back from the last grade it saved to the one before, and not to none', async () => {
      open('notas');
      const field = () => document.querySelector('.ta-answer')!.textContent;
      for (const [grade, asks] of [
        ['7', 'Camila Figueira 7,0'],
        ['8', 'Mudar Camila Figueira de 7,0 para 8,0?'],
      ] as const) {
        await say(`na prova o 27 tirou ${grade}`, asks);
        await press('Gravar');
        await vi.waitFor(() => expect(field()).toContain('1 nota lançada'));
      }
      // The sheet has a "Desfazer" of its own.
      await ask('desfaz');
      await ask('o 27 tirou 7 na prova?');
      expect(await screen.findByText('Sim, Camila tem 7,0 em Prova.')).toBeTruthy();
    });
    describe('once they are saved', () => {
      const MOVES = 'Tiro o 7,0 de Breno Figueira e ponho em Camila Figueira?';
      const saves = async (said: string, now: string) => {
        await say(said, now);
        const many = sent.length + 1;
        await press('Gravar');
        await vi.waitFor(() => expect(sent).toHaveLength(many), 3000);
      };
      /** What went to the school last: what each one had, and has now. */
      const last = () =>
        (sent.at(-1) as Extract<TeachersPortalChangeV1, { operation: 'marks' }>).marks.map(
          ({ student, from, to }) => `${student}: ${from} → ${to}`,
        );
      it.each([
        ['na prova o 26 tirou 7', 'não, foi o 27', MOVES, ['1026: 7 → null', '1027: null → 7']],
        [
          'na prova o 2 tirou 8',
          'gravei errado, era a Camila Figueira',
          'Tiro o 8,0 de Breno Barreto, que volta a 7,0, e ponho em Camila Figueira?',
          ['1002: 8 → 7', '1027: null → 8'],
        ],
        [
          'na prova o 26 tirou 8',
          'a nota do 26 era do 2',
          'Tiro o 8,0 de Breno Figueira e ponho em Breno Barreto, no lugar do 7,0?',
          ['1002: 7 → 8', '1026: 8 → null'],
        ],
        [
          'na prova o 2 tirou 8',
          'tira o Breno Barreto',
          'Tiro o 8,0 de Breno Barreto, que volta a 7,0?',
          ['1002: 8 → 7'],
        ],
      ])('asks before it puts right: %s, %s', async (said, wrong, asks, marks) => {
        asked.length = 0;
        open('notas');
        await ask(said);
        await press('Gravar');
        await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
        await say(wrong, asks);
        expect(sent).toHaveLength(1);
        await ask('sim');
        expect(await screen.findByText('Nota corrigida')).toBeTruthy();
        await vi.waitFor(() => expect(sent).toHaveLength(2), 3000);
        expect(last()).toEqual(marks);
        // Both go back together.
        await ask('desfaz');
        await vi.waitFor(() => expect(sent).toHaveLength(3), 3000);
        expect(last()).toHaveLength(marks.length);
        expect(asked).toHaveLength(0);
      });
      it('leaves it as it was with a no, and may be told again whose it is', async () => {
        open('notas');
        await saves('na prova o 26 tirou 7', 'Breno Figueira 7,0');
        await say('não, foi o 27', MOVES);
        await ask('não');
        expect(await screen.findByText('Ficou como estava.')).toBeTruthy();
        await say('foi o 28', 'Tiro o 7,0 de Breno Figueira e ponho em Davi Figueira?');
        // Put right while it waits, it is still of who had it by mistake.
        await say('não, foi o 27', MOVES);
        expect(sent).toHaveLength(1);
      });
      it('goes back to what was there before all of it, and not to the grade of a moment ago', async () => {
        open('notas');
        await saves('na prova o 2 tirou 8', 'Mudar Breno Barreto de 7,0 para 8,0?');
        await saves('não, era 6', 'Mudar Breno Barreto de 8,0 para 6,0?');
        const moves = 'Tiro o 6,0 de Breno Barreto, que volta a 7,0, e ponho em Camila Figueira?';
        await say('não, foi a Camila Figueira', moves);
      });
      it('is of what was asked since, unless it is said to be of the grade', async () => {
        open('notas');
        await saves('na prova o 26 tirou 7', 'Breno Figueira 7,0');
        await ask('o 2 tirou 7 na prova?');
        await screen.findByText('Sim, Breno tem 7,0 em Prova.');
        await ask('foi o 27');
        await ask('troca o 26 com o 27');
        expect(waiting()).not.toBe(MOVES);
        await say('a nota do 26 era do 27', MOVES);
        await press('Descartar');
        // Long after, with something else asked since, it is over.
        await ask('o 2 tirou 7 na prova?');
        await screen.findByText('Sim, Breno tem 7,0 em Prova.');
        const now = performance.now();
        const later = vi.spyOn(performance, 'now').mockReturnValue(now + 121_000);
        onTestFinished(() => later.mockRestore());
        await ask('a nota do 26 era do 27');
        expect(waiting()).not.toBe(MOVES);
        expect(sent).toHaveLength(1);
      });
      it('is of none once they were undone', async () => {
        open('notas');
        await saves('na prova o 26 tirou 7', 'Breno Figueira 7,0');
        await ask('desfaz');
        await ask('não, foi o 27');
        expect(waiting()).not.toBe(MOVES);
      });
    });
    describe('to be undone', () => {
      const said = () => document.querySelector('.ta-answer p')?.textContent;
      const saves = async (said: string) => {
        const many = sent.length + 1;
        await ask(said);
        await press('Gravar');
        await vi.waitFor(() => expect(sent).toHaveLength(many), 3000);
      };
      const last = () =>
        (sent.at(-1) as Extract<TeachersPortalChangeV1, { operation: 'marks' }>).marks.map(
          ({ student, from, to }) => `${student}: ${from} → ${to}`,
        );
      const LATE_GRADE = 'a nota de Breno Figueira em Prova, do 6A';
      it('are so from another class too, where it says which they were, and done again', async () => {
        asked.length = 0;
        open('notas');
        await saves('na prova o 26 tirou 7');
        const button = () => screen.queryByRole('button', { name: 'Desfazer' });
        await ask('abre o 9A');
        await vi.waitFor(() =>
          expect(document.querySelector('.ts-sheet h1')?.textContent).toMatch(/^9A/u),
        );
        // The button of the sheet is only of what is seen there.
        expect(button()).toBeNull();
        await ask('desfaz');
        expect(said()).toBe(`Desfiz: ${LATE_GRADE}, saiu.`);
        await vi.waitFor(() => expect(sent).toHaveLength(2), 3000);
        expect(last()).toEqual(['1026: 7 → null']);
        await ask('refaz');
        expect(said()).toBe('Refiz.');
        await vi.waitFor(() => expect(sent).toHaveLength(3), 3000);
        expect(last()).toEqual(['1026: null → 7']);
        await ask('refaz');
        expect(said()).toBe('Não há nada para refazer.');
        await ask('abre o 6A');
        await vi.waitFor(() => expect(button()).toBeTruthy());
        expect(asked).toHaveLength(0);
      });
      it('go one after the other, whatever each of them was', async () => {
        open('notas');
        await saves('na prova o 26 tirou 7');
        await saves('na prova o 2 tirou 8');
        await ask('reserva o projetor');
        await vi.waitFor(() => expect(said()).toMatch(/Posso reservar\?$/u), 3000);
        await ask('pode gravar a reserva');
        await vi.waitFor(() => expect(sent.at(-1)).toMatchObject({ operation: 'book' }), 3000);
        await ask('desfaz');
        expect(said()).toMatch(/^Desfiz: a reserva de /u);
        await vi.waitFor(() => expect(sent.at(-1)).toMatchObject({ operation: 'unbook' }), 3000);
        await ask('desfaz');
        expect(said()).toBe('Desfiz: a nota de Breno Barreto em Prova, do 6A, voltou a 7,0.');
        await ask('desfaz');
        expect(said()).toBe(`Desfiz: ${LATE_GRADE}, saiu.`);
        await ask('desfaz');
        expect(said()).toBe('Não há nada para desfazer.');
      });
      it('are asked about a while later, when another one may be meant', async () => {
        open('notas');
        await saves('na prova o 26 tirou 7');
        const now = performance.now();
        const later = vi.spyOn(performance, 'now').mockReturnValue(now + 20.5 * 60_000);
        onTestFinished(() => later.mockRestore());
        await ask('desfaz');
        expect(said()).toBe(`A última foi ${LATE_GRADE}, há 20 minutos. Desfaço?`);
        await ask('não');
        expect(sent).toHaveLength(1);
        await ask('desfaz');
        await ask('sim');
        expect(said()).toBe(`Desfiz: ${LATE_GRADE}, saiu.`);
        await vi.waitFor(() => expect(sent).toHaveLength(2), 3000);
      });
    });
    it('gives back the grades that were given up on by mistake', async () => {
      open('notas');
      await say('na prova o 2 tirou 8', 'Mudar Breno Barreto de 7,0 para 8,0?');
      await ask('deixa como estava');
      expect(await screen.findByText('1 nota descartada.')).toBeTruthy();
      await press('Desfazer');
      expect(waiting()).toBe('Mudar Breno Barreto de 7,0 para 8,0?');
    });
    it('asks whether to change the grade that is there, and only then does', async () => {
      open('notas');
      await ask('o 2 tirou 8 na prova?');
      await screen.findByText('Não, Breno tem 7,0 em Prova.');
      await press('Mudar para 8,0');
      await vi.waitFor(() => expect(waiting()).toBe('Mudar Breno Barreto de 7,0 para 8,0?'));
      expect(sent).toEqual([]);
      await press('Gravar');
      await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    });
    it('shows a whole class in the sheet and a few of them in the room', async () => {
      open('hoje');
      await say('6A: todo mundo tirou 5 na prova', '28 notas do 6A');
      expect(location.hash).toBe('#notas');
      await press('Ver na sala');
      expect([location.hash, waiting()]).toEqual(['#sala', '28 notas do 6A']);
      await press('Descartar');
      await go('hoje');
      await say('6A: na prova o 26 tirou 8 e o 27 tirou 7', TWO);
      expect(location.hash).toBe('#sala');
      // Who is in the room already stays there, as many as they are.
      await say('todo mundo tirou 5 na prova', '28 notas do 6A');
      expect(location.hash).toBe('#sala');
      await press('Ver na tabela');
      expect([location.hash, waiting()]).toEqual(['#notas', '28 notas do 6A']);
    });
    it('takes none of a request while one of its students is not in the class', async () => {
      open('notas');
      await ask('na prova o 26 tirou 8 e o 45 tirou 7');
      expect(await screen.findByText(/não tem o número 45, então não lancei nada/u)).toBeTruthy();
      expect(document.querySelector('.tr-field[data-waiting]')).toBeNull();
    });
    it('never puts them in the open class when another one was named', async () => {
      open('notas');
      await ask('7B: o 26 tirou 8');
      expect(await screen.findByText(/^Você não dá aula no 7º B\./u)).toBeTruthy();
      expect(document.querySelector('.tr-field[data-waiting]')).toBeNull();
    });
    it('takes a yes for what it asks, and not for the grades that wait', async () => {
      open('notas');
      await say('na prova o 26 tirou 8 e o 27 tirou 7', TWO);
      await speak('Quem não fez a prova no norma água?');
      await screen.findByText('Você quis dizer?', {}, { timeout: 3000 });
      await speak('Sim.');
      expect(await screen.findByText(/no 9A/u, {}, { timeout: 3000 })).toBeTruthy();
      expect(sent).toEqual([]);
      expect(document.querySelectorAll('.tr-field[data-waiting]')).toHaveLength(2);
    });
    it('waits with them, whatever else happens, until the teacher says yes', async () => {
      open('notas');
      await say('na prova o 26 tirou 8 e o 27 tirou 7', TWO);
      // Another page, a request that is not understood and its closing, and the Esc key.
      await go('semana');
      expect(waiting()).toBe(TWO);
      await ask('não, o 28 tirou');
      fireEvent.click(await screen.findByLabelText('Fechar'));
      fireEvent.keyDown(screen.getByLabelText('Peça ao portal'), { key: 'Escape' });
      expect(waiting()).toBe(TWO);
      await go('notas');
      // "Não" with a grade is one more grade, and not a no.
      await say('o 28 tirou 5', THREE);
      // The page closes and opens again.
      cleanup();
      open('notas');
      expect(waiting()).toBe(THREE);
      expect(sent).toEqual([]);
      await press('Gravar');
      await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
      expect(sent[0]).toMatchObject({
        id: '1',
        marks: [
          { part: '111', student: '1026', from: null, to: 8 },
          { part: '111', student: '1027', from: null, to: 7 },
          { part: '111', student: '1028', from: null, to: 5 },
        ],
      });
    });
    it('stays with them, and only says what is asked of another class', async () => {
      open('notas');
      await say('na prova o 26 tirou 8', 'Breno Figueira 8,0');
      await ask('como está o Breno Barreto do 8A?');
      expect(await screen.findByText(/^Breno Barreto \(8A\): /u)).toBeTruthy();
      expect(document.querySelector('.ts-sheet h1')!.textContent).toMatch(/^6A/u);
      fireEvent.click(screen.getByLabelText('Fechar'));
      expect(waiting()).toBe('Breno Figueira 8,0');
    });
    describe('before the school opens, which is another page', () => {
      const asks =
        /^O 8A fica na sala 8\. Antes de abrir o mapa, quer gravar ou descartar as 2 notas/u;
      const askRoom = async () => {
        open('notas');
        await say('na prova o 26 tirou 8 e o 27 tirou 7', TWO);
        await ask('qual é a sala do 8A?');
        expect(await screen.findByText(asks)).toBeTruthy();
        expect([location.hash, sent]).toEqual(['#notas', []]);
      };
      const shines = () =>
        [...document.querySelectorAll('.sm-sign button[data-asked="true"]')].map(
          (one) => one.textContent,
        );
      it.each(['Gravar', 'pode gravar'])('saves them, and can go back on it: %s', async (yes) => {
        await askRoom();
        await (yes === 'Gravar' ? press(yes) : ask(yes));
        expect(await screen.findByText('2 notas lançadas. O 8A fica na sala 8.')).toBeTruthy();
        await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
        await go('escola');
        await act(async () => void (await import('../../src/teachers/home/school-map')));
        await vi.waitFor(() => expect(shines()).toEqual(['8A']), 3000);
        await press('Desfazer');
        expect(await screen.findByText(/^Desfiz: as 2 notas de Prova/u)).toBeTruthy();
        expect(shines()).toEqual([]);
      });
      it.each(['Descartar', 'descarta as notas'])('gives up on them: %s', async (no) => {
        await askRoom();
        await (no === 'Descartar' ? press(no) : ask(no));
        expect(await screen.findByText('O 8A fica na sala 8.')).toBeTruthy();
        expect(location.hash).toBe('#escola');
        expect(sent).toEqual([]);
        await go('notas');
        expect(document.querySelector('.tr-field[data-waiting]')).toBeNull();
      });
      it.each(['não', 'deixa pra lá', 'cancela'])('keeps them waiting, there: %s', async (none) => {
        await askRoom();
        await ask(none);
        await vi.waitFor(() => expect(waiting()).toBe(TWO));
        expect([location.hash, sent]).toEqual(['#notas', []]);
      });
      it('has the rooms lit until something out of it is touched', async () => {
        open('escola');
        await act(async () => void (await import('../../src/teachers/home/school-map')));
        for (const [touched, stays] of [
          [() => screen.getByRole('heading', { name: 'Turmas' }), ['8A']],
          [() => screen.getByRole('tab', { name: 'Embaixo' }), ['8A']],
          [() => screen.getByRole('radio', { name: /^1º/u }), []],
        ] as const) {
          await ask('onde fica o 8A?');
          await vi.waitFor(() => expect(shines()).toEqual(['8A']), 3000);
          fireEvent.click(touched());
          await act(async () => undefined);
          expect(shines()).toEqual(stays);
        }
      });
      it('stays with the one that cannot be saved as it is', async () => {
        open('notas');
        await say('na prova o 26 tirou 8 e o 27 tirou 70', 'Breno Figueira 8,0');
        await ask('onde fica o 8A?');
        await screen.findByText(/quer gravar ou descartar as 2 notas/u);
        await press('Gravar');
        await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
        expect(location.hash).toBe('#notas');
        expect(document.querySelectorAll('.tr-field[data-waiting="wrong"]')).toHaveLength(1);
      });
    });
    it('does not mix them with those of another assessment', async () => {
      open('notas');
      await say('na prova o 26 tirou 8', 'Breno Figueira 8,0');
      await ask('simulado: o 27 tirou 4');
      expect(await screen.findByText(/grave ou descarte as notas de Prova do 6A/u)).toBeTruthy();
      fireEvent.click(screen.getByLabelText('Fechar'));
      expect(waiting()).toBe('Breno Figueira 8,0');
    });
    it('asks who each name of more than one student is, one after the other', async () => {
      open('notas');
      await ask('na prova o Breno tirou 8 e o Davi 7');
      expect(await screen.findByText('Qual Breno tirou 8,0?')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Breno Figueira Lima/u }));
      expect(await screen.findByText('Qual Davi tirou 7,0?')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Davi Figueira Lima/u }));
      expect(waiting()).toBe('Breno Figueira 8,0 e Davi Figueira 7,0');
      expect(
        [...document.querySelectorAll('.tr-field[data-waiting]')].map(
          (cell) => cell.closest('tr')!.querySelector('th')!.textContent,
        ),
      ).toEqual(['Breno Figueira Lima', 'Davi Figueira Lima']);
    });
    it('takes in a few words whose each is, as with a touch', async () => {
      asked.length = 0;
      open('sala');
      await say('na prova o Breno tirou 8 e o Davi 7', 'Qual Breno tirou 8,0?');
      const over = (what: string) =>
        [...document.querySelectorAll(what)].map(
          (one) => `${one.textContent} ${one.closest('button')!.title}`,
        );
      expect(over('[data-spot="doubt"]').slice(0, 2)).toEqual([
        '1º Breno Barreto Lima',
        '2º Breno de Moura Lima',
      ]);
      await say('o segundo', 'Qual Davi tirou 7,0?');
      await say('Davi Figueira', 'Breno Moura de 7,0 para 8,0 e Davi Figueira 7,0');
      expect(over('[data-turned="true"] em')).toEqual([
        '8,0 Breno de Moura Lima',
        '7,0 Davi Figueira Lima',
      ]);
      expect(asked).toHaveLength(0);
      expect(sent).toHaveLength(0);
    });
    it('asks no more whose a grade is once it is said in full', async () => {
      open('notas');
      await say('na prova o Breno tirou 8', 'Qual Breno tirou 8,0?');
      // Another grade of one of them does not say whose this one is.
      await say('5 pro Breno Esteves', 'Qual Breno tirou 8,0?');
      await say('8 pro Breno Figueira', 'Breno Esteves de 7,0 para 5,0 e Breno Figueira 8,0');
    });
    it('obeys the school when it does not want grades by the robot', async () => {
      SCHOOL.assistant = { ...SCHOOL.assistant, grades: false };
      try {
        open('notas');
        await ask('na prova o 26 tirou 8');
        expect(await screen.findByText(/A escola desligou o lançamento/u)).toBeTruthy();
      } finally {
        SCHOOL.assistant = { ...SCHOOL.assistant, grades: true };
      }
    });
  });
});

describe('a paper with the grades of the class', () => {
  // What reads one only comes with the first, and takes longer than a question waits here.
  beforeAll(() =>
    Promise.all(
      ['open', 'paper', 'workbook'].map(
        (name) => import(`../../src/teachers/home/papers/${name}.ts`),
      ),
    ),
  );
  const people = () => SCHOOL.classes[0]!.students;
  /** A workbook, as the teacher picks it from the clip. */
  const send = async (rows: (string | number | null)[][], name = 'notas.xlsx') => {
    const book = utils.book_new();
    utils.book_append_sheet(book, utils.aoa_to_sheet(rows), 'Notas');
    const bytes = write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
    await sendFile(new File([bytes], name));
  };
  const sendFile = async (file: File) => {
    const clip = screen.getByLabelText<HTMLInputElement>('Foto ou documento com as notas');
    await act(async () => void fireEvent.change(clip, { target: { files: [file] } }));
  };
  const list = (more: (index: number) => (string | number | null)[]) =>
    people().map(({ number, name }, index) => [number, name, ...more(index)]);
  const row = (name: string) => screen.getByText(name).closest('li')!;
  const [ALANA, BRENO] = ['Alana Barreto Prado', 'Breno Barreto Lima'];
  beforeEach(() => vi.stubGlobal('Blob', Blob));
  afterEach(() => void vi.unstubAllGlobals());

  it('waits to be checked, and only what the teacher says yes to is saved', async () => {
    open('hoje');
    await send([['Nº', 'Aluno', 'Nota'], ...list((index) => [index ? 6.5 : '8/10'])]);
    // From the day it goes to the room, with every grade as it was read.
    expect(await screen.findByText('27 notas do 6A')).toBeTruthy();
    expect(within(row(ALANA)).getByText('Na folha: “8/10”')).toBeTruthy();
    expect(within(row(BRENO)).getByText('era 7,0')).toBeTruthy();
    expect(sent).toHaveLength(0);
    fireEvent.change(within(row(ALANA)).getByRole('textbox'), { target: { value: '8' } });
    fireEvent.click(await screen.findByRole('button', { name: 'Gravar' }));
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    const { marks } = sent[0] as Extract<TeachersPortalChangeV1, { operation: 'marks' }>;
    expect(marks).toHaveLength(28);
    expect(marks).toContainEqual({ part: PROVA, student: '1001', from: 3, to: 8 });
    expect(new Set(marks.slice(1).map(({ to }) => to))).toEqual(new Set([6.5]));
  });
  it('asks with a touch what it cannot know, one thing after the other', async () => {
    open('sala');
    await send([['Nº', 'Aluno', 'AV1', 'Redação'], ...list(() => [7, 4])]);
    expect(await screen.findByText('Qual coluna eu lanço?')).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Redação' })));
    expect(await screen.findByText('De qual avaliação são as notas de “Redação”?')).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Simulado' })));
    expect(await screen.findByText('28 notas do 6A')).toBeTruthy();
    expect(screen.getByText('Simulado do 6A, vale 5,0')).toBeTruthy();
    expect(sent).toHaveLength(0);
  });
  it('is answered by voice as well, and takes one of two grades with a touch', async () => {
    open('sala');
    await send([
      ['Nº', 'Aluno', 'AV1', 'AV2'],
      ...list(() => [7, 4]),
      [null, BRENO, 5, 4],
      [null, 'Ricardo Nunes', 9, 4],
    ]);
    await screen.findByText('Qual coluna eu lanço?');
    fireEvent.change(screen.getByLabelText('Peça ao portal'), { target: { value: 'a primeira' } });
    await act(async () => void fireEvent.click(screen.getByLabelText('Enviar')));
    expect(await screen.findByText('Ricardo Nunes')).toBeTruthy();
    expect(within(row(BRENO)).getByText('Na folha: “7,0 ou 5,0”')).toBeTruthy();
    fireEvent.click(within(row(BRENO)).getByRole('button', { name: '5,0' }));
    expect(await screen.findByText('28 notas do 6A')).toBeTruthy();
    expect(within(row(BRENO)).getByRole<HTMLInputElement>('textbox').value).toBe('5,0');
  });
  it('is shown to the school with what was read of it, and so is each answer about it', async () => {
    open('sala');
    await send([
      ['Nº', 'Aluno', 'AV1', 'AV2'],
      ...list((index) => [index ? 7 : '8/10', 4]),
      [null, 'Ricardo Nunes', 9, 4],
    ]);
    await act(async () => void fireEvent.click(await screen.findByRole('button', { name: 'AV1' })));
    await vi.waitFor(() => expect(told).toHaveLength(2));
    expect(told[0]).toMatchObject({
      from: 'paper',
      text: 'notas.xlsx',
      said: 'Qual coluna eu lanço? AV1, AV2',
      by: 'page',
      where: '6A, sala',
    });
    expect(told[1]).toMatchObject({ from: 'card', text: 'AV1', by: 'page' });
    expect(told[1]!.said).toMatch(
      /^Prova do 6A: Breno Barreto Lima 7,0; .* Não ficou claro: Alana Barreto Prado “8\/10”\. Fora da turma: Ricardo Nunes\.$/u,
    );
    expect(papers.map(({ name }) => name)).toEqual(['notas.xlsx']);
  });
  it('says why it is not read, puts nothing on the page and does not leave the device', async () => {
    open('sala');
    await sendFile(new File(['%PDF'], 'notas.pdf', { type: 'video/mp4' }));
    expect(await screen.findByText(/^Esse tipo de arquivo eu não leio/u)).toBeTruthy();
    await send([
      ['Produto', 'Preço'],
      ['Arroz', 25.9],
      ['Feijão', 8.5],
    ]);
    expect(await screen.findByText('Não achei uma lista com notas de uma turma sua.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Gravar' })).toBeNull();
    expect(sent).toHaveLength(0);
    // Nor does its name, which may say what it is.
    expect(told.map(({ text, by }) => [text, by])).toEqual([
      ['Arquivo .pdf', 'nobody'],
      ['Arquivo .xlsx', 'nobody'],
    ]);
    expect(papers).toHaveLength(0);
  });
  it('leaves the device, with only some names of the class, when the teacher says that it is of it', async () => {
    open('sala');
    await send([
      ['Alana', 7],
      ['Breno', 8],
      ['Ricardo Nunes', 5],
      ['Sílvia Prates', 6],
    ]);
    expect(await screen.findByText(/^Só 2 dos 4 nomes dessa lista são do 6A/u)).toBeTruthy();
    expect(told.map(({ text }) => text)).toEqual(['Arquivo .xlsx']);
    expect(papers).toHaveLength(0);
    const card = within(screen.getByLabelText('Pedir ao portal')).getByRole('button', {
      name: '6A',
    });
    await act(async () => void fireEvent.click(card));
    await vi.waitFor(() => expect(papers.map(({ name }) => name)).toEqual(['notas.xlsx']));
    expect(told[1]).toMatchObject({ from: 'paper', text: 'notas.xlsx' });
  });
  describe('that is a photo', () => {
    const LEFT: AsksLeftV1 = { many: 20, until: 'day', ending: false };
    const [DRAWN, INSIDE] = ['data:image/jpeg;base64,/9j/AAAA', '/9j/AAAA'];
    const taken = () => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'IMG_1.jpg');
    const written = (mark: (index: number) => string) =>
      ['Nº | Nome | Nota', ...list((index) => [mark(index)]).map((line) => line.join(' | '))].join(
        '\n',
      );
    /** In the small photo, of 825 by 1100: a line each 30 px, from 200 down. */
    const heightOf = (index: number) => 200 + index * 30;
    const seen = () =>
      people()
        .map(
          ({ name }, index) =>
            `80,${heightOf(index)},700,${heightOf(index)} | ${name.split(' ')[0]}`,
        )
        .join('\n');
    beforeEach(() => {
      const picture = { width: 1500, height: 2000, close: () => undefined };
      vi.stubGlobal('createImageBitmap', async () => picture);
      const { prototype } = HTMLCanvasElement;
      vi.spyOn(prototype, 'getContext').mockReturnValue({ drawImage: () => undefined } as never);
      vi.spyOn(prototype, 'toDataURL').mockReturnValue(DRAWN);
    });
    afterEach(() => void vi.restoreAllMocks());

    it('is beside its grades while they are checked, and the room comes back after them', async () => {
      copied = {
        state: 'read',
        text: written((index) => (index ? '7,0' : '1,0 ou 7,0')),
        places: '',
        left: LEFT,
        cost: 31_500,
      };
      open('sala');
      await sendFile(taken());
      expect(await screen.findByText('27 notas do 6A')).toBeTruthy();
      expect(photos).toEqual([INSIDE]);
      const photo = screen.getByAltText<HTMLImageElement>('A lista que você mandou');
      expect(photo.src).toBe(DRAWN);
      // Nobody chose between two digits: the teacher does, with the paper in sight.
      expect(within(row(ALANA)).getByText('Na folha: “1,0 ou 7,0”')).toBeTruthy();
      fireEvent.click(within(row(ALANA)).getByRole('button', { name: '1,0' }));
      // From near with a touch, and whole with another.
      const paper = photo.closest<HTMLElement>('.tp-paper')!;
      fireEvent.click(screen.getByRole('button', { name: 'Ver a folha de perto ou inteira' }));
      expect(paper.dataset.near).toBe('true');
      fireEvent.click(photo);
      expect(paper.dataset.near).toBe('false');
      // The school sees who read it, for how much, and the photo as it was sent to be read.
      expect(told).toMatchObject([
        { from: 'paper', text: 'IMG_1.jpg', by: 'claude', cost: 31_500 },
      ]);
      expect(papers.map(({ type, size }) => [type, size])).toEqual([['image/jpeg', 6]]);
      expect(sent).toHaveLength(0);
      fireEvent.click(await screen.findByRole('button', { name: 'Gravar' }));
      await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
      expect(screen.queryByAltText('A lista que você mandou')).toBeNull();
    });
    it('has the line of who is pointed at in the light, and who is in the line pointed at', async () => {
      copied = {
        state: 'read',
        // The second is of one of two, and who that is only the teacher knows.
        text: written(() => '7,0').replace(/\d+ \| Breno Barreto Lima/u, ' | Breno Lima'),
        places: seen(),
        left: LEFT,
        cost: 39_500,
      };
      const box = {
        left: 0,
        top: 0,
        x: 0,
        y: 0,
        width: 825,
        height: 1100,
        right: 825,
        bottom: 1100,
      };
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(box as DOMRect);
      open('sala');
      await sendFile(taken());
      const photo = await screen.findByAltText('A lista que você mandou');
      const light = document.querySelector<HTMLElement>('.tp-light')!;
      /** The line in the light, from the top, or none. */
      const lit = () =>
        light.dataset.on === 'true'
          ? (Number(light.style.getPropertyValue('--y')) * 825 - heightOf(0)) / 30
          : null;
      const pointed = () => document.querySelector('[data-pointed]')?.querySelector('strong');
      const mouse = { pointerType: 'mouse' };
      // While the robot asks whose it is, it is on that line.
      expect(await screen.findByText(/^Quem é “Breno Lima”/u)).toBeTruthy();
      expect(lit()).toBeCloseTo(1);
      fireEvent.pointerOver(row(ALANA), mouse);
      expect(lit()).toBeCloseTo(0);
      expect(pointed()!.textContent).toBe(ALANA);
      // Between one and the next of the list it stays, and out of the list it goes back to the question.
      fireEvent.pointerOver(row(ALANA).parentElement!, mouse);
      expect(lit()).toBeCloseTo(0);
      fireEvent.pointerLeave(document.querySelector('.tr-hero')!, mouse);
      expect(lit()).toBeCloseTo(1);
      expect(pointed()).toBeUndefined();
      await act(
        async () => void fireEvent.click(screen.getByRole('button', { name: 'Breno Barreto' })),
      );
      expect(await screen.findByText('28 notas do 6A')).toBeTruthy();
      expect(lit()).toBeNull();
      fireEvent.focusIn(within(row(BRENO)).getByRole('textbox'));
      expect(lit()).toBeCloseTo(1);
      // The other way around, with the mouse, and with a finger only where it touches.
      const at = (index: number) => ({ clientX: 400, clientY: heightOf(index) + 5 });
      fireEvent.pointerMove(photo, { ...mouse, ...at(4) });
      expect(lit()).toBeCloseTo(4);
      expect(pointed()!.textContent).toBe(people()[4]!.name);
      fireEvent.pointerMove(photo, { pointerType: 'touch', ...at(7) });
      expect(lit()).toBeCloseTo(4);
      fireEvent.click(photo, at(7));
      expect(pointed()!.textContent).toBe(people()[7]!.name);
      fireEvent.pointerMove(photo, { ...mouse, clientX: 790, clientY: heightOf(7) });
      expect([lit(), pointed()]).toEqual([null, undefined]);
    });
    it('that is not read says why, and leaves nothing on the page', async () => {
      open('sala');
      for (const [state, line] of [
        [{ state: 'away' }, 'Não consegui ler a foto agora. Tente de novo.'],
        [{ state: 'over', left: { ...LEFT, many: 0 } }, /^Acabaram as leituras de foto/u],
        [{ state: 'off' }, /^A escola desligou a leitura de fotos/u],
        [
          { state: 'read', text: 'NADA', places: '', left: LEFT, cost: 9000 },
          /^Não achei uma lista/u,
        ],
      ] as const) {
        copied = state;
        await sendFile(taken());
        expect(await screen.findByText(line)).toBeTruthy();
      }
      claude = null;
      await sendFile(taken());
      expect(await screen.findByText(/^Sem internet: a foto não foi/u)).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Gravar' })).toBeNull();
      expect(screen.queryByAltText('A lista que você mandou')).toBeNull();
      // What is no list of a class may be private: the school sees only that it came.
      expect(new Set(told.map(({ text }) => text))).toEqual(new Set(['Arquivo .jpg']));
      expect(papers).toHaveLength(0);
    });
  });
  it('is not taken over grades that wait in another assessment, nor where grades are closed', async () => {
    open('sala');
    await send([['Nº', 'Aluno', 'AV1'], ...list(() => [7])]);
    await screen.findByText('28 notas do 6A');
    await send([['Nº', 'Aluno', 'AV2'], ...list(() => [4])]);
    expect(
      await screen.findByText('Antes, grave ou descarte as notas de Prova do 6A que esperam.'),
    ).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Fechar'));
    fireEvent.click(await screen.findByRole('button', { name: 'Descartar' }));
    SCHOOL.assistant.grades = false;
    onTestFinished(() => void (SCHOOL.assistant.grades = true));
    cleanup();
    open('sala');
    expect(screen.queryByLabelText('Documento com as notas')).toBeNull();
  });
});

describe('the grades', () => {
  const leave = (name: string, column: string) =>
    act(async () => void fireEvent.blur(field(name, column)));
  const levelOf = (name: string, column: string) =>
    field(name, column).closest<HTMLElement>('.tr-field')!.dataset.level;

  /** The number of the call, beside the photo. */
  const numbersOf = (lines: readonly Element[]) =>
    lines.map((line) => line.querySelector('td small')!.textContent);
  it('has the class numbered as in the call, and the columns in the blocks of the workbook', () => {
    open('notas');
    const lines = [...document.querySelectorAll('.ts-grades tbody tr')];
    expect(numbersOf(lines)).toEqual(Array.from({ length: 28 }, (_, index) => String(index + 1)));
    const heads = [...document.querySelectorAll('.ts-head :is(strong, [data-part])')];
    expect(heads.map((head) => head.textContent)).toEqual([
      expect.stringMatching(/^Avaliações/u),
      'Paralela',
      expect.stringMatching(/^Atividades/u),
      expect.stringMatching(/^Prova/u),
      expect.stringMatching(/^Simulado/u),
      expect.stringMatching(/^PRL/u),
      expect.stringMatching(/^Caderno/u),
    ]);
    // What slides sideways is one piece: nothing has to follow the other.
    expect(heads[0]!.closest('.ts-slides')!.querySelector('.ts-grades')).toBeTruthy();
    // The bars beside the table are in the same order.
    const bars = [...document.querySelectorAll('.tc-bars b')].map((bar) => bar.textContent);
    expect(bars).toEqual(['Prova', 'Caderno']);
    // Said in full by the table itself, whose header is not what is seen.
    expect(screen.getByRole('columnheader', { name: /^Caderno, vale 5,0/u })).toBeTruthy();
  });
  it('shows a grade with its decimal, and only what is needed to type it', async () => {
    open('notas');
    expect(field('Alana Barreto Prado', CADERNO).value).toBe('4,0');
    fireEvent.focus(field('Alana Barreto Prado', CADERNO));
    expect(field('Alana Barreto Prado', CADERNO).value).toBe('4');
    await leave('Alana Barreto Prado', CADERNO);
    expect(field('Alana Barreto Prado', CADERNO).value).toBe('4,0');
    type(LATE, PROVA, '6');
    expect(field(LATE, PROVA).value).toBe('6');
    await leave(LATE, PROVA);
    expect(field(LATE, PROVA).value).toBe('6,0');
  });
  it('counts a grade as soon as it is typed, in the colour of what it says, and saves it by itself', async () => {
    open('notas');
    expect(levelOf(LATE, PROVA)).toBe('none');
    type(LATE, PROVA, '75');
    expect(field(LATE, PROVA).value).toBe('7,5');
    expect(levelOf(LATE, PROVA)).toBe('passing');
    type(LATE, PROVA, '2');
    expect(levelOf(LATE, PROVA)).toBe('below');
    await leave(LATE, PROVA);
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    expect(sent[0]).toEqual({
      operation: 'marks',
      id: '1',
      marks: [{ part: PROVA, student: '1026', from: null, to: 2 }],
    });
    // The school has it: a tick in its corner.
    const sign = () => field(LATE, PROVA).parentElement!.querySelector<HTMLElement>('.tp-answer');
    await vi.waitFor(() => expect(sign()?.dataset.kind).toBe('saved'));
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(field(LATE, PROVA).value).toBe('');
  });
  it('does not take a grade over the most, and says how much it can be', () => {
    open('notas');
    type(LATE, PROVA, '9');
    expect(field(LATE, PROVA).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('até 8,5');
    expect(levelOf(LATE, PROVA)).toBe('none');
  });
  it('tells who typed another grade meanwhile, and the teacher says which one stays', async () => {
    answer.mockReturnValueOnce({
      state: 'saved',
      conflicts: [
        {
          part: PROVA,
          student: '1026',
          now: 6.5,
          by: { name: 'Secretaria Inventada', as: 'office', at: '2027-03-10T11:40:00Z' },
        },
      ],
    });
    open('notas');
    type('Camila Figueira Prado', PROVA, '5');
    await leave('Camila Figueira Prado', PROVA);
    type(LATE, PROVA, '7');
    await leave(LATE, PROVA);
    const told = await screen.findByRole('alert', {}, { timeout: 3000 });
    expect(told.textContent).toMatch(/1 nota que você digitou não entrou/u);
    expect(told.textContent).toMatch(/6A Português · Breno Figueira Lima · Prova, 1º trimestre/u);
    expect(told.textContent).toMatch(/A secretaria \(Secretaria Inventada\) lançou 6,5/u);
    expect(field(LATE, PROVA).value).toBe('6,5');
    const sign = () => field(LATE, PROVA).parentElement!.querySelector<HTMLElement>('.tp-answer');
    expect(sign()?.dataset.kind).toBe('failed');
    // Going back does not go over what somebody else typed, nor to the student before.
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
    await act(() => new Promise((done) => setTimeout(done, 550)));
    fireEvent.click(screen.getByRole('button', { name: 'Usar a minha, 7,0' }));
    expect(field(LATE, PROVA).value).toBe('7,0');
    await vi.waitFor(() => expect(sent).toHaveLength(2), 3000);
    expect(sent[1]).toMatchObject({ marks: [{ student: '1026', from: 6.5, to: 7 }] });
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('answers the question that was read, not another that came under the finger', async () => {
    const { StuckGrades } = await import('../../src/teachers/home/stuck');
    let now = 1000;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    const onDecide = vi.fn();
    const about = (student: string, there: number) =>
      ({
        group: '1',
        part: PROVA,
        student,
        from: null,
        to: 7,
        at: 0,
        now: there,
        why: null,
      }) as const;
    const questions = (...items: ReturnType<typeof about>[]) => (
      <StuckGrades items={items} nameOf={({ student }) => student} onDecide={onDecide} />
    );
    const [first, second] = [about('1001', 5), about('1002', 6)];
    const { rerender } = render(questions(first, second));
    const press = () => fireEvent.click(screen.getAllByRole('button', { name: /^Deixar \d/u })[0]!);
    press();
    now += 600;
    // The first one is gone as the finger comes down, and the second is in its place.
    rerender(questions(second));
    press();
    expect(onDecide).not.toHaveBeenCalled();
    now += 600;
    press();
    expect(onDecide).toHaveBeenCalledExactlyOnceWith(second, false);
    clock.mockRestore();
  });
  it('goes on with what is being typed when the answer says somebody else had changed it', async () => {
    const by = { name: 'Secretaria Inventada', as: 'office', at: '2027-03-10T11:40:00Z' } as const;
    answer.mockReturnValueOnce({
      state: 'saved',
      conflicts: [{ part: PROVA, student: '1026', now: 6.5, by }],
    });
    open('notas');
    act(() => field(LATE, PROVA).focus());
    fireEvent.change(field(LATE, PROVA), { target: { value: '7' } });
    await screen.findByRole('button', { name: 'Usar a minha, 7,0' }, { timeout: 5000 });
    // The rest of a 7,5 still goes after the 7, and it is the one the question is about.
    expect(field(LATE, PROVA).value).toBe('7');
    for (const value of ['7,', '7,5']) fireEvent.change(field(LATE, PROVA), { target: { value } });
    expect(field(LATE, PROVA).value).toBe('7,5');
    expect(screen.getByRole('button', { name: 'Usar a minha, 7,5' })).toBeTruthy();
    // Nothing goes over the other one before the teacher says so.
    await act(() => new Promise((done) => setTimeout(done, 1300)));
    expect(sent).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Deixar 6,5' }));
    await leave(LATE, PROVA);
    expect(field(LATE, PROVA).value).toBe('6,5');
  });
  it('has nothing left to ask once what is typed is what the school has', async () => {
    const by = { name: 'Secretaria Inventada', as: 'office', at: '2027-03-10T11:40:00Z' } as const;
    answer.mockReturnValueOnce({
      state: 'saved',
      conflicts: [{ part: PROVA, student: '1026', now: 7.5, by }],
    });
    open('notas');
    act(() => field(LATE, PROVA).focus());
    fireEvent.change(field(LATE, PROVA), { target: { value: '7,' } });
    await screen.findByRole('button', { name: 'Usar a minha, 7,0' }, { timeout: 5000 });
    fireEvent.change(field(LATE, PROVA), { target: { value: '7,5' } });
    expect(screen.queryByRole('button', { name: /^Usar a minha/u })).toBeNull();
    await leave(LATE, PROVA);
    expect(field(LATE, PROVA).value).toBe('7,5');
  });
  it('never joins what is typed to a grade that came from elsewhere with the field open', async () => {
    open('notas');
    act(() => field(LATE, PROVA).focus());
    // The school, read again after a while: the office gave the grade meanwhile.
    school = invented();
    const breno = school.classes[0]!.students[25]!;
    Object.assign(breno.marks, { [PROVA]: 6.5 });
    const later = Date.now() + 70_000;
    vi.spyOn(Date, 'now').mockReturnValue(later);
    await act(async () => void document.dispatchEvent(new Event('visibilitychange')));
    vi.mocked(Date.now).mockRestore();
    await vi.waitFor(() => expect(field(LATE, PROVA).value).toBe('6,5'), 5000);
    // The digit that was on its way is not the first of another grade.
    fireEvent.change(field(LATE, PROVA), { target: { value: '6,55' } });
    expect(field(LATE, PROVA).value).toBe('6,5');
    await act(() => new Promise((done) => setTimeout(done, 750)));
    // The next one takes its place, also where the browser left the cursor at the end of it.
    fireEvent.change(field(LATE, PROVA), { target: { value: '6,58' } });
    expect(field(LATE, PROVA).value).toBe('8');
    school = invented();
    openSchool(school);
  });
  it('still goes back on a grade once the school is read again, unless somebody typed over it', async () => {
    onTestFinished(() => {
      school = invented();
      openSchool(school);
    });
    const CAMILA = 'Camila Figueira Prado';
    open('notas');
    type(LATE, PROVA, '7');
    await leave(LATE, PROVA);
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    let later = Date.now();
    /** The school with this grade where the teacher typed theirs, and with one of somebody else. */
    const readWith = async (grade: number, others: number) => {
      school = invented();
      const { students } = school.classes[0]!;
      Object.assign(students[25]!.marks, { [PROVA]: grade });
      Object.assign(students.find(({ name }) => name === CAMILA.toUpperCase())!.marks, {
        [PROVA]: others,
      });
      later += 70_000;
      vi.spyOn(Date, 'now').mockReturnValue(later);
      await act(async () => void document.dispatchEvent(new Event('visibilitychange')));
      vi.mocked(Date.now).mockRestore();
      await vi.waitFor(() => expect(field(CAMILA, PROVA).value).toBe(`${others},0`), 5000);
    };
    const undo = () => screen.queryByRole('button', { name: 'Desfazer' });
    await readWith(7, 3);
    expect(undo()).toBeTruthy();
    await readWith(6, 4);
    expect(field(LATE, PROVA).value).toBe('6,0');
    expect(undo()).toBeNull();
    // Asked for, it says why, and the grade of somebody else stays.
    await ask('desfaz');
    expect(document.querySelector('.ta-answer p')!.textContent).toBe(
      'Não mexi: a nota de Breno Figueira em Prova, do 6A, mudou depois.',
    );
    expect(field(LATE, PROVA).value).toBe('6,0');
  });
  it('joins a digit to the same one typed over what was there: a 75 over a 7 is a 7,5', () => {
    open('notas');
    const own = () => field('Breno Barreto Lima', PROVA);
    expect(own().value).toBe('7,0');
    fireEvent.focus(own());
    // The browser tells of the key, and nothing changed in the field.
    for (const value of ['7', '75']) fireEvent.input(own(), { target: { value } });
    expect(own().value).toBe('7,5');
  });
  it('takes what is pasted as it is, without guessing a comma', () => {
    open('notas');
    fireEvent.focus(field(LATE, PROVA));
    fireEvent.input(field(LATE, PROVA), { target: { value: '12' }, inputType: 'insertFromPaste' });
    expect(field(LATE, PROVA).value).toBe('12');
    expect(field(LATE, PROVA).getAttribute('aria-invalid')).toBe('true');
    expect(levelOf(LATE, PROVA)).toBe('none');
  });
  it('leaves without internet only once the teacher knows which grades stay on the device', async () => {
    const out = () =>
      act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Sair' })));
    offline();
    open('notas');
    type(LATE, PROVA, '7');
    await out();
    expect(onLeave).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/ainda não foi gravada/u);
    // Another one typed since is told again.
    type('Camila Figueira Prado', PROVA, '5');
    await out();
    expect(onLeave).not.toHaveBeenCalled();
    await out();
    expect(onLeave).toHaveBeenCalledTimes(1);
    // With the internet back and nothing waiting there is nothing to be told, and what is typed next goes
    // before the teacher does.
    answer.mockReset();
    await act(async () => void window.dispatchEvent(new Event('online')));
    await vi.waitFor(() => expect(screen.queryByRole('alert')).toBeNull(), 3000);
    type(LATE, PROVA, '8');
    await out();
    expect(sent.at(-1)).toMatchObject({ marks: [{ student: '1026', to: 8 }] });
    expect(onLeave).toHaveBeenCalledTimes(2);
  });
  /** The phone's keys, on the first student: who did not do it. */
  const openKeys = (on: { onMark?: () => void; onBack?: () => void }) => {
    const { parts, students, id } = SCHOOL.classes[0]!;
    render(
      <GradesPhone
        group={id}
        students={[{ ...students[0]!, marks: { [PROVA]: 'NF' } }]}
        term={classTerm(SCHOOL.terms[0]!, parts)}
        part={parts.find((part) => part.id === PROVA)!}
        saving={null}
        onPart={() => undefined}
        onMark={() => undefined}
        onVersions={() => undefined}
        onBack={() => undefined}
        {...on}
      />,
    );
    return students[0]!;
  };
  it('goes back to the table with the phone’s Back, but for one that a window over it takes', () => {
    const onBack = vi.fn();
    openKeys({ onBack });
    const page = document.querySelector('[data-back-layer]')!;
    page.addEventListener('keydown', (event) => event.preventDefault(), { once: true });
    fireEvent.keyDown(page, { key: 'Escape' });
    expect(onBack).not.toHaveBeenCalled();
    fireEvent.keyDown(page, { key: 'Escape' });
    expect(onBack).toHaveBeenCalledTimes(1);
  });
  it('is not erased by a comma over who did not do it, on the phone’s keys', () => {
    const onMark = vi.fn();
    const one = openKeys({ onMark });
    fireEvent.click(screen.getByRole('button', { name: ',' }));
    expect(onMark).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    expect(onMark).toHaveBeenCalledWith(one.id, 7);
  });
  it('keeps the field while the parallel test comes into sight, and no key goes nowhere', async () => {
    open('notas');
    const cell = field(LATE, PROVA);
    act(() => cell.focus());
    fireEvent.change(cell, { target: { value: '4' } });
    expect(document.activeElement).toBe(field(LATE, PROVA));
    fireEvent.change(field(LATE, PROVA), { target: { value: '4,5' } });
    expect(field(LATE, PROVA).value).toBe('4,5');
  });
  it('goes down the column with Enter and the arrows, never along the line', () => {
    open('notas');
    const [first, second, third] = [...document.querySelectorAll('.ts-grades tbody th button')].map(
      (button) => button.lastElementChild!.textContent!,
    ) as [string, string, string];
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    act(() => field(first, CADERNO).focus());
    press('Enter');
    expect(document.activeElement).toBe(field(second, CADERNO));
    press('ArrowDown');
    expect(document.activeElement).toBe(field(third, CADERNO));
    press('ArrowUp');
    expect(document.activeElement).toBe(field(second, CADERNO));
  });
  it('keeps the numbers of the call when only some are shown', () => {
    open('notas');
    fireEvent.click(screen.getByRole('row', { name: /Abaixo de 60%/u }));
    const lines = [...document.querySelectorAll<HTMLElement>('.ts-grades tbody tr')];
    // Who had 3 in the Prova, and who did not do the Caderno.
    expect(numbersOf(lines).map(Number)).toEqual([1, 4, 5, 9, 11, 13, 17, 18, 21, 25]);
    for (const line of lines) expect(line.dataset.tone).toBe('below');
  });
  it('shows the absences of the month when they come, in a column that was there', async () => {
    open('notas');
    expect(screen.getByRole('columnheader', { name: 'Faltas no mês' })).toBeTruthy();
    const absences = () =>
      field('Elisa Barreto Prado', PROVA).closest('tr')!.querySelector('td[data-many]')!;
    expect(absences().textContent).toBe('–');
    await vi.waitFor(() => expect(absences().textContent).toBe('6'));
  });
  it('opens a student beside the sheet', () => {
    open('notas');
    const button = document.querySelector<HTMLElement>('.ts-grades tbody th button')!;
    const name = button.lastElementChild!.textContent!;
    fireEvent.click(button);
    expect(screen.getByRole('heading', { name })).toBeTruthy();
  });
  it('leaves the Simulado blank without calling anybody behind for it', () => {
    open('notas');
    expect(levelOf(LATE, SIMULADO)).toBe('none');
    expect(screen.getByRole('row', { name: /Falta nota/u }).textContent).toContain('3');
  });
});

describe('who changed what', () => {
  const NAME = 'Breno Figueira Lima';
  const lines = () =>
    [...document.querySelectorAll('.tl ol > li')].map((line) =>
      [...line.querySelectorAll('strong, small, s, b')]
        .map((piece) => piece.textContent)
        .join(' | '),
    );
  const press = (name: string | RegExp) =>
    act(async () => void fireEvent.click(screen.getByRole('button', { name })));

  it('has everything of the class in the trimester, by who did it and when', async () => {
    open('notas');
    await press('Histórico da turma');
    await screen.findByText('Histórico do 6A');
    await vi.waitFor(() =>
      expect(lines()).toEqual([
        'Mapa de Sala | Lugares mudados',
        `${NAME} | Prova | 6,0 | 7,5`,
        `${NAME} | Prova | 6,0`,
        'Caderno | Valor: 4,0 → 5,0',
        `${NAME} | Caderno | 3,0 | 4,0`,
      ]),
    );
    expect([...document.querySelectorAll('.tl h3')].map((block) => block.textContent)).toEqual([
      'HDHelena DuarteHoje',
      'SISecretaria InventadaSecretariaHoje',
      'HDHelena DuarteOntem',
      'HDHelena Duarte1 de março',
    ]);
    // One line leads to every version of that grade alone.
    await act(async () => void fireEvent.click(document.querySelector('.tl-stop > button')!));
    expect(lines()).toEqual([
      'Secretaria Inventada | Secretaria, Hoje | Nota atual | 7,5',
      'Helena Duarte | Ontem | 6,0',
    ]);
    await press('Histórico da turma');
    expect(lines()).toHaveLength(5);
  });
  it('opens the versions of a grade from the student’s own page', async () => {
    open('notas');
    fireEvent.click(field(NAME, CADERNO).closest('tr')!.querySelector('th button')!);
    await press('Versões da nota de Caderno');
    await vi.waitFor(() =>
      expect(lines()).toEqual(['Helena Duarte | 1 de março | Nota atual | 4,0']),
    );
    expect(document.querySelector('.tl-before')!.textContent).toMatch(/^Antes disso 3,0/u);
  });
  it('sends what was just typed before it is read', async () => {
    open('notas');
    fireEvent.change(field(NAME, PROVA), { target: { value: '7' } });
    await press('Histórico da turma');
    await vi.waitFor(() => expect(lines()).toHaveLength(5));
    expect(sent).toHaveLength(1);
  });
  it('goes back on one change alone, while what it left is still there', async () => {
    open('notas');
    await press('Histórico da turma');
    await vi.waitFor(() => expect(lines()).toHaveLength(5));
    // Not the Prova: on the page there is another by now.
    expect(
      [...document.querySelectorAll('.tl-back')].map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Desfazer: Mapa de Sala', 'Desfazer: Caderno', `Desfazer: Caderno de ${NAME}`]);
    await press(`Desfazer: Caderno de ${NAME}`);
    expect(field(NAME, CADERNO).value).toBe('3,0');
    await press('Desfazer: Caderno');
    // Everyone back in the alphabetical order, as before the first change of the day.
    await press('Desfazer: Mapa de Sala');
    expect(sent).toMatchObject([
      { operation: 'marks', marks: [{ part: CADERNO, student: '1026', from: 4, to: 3 }] },
      { operation: 'activity', id: '1', also: [], part: CADERNO, name: 'Caderno', max: 4 },
      { operation: 'seats', id: '1', seats: expect.arrayContaining(['1001', '1002']) },
    ]);
  });
  it('tells why a change could not be undone', async () => {
    open('notas');
    await press('Histórico da turma');
    await vi.waitFor(() => expect(lines()).toHaveLength(5));
    answer.mockReturnValueOnce({ state: 'refused', reason: 'over-maximum' });
    await press('Desfazer: Caderno');
    expect(document.querySelector('.tl [role="alert"]')!.textContent).toBe(
      'Já há nota maior que esse valor.',
    );
  });
});

describe('going back', () => {
  const back = () =>
    act(async () => {
      history.back();
      await new Promise((done) => setTimeout(done, 100));
    });
  const press = (name: string) =>
    act(async () => void fireEvent.click(screen.getByRole('button', { name })));
  const page = () => document.querySelector<HTMLElement>('.tr')!.dataset.page;

  it('closes what is open, one by one, and then goes to the page before', async () => {
    open('hoje');
    await press('Notas');
    await press('Histórico da turma');
    await vi.waitFor(() => expect(document.querySelectorAll('.tl ol > li')).toHaveLength(5));
    await act(async () => void fireEvent.click(document.querySelector('.tl-stop > button')!));
    expect(document.querySelector('.tl')!.textContent).toContain('Nota atual');
    await back();
    expect(document.querySelector('.tl')!.textContent).toContain('Histórico do 6A');
    await back();
    expect(document.querySelector('.tl')).toBeNull();
    expect(page()).toBe('notas');
    await back();
    expect(page()).toBe('hoje');
  });
  it('does not stop where something was closed another way', async () => {
    open('hoje');
    await press('Notas');
    await press('Nova atividade');
    await press('Cancelar');
    await press('Histórico da turma');
    await press('Fechar');
    await act(() => new Promise((done) => setTimeout(done, RELEASE_MS_V1 + 100)));
    await back();
    expect(page()).toBe('hoje');
  });
});

describe('the menu of the right button', () => {
  const NAME = 'Alana Barreto Prado';
  const over = async (element: Element, options = {}) => {
    let isOurs = false;
    await act(async () => {
      isOurs = !fireEvent.contextMenu(element, options);
    });
    return isOurs;
  };
  const items = () =>
    screen.getAllByRole('menuitem').map((item) => item.firstElementChild!.nextSibling!.textContent);
  const choose = async (name: string) => {
    await act(
      async () =>
        void fireEvent.click(screen.getByRole('menuitem', { name: new RegExp(`^${name}`, 'u') })),
    );
    await act(async () => new Promise((done) => setTimeout(done, 20)));
  };

  it('has, over a grade, what is of that grade alone', async () => {
    open('notas');
    expect(await over(field(NAME, CADERNO))).toBe(true);
    expect(items()).toEqual([
      'Recortar',
      'Copiar',
      'Colar',
      'Não fez',
      'Apagar a nota',
      'Histórico desta nota',
      'Abrir a ficha',
      'Menu do navegador',
    ]);
    await choose('Não fez');
    expect(field(NAME, CADERNO).value).toBe('Não fez');
    await over(field(NAME, CADERNO));
    await choose('Histórico desta nota');
    expect(document.querySelector('.tl header, .tl .drawer__header')!.textContent).toMatch(
      new RegExp(`${NAME}Caderno, 6A`, 'u'),
    );
  });
  it('has the history of a student and of an assessment', async () => {
    open('notas');
    await over(field('Breno Figueira Lima', CADERNO).closest('tr')!.querySelector('th button')!);
    expect(items()).toContain('Histórico de Breno');
    await choose('Histórico de Breno');
    await vi.waitFor(() =>
      expect([...document.querySelectorAll('.tl ol strong')].map((one) => one.textContent)).toEqual(
        ['Prova', 'Prova', 'Caderno'],
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    await over(document.querySelector(`.ts-head [data-part="${CADERNO}"]`)!);
    await choose('Histórico da avaliação');
    await vi.waitFor(() =>
      expect([...document.querySelectorAll('.tl ol strong')].map((one) => one.textContent)).toEqual(
        ['Caderno', 'Breno Figueira Lima'],
      ),
    );
  });
  it('does not cut a grade the browser did not let it copy', async () => {
    const writeText = vi.fn(async () => {
      throw new DOMException('no', 'NotAllowedError');
    });
    Object.assign(navigator, { clipboard: { writeText } });
    open('notas');
    await over(field(NAME, CADERNO));
    const { value } = field(NAME, CADERNO);
    await choose('Recortar');
    expect(writeText).toHaveBeenCalledWith(value);
    await vi.waitFor(() =>
      expect(screen.getByRole('alert').textContent).toMatch(/não deixou recortar/u),
    );
    expect(field(NAME, CADERNO).value).toBe(value);
  });
  it('leaves the browser’s own to the next click, or to Shift', async () => {
    open('hoje');
    expect(await over(document.body.querySelector('main')!, { shiftKey: true })).toBe(false);
    expect(await over(document.body.querySelector('main')!)).toBe(true);
    await choose('Menu do navegador');
    expect(await over(document.body.querySelector('main')!)).toBe(false);
    expect(await over(document.body.querySelector('main')!)).toBe(true);
  });
  it('takes any sign of a phone, or two commas, for who did not do it, and never for a zero', () => {
    open('notas');
    const now = () => field(NAME, CADERNO).value;
    for (const sign of ['#', '*', '-', '+', '/', '(', ';', 'N', ',,', '..']) {
      type(NAME, CADERNO, '');
      expect(now()).toBe('');
      for (let end = 1; end <= sign.length; end += 1) type(NAME, CADERNO, sign.slice(0, end));
      expect([sign, now()]).toEqual([sign, 'Não fez']);
      // A digit over it is a grade again.
      type(NAME, CADERNO, '4');
      expect(now()).toMatch(/^4/u);
    }
    /** The next keys, in the field that is open. */
    const goOn = (...texts: string[]) => {
      for (const value of texts) fireEvent.change(field(NAME, CADERNO), { target: { value } });
    };
    // After a digit a sign is a slip, and so are the two commas: the grade stays, with the point or the comma.
    type(NAME, CADERNO, '');
    type(NAME, CADERNO, '4');
    goOn('4*');
    expect(now()).toBe('4');
    goOn('4,', '4,,');
    expect(now()).not.toBe('Não fez');
    goOn('4.5');
    expect(now()).toBe('4,5');
    // A phone may leave the cursor after the grade that was there.
    for (const keys of [['4*'], ['4,', '4,,']]) {
      type(NAME, CADERNO, '');
      type(NAME, CADERNO, '4');
      fireEvent.blur(field(NAME, CADERNO));
      fireEvent.focus(field(NAME, CADERNO));
      expect(now()).toBe('4');
      goOn(...keys);
      expect([keys, now()]).toEqual([keys, 'Não fez']);
    }
    type(NAME, CADERNO, '4');
    fireEvent.blur(field(NAME, CADERNO));
    fireEvent.focus(field(NAME, CADERNO));
    goOn('4,', '4,5');
    expect(now()).toBe('4,5');
    // A letter that is not the N is nothing.
    type(NAME, CADERNO, '');
    type(NAME, CADERNO, 'x');
    expect(now()).toBe('');
  });
  it('takes one grade alone from what is pasted, never the lines of a column as one', () => {
    open('notas');
    const paste = (text: string) =>
      fireEvent.paste(field(NAME, CADERNO), { clipboardData: { getData: () => text } });
    expect(paste('7,5\r\n')).toBe(true);
    expect(paste('Não fez')).toBe(true);
    expect(paste('7\n8')).toBe(false);
    expect(screen.getByRole('alert').textContent).toBe('cole uma nota só');
    expect(paste('7,5 pontos')).toBe(false);
  });
});

describe('the week', () => {
  const book = (name: RegExp) => screen.getByRole('switch', { name });
  const isBooked = (name: RegExp) => book(name).getAttribute('aria-checked');
  const settled = () => act(async () => void (await Promise.resolve()));

  it('books for the lesson chosen and gives it back', async () => {
    open('semana');
    expect(isBooked(/Projetor 2/u)).toBe('false');
    fireEvent.click(book(/Projetor 2/u));
    expect(isBooked(/Projetor 2/u)).toBe('true');
    await vi.waitFor(() => expect(sent.at(-1)).toMatchObject({ operation: 'book', id: '1' }));
    await settled();
    fireEvent.click(book(/Projetor 2/u));
    expect(isBooked(/Projetor 2/u)).toBe('false');
    await vi.waitFor(() => expect(sent.at(-1)).toEqual({ operation: 'unbook', booking: 'nova' }));
  });
  it('goes back when another teacher was faster', async () => {
    answer.mockReturnValueOnce({ state: 'refused', reason: 'taken' });
    open('semana');
    fireEvent.click(book(/Projetor 2/u));
    await screen.findByText(/Projetor 2 já está com outra turma/u);
    expect(isBooked(/Projetor 2/u)).toBe('false');
  });
  it('leaves what is another teacher’s', () => {
    open('semana');
    fireEvent.click(screen.getByRole('button', { name: /8A.*quarta 10, 10:15/u }));
    expect((book(/Projetor 1/u) as HTMLButtonElement).disabled).toBe(true);
    expect(book(/Projetor 1/u).textContent).toContain('Marcos');
  });
  it('has no lesson, not even the one of now, with the school closed', () => {
    const today = new Date(SCHOOL.today.date);
    const daysOff = SCHOOL.daysOff as Map<string, { kind: 'recesso'; text: null }>;
    for (let away = -7; away < 40; away += 1)
      daysOff.set(
        new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + away))
          .toISOString()
          .slice(0, 10),
        { kind: 'recesso', text: null },
      );
    try {
      open('semana');
      expect(screen.getByText(/^Sem aula, 0 reservas$/u)).toBeTruthy();
      expect(document.querySelectorAll('.tw-lesson[data-over="false"]')).toHaveLength(0);
      expect(document.querySelector('.tw-lesson[data-now="true"], .tw-panel')).toBeNull();
      const grades = Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, students]));
      const nothing = () => undefined;
      const facts = factsOf({
        now: NOW,
        order: ['aulas', 'alunos'],
        grades,
        termOf: (id) =>
          classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts),
        onClassroom: nothing,
        onGrades: nothing,
        onStudent: nothing,
        onWeek: nothing,
      });
      expect(facts.map(({ name }) => name)).toEqual(['alunos']);
    } finally {
      daysOff.clear();
    }
  });
  describe('with what the school’s calendar has', () => {
    const inYear = (calendar: Partial<TeachersPortalV1>) => {
      openSchool(invented(calendar));
      onTestFinished(() => openSchool(invented()));
    };
    const CALENDAR: Partial<TeachersPortalV1> = {
      saturdays: ['2027-03-13', '2027-04-10'],
      daysOff: [
        { day: '2027-04-21', kind: 'feriado', text: 'Tiradentes' },
        { day: '2027-04-22', kind: 'evento', text: null },
        ...['28', '29', '30'].map((day) => ({
          day: `2027-06-${day}`,
          kind: 'recesso' as const,
          text: 'Recesso junino',
        })),
        ...['01', '02', '05'].map((day) => ({
          day: `2027-07-${day}`,
          kind: 'recesso' as const,
          text: 'Recesso junino',
        })),
      ],
    };
    const dayOn = (date: string) => document.querySelector(`.tw-line [data-date="${date}"]`);
    const chosen = () =>
      document.querySelector('.tw-date[aria-pressed="true"]')?.getAttribute('data-date');
    const span = () => document.querySelector('.tw-span > span')!.textContent;
    const linesOf = (month: string) =>
      within(screen.getByRole('region', { name: month }))
        .queryAllByRole('listitem')
        .map((line) => line.textContent!.trim());
    const press = (name: RegExp | string) =>
      act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });

    it('has the Saturday of its week whole, and makes up no lesson for it', async () => {
      inYear(CALENDAR);
      open('semana');
      expect(span()).toBe('8 a 13 de março');
      expect(dayOn('2027-03-13')!.textContent).toBe('sábado13letivo');
      expect(document.querySelector('.tw-saturday')!.textContent).toBe(
        'Sábado letivo O horário deste dia não está aqui.',
      );
      // A common one is not in the line, nor is a Sunday.
      expect(dayOn('2027-03-20') ?? dayOn('2027-03-14')).toBeNull();
      await press(/^sábado/u);
      expect(screen.queryByText('Projetores e sala de vídeo')).toBeNull();
      await press('Próxima semana');
      expect(span()).toBe('15 a 19 de março');
      // From the Saturday, the nearest there is in the next week.
      expect(chosen()).toBe('2027-03-19');
    });
    it('goes on past the week, back to before it, and to today in one press', async () => {
      inYear(CALENDAR);
      open('semana');
      const today = document.querySelector<HTMLButtonElement>('.tw-tools button')!;
      expect(today.textContent).toBe('Hoje');
      expect(today.disabled).toBe(true);
      await press('Semana anterior');
      expect(span()).toBe('1 a 5 de março');
      expect(chosen()).toBe('2027-03-03');
      // What was booked in a week gone by is not known here, and nothing can be.
      expect(document.querySelector('.tw-span small')!.textContent).toBe('7 aulas');
      expect(screen.queryByText('Projetores e sala de vídeo')).toBeNull();
      expect(today.disabled).toBe(false);
      await act(async () => void fireEvent.click(today));
      expect([span(), chosen()]).toEqual(['8 a 13 de março', '2027-03-10']);
      expect(today.disabled).toBe(true);
      const line = screen.getByRole('group', { name: 'Dias' }).firstElementChild!;
      act(() => (dayOn('2027-03-10') as HTMLElement).focus());
      for (const [key, day] of [
        ['ArrowRight', '2027-03-11'],
        ['ArrowLeft', '2027-03-10'],
        ['ArrowLeft', '2027-03-09'],
      ]) {
        fireEvent.keyDown(document.activeElement!, { key });
        expect([chosen(), document.activeElement!.getAttribute('data-date')]).toEqual([day, day]);
      }
      // Only what is near is drawn of the whole year.
      expect(line.childElementCount).toBeGreaterThan(250);
      expect(line.querySelectorAll('[data-date]').length).toBeLessThan(30);
    });
    it('has in a week gone by the lessons of then, and not the ones of now', async () => {
      const before = [1, 2, 3, 4, 5].map((lesson) => ({
        weekday: 1,
        shift: 'M' as const,
        lesson,
        id: '1',
      }));
      inYear({
        lessonsBefore: [
          { until: '2027-02-22', lessons: null },
          { until: '2027-03-03', lessons: before },
        ],
      });
      open('semana');
      const told = () => document.querySelector('.tw-span small')!.textContent;
      const lessonsOf = (day: string) =>
        dayOn(day)!.parentElement!.querySelectorAll('.tw-shift button').length;
      expect(told()).toMatch(/^7 aulas/u);
      await press('Semana anterior');
      // The grid changed in the middle of this week: the Monday is of before, the Wednesday of now.
      expect(span()).toBe('1 a 5 de março');
      expect(['01', '02', '03'].map((day) => lessonsOf(`2027-03-${day}`))).toEqual([5, 0, 2]);
      expect(told()).toBe('9 aulas');
      await press('Semana anterior');
      expect(told()).toBe('5 aulas');
      await press('Semana anterior');
      // Before the first grid was read, no other stands for the one of then.
      expect(span()).toBe('15 a 19 de fevereiro');
      expect(told()).toBe('Horário não guardado');
      expect(lessonsOf('2027-02-17')).toBe(0);
      expect(dayOn('2027-02-17')!.textContent).toBe('quarta17–');
      expect(document.querySelector('.tw-told')!.textContent).toBe(
        'quarta, 17 de fevereiro O horário de aulas desta época não foi guardado.',
      );
    });
    it('goes to the day chosen in the month that the date opens', async () => {
      inYear(CALENDAR);
      open('semana');
      await press(/^8 a 13 de março/u);
      const month = () => within(screen.getByRole('dialog', { name: 'Escolher o dia' }));
      expect(month().getByRole('heading').textContent).toBe('Março de 2027');
      fireEvent.click(month().getByRole('button', { name: 'Próximo mês' }));
      expect(month().getByRole('heading').textContent).toBe('Abril de 2027');
      await act(async () => {
        fireEvent.click(
          month().getByRole('button', { name: /21 de abril: Feriado · Tiradentes/u }),
        );
      });
      expect([span(), chosen()]).toEqual(['19 a 23 de abril', '2027-04-21']);
      expect(screen.queryByRole('dialog', { name: 'Escolher o dia' })).toBeNull();
    });
    it('chooses the days of an activity in the same months, a Sunday too', async () => {
      inYear(CALENDAR);
      open('notas');
      await press('Nova atividade');
      const choose = (label: string) =>
        act(
          async () =>
            void fireEvent.click(
              screen.getByRole('button', { name: `Escolher no calendário: ${label}` }),
            ),
        );
      const month = (label: string) => within(screen.getByRole('dialog', { name: label }));
      const typed = () =>
        [...document.querySelectorAll<HTMLInputElement>('.ac-day input')].map(({ value }) => value);
      await choose('Início');
      fireEvent.click(month('Início').getByRole('button', { name: 'Próximo mês' }));
      await act(
        async () =>
          void fireEvent.click(
            month('Início').getByRole('button', { name: /^domingo, 18 de abril/u }),
          ),
      );
      expect(typed()).toEqual(['18', '04', '', '']);
      // The end is looked for from the beginning on.
      await choose('Fim');
      expect(month('Fim').getByRole('heading').textContent).toBe('Abril de 2027');
    });
    it('goes from month to month with the finger, and chooses nothing on the way', async () => {
      inYear(CALENDAR);
      open('semana');
      await press(/^8 a 13 de março/u);
      const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300);
      const title = () =>
        within(screen.getByRole('dialog', { name: 'Escolher o dia' })).getByRole('heading')
          .textContent;
      const slide = (x: number) => {
        const day = document.querySelectorAll('.ty-month:not([inert]) button')[9]!;
        const finger = {
          pointerId: 1,
          isPrimary: true,
          pointerType: 'touch',
          button: 0,
          clientY: 9,
        };
        fireEvent.pointerDown(day, { ...finger, clientX: 300 });
        fireEvent.pointerMove(day, { ...finger, clientX: 300 + x / 2 });
        fireEvent.pointerMove(day, { ...finger, clientX: 300 + x });
        fireEvent.pointerUp(day, { ...finger, clientX: 300 + x });
        fireEvent.click(day);
      };
      slide(-200);
      expect(title()).toBe('Abril de 2027');
      slide(200);
      slide(200);
      expect(title()).toBe('Fevereiro de 2027');
      slide(200);
      // Nothing is before January.
      slide(200);
      expect(title()).toBe('Janeiro de 2027');
      width.mockRestore();
    });
    it('has the year one press away, each day with its name, and opens the week of a day', async () => {
      inYear(CALENDAR);
      open('semana');
      await press('Calendário do ano');
      expect(location.hash).toBe('#calendario');
      expect(linesOf('Fevereiro')).toEqual(['8 Começa o 1º trimestre']);
      expect(linesOf('Março')).toEqual(['5 Caderno 6A, 8A, 9A', '13 Sábado letivo']);
      expect(linesOf('Abril')).toEqual([
        '10 Sábado letivo',
        '21 Tiradentes feriado',
        '22 Sem aula',
      ]);
      // A weekend breaks no row, and each month has its part of it.
      expect(linesOf('Junho')).toEqual(['28 a 30 Recesso junino recesso']);
      expect(linesOf('Julho')).toEqual(['1 a 5 Recesso junino recesso']);
      expect(
        within(screen.getByRole('list', { name: 'No ano' }))
          .getAllByRole('listitem')
          .map((item) => item.textContent),
      ).toEqual([
        '2 sábados letivos',
        '1 dia de feriado',
        '6 dias de recesso',
        '1 dia sem aula',
        '1 atividade sua',
      ]);
      await press('quarta-feira, 21 de abril: Feriado · Tiradentes');
      expect(location.hash).toBe('#semana');
      expect(span()).toBe('19 a 23 de abril');
      expect(document.querySelector('.tw-told')!.textContent).toBe(
        'quarta, 21 de abril Feriado · Tiradentes',
      );
      // Too far ahead to have anything booked.
      expect(screen.queryByText('Projetores e sala de vídeo')).toBeNull();
    });
    it('goes from day to day by the arrows, over the weekends without lessons', async () => {
      inYear(CALENDAR);
      open('calendario');
      const on = () => document.activeElement!.getAttribute('data-day');
      const arrow = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
      act(() => document.querySelector<HTMLElement>('[data-day="2027-04-09"]')!.focus());
      arrow('ArrowRight');
      expect(on()).toBe('2027-04-10');
      arrow('ArrowRight');
      expect(on()).toBe('2027-04-12');
      arrow('ArrowUp');
      expect(on()).toBe('2027-04-05');
      expect(document.querySelectorAll('[data-day][tabindex="0"]')).toHaveLength(1);
    });
    it('says so when the school has no calendar yet', () => {
      open('calendario');
      expect(screen.getByText('O calendário de 2027 ainda não foi cadastrado.')).toBeTruthy();
      expect(document.querySelectorAll('[data-month]')).toHaveLength(12);
    });
  });
  it('is booked by asking, once the teacher agrees with where it is', async () => {
    vi.useFakeTimers();
    try {
      open('hoje');
      const say = async (value: string) => {
        fireEvent.change(screen.getByLabelText('Peça ao portal'), { target: { value } });
        fireEvent.click(screen.getByLabelText('Enviar'));
        await act(async () => {
          await vi.advanceTimersByTimeAsync(2000);
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        });
      };
      const touch = async (name: string) => {
        fireEvent.click(screen.getByRole('button', { name }));
        await act(() => vi.advanceTimersByTimeAsync(0));
      };
      // Nothing is booked before the yes, and a no leaves it so.
      await say('reserve a sala de vídeo para o 9A');
      expect(
        screen.getByText(/^Sala de vídeo para o 9A, amanhã.*Posso reservar\?$/iu),
      ).toBeTruthy();
      expect(location.hash).toBe('#semana');
      expect(isBooked(/Sala de vídeo/u)).toBe('false');
      expect(sent.some(({ operation }) => operation === 'book')).toBe(false);
      await touch('Não');
      expect(screen.queryByText(/Posso reservar/u)).toBeNull();
      expect(isBooked(/Sala de vídeo/u)).toBe('false');
      // The other thing the school lends is a touch away, for the same lesson.
      await say('reserve a sala de vídeo para o 9A');
      await touch('Reservar Projetor 1');
      expect(screen.getByText(/^Reservado: Projetor 1 para o 9A, amanhã/iu)).toBeTruthy();
      expect(isBooked(/Projetor 1/u)).toBe('true');
      expect(isBooked(/Sala de vídeo/u)).toBe('false');
      // And it is agreed with in a few words.
      await say('reserve a sala de vídeo para o 9A');
      await say('pode reservar');
      expect(screen.getByText(/^Reservado: Sala de vídeo para o 9A, amanhã/iu)).toBeTruthy();
      expect(isBooked(/Sala de vídeo/u)).toBe('true');
      fireEvent.click(screen.getByRole('button', { name: 'Devolver' }));
      expect(isBooked(/Sala de vídeo/u)).toBe('false');
      fireEvent.click(book(/Sala de vídeo/u));
      await act(() => vi.advanceTimersByTimeAsync(0));
      expect(isBooked(/Sala de vídeo/u)).toBe('true');
      // "Cancela a reserva" says "reserva" too, and is the other way round.
      fireEvent.change(screen.getByLabelText('Peça ao portal'), {
        target: { value: 'cancela a reserva da sala de vídeo' },
      });
      fireEvent.click(screen.getByLabelText('Enviar'));
      await act(() => vi.advanceTimersByTimeAsync(2000));
      expect(screen.getByText(/^Devolvido: Sala de vídeo, 9A, amanhã/iu)).toBeTruthy();
      expect(isBooked(/Sala de vídeo/u)).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('what opens the first page', () => {
  it('has something on stage when what it was telling is no more, as with the absences read late', () => {
    const fact = (id: string) =>
      ({ id, look: 'escola', big: id, name: id, picture: null, children: null }) as const;
    const stage = (...facts: string[]) => (
      <Stage
        act={{ id: 'escola', scenes: [], facts: facts.map(fact) }}
        light="noite"
        chosen={false}
      >
        Boa noite
      </Stage>
    );
    const onStage = () =>
      [...document.querySelectorAll('.th-scene[data-state="in"] .th-big')].map(
        ({ textContent }) => textContent,
      );
    const { rerender } = render(stage('alunos', 'dias'));
    expect(onStage()).toEqual(['alunos']);
    rerender(stage('faltas'));
    expect(onStage()).toEqual(['faltas']);
    rerender(stage('dias', 'faltas'));
    expect(onStage()).toHaveLength(1);
  });
});

describe('the day', () => {
  it('sends a reminder written without internet, whatever page the teacher was on', async () => {
    const write = async (text: string) => {
      fireEvent.change(screen.getByLabelText('Anotar algo'), { target: { value: text } });
      await act(async () => {
        fireEvent.submit(screen.getByLabelText('Anotar algo').closest('form')!);
      });
    };
    offline();
    open('hoje');
    await write('Levar as provas do 6A');
    await screen.findByText(/ainda não foi guardado/u);
    await go('semana');
    answer.mockReset();
    sent.length = 0;
    await go('hoje');
    await vi.waitFor(() =>
      expect(sent).toMatchObject([
        { operation: 'reminders', reminders: [{ text: 'Levar as provas do 6A', done: false }] },
      ]),
    );
    await vi.waitFor(() => expect(screen.queryByText(/ainda não foi guardado/u)).toBeNull());
  });
});

describe('in a teacher’s place', () => {
  afterEach(() => history.replaceState(null, '', '/'));

  it('has the classes and not the teacher’s own notes', () => {
    history.replaceState(null, '', '/professores?professor=helena');
    open('hoje');
    expect(screen.getByText('Suas turmas')).toBeTruthy();
    expect(screen.queryByText('Meus lembretes')).toBeNull();
  });
});

describe('every page', () => {
  it.each(['hoje', 'sala', 'mapa', 'notas', 'semana', 'calendario'])(
    '%s opens and closes',
    async (page) => {
      open('hoje');
      await go(page);
      expect(document.querySelector(`.tr[data-page="${page}"]`)).toBeTruthy();
      expect(screen.getByLabelText('Peça ao portal')).toBeTruthy();
    },
  );
  it('only shows the map to who is not a godparent, and says who is', async () => {
    const [group, ...others] = invented().classes;
    const shown = (godparents: PortalClassV1['godparents']) => {
      cleanup();
      openSchool(invented({ classes: [{ ...group!, godparents }, ...others] }));
      open('mapa');
      return document.querySelector('.tr-caption')!;
    };
    onTestFinished(() => openSchool(invented()));
    const caption = shown([
      { oid: 'outra', name: 'MARCOS TAVARES' },
      { oid: 'mais-uma', name: 'LÍVIA DE NOGUEIRA' },
    ]);
    expect(caption.textContent).toBe(
      'Só quem é padrinho da turma muda os lugares: Marcos Tavares e Lívia de Nogueira.',
    );
    expect(screen.queryByRole('button', { name: 'Ordem alfabética' })).toBeNull();
    const seats = () =>
      [...document.querySelectorAll('.tm-seats button')].map((seat) =>
        seat.getAttribute('aria-label'),
      );
    const before = seats();
    const [first, second] = document.querySelectorAll('.tm-seats button[data-taken="true"]');
    // A touch on a student only tells where they sit.
    fireEvent.click(first!);
    const [place, name] = first!.getAttribute('aria-label')!.split(': ');
    expect(caption.textContent).toContain(name!.split(' ')[0]);
    expect(caption.textContent).toContain(place);
    fireEvent.click(second!);
    expect(seats()).toEqual(before);
    expect(sent).toEqual([]);
    expect(shown([]).textContent).toMatch(/ainda não tem padrinho/u);
  });
  it('has what a godparent changed meanwhile as soon as the map is opened, with no reload', async () => {
    open('hoje');
    school = invented();
    const [group] = school.classes;
    const last = group!.students.at(-1)!;
    Object.assign(group!, { seats: [last.id] });
    onTestFinished(() => {
      school = invented();
      openSchool(school);
    });
    const later = Date.now() + 70_000;
    vi.spyOn(Date, 'now').mockReturnValue(later);
    await go('mapa');
    vi.mocked(Date.now).mockRestore();
    const first = document.querySelector('.tm-seats button')!;
    await vi.waitFor(
      () => expect(first.getAttribute('aria-label')!.toUpperCase()).toContain(last.name),
      5000,
    );
  });
  /** One that anybody may take. */
  const emptyDesk = () =>
    document.querySelector('.tm-seats button[data-taken="false"][data-kept="false"]')!;
  it('puts the class back as the school has it when a change is refused', async () => {
    answer.mockReturnValueOnce({ state: 'refused', reason: 'not-godparent' });
    open('mapa');
    const labels = () =>
      [...document.querySelectorAll('.tm-seats button')].map((seat) =>
        seat.getAttribute('aria-label'),
      );
    const before = labels();
    fireEvent.click(document.querySelector('.tm-seats button[data-taken="true"]')!);
    fireEvent.click(emptyDesk());
    expect(labels()).not.toEqual(before);
    await vi.waitFor(() => expect(labels()).toEqual(before), 3000);
    expect(screen.getByText('Só o padrinho da turma muda os alunos de lugar.')).toBeTruthy();
  });
  it('seats the class as the teacher arranged it', async () => {
    open('mapa');
    const seats = () =>
      [...document.querySelectorAll('.tm-seats button')].map((seat) =>
        seat.getAttribute('aria-label'),
      );
    const first = document.querySelector('.tm-seats button[data-taken="true"]')!;
    const [before, empty] = [first, emptyDesk()].map((seat) => seat.getAttribute('aria-label')!);
    const other = seats().filter((label) => !/vazia$/u.test(label!))[1];
    fireEvent.click(first);
    fireEvent.click(emptyDesk());
    const nameIn = (label: string | null | undefined) => label!.split(': ')[1];
    expect(seats().find((label) => nameIn(label) === nameIn(before))).toContain(
      empty!.split(': ')[0],
    );
    await vi.waitFor(() => expect(sent.at(-1)).toMatchObject({ operation: 'seats' }), 3000);
    await go('sala');
    const placeOf = (name: string) =>
      document.querySelector<HTMLElement>(`.tr-students li:has(button[title="${name}"])`)!.style
        .left;
    expect(placeOf(nameIn(other)!)).not.toBe(placeOf(nameIn(before)!));
  });
});
