import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RelationalCouncilStudentV3 } from '../../../shared/gradebook-contracts/council/relational-council-v3';
import { StudentDeckV3 } from '../../../src/features/gradebook/council/council-deck-v3';

// What the room revealed colouring the cards behind before the Conselho's record has it.
const student = (id: number): RelationalCouncilStudentV3 => ({
  id,
  name: `ALUNO EXEMPLO ${id}`,
  eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
  decision: null,
  votes: null,
  components: [],
});
let queue = [student(1), student(2), student(3)];
let host: HTMLDivElement;
let root: Root;
const draw = (position: number, liveOutcomes: ReadonlyMap<number, 'approved' | 'rejected'>) =>
  act(async () =>
    root.render(
      createElement(StudentDeckV3, {
        queue,
        position,
        year: 2026,
        className: '6A',
        classKey: '2026:3',
        loading: false,
        liveOutcomes,
        onSelect: () => undefined,
      }),
    ),
  );
/** The cards fanned out behind the one on top, by side, white or in their colour. */
const behind = () =>
  [...host.querySelectorAll<HTMLElement>('.council-deck__behind')].map(
    (card) => `${card.dataset.side}:${card.dataset.outcome ?? 'white'}`,
  );

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 })),
  );
  queue = [student(1), student(2), student(3)];
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe('Conselho pile of cards', () => {
  it('keeps the colour the room revealed on the card that goes to the pile at the left', async () => {
    await draw(0, new Map([[1, 'approved']]));
    expect(host.querySelector('.council-card')?.getAttribute('data-outcome')).toBe('approved');
    expect(behind()).toEqual(['after:white']);
    // On to 2 before the record arrives: 1 goes to the pile at the left, 2 rises from the right.
    await draw(1, new Map([[1, 'approved']]));
    const leaving = host.querySelector<HTMLElement>('.council-deck__slot[data-leave]')!;
    expect(leaving.dataset.leave).toBe('next');
    expect(leaving.querySelector('.council-card')?.getAttribute('data-outcome')).toBe('approved');
    expect(host.querySelector<HTMLElement>('.council-deck__slot[data-step]')?.dataset.step).toBe(
      'next',
    );
    // Green at the left though nothing is recorded yet.
    expect(behind()).toEqual(['before:approved', 'after:white']);
    // jsdom has no AnimationEvent, so React may listen under the prefixed name: send both.
    await act(async () => {
      for (const name of ['animationend', 'webkitAnimationEnd'])
        leaving.dispatchEvent(new Event(name, { bubbles: true }));
    });
    expect(host.querySelector('[data-leave]')).toBeNull();
    // Back up the queue: 2 goes to the pile at the right.
    await draw(0, new Map([[1, 'approved']]));
    expect(host.querySelector<HTMLElement>('.council-deck__slot[data-leave]')?.dataset.leave).toBe(
      'previous',
    );
  });

  it('gives way to the record once it says otherwise (a write refused, a reason)', async () => {
    queue = [student(1), { ...student(2), decision: { code: 3 } }, student(3)];
    // The room revealed 2 approved, but the Conselho recorded it rejected for absence.
    await draw(0, new Map([[2, 'approved']]));
    expect(behind()).toEqual(['after:rejected']);
  });

  it('drops the colour once a grade that arrived fails the student, no longer voted on', async () => {
    const eligibility = {
      eligible: false,
      code: 'previous-council',
      failedComponentCount: 1,
    } as const;
    queue = [{ ...student(1), eligibility }, { ...student(2), eligibility }, student(3)];
    await draw(
      0,
      new Map([
        [1, 'approved'],
        [2, 'approved'],
      ]),
    );
    expect(host.querySelector('.council-card')?.hasAttribute('data-outcome')).toBe(false);
    expect(behind()).toEqual(['after:white']);
  });
});
