import { schoolInstantOfV1, schoolWallClockV1 } from '../../../../shared/locale-format-v1';
import type { z } from 'zod';
import {
  policyScopeV1,
  SHIFT_LABELS_V1,
  type PolicyScopeV1,
} from '../../../../shared/student-portal-contracts/core-v1';
import {
  calendarV1,
  policyScopeKeyV1,
  settingsOverrideV1,
  type EffectiveSettingsV1,
} from '../../../../shared/student-portal-contracts/policy-v1';

export type SettingsFieldV1 = keyof EffectiveSettingsV1['value'];
export type CalendarV1 = z.infer<typeof calendarV1>;
export const SETTINGS_LABELS_V1: Record<SettingsFieldV1, string> = {
  accessEnabled: 'Acesso ao Portal',
  accessSchedule: 'Agendamentos de acesso',
  showPartials: 'Notas de cada atividade',
  autoUpdate: 'Publicar notas novas sozinho',
  showFinalResult: 'Resultado anual',
  showTermClosing: 'Fechamento do trimestre',
  termClosingConclusive: 'Tipo de orientação',
  showFrequency: 'Frequência no Portal',
  showSchedule: 'Horário no Portal',
  showIncidents: 'Ocorrências no Portal',
  allowedPeriods: 'Períodos permitidos',
  risk: 'Segurança do acesso',
  calendar: 'Datas',
};
/** A scope as the screens name it: "Toda a escola", "Esta turma", "Este turno", "Este aluno". */
export function scopeSubjectV1(kind: PolicyScopeV1['kind']) {
  if (kind === 'school') return 'Toda a escola';
  if (kind === 'class') return 'Esta turma';
  if (kind === 'shift') return 'Este turno';
  return 'Este aluno';
}
export const PERIODS_V1 = ['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'] as const;
export type CalendarPeriodV1 = (typeof PERIODS_V1)[number];
/** "1º trimestre", "Recuperação 1". */
export const periodLabelV1 = (period: string) =>
  period.startsWith('REC') ? `Recuperação ${period.slice(3)}` : `${period.slice(1)}º trimestre`;
/** The labels of a yes/no option: the orientation type has its own. */
export function booleanLabelsV1(field: SettingsFieldV1) {
  return field === 'termClosingConclusive'
    ? (['Trimestre encerrado', 'Trimestre em andamento'] as const)
    : (['Ativado', 'Desativado'] as const);
}
export const CALENDAR_LABELS_V1 = {
  accessStartsAt: 'Permitir acesso a partir de',
  accessEndsAt: 'Encerrar acesso em',
  finalDisclosureEndsAt: 'Ocultar resultado final em',
  enrollmentStartsAt: 'Início das matrículas',
  yearStartsAt: 'Início do ano e 1º trimestre',
  t1EndsAt: 'Encerramento do 1º trimestre',
  t2StartsAt: 'Início do 2º trimestre',
  t2EndsAt: 'Encerramento do 2º trimestre',
  t3StartsAt: 'Início do 3º trimestre',
  t3EndsAt: 'Encerramento do 3º trimestre',
  recoveriesStartAt: 'Início das recuperações',
  yearEndsAt: 'Encerramento do ano letivo',
  finalDisclosureAt: 'Divulgação do resultado final',
} as const;
export type CalendarDateKeyV1 = keyof typeof CALENDAR_LABELS_V1;
export function settingsScopeKeyV1(input: PolicyScopeV1): string {
  return policyScopeKeyV1(policyScopeV1.parse(input));
}
export function settingsScopeLabelV1(scope: PolicyScopeV1): string {
  let subject = 'Aluno';
  if (scope.kind === 'school') subject = 'Escola';
  else if (scope.kind === 'class') subject = `Turma ${scope.classId}`;
  else if (scope.kind === 'shift') subject = `Turno ${SHIFT_LABELS_V1[scope.shift]}`;
  return `${subject} · ${scope.academicYear}`;
}
export function ownsSettingV1(settings: EffectiveSettingsV1, field: SettingsFieldV1) {
  return settingsScopeKeyV1(settings.sources[field]) === settingsScopeKeyV1(settings.scope);
}

/** Presentation conversion only, independent of the operator's computer timezone. */
export function calendarInputV1(instant: string | null): string {
  return instant === null ? '' : schoolWallClockV1(Date.parse(instant));
}
export function calendarInstantV1(input: string): string | null {
  if (input === '') return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/u.test(input))
    throw new Error('Informe data e horário completos.');
  const local = input.length === 16 ? input + ':00' : input;
  const naive = Date.parse(local + 'Z');
  if (!Number.isFinite(naive) || new Date(naive).toISOString().slice(0, 19) !== local)
    throw new Error('Data ou horário inválido.');
  const instant = schoolInstantOfV1(local);
  if (!Number.isFinite(instant)) throw new Error('Esse horário não existe no fuso da escola.');
  return new Date(instant).toISOString().replace('.000Z', 'Z');
}
export function singleSettingV1(field: SettingsFieldV1, value: unknown) {
  return settingsOverrideV1.parse({ [field]: value });
}
export function calendarChangeLabelV1(key: string): string {
  if (key in CALENDAR_LABELS_V1) return CALENDAR_LABELS_V1[key as keyof typeof CALENDAR_LABELS_V1];
  if (key === 'disclosure') return 'Data única de divulgação';
  if (key === 'disclosure.endsAt') return 'Ocultar notas em';
  const ending = key.startsWith('disclosure.endsAt.');
  const period = key.slice(ending ? 'disclosure.endsAt.'.length : 'disclosure.'.length);
  const label = period.startsWith('REC')
    ? `da recuperação ${period.slice(3)}`
    : `do ${period.slice(1)}º trimestre`;
  return ending ? `Ocultar notas ${label}` : `Divulgação ${label}`;
}
/** Review information; the backend still decides actual eligibility and immediate effects. */
export function changedPastDatesV1(before: CalendarV1, after: CalendarV1, now: number): string[] {
  const dates = (calendar: CalendarV1): Record<string, string | null> => ({
    ...Object.fromEntries(
      Object.keys(CALENDAR_LABELS_V1).map((key) => [
        key,
        calendar[key as keyof typeof CALENDAR_LABELS_V1] ?? null,
      ]),
    ),
    ...(calendar.disclosure.mode === 'per-period'
      ? Object.fromEntries(
          PERIODS_V1.map((period) => [
            `disclosure.endsAt.${period}`,
            calendar.disclosure.mode === 'per-period'
              ? (calendar.disclosure.endsAt?.[period] ?? null)
              : null,
          ]),
        )
      : {}),
    ...(calendar.disclosure.mode === 'single'
      ? {
          disclosure: calendar.disclosure.at,
          'disclosure.endsAt': calendar.disclosure.endsAt ?? null,
        }
      : Object.fromEntries(
          PERIODS_V1.map((period) => [
            `disclosure.${period}`,
            calendar.disclosure.mode === 'per-period' ? calendar.disclosure.at[period] : null,
          ]),
        )),
  });
  const left = dates(before),
    right = dates(after);
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].filter(
    (key) =>
      left[key] !== right[key] &&
      [left[key], right[key]].some((value) => value != null && Date.parse(value) <= now),
  );
}
