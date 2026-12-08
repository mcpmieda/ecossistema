import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RelationalCouncilStudentV3 } from '../../../shared/gradebook-contracts/council/relational-council-v3';
import { StudentDeckV3 } from '../../../src/features/gradebook/council/council-deck-v3';

// The order and the cap of the edges are in tests/council-live/scenario-8-v1.test.tsx; here, what
// the room revealed colouring the pile before the Conselho's record has it.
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
const edges = () =>
  [...host.querySelectorAll<HTMLElement>('.council-deck__edge')].map(
    (edge) => `${edge.style.getPropertyValue('--d')}:${edge.dataset.outcome ?? 'white'}`,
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
  it('keeps the colour the room revealed, and shows the edge as soon as the card lands', async () => {
    await draw(0, new Map([[1, 'approved']]));
    expect(host.querySelector('.council-card')?.getAttribute('data-outcome')).toBe('approved');
    // On to 2 before the record arrives: 1 goes to the back, its edge hidden until it lands.
    const revealed = new Map([[1, 'approved' as const]]);
    await draw(1, revealed);
    const leaving = host.querySelector<HTMLElement>('.council-deck__slot[data-leave="back"]')!;
    expect(leaving.style.getPropertyValue('--to')).toBe('2');
    expect(edges()).toEqual(['1:white']);
    // jsdom has no AnimationEvent, so React may listen under the prefixed name: send both.
    await act(async () => {
      for (const name of ['animationend', 'webkitAnimationEnd'])
        leaving.dispatchEvent(new Event(name, { bubbles: true }));
    });
    // Landed: the deepest edge, green, though nothing is recorded yet.
    expect(host.querySelector('[data-leave]')).toBeNull();
    expect(edges()).toEqual(['2:approved', '1:white']);
  });

  it('gives way to the record once it says otherwise (a write refused, a reason)', async () => {
    queue = [student(1), { ...student(2), decision: { code: 3 } }, student(3)];
    // The room revealed 2 approved, but the Conselho recorded it rejected for absence.
    await draw(0, new Map([[2, 'approved']]));
    expect(edges()).toEqual(['2:rejected', '1:white']);
  });
});
