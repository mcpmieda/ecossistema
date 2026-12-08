// @vitest-environment jsdom
// Cenário: a pilha de cartões (Centro e celular). Ordem e limite das bordas, a cor do resultado
// mostrado na sala (nenhuma antes, verde ou vermelha depois), o cartão decidido que vai para o fundo
// da pilha, a troca de turma (a pilha sai, o esqueleto entra, a nova pilha entra), sem movimento
// para quem pede menos movimento, e no celular a pilha de cada turma com o que ele viu decidido.
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PhoneAppV1 } from '../../src/council-live/phone/phone-app-v1';
import {
  pileEdgesV3,
  StudentDeckV3,
  type LiveOutcomeV3,
} from '../../src/features/gradebook/council/council-deck-v3';
import type { CouncilLiveSeatV1 } from '../../shared/gradebook-contracts/council/council-live-v1';
import type { RelationalCouncilStudentV3 } from '../../shared/gradebook-contracts/council/relational-council-v3';

const YEAR = 2026;
let reduced = false;

const student = (id: number, code?: 1 | 2): RelationalCouncilStudentV3 => ({
  id,
  name: `ALUNO SINTETICO ${id}`,
  eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
  decision: code ? { code } : null,
  votes: null,
  components: [],
});
const edges = (queue: RelationalCouncilStudentV3[], position: number) =>
  pileEdgesV3(queue, position).map((edge) => `${edge.id}${edge.outcome?.[0] ?? 'w'}`);

beforeEach(() => {
  reduced = false;
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: reduced && media.includes('reduce'),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  // Photos and details: nothing there.
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 })),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, 'visibilityState');
});

describe('pileEdgesV3', () => {
  it('goes round the queue: two white cards nearest, then the decided ones, the last decided deepest', () => {
    const queue = [student(1), student(2, 1), student(3), student(4), student(5), student(6, 2)];
    // On top: 3. Behind it, in round order: 4, 5, 6r, 1, 2a → white 4 and 5 (1 is a third white,
    // left out), then 6r and 2a.
    expect(edges(queue, 2)).toEqual(['4w', '5w', '6r', '2a']);
    // On top: the first; nothing before it.
    expect(edges(queue, 0)).toEqual(['3w', '4w', '2a', '6r']);
  });

  it('caps the pile at eight with two white (six decided) and at eight decided without white', () => {
    const decided = Array.from({ length: 10 }, (_, index) => student(index + 1, 1));
    expect(edges([...decided, student(11), student(12), student(13)], 10)).toEqual([
      '12w',
      '13w',
      '5a',
      '6a',
      '7a',
      '8a',
      '9a',
      '10a',
    ]);
    expect(edges([...decided, student(11)], 10)).toHaveLength(8);
  });

  it('colours the card on top with what the caller says (the room result before the database)', () => {
    const queue = [student(1), student(2)];
    const live = pileEdgesV3(queue, 1, (item) => (item.id === 1 ? 'rejected' : undefined));
    expect(live).toEqual([{ id: 1, outcome: 'rejected' }]);
  });
});

/** The Centro's pile, as the page renders it. */
function centro() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  let root: Root | null = createRoot(host);
  const draw = async (props: {
    queue: RelationalCouncilStudentV3[];
    position: number;
    classKey?: string;
    loading?: boolean;
    liveOutcome?: LiveOutcomeV3;
  }) =>
    act(async () =>
      root!.render(
        createElement(StudentDeckV3, {
          year: YEAR,
          className: '6A',
          classKey: `${YEAR}:3`,
          loading: false,
          onSelect: () => undefined,
          ...props,
        }),
      ),
    );
  const piles = () => [...host.querySelectorAll<HTMLElement>('.council-pile')];
  const onScreen = () => host.querySelector('.council-pile:not([data-motion="leave"])')!;
  const top = () =>
    onScreen().querySelector<HTMLElement>('.council-deck__slot:not([data-leave]) .council-card');
  const unmount = async () => {
    await act(async () => root?.unmount());
    root = null;
    host.remove();
  };
  return { host, draw, piles, onScreen, top, unmount };
}

