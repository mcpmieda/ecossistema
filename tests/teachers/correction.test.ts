import './invented-school';
import { describe, expect, it } from 'vitest';
import { movedLine, savedAfter, stillIn, type Saved } from '../../src/teachers/home/correction';
import type { Mark, Student } from '../../src/teachers/school';

describe('a grade that was just saved, put right', () => {
  const student = (id: string, mark: Mark) =>
    ({ id, marks: mark === null ? {} : { prova: mark } }) as unknown as Student;
  const saving = (marks: [string, Mark][], undone?: [string, Mark][]) => ({
    group: '1',
    part: 'prova',
    marks: new Map(marks),
    wrong: new Map(),
    doubts: [],
    found: new Map(),
    from: 0,
    last: marks.map(([id]) => id),
    ...(undone && { undone: new Map(undone) }),
  });
  const seen = ({ marks, before }: Saved) =>
    [...marks].map(([id, mark]) => `${id}: ${before.get(id)} → ${mark}`);
  it('knows what was there before the first time it was saved', () => {
    const first = savedAfter(null, saving([['a', 8]]), [student('a', 6)], 0);
    expect(seen(first)).toEqual(['a: 6 → 8']);
    const again = savedAfter(
      first,
      saving([
        ['a', 9],
        ['b', 5],
      ]),
      [student('a', 8), student('b', null)],
      1,
    );
    expect(seen(again)).toEqual(['a: 6 → 9', 'b: null → 5']);
    // Typed over by hand in between, it is that one.
    const typed = savedAfter(first, saving([['a', 9]]), [student('a', 7)], 1);
    expect(seen(typed)).toEqual(['a: 7 → 9']);
    // Who had it by mistake is there no more.
    const right = savedAfter(
      first,
      saving(
        [
          ['a', 6],
          ['b', 8],
        ],
        [['a', 6]],
      ),
      [student('a', 8), student('b', null)],
      1,
    );
    expect(seen(right)).toEqual(['b: null → 8']);
    const other = savedAfter(first, { ...saving([['a', 9]]), part: 'outra' }, [student('a', 8)], 1);
    expect([...other.marks.keys()]).toEqual(['a']);
  });
  it('is only of the ones still there as they were saved', () => {
    const saved = savedAfter(
      null,
      saving([
        ['a', 8],
        ['b', 5],
      ]),
      [student('a', 6), student('b', null)],
      0,
    );
    expect(seen(stillIn(saved, [student('a', 8), student('b', null)])!)).toEqual(['a: 6 → 8']);
    expect(stillIn(saved, [student('a', 6), student('b', null)])).toBeNull();
  });
  it.each([
    [7, null, { mark: 7, held: null }, 'Tiro o 7,0 de Davi e ponho em Camila?'],
    [7, 6.5, { mark: 7, held: null }, 'Tiro o 7,0 de Davi, que volta a 6,5, e ponho em Camila?'],
    [7, null, { mark: 9, held: 5 }, 'Tiro o 7,0 de Davi e ponho o 9,0 em Camila, no lugar do 5,0?'],
    ['NF', 'NF', undefined, 'Tiro o “não fez” de Davi, que volta a “não fez”?'],
  ] as const)('says what the yes does: %s, %s', (held, mark, to, line) =>
    expect(movedLine({ who: 'Davi', mark, held }, to && { who: 'Camila', ...to })).toBe(line),
  );
});
