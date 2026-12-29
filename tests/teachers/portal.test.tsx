// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  ClassHistoryV1,
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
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

/** The browser's own listening, which the test speaks through. */
const ears = {
  onresult: (_event: object) => undefined,
  onend: () => undefined,
  start: () => undefined,
  stop: () => ears.onend(),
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
/** What was changed in the 6A, from the newest. */
const HISTORY = ((): ClassHistoryV1 => {
  const helena = { name: 'Helena Duarte', as: 'self' as const };
  const office = { name: 'Secretaria Inventada', as: 'office' as const };
  const breno = { kind: 'mark', term: 1, student: '1026', name: 'BRENO FIGUEIRA LIMA' } as const;
  const prova = { ...breno, part: '111', partName: 'Prova' };
  const caderno = { name: 'Caderno', max: 5, from: '2027-03-01', to: '2027-03-05' };
  return [
    { id: 't2', at: '2027-03-10T12:30:00Z', by: helena, term: null, kind: 'seats' },
    { id: 't1', at: '2027-03-10T12:29:00Z', by: helena, term: null, kind: 'seats' },
    { ...prova, id: 'n3', at: '2027-03-10T12:20:00Z', by: office, before: 6, after: 7.5 },
    { ...prova, id: 'n2', at: '2027-03-09T13:00:00Z', by: helena, before: null, after: 6 },
    {
      ...{ id: 't0', at: '2027-03-01T12:00:00Z', by: helena, term: 1, kind: 'activity' },
      ...{ before: { ...caderno, max: 4 }, after: caderno },
    },
    {
      ...{ ...breno, id: 'n1', at: '2027-03-01T11:00:00Z', by: helena },
      ...{ part: '114', partName: 'Caderno', before: 3, after: 4 },
    },
    // Of another trimester.
    { ...prova, id: 'n0', at: '2027-02-10T12:00:00Z', by: helena, term: 2, before: null, after: 1 },
  ];
})();
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') {
    if (url.includes('historico')) return Response.json(HISTORY);
    return Response.json(url.includes('faltas') ? absences : invented());
  }
  const change = JSON.parse(String(options.body)) as TeachersPortalChangeV1;
  sent.push(change);
  return Response.json(answer(change));
});

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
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
const open = (page: string) => {
  location.hash = page;
  render(<Portal now={NOW} onLeave={() => undefined} />);
};
const go = async (page: string) => {
  await act(async () => {
    location.hash = page;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};
beforeEach(() => {
  location.hash = '';
  localStorage.clear();
  sent.length = 0;
});
afterEach(cleanup);

const [CADERNO, PROVA, SIMULADO] = ['114', '111', '112'] as const;
const field = (name: string, column: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-mark-column="${column}"]`)]
    .find((cell) => within(cell).queryByLabelText(`Nota de ${name}`))!
    .querySelector('input')!;

describe('the robot’s field', () => {
  const ask = async (text: string) => {
    fireEvent.change(screen.getByLabelText('Peça ao portal'), { target: { value: text } });
    await act(async () => {
      fireEvent.click(screen.getByLabelText('Enviar'));
    });
  };
  it('is on every page, the school’s too', async () => {
    open('hoje');
    for (const page of ['sala', 'mapa', 'notas', 'semana', 'escola']) {
      await go(page);
      expect(screen.getByLabelText('Peça ao portal')).toBeTruthy();
    }
  });
  const hold = async () => {
    const microphone = await screen.findByLabelText('Segure para falar');
    await act(async () => {
      fireEvent.pointerDown(microphone, { button: 0 });
    });
  };
  const say = (transcript: string) =>
    act(async () =>
      ears.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript } }] }),
    );
  it('listens while the microphone is held, through a pause, and sends when it is let go', async () => {
    open('notas');
    await hold();
    await say('abrir');
    // The browser stops at a silence, but the finger is still there.
    await act(async () => ears.onend());
    await say('a semana');
    await act(async () => fireEvent.pointerUp(screen.getByLabelText('Solte para enviar')));
    await vi.waitFor(() => expect(location.hash).toBe('#semana'), 3000);
  });
  it('sends nothing when the microphone is dragged to the left', async () => {
    open('notas');
    await hold();
    await say('abrir a semana');
    const microphone = screen.getByLabelText('Solte para enviar');
    await act(async () =>
      fireEvent(microphone, new MouseEvent('pointermove', { bubbles: true, clientX: -200 })),
    );
    expect(screen.getByText(/Áudio cancelado/u)).toBeTruthy();
    expect(screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal').value).toBe('');
    expect(location.hash).toBe('#notas');
  });
  const drag = (clientX: number, clientY: number) =>
    act(async () => {
      fireEvent(
        screen.getByLabelText('Solte para enviar'),
        new MouseEvent('pointermove', { bubbles: true, clientX, clientY }),
      );
    });
  it('goes on listening by itself when the microphone is dragged up, until it is sent', async () => {
    open('notas');
    await hold();
    await drag(0, -200);
    await say('abrir a semana');
    expect(location.hash).toBe('#notas');
    await act(async () => {
      fireEvent.click(screen.getByLabelText('Enviar o áudio'));
    });
    await vi.waitFor(() => expect(location.hash).toBe('#semana'), 3000);
  });
  it('sends by itself what was said when the thirty seconds are over', async () => {
    open('notas');
    const microphone = await screen.findByLabelText('Segure para falar');
    vi.useFakeTimers();
    try {
      await act(async () => {
        fireEvent.pointerDown(microphone, { button: 0 });
      });
      expect(document.querySelector('.ta-hearing strong')!.textContent).toBe('30');
      await say('abrir a semana');
      await act(() => vi.advanceTimersByTimeAsync(29_000));
      expect(document.querySelector('.ta-hearing strong')!.textContent).toBe('1');
      expect(location.hash).toBe('#notas');
      await act(() => vi.advanceTimersByTimeAsync(3000));
      expect(location.hash).toBe('#semana');
    } finally {
      vi.useRealTimers();
    }
  });
  it('keeps an answer until it is closed, and gives a notice its time', async () => {
    open('notas');
    fireEvent.click(screen.getByLabelText(/^Robô da turma/u));
    expect(document.querySelector('.ta .th-time')).toBeTruthy();

    await ask('qual a média?');
    expect(await screen.findByText(/^Não entendi/u)).toBeTruthy();
    expect(document.querySelector('.ta .th-time')).toBeNull();
    // What was typed is still there, to be put right.
    expect(screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal').value).toBe(
      'qual a média?',
    );
    fireEvent.click(screen.getByLabelText('Fechar'));
    expect(screen.queryByText(/^Não entendi/u)).toBeNull();
  });

  describe('with grades that were said', () => {
    const waiting = () => document.querySelector('.ta-answer strong')?.textContent;
    const press = (name: string) =>
      act(async () => void fireEvent.click(screen.getByRole('button', { name })));
    const say = async (text: string, now: string) => {
      await ask(text);
      await vi.waitFor(() => expect(waiting()).toBe(now));
    };

    it('takes none of a request while one of its students is not in the class', async () => {
      open('notas');
      await ask('na prova o 26 tirou 8 e o 45 tirou 7');
      expect(await screen.findByText(/não tem o número 45, então não lancei nada/u)).toBeTruthy();
      expect(document.querySelector('.tr-field[data-waiting]')).toBeNull();
    });
    it('never puts them in the open class when another one was named', async () => {
      open('notas');
      await ask('7B: o 26 tirou 8');
      expect(await screen.findByText(/7B não é uma turma sua/u)).toBeTruthy();
      expect(document.querySelector('.tr-field[data-waiting]')).toBeNull();
    });
    it('waits with them, whatever else happens, until the teacher says yes', async () => {
      open('notas');
      await say('na prova o 26 tirou 8 e o 27 tirou 7', '2 notas do 6A');
      // Another page, a request that is not understood and its closing, and the Esc key.
      await go('semana');
      expect(waiting()).toBe('2 notas do 6A');
      await ask('não, o 28 tirou');
      fireEvent.click(await screen.findByLabelText('Fechar'));
      fireEvent.keyDown(screen.getByLabelText('Peça ao portal'), { key: 'Escape' });
      expect(waiting()).toBe('2 notas do 6A');
      await go('notas');
      // "Não" with a grade is one more grade, and not a no.
      await say('o 28 tirou 5', '3 notas do 6A');
      // The page closes and opens again.
      cleanup();
      open('notas');
      expect(waiting()).toBe('3 notas do 6A');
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
    it('does not mix them with those of another assessment', async () => {
      open('notas');
      await say('na prova o 26 tirou 8', '1 nota do 6A');
      await ask('simulado: o 27 tirou 4');
      expect(await screen.findByText(/grave ou descarte as notas de Prova do 6A/u)).toBeTruthy();
      fireEvent.click(screen.getByLabelText('Fechar'));
      expect(waiting()).toBe('1 nota do 6A');
    });
    it('asks who each name of more than one student is, one after the other', async () => {
      open('notas');
      await ask('na prova o Breno tirou 8 e o Davi 7');
      expect(await screen.findByText('Qual Breno tirou 8,0?')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Breno Figueira Lima/u }));
      expect(await screen.findByText('Qual Davi tirou 7,0?')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Davi Figueira Lima/u }));
      expect(waiting()).toBe('2 notas do 6A');
      expect(
        [...document.querySelectorAll('.tr-field[data-waiting]')].map(
          (cell) => cell.closest('tr')!.querySelector('th')!.textContent,
        ),
      ).toEqual(['BLBreno Figueira Lima', 'DLDavi Figueira Lima']);
    });
    it('obeys the school when it does not want grades by the robot', async () => {
      const { SCHOOL } = await import('../../src/teachers/school');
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

describe('the grades', () => {
  /** The last three of the class have no Prova yet. */
  const LATE = 'Breno Figueira Lima';
  const type = (name: string, column: string, value: string) => {
    fireEvent.focus(field(name, column));
    fireEvent.change(field(name, column), { target: { value } });
  };
  const leave = (name: string, column: string) =>
    act(async () => void fireEvent.blur(field(name, column)));
  const levelOf = (name: string, column: string) =>
    field(name, column).closest<HTMLElement>('.tr-field')!.dataset.level;

  it('has the whole class in one look, numbered as in the call', () => {
    open('notas');
    const lines = [...document.querySelectorAll('.ts-half tbody tr')];
    expect(lines).toHaveLength(28);
    expect(document.querySelectorAll('.ts-half')).toHaveLength(2);
    expect(lines.map((line) => line.firstElementChild!.textContent)).toEqual(
      Array.from({ length: 28 }, (_, index) => String(index + 1)),
    );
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
      ...{ operation: 'marks', id: '1' },
      marks: [{ part: PROVA, student: '1026', from: null, to: 2 }],
    });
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
          ...{ part: PROVA, student: '1026', now: 6.5 },
          by: { name: 'Secretaria Inventada', as: 'office', at: '2027-03-10T11:40:00Z' },
        },
      ],
    });
    open('notas');
    type(LATE, PROVA, '7');
    await leave(LATE, PROVA);
    const told = await screen.findByRole('alert', {}, { timeout: 3000 });
    expect(told.textContent).toMatch(/1 nota que você digitou não entrou/u);
    expect(told.textContent).toMatch(/6A · Breno Figueira Lima · Prova/u);
    expect(told.textContent).toMatch(/A secretaria \(Secretaria Inventada\) lançou 6,5/u);
    expect(field(LATE, PROVA).value).toBe('6,5');
    // Going back does not go over what somebody else typed.
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Usar a minha, 7,0' }));
    expect(field(LATE, PROVA).value).toBe('7,0');
    await vi.waitFor(() => expect(sent).toHaveLength(2), 3000);
    expect(sent[1]).toMatchObject({ marks: [{ student: '1026', from: 6.5, to: 7 }] });
    expect(screen.queryByRole('alert')).toBeNull();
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
  it('keeps the numbers of the call when only some are shown', () => {
    open('notas');
    fireEvent.click(screen.getByRole('row', { name: /Abaixo de 60%/u }));
    const lines = [...document.querySelectorAll<HTMLElement>('.ts-half tbody tr')];
    // Who had 3 in the Prova, and who did not do the Caderno.
    expect(lines.map((line) => Number(line.firstElementChild!.textContent))).toEqual([
      1, 4, 5, 9, 11, 13, 17, 18, 21, 25,
    ]);
    for (const line of lines) expect(line.dataset.tone).toBe('below');
  });
  it('shows the absences of the month when they come', async () => {
    open('notas');
    expect(await screen.findAllByTitle('Faltas no mês')).toHaveLength(2);
    const line = field('Elisa Barreto Prado', PROVA).closest('tr')!;
    expect(line.lastElementChild!.textContent).toBe('6');
  });
  it('opens a student beside the sheet', () => {
    open('notas');
    const button = document.querySelector<HTMLElement>('.ts-half tbody th button')!;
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
  const lines = () =>
    [...document.querySelectorAll('.tl-list li')].map((line) =>
      [...line.querySelectorAll('strong, p > span, small, s, b')]
        .map((piece) => piece.textContent)
        .join(' | '),
    );
  const press = (name: string | RegExp) =>
    act(async () => void fireEvent.click(screen.getByRole('button', { name })));

  it('has everything of the class in the trimester, by day, and who was signed in', async () => {
    open('notas');
    await press('Histórico da turma');
    await screen.findByText('Histórico do 6A');
    await vi.waitFor(() =>
      expect(lines()).toEqual([
        expect.stringMatching(/^Mapa de Sala \| Mudou quem senta .* Helena Duarte$/u),
        expect.stringMatching(
          /^Breno Figueira Lima \| Prova, .* Secretaria \(Secretaria Inventada\) \| 6,0 \| 7,5$/u,
        ),
        expect.stringMatching(
          /^Breno Figueira Lima \| Prova, .* Helena Duarte \| sem nota \| 6,0$/u,
        ),
        expect.stringMatching(/^Caderno \| Valor: 4,0 → 5,0\. \| .* Helena Duarte$/u),
        expect.stringMatching(/^Breno Figueira Lima \| Caderno, .* \| 3,0 \| 4,0$/u),
      ]),
    );
    expect([...document.querySelectorAll('.tl h3')].map((day) => day.textContent)).toEqual([
      ...['Hoje', 'Ontem', '1 de março'],
    ]);
    // One line leads to every version of that grade alone.
    await act(async () => void fireEvent.click(document.querySelectorAll('.tl-list button')[1]!));
    expect(lines()).toHaveLength(2);
    expect(lines()[0]).toMatch(
      /^Secretaria \(Secretaria Inventada\) \| Hoje, .*Agora \| 6,0 \| 7,5$/u,
    );
    expect(lines()[1]).toMatch(/^Helena Duarte \| Ontem, .* \| sem nota \| 6,0$/u);
    await press('Ver a turma toda');
    expect(lines()).toHaveLength(5);
  });
  it('opens the versions of a grade from the student’s own page', async () => {
    open('notas');
    fireEvent.click(
      field('Breno Figueira Lima', CADERNO).closest('tr')!.querySelector('th button')!,
    );
    await press('Versões da nota de Caderno');
    await vi.waitFor(() => expect(lines()).toHaveLength(1));
    expect(lines()[0]).toMatch(/3,0 \| 4,0$/u);
  });
  it('sends what was just typed before it is read', async () => {
    open('notas');
    fireEvent.change(field('Breno Figueira Lima', PROVA), { target: { value: '7' } });
    await press('Histórico da turma');
    await vi.waitFor(() => expect(lines()).toHaveLength(5));
    expect(sent).toHaveLength(1);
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
    fireEvent.click(screen.getByRole('button', { name: /8A.*quarta, 10:15/u }));
    expect((book(/Projetor 1/u) as HTMLButtonElement).disabled).toBe(true);
    expect(book(/Projetor 1/u).textContent).toContain('Marcos');
  });
  it('is booked by asking, and shows where', async () => {
    vi.useFakeTimers();
    try {
      open('hoje');
      fireEvent.change(screen.getByLabelText('Peça ao portal'), {
        target: { value: 'reserve a sala de vídeo para o 9A' },
      });
      fireEvent.click(screen.getByLabelText('Enviar'));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2000);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(screen.getByText(/Reservado: Sala de vídeo para o 9A, amanhã/iu)).toBeTruthy();
      expect(location.hash).toBe('#semana');
      expect(isBooked(/Sala de vídeo/u)).toBe('true');
      fireEvent.click(screen.getByRole('button', { name: 'Devolver' }));
      expect(isBooked(/Sala de vídeo/u)).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('every page', () => {
  it.each(['hoje', 'sala', 'mapa', 'notas', 'semana'])('%s opens and closes', async (page) => {
    open('hoje');
    await go(page);
    expect(document.querySelector(`.tr[data-page="${page}"]`)).toBeTruthy();
    expect(screen.getByLabelText('Peça ao portal')).toBeTruthy();
  });
  it('seats the class as the teacher arranged it', async () => {
    open('mapa');
    const seats = () =>
      [...document.querySelectorAll('.tm-seats button')].map((seat) =>
        seat.getAttribute('aria-label'),
      );
    const [first, second] = document.querySelectorAll('.tm-seats button[data-taken="true"]');
    const [before, other] = [first, second].map((seat) => seat!.getAttribute('aria-label')!);
    fireEvent.click(first!);
    fireEvent.click(second!);
    const nameIn = (label: string | null | undefined) => label!.split(': ')[1];
    expect(seats().find((label) => nameIn(label) === nameIn(other))).toContain(
      before!.split(': ')[0],
    );
    await vi.waitFor(() => expect(sent.at(-1)).toMatchObject({ operation: 'seats' }), 3000);
    await go('sala');
    const placeOf = (name: string) =>
      document.querySelector<HTMLElement>(`.tr-students li:has(button[title="${name}"])`)!.style
        .left;
    expect(placeOf(nameIn(other)!)).not.toBe(placeOf(nameIn(before)!));
  });
});
