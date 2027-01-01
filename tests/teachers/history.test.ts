// @vitest-environment jsdom
import { invented } from './invented-school';
import { afterEach, describe, expect, it } from 'vitest';
import type { ClassChangeV1, ClassHistoryV1 } from '../../shared/teachers/portal-v1';
import { blocksOf, versionsOf, type MarkChange } from '../../src/teachers/home/history-lines';
import { backTo, undoOf, type Here } from '../../src/teachers/home/history-undo';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

const HELENA = { name: 'Helena Duarte', as: 'self', oid: 'helena' } as const;
const MARCOS = { name: 'Marcos Tavares', as: 'teacher', oid: 'marcos' } as const;
let line = 0;
type Told<Change = ClassChangeV1> = Change extends ClassChangeV1
  ? Omit<Change, 'id' | 'at' | 'by' | 'term'>
  : never;
const change = (told: Told, at = '2027-03-10T12:00:00Z', by: ClassChangeV1['by'] = HELENA) =>
  ({ id: String((line += 1)), at, by, term: 1, ...told }) as ClassChangeV1;
const mark = (
  before: MarkChange['before'],
  after: MarkChange['after'],
  at?: string,
  part = '111',
) =>
  change(
    { kind: 'mark', student: '1001', name: 'Alana', part, partName: 'Prova', before, after },
    at,
  ) as MarkChange;
/** The 6A on the 1º trimestre; Alana has a 3 in the Prova and a 4 in the Caderno. */
const here = (): Here => {
  const [group] = SCHOOL.classes;
  return {
    group: group!,
    term: classTerm(SCHOOL.terms[0]!, group!.parts),
    valueAt: ({ part, student }) => {
      const found = group!.students.find(({ id }) => id === student);
      return found && (found.marks[part] ?? null);
    },
  };
};
const undo = (told: ClassChangeV1, history: ClassHistoryV1 = [told]) =>
  undoOf(told, here(), history);
afterEach(() => openSchool(invented()));

describe('what is told of a change', () => {
  it('has as one what one person typed in a grade in so little time', () => {
    const half = [
      mark(1, 10, '2027-03-10T12:00:03Z'),
      mark(null, 1, '2027-03-10T12:00:00Z'),
      mark(5, null, '2027-03-10T11:00:00Z'),
    ];
    expect(versionsOf(half)).toMatchObject([
      { before: null, after: 10 },
      { before: 5, after: null },
    ]);
  });
  it('has as one the places somebody changed in a day, but not across somebody else', () => {
    const seats = (before: string[], minute: number, by: ClassChangeV1['by'] = HELENA) =>
      change({ kind: 'seats', before }, `2027-03-10T12:${minute}:00Z`, by);
    const history = [
      seats(['3'], 40),
      seats(['2'], 30),
      seats(['1'], 20, MARCOS),
      seats(['0'], 10),
    ];
    const lines = blocksOf(history, here().term).flatMap((block) => block.lines);
    expect(lines.map((one) => one.kind === 'other' && one.change)).toMatchObject([
      { id: history[0]!.id, before: ['2'] },
      { before: ['0'] },
      { before: ['1'] },
    ]);
    // Only the last arrangement is the one there is.
    expect(undo(history[0]!, history)).toEqual({ kind: 'seats', seats: ['3'] });
    expect(undo(history[2]!, history)).toBeNull();
    // And only a godparent of the class goes back on it.
    openSchool(invented({ teacher: { oid: 'outra', name: 'OUTRA PESSOA' } }));
    expect(undo(history[0]!, history)).toBeNull();
  });
});

describe('going back on a change', () => {
  it('has the grade typed again while the page has what that change left', () => {
    const place = { group: '1', part: '111', student: '1001' };
    expect(undo(mark(5, 3))).toEqual({ kind: 'mark', place, to: 5 });
    expect(undo(mark(null, 3))).toEqual({ kind: 'mark', place, to: null });
    expect(undo(mark(5, 6))).toBeNull();
    // The Prova is worth 8,5 now.
    expect(undo(mark(9, 3))).toBeNull();
    expect(backTo(mark(5, 6), 6, here())).toEqual({ kind: 'mark', place, to: 6 });
    expect(backTo(mark(5, 6), 3, here())).toBeNull();
  });
  it('has none once the trimester closed, and for who is not in the class any more', () => {
    expect(backTo({ ...mark(5, 6), student: '9999' }, 6, here())).toBeNull();
    const [first, ...others] = invented().terms;
    openSchool(invented({ terms: [{ ...first!, state: 'closed' }, ...others] }));
    expect(undo(mark(5, 3))).toBeNull();
  });
  it('gives an activity back as it was, takes a new one away and brings one deleted again', () => {
    const now = { name: 'Caderno', max: 5, from: '2027-03-01', to: '2027-03-05' };
    const activity = (before: typeof now | null, after: typeof now | null, part = '114') =>
      change({ kind: 'activity', part, before, after });
    const asked = { operation: 'activity', id: '1', also: [], term: 1 };
    expect(undo(activity({ ...now, max: 4 }, now))).toEqual({
      kind: 'ask',
      change: { ...asked, ...now, max: 4, part: '114' },
    });
    expect(undo(activity(null, now))).toEqual({
      kind: 'ask',
      change: { operation: 'drop-activity', id: '1', part: '114' },
    });
    expect(undo(activity({ ...now, name: 'Seminário' }, null, '119'))).toEqual({
      kind: 'ask',
      change: { ...asked, ...now, name: 'Seminário', part: null },
    });
    // Changed again since, or already there again.
    expect(undo(activity({ ...now, max: 4 }, { ...now, max: 3 }))).toBeNull();
    expect(undo(activity(now, null, '119'))).toBeNull();
  });
  it('gives the assessments back only when their value is the teacher’s to say', () => {
    const told = change({
      kind: 'assessments',
      before: { first: 9, second: 4.5 },
      after: { first: 8.5, second: 5 },
    });
    expect(undo(told)).toBeNull();
    openSchool(invented({ assessmentsBySchool: false }));
    expect(undo(told)).toEqual({
      kind: 'ask',
      change: { operation: 'assessments', id: '1', also: [], term: 1, first: 9 },
    });
  });
  it('brings back who was let go, and leaves to the office what is the office’s', () => {
    const settled = (isBack: boolean) =>
      change({ kind: 'settled', student: '1001', name: 'Alana', isBack });
    const [back, gone] = [settled(true), settled(false)];
    const ask = (operation: string) => ({
      kind: 'ask',
      change: { operation, id: '1', student: '1001' },
    });
    expect(undo(gone)).toEqual(ask('unsettle'));
    expect(undo(back, [back, gone])).toEqual(ask('settle'));
    expect(undo(gone, [back, gone])).toBeNull();
    expect(undo(change({ kind: 'release', before: null, after: '2027-05-20' }))).toBeNull();
    expect(undo(change({ kind: 'room', before: 3, after: 6 }))).toBeNull();
  });
});
