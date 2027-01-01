import { beforeEach, expect, it, vi } from 'vitest';
import {
  readAbsencesV1,
  readYearAbsencesV1,
} from '../../../server/gradebook/application/teachers/absences-v1';
import type { PortalPersonV1 } from '../../../server/gradebook/application/teachers/portal-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';

const months = (march: number | null) => [0, 0, march, ...Array<null>(9).fill(null)];
/** What the Ficha has of the class: of the second student the year is not given in full, and the third has another
 * subject alone. */
const YEARS = new Map([
  [
    1,
    {
      subjects: [
        { subject: 'PORTUGUÊS', months: months(2), absences: 9 },
        { subject: 'MATEMÁTICA', months: months(5), absences: 20 },
      ],
    },
  ],
  [2, { subjects: [{ subject: 'PORTUGUÊS', months: months(0), absences: null }] }],
  [3, { subjects: [{ subject: 'MATEMÁTICA', months: months(1), absences: 1 }] }],
]);
const since = vi.fn();
vi.mock('../../../server/gradebook/application/records/student-records-v1', () => ({
  apartV1: (_: unknown, __: unknown, ___: unknown, read: (db: unknown) => unknown) => read(null),
  readKeptFrequencyV1: (...asked: [unknown, number, number, unknown, { since?: string }]) => {
    since(asked[4].since);
    return Promise.resolve({ schoolDays: 200, years: YEARS });
  },
}));
vi.mock('../../../server/attendance/student-years-v2', () => ({ readTermRangesV2: () => [] }));
vi.mock('../../../server/gradebook/application/teachers/portal-v1', () => ({
  enterPortalV1: () => ({ year: 2027, offers: [] }),
}));
vi.mock('../../../server/gradebook/application/teachers/portal-scope-v1', () => ({
  subjectV1: () => ({ classId: 20, subject: 'PORTUGUÊS' }),
}));

const rows = [{ id: 7, turma_id: 20, subject: 'PORTUGUÊS', today: '2027-03' }];
const database = {
  transaction: (run: (tx: object) => unknown) =>
    run({ executeNative: () => undefined, query: () => Promise.resolve(rows) }),
} as unknown as GradebookPostgresTransactionalPortV1;
const person = { oid: 'x' } as unknown as PortalPersonV1;
beforeEach(() => since.mockClear());

it('counts the month in every class, and reads no more than it', async () => {
  expect(await readAbsencesV1(database, person)).toEqual({ 7: { 1: 2, 2: 0 } });
  expect(since).toHaveBeenCalledWith('2027-03-01');
});
it('counts the year of one class in its subject, without whom it is not given in full', async () => {
  expect(await readYearAbsencesV1(database, person, '7')).toEqual({ 1: 9 });
  expect(since).toHaveBeenCalledWith(undefined);
});
