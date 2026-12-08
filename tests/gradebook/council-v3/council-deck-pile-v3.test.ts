import { describe, expect, it } from 'vitest';
import type { RelationalCouncilStudentV3 } from '../../../shared/gradebook-contracts/council/relational-council-v3';
import { pileEdgesV3 } from '../../../src/features/gradebook/council/council-deck-v3';

const student = (id: number, code?: 1 | 2 | 4): RelationalCouncilStudentV3 => ({
  id,
  name: `ALUNO EXEMPLO ${id}`,
  eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
  decision: code ? { code } : null,
  votes: null,
  components: [],
});
const edges = (queue: RelationalCouncilStudentV3[], position: number) =>
  pileEdgesV3(queue, position).map((edge) => `${edge.id}${edge.outcome?.[0] ?? 'w'}`);

describe('Conselho pile of cards', () => {
  it('keeps at most two undecided cards behind the top one and the decided ones at the back', () => {
    // Ids 1–3 decided before the meeting, 4 on top, 5–7 still to decide.
    const queue = [student(1, 1), student(2, 2), student(3, 4), student(4)];
    queue.push(student(5), student(6), student(7));
    // The queue goes round: after the top card, the ones after it, then the ones before it.
    expect(edges(queue, 3)).toEqual(['5w', '6w', '1a', '2r', '3r']);
    // The card just decided and left behind is the deepest.
    queue[3] = student(4, 1);
    expect(edges(queue, 4)).toEqual(['6w', '7w', '1a', '2r', '3r', '4a']);
  });

  it('shows no more than eight cards, the last decided ones', () => {
    const queue = Array.from({ length: 12 }, (_, index) => student(index + 1, 2));
    queue.push(student(13));
    expect(edges(queue, 12)).toEqual(['5r', '6r', '7r', '8r', '9r', '10r', '11r', '12r']);
    expect(edges([student(1)], 0)).toEqual([]);
  });
});
