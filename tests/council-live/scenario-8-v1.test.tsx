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

  it('moves nothing for whoever asks for less motion', async () => {
    reduced = true;
    const view = centro();
    const classA = [student(1), student(2)];
    await view.draw({ queue: classA, position: 0, liveOutcome: 'approved' });
    await view.draw({ queue: classA, position: 1, liveOutcome: 'none' });
    expect(view.host.querySelector('[data-leave], [data-step]')).toBeNull();
    await view.draw({ queue: classA, position: 1, loading: true });
    expect(view.piles().map((pile) => [pile.dataset.motion, 'skeleton' in pile.dataset])).toEqual([
      [undefined, false],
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
    people: [{ name: 'Professora', role: 'teacher', look: 2, chair: 3, me: true }],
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
    /** The cards behind the one on top, by side: white (w), approved (a) or rejected (r). */
    const fan = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(`${selector} > .ph-deck__behind`)].map(
        (card) => `${card.dataset.side}:${card.dataset.outcome?.[0] ?? 'w'}`,
      );
    return { show, fan };
  }
  const onTop = '.ph-stage > .ph-deck:not([data-leaving])';
  const leaving = '.ph-stage > .ph-deck[data-leaving]';

  it('changes class at once for whoever asks for less motion', async () => {
    reduced = true;
    const { show, fan } = await phone();
    await show(
      { card: { ...card(4, 9), pile: { before: [], after: [null] } }, result: null, voted: 0 },
      'ALUNO SINTETICO 9',
    );
    expect(document.querySelector(leaving)).toBeNull();
    expect(fan(onTop)).toEqual(['after:w']);
  }, 15_000);
});
