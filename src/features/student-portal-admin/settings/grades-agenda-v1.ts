import {
  settingsOverrideV1,
  type AgendaPlanV1,
  type EffectiveSettingsV1,
} from '../../../../shared/student-portal-contracts/policy-v1';
import {
  finalPlanV1,
  periodPlanV1,
  settleAccessPlanV1,
  type AccessPlanV1,
} from '../../../../shared/student-portal-contracts/access-schedule-v1';
import { PERIODS_V1, type CalendarV1 } from './settings-values-v1';

/*
 * Aba Notas: each period and the Resultado anual follow an agenda (a switch plus
 * Mostrar/Ocultar), like access. A scope still on the older dates is read as the agenda those dates
 * mean, so the tab opens showing what students see today, and it is saved as an agenda.
 */
export type GradePeriodV1 = (typeof PERIODS_V1)[number];
export type GradeKeyV1 = GradePeriodV1 | 'final';
type ValueV1 = EffectiveSettingsV1['value'];

/** What students see of a period or of the annual result, as the server decides it. */
export function gradePlanOfV1(value: ValueV1, key: GradeKeyV1): AccessPlanV1 {
  return key === 'final' ? finalPlanV1(value) : periodPlanV1(value, key);
}

/** Whether the tab still reads the older dates (saving converts them). */
export function gradesFromCalendarV1(value: ValueV1, key: GradeKeyV1) {
  return key === 'final'
    ? value.calendar.finalAgenda === undefined
    : value.calendar.disclosure.mode !== 'agenda';
}

const toSchedule = (plan: AccessPlanV1): AgendaPlanV1 => ({
  enabled: plan.enabled,
  schedule: [...plan.schedule],
});

/**
 * The calendar to save with one agenda replaced. Converting the periods converts all six at once
 * (the mode is shared), each settled to what students see now so nothing else changes.
 */
export function calendarWithGradePlanV1(
  value: ValueV1,
  key: GradeKeyV1,
  plan: AccessPlanV1,
  now: number,
) {
  const calendar = value.calendar;
  const next: CalendarV1 =
    key === 'final'
      ? { ...calendar, finalAgenda: toSchedule(plan) }
      : {
          ...calendar,
          disclosure: {
            mode: 'agenda',
            periods: Object.fromEntries(
              PERIODS_V1.map((period) => [
                period,
                period === key
                  ? toSchedule(plan)
                  : toSchedule(settleAccessPlanV1(gradePlanOfV1(value, period), now)),
              ]),
            ) as Extract<CalendarV1['disclosure'], { mode: 'agenda' }>['periods'],
          },
        };
  return settingsOverrideV1.parse({ calendar: next });
}

export const GRADE_LABELS_V1: Record<GradeKeyV1, string> = {
  T1: '1º trimestre',
  T2: '2º trimestre',
  T3: '3º trimestre',
  REC1: 'Recuperação do 1º trimestre',
  REC2: 'Recuperação do 2º trimestre',
  REC3: 'Recuperação do 3º trimestre',
  final: 'Resultado anual',
};

/** "do 1º trimestre", "da recuperação do 1º trimestre", "do resultado anual". */
export function gradeOfV1(key: GradeKeyV1) {
  if (key === 'final') return 'do resultado anual';
  return key.startsWith('REC')
    ? `da recuperação do ${key.slice(3)}º trimestre`
    : `do ${key.slice(1)}º trimestre`;
}
