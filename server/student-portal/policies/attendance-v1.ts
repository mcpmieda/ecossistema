import { attendanceReadV1 } from '../../../shared/student-portal-contracts/core-v1';
import type { AccessContextV1 } from '../auth/transaction-v1';
import { accessGateV1 } from './calendar-v1';

/** Whether the student sees the Frequência, the Horário or the Ocorrências of the year being read: a
 * year that has them and whose access is on, as its marks need too, and the school's option for the
 * student. */
export const attendanceShownV1 = (
  {
    student,
    startsOn,
    policy,
    now,
  }: Pick<AccessContextV1, 'student' | 'startsOn' | 'policy' | 'now'>,
  option: 'showFrequency' | 'showSchedule' | 'showIncidents',
): boolean =>
  startsOn === null &&
  attendanceReadV1(student.academicYear) &&
  accessGateV1(policy.enforcedValue, now) &&
  policy.enforcedValue[option];