describe('Centro pile', () => {
  it('shows the card white before the result, green or red after it, and the database colour without a room', async () => {
    const screen1 = centro();
    const queue = [student(1, 1), student(2)];
    await screen1.draw({ queue, position: 0, liveOutcome: 'none' });
    // Recorded as approved before, but the room has not shown the result: white.
    expect(screen1.top()?.dataset.outcome).toBeUndefined();
    await screen1.draw({ queue, position: 0, liveOutcome: 'rejected' });
    expect(screen1.top()?.dataset.outcome).toBe('rejected');
    await screen1.draw({ queue, position: 0, liveOutcome: 'approved' });
    expect(screen1.top()?.dataset.outcome).toBe('approved');
    await screen1.draw({ queue, position: 0 });
    expect(screen1.top()?.dataset.outcome).toBe('approved');
    await screen1.unmount();
  });

  it('sends a revealed card to the back of the pile and a white one to the side', async () => {
    vi.useFakeTimers();
    const view = centro();
    const queue = [student(1), student(2), student(3), student(4, 2)];
    await view.draw({ queue, position: 0, liveOutcome: 'approved' });
    // The room showed 1 approved; the coordinator goes on to 2 before the database has it.
    await view.draw({ queue, position: 1, liveOutcome: 'none' });
    const leaving = view.onScreen().querySelector<HTMLElement>('.council-deck__slot[data-leave]')!;
    expect(leaving.dataset.leave).toBe('back');
    expect(leaving.querySelector<HTMLElement>('.council-card')?.dataset.outcome).toBe('approved');
    // Behind 2: 3 white, then 4r, then 1a, the deepest.
    expect(leaving.style.getPropertyValue('--to')).toBe('3');
    expect(view.top()?.closest<HTMLElement>('.council-deck__slot')?.dataset.step).toBe('back');
    // The database records 1 approved; once landed, its edge is the deepest, in green.
    const recorded = [student(1, 1), student(2), student(3), student(4, 2)];
    await view.draw({ queue: recorded, position: 1, liveOutcome: 'none' });
    await act(async () => vi.advanceTimersByTime(1000));
    expect(view.onScreen().querySelector('[data-leave]')).toBeNull();
    const behind = [...view.onScreen().querySelectorAll<HTMLElement>('.council-deck__edge')];
    // Drawn deepest first.
    expect(
      behind.map((edge) => [edge.style.getPropertyValue('--d'), edge.dataset.outcome]),
    ).toEqual([
      ['3', 'approved'],
      ['2', 'rejected'],
      ['1', undefined],
    ]);
    // A white card going on slides to the side.
    await view.draw({ queue: recorded, position: 2, liveOutcome: 'none' });
    expect(view.onScreen().querySelector<HTMLElement>('[data-leave]')?.dataset.leave).toBe('next');
    await view.unmount();
  });

  it('changes class: the pile leaves, the white card comes while read, then the new pile comes in', async () => {
    vi.useFakeTimers();
    const view = centro();
    const classA = [student(1, 1), student(2)];
    const classB = [student(7), student(8, 2)];
    await view.draw({ queue: classA, position: 1 });
    await view.draw({ queue: classA, position: 1, loading: true });
    expect(view.piles().map((pile) => [pile.dataset.motion, 'skeleton' in pile.dataset])).toEqual([
      ['enter', true],
      ['leave', false],
    ]);
    // The pile that leaves is class A's, staggered card by card from the top one.
    const out = view.piles()[1]!;
    expect(out.querySelector('[data-student-id="2"]')).not.toBeNull();
    expect(
      [...out.children].map((child) => (child as HTMLElement).style.getPropertyValue('--i')),
    ).toEqual(['1', '0']);
    await view.draw({ queue: classB, position: 0, classKey: `${YEAR}:4` });
    expect(view.piles().map((pile) => [pile.dataset.motion, 'skeleton' in pile.dataset])).toEqual([
      ['enter', false],
      ['leave', false],
      ['leave', true],
    ]);
    expect(view.top()?.dataset.studentId).toBe('7');
    await act(async () => vi.advanceTimersByTime(1000));
    expect(view.piles()).toHaveLength(1);
    expect(view.piles()[0]!.dataset.motion).toBeUndefined();
    await view.unmount();
  });

  it('moves nothing for whoever asks for less motion', async () => {
    reduced = true;
    const view = centro();
    const classA = [student(1), student(2)];
    await view.draw({ queue: classA, position: 0, liveOutcome: 'approved' });
    await view.draw({ queue: classA, position: 1, liveOutcome: 'none' });
    expect(view.host.querySelector('[data-leave], [data-step]')).toBeNull();
    await view.draw({ queue: classA, position: 1, loading: true });
    expect(view.piles().map((pile) => [pile.dataset.motion, 'skeleton' in pile.dataset])).toEqual([
      [undefined, true],
    ]);
    await view.draw({ queue: [student(7)], position: 0, classKey: `${YEAR}:4` });
    expect(view.piles()).toHaveLength(1);
    expect(view.piles()[0]!.dataset.motion).toBeUndefined();
    expect(view.top()?.dataset.studentId).toBe('7');
    await view.unmount();
  });
});

