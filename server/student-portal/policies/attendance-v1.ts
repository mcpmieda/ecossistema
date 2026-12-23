import type { AccessContextV1 } from '../auth/transaction-v1';
import { accessGateV1 } from './calendar-v1';

/** Whether the student sees the Frequência, the Horário or the Ocorrências of the year being read: one
 * whose classes began and whose access is on, as its marks need too, and the school's option for the
 * student. */
export const attendanceShownV1 = (
  { startsOn, policy, now }: Pick<AccessContextV1, 'startsOn' | 'policy' | 'now'>,
  option: 'showFrequency' | 'showSchedule' | 'showIncidents',
): boolean =>
  startsOn === null && accessGateV1(policy.enforcedValue, now) && policy.enforcedValue[option];
