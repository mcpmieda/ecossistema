import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RelationalCouncilStudentV3 } from '../../../shared/gradebook-contracts/council/relational-council-v3';
import { StudentDeckV3 } from '../../../src/features/gradebook/council/council-deck-v3';
import { pileBehindV1 } from '../../../src/features/gradebook/shared/card-pile-v1';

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
/** The cards fanned out behind the one on top, nearest first, by side, pale yellow (undecided) or
 * in their colour. */
const behind = () =>
  [...host.querySelectorAll<HTMLElement>('.council-deck__behind')].map(
    (card) => `${card.dataset.side}:${card.dataset.outcome ?? 'yellow'}`,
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
    expect(behind()).toEqual(['after:yellow', 'after:yellow']);
    // On to 2 before the record arrives: 1 goes to the pile at the left, 2 rises from the right.
    await draw(1, new Map([[1, 'approved']]));
    const leaving = host.querySelector<HTMLElement>('.council-deck__slot[data-leave]')!;
    expect(leaving.dataset.leave).toBe('next');
    expect(leaving.querySelector('.council-card')?.getAttribute('data-outcome')).toBe('approved');
    expect(host.querySelector<HTMLElement>('.council-deck__slot[data-step]')?.dataset.step).toBe(
      'next',
    );
    // Green at the left though nothing is recorded yet.
    expect(behind()).toEqual(['before:approved', 'after:yellow']);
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
    expect(behind()).toEqual(['after:rejected', 'after:yellow']);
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
    expect(behind()).toEqual(['after:yellow', 'after:yellow']);
  });

  it('shows up to four cards behind, two to a side, one side taking the place the other lacks', () => {
    const ids = (pile: { before: { id: number }[]; after: { id: number }[] }) => ({
      before: pile.before.map((item) => item.id),
      after: pile.after.map((item) => item.id),
    });
    const seven = [1, 2, 3, 4, 5, 6, 7].map(student);
    expect(ids(pileBehindV1(seven, 3))).toEqual({ before: [3, 2], after: [5, 6] });
    expect(ids(pileBehindV1(seven, 0))).toEqual({ before: [], after: [2, 3, 4, 5] });
    expect(ids(pileBehindV1(seven, 6))).toEqual({ before: [6, 5, 4, 3], after: [] });
    expect(ids(pileBehindV1(seven, 5))).toEqual({ before: [5, 4, 3], after: [7] });
    expect(ids(pileBehindV1(seven.slice(0, 3), 1))).toEqual({ before: [1], after: [3] });
    expect(ids(pileBehindV1(seven.slice(0, 1), 0))).toEqual({ before: [], after: [] });
  });

  it('moves the cards that stay to their new place and shows in only the one that comes', async () => {
    queue = [1, 2, 3, 4, 5, 6, 7].map(student);
    await draw(2, new Map([[2, 'rejected']]));
    expect(behind()).toEqual(['before:rejected', 'after:yellow', 'before:yellow', 'after:yellow']);
    const depthOf = () =>
      [...host.querySelectorAll<HTMLElement>('.council-deck__behind')].map(
        (card) => `${card.dataset.side}${card.style.getPropertyValue('--d')}`,
      );
    expect(depthOf()).toEqual(['before1', 'after1', 'before2', 'after2']);
    // On to 4: 3 lands at the left, 2 goes one place further, 5 comes nearer and 6 comes in.
    await draw(3, new Map([[2, 'rejected']]));
    const cards = [...host.querySelectorAll<HTMLElement>('.council-deck__behind')];
    expect(
      cards.map((card) => `${card.dataset.side}${card.style.getPropertyValue('--d')}`),
    ).toEqual(['before1', 'after1', 'before2', 'after2']);
    expect(
      cards.filter((card) => card.dataset.new !== undefined).map((card) => card.dataset.side),
    ).toEqual(['before', 'after']);
    expect(behind()).toEqual(['before:yellow', 'after:yellow', 'before:rejected', 'after:yellow']);
  });
});