describe('Phone pile', () => {
  const card = (classId: number, studentId: number): NonNullable<CouncilLiveSeatV1['card']> => ({
    studentId,
    classId,
    year: YEAR,
    classLabel: classId === 3 ? '6A' : '6B',
    name: `ALUNO SINTETICO ${studentId}`,
    number: studentId,
    situation: 'EM CONSELHO',
    photo: null,
    components: [{ subject: 'MATEMATICA', mark: '4,5', below: true }],
    presence: '92,0%',
    absences: 16,
  });
  const base: CouncilLiveSeatV1 = {
    code: 'ABC234',
    revision: 1,
    phase: 'running',
    me: { name: 'Professora', role: 'teacher', look: 2, votes: true },
    card: card(3, 1),
    ballot: 'open',
    mine: null,
    voted: 3,
    voters: 3,
    year: YEAR,
    people: [{ name: 'Professora', role: 'teacher', look: 2, me: true }],
    result: { approve: 3, reject: 0 },
    tiebreak: null,
    tiebreakMine: false,
    cleared: [],
  };

  async function phone() {
    let seat = base;
    let asked = 0;
    vi.stubGlobal('scrollTo', () => undefined);
    vi.stubGlobal(
      'WebSocket',
      class {
        static readonly OPEN = 1;
        readyState = 0;
        send = vi.fn();
        close = vi.fn();
      },
    );
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        asked++;
        return Response.json({ state: 'ready', seat });
      }),
    );
    render(<PhoneAppV1 />);
    expect(await screen.findByText('ALUNO SINTETICO 1')).toBeTruthy();
    let revision = 1;
    const show = async (next: Partial<CouncilLiveSeatV1>, name: string) => {
      seat = { ...base, revision: ++revision, ...next };
      const before = asked;
      // Said again on each try: right after drawing the seat the page may not be listening yet.
      await waitFor(() => {
        document.dispatchEvent(new Event('visibilitychange'));
        expect(asked).toBeGreaterThan(before);
      });
      expect(await screen.findAllByText(name)).toBeTruthy();
    };
    const pile = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(`${selector} > .ph-deck__decided`)].map(
        (edge) => `${edge.style.getPropertyValue('--i')}${edge.dataset.outcome?.[0]}`,
      );
    return { show, pile };
  }
  const onTop = '.ph-stage > .ph-deck:not([data-leaving])';
  const leaving = '.ph-stage > .ph-deck[data-leaving]';

  it('keeps each class its own decided cards, and the pile of the class before leaves', async () => {
    const { show, pile } = await phone();
    await show({ card: card(3, 2), result: { approve: 0, reject: 3 } }, 'ALUNO SINTETICO 2');
    expect(pile(onTop)).toEqual(['1a']);
    await show({ card: card(3, 5), result: null, voted: 0 }, 'ALUNO SINTETICO 5');
    const colours = (selector: string) =>
      pile(selector)
        .map((edge) => edge.slice(1))
        .sort();
    expect(colours(onTop)).toEqual(['a', 'r']);
    await show({ card: card(4, 9), result: null, voted: 0 }, 'ALUNO SINTETICO 9');
    // Class B has nothing decided; class A's pile goes away to the left.
    expect(pile(onTop)).toEqual([]);
    expect(colours(leaving)).toEqual(['a', 'r']);
    await show({ card: card(3, 5), result: null, voted: 0 }, 'ALUNO SINTETICO 5');
    expect(colours(onTop)).toEqual(['a', 'r']);
  }, 15_000);

  it('puts the card just decided at the back of the pile, as the Centro does', async () => {
    // Student 1 approved, then student 2 rejected, then student 5 on top. On the Centro the last
    // decided (2) is the deepest edge (`pileEdgesV3`); the phone must stack them the same way.
    const { show, pile } = await phone();
    await show({ card: card(3, 2), result: { approve: 0, reject: 3 } }, 'ALUNO SINTETICO 2');
    await show({ card: card(3, 5), result: null, voted: 0 }, 'ALUNO SINTETICO 5');
    const centro = pileEdgesV3([student(1, 1), student(2, 2), student(5)], 2);
    expect(centro).toEqual([
      { id: 1, outcome: 'approved' },
      { id: 2, outcome: 'rejected' },
    ]);
    // Nearest first: approved (1) right under the top card, rejected (2) the deepest.
    expect(pile(onTop)).toEqual(['1a', '2r']);
  }, 15_000);

  it('changes class at once for whoever asks for less motion', async () => {
    reduced = true;
    const { show, pile } = await phone();
    await show({ card: card(4, 9), result: null, voted: 0 }, 'ALUNO SINTETICO 9');
    expect(document.querySelector(leaving)).toBeNull();
    expect(pile(onTop)).toEqual([]);
  }, 15_000);
});
