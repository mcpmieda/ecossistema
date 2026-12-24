import type { AdminCommandV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import type { PolicyScopeV1, ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import type {
  CustomizationRowV1,
  PublicationContextItemV1,
} from '../../../../shared/student-portal-contracts/customizations-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import {
  accessOpenAtV1,
  nextAccessChangeV1,
  type AccessPlanV1,
} from '../../../../shared/student-portal-contracts/access-schedule-v1';
import {
  CALENDAR_LABELS_V1,
  SETTINGS_LABELS_V1,
  booleanLabelsV1,
  periodLabelV1,
  type CalendarDateKeyV1,
  type CalendarV1,
  type SettingsFieldV1,
} from './settings-values-v1';
import { RISK_LABELS_V1 } from './settings-draft-v1';
import { riskLimitTextV1 } from './security-duration-v1';
import { gradeOfV1, type GradeKeyV1 } from './grades-agenda-v1';
import type { PolicyCategoryV1 } from './policy-layout-v1';

export type OpenCustomizationV1 = (row: CustomizationRowV1) => void;
export type CustomizationResetCommandV1 = Extract<
  AdminCommandV1,
  { operation: 'publication-inherit' | 'settings-inherit' | 'block' }
>;
/** One difference of an owner: the policy, what it is there and the default it would return to. */
export interface CustomizationChangeV1 {
  policy: string;
  own: string;
  inherited: string;
}
/** What returns to the default together, in one command. */
export interface CustomizationResetChoiceV1 {
  id: string;
  label: string;
  changes: readonly CustomizationChangeV1[];
  command: (idempotencyKey: string) => CustomizationResetCommandV1;
}
const publicationStateLabelV1 = (revision: string | null) =>
  revision === null ? 'Não publicado' : 'Publicado';
export function publicationDifferenceV1(item: PublicationContextItemV1, scope: PolicyScopeV1) {
  const target = scope.kind === 'class' ? 'esta turma' : 'este aluno';
  const sameStatus = Boolean(item.current.revision) === Boolean(item.school.revision);
  const state = (revision: string | null) => publicationStateLabelV1(revision).toLowerCase();
  return `${periodLabelV1(item.period)}: ${state(item.current.revision)} para ${target}. Padrão da escola: ${state(item.school.revision)}${sameStatus && item.current.revision !== item.school.revision ? ' em outra versão das notas' : ''}.`;
}
export function publicationResetChoiceV1(
  scope: Exclude<ScopeV1, { kind: 'school' }>,
  item: PublicationContextItemV1,
  publicationVersion: number,
): CustomizationResetChoiceV1 | null {
  if (!item.customized || item.ownVersion === null) return null;
  const { current, inherited, ownVersion: expectedDecisionVersion } = item;
  const label = `Publicação ${gradeOfV1(item.period as GradeKeyV1)}`;
  const otherVersion =
    current.revision && inherited.revision && current.revision !== inherited.revision;
  return {
    id: `publication:${item.period}`,
    label,
    changes: [
      {
        policy: label,
        own: publicationStateLabelV1(current.revision),
        inherited:
          (otherVersion
            ? 'Publicado em outra versão'
            : publicationStateLabelV1(inherited.revision)) +
          (inherited.source?.kind === 'class' ? ' na turma' : ''),
      },
    ],
    command: (idempotencyKey) => ({
      contractVersion: 1,
      operation: 'publication-inherit',
      scope,
      period: item.period,
      expectedVersion: publicationVersion,
      expectedDecisionVersion,
      confirmed: true,
      idempotencyKey,
    }),
  };
}

type OverrideV1 = NonNullable<CustomizationRowV1['value']>;
/** "30/12, 08:00": one line of the table, on a phone too. */
const whenFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});
const whenV1 = (at: string | number) => whenFormat.format(new Date(at));
/** What an agenda does now and until when. */
function agendaWordsV1(plan: AccessPlanV1, now: number, open: string, closed: string) {
  const isOpen = accessOpenAtV1(plan, now);
  const next = nextAccessChangeV1(plan, now, !isOpen);
  return (isOpen ? open : closed) + (next === null ? '' : ` até ${whenV1(next)}`);
}
/** The switch and its schedules read as one. A row only brings what differs: a switch equal on both
 * sides is not known here. */
function accessWordsV1({ accessEnabled, accessSchedule }: OverrideV1, now: number) {
  if (accessSchedule === null && accessEnabled !== false) return 'Datas do Calendário';
  if (accessEnabled === undefined && !accessSchedule?.length) return 'Sem agendamentos';
  const plan = { enabled: accessEnabled ?? false, schedule: accessSchedule ?? [] };
  return agendaWordsV1(plan, now, 'Aberto', 'Fechado');
}
const OWN_DATES_V1 = { own: 'Datas próprias', inherited: 'Datas do padrão' };
/** What students see of each trimester and of the annual result, then the dates of the year. */
function calendarChangesV1(own: CalendarV1, inherited: CalendarV1, now: number) {
  const changes: CustomizationChangeV1[] = [];
  const add = (policy: string, here: string, there: string) => {
    if (here !== there) changes.push({ policy, own: here, inherited: there });
  };
  const shown = (plan: AccessPlanV1) => agendaWordsV1(plan, now, 'Visível', 'Oculto');
  const [here, there] = [own.disclosure, inherited.disclosure];
  if (here.mode === 'agenda' && there.mode === 'agenda')
    for (const period of ['T1', 'T2', 'T3'] as const)
      add(`Notas ${gradeOfV1(period)}`, shown(here.periods[period]), shown(there.periods[period]));
  else if (JSON.stringify(here) !== JSON.stringify(there))
    changes.push({ policy: 'Notas dos trimestres', ...OWN_DATES_V1 });
  add(
    'Resultado anual com o 3º trimestre',
    own.finalWithT3 ? 'Visível' : 'Oculto',
    inherited.finalWithT3 ? 'Visível' : 'Oculto',
  );
  if (own.finalAgenda && inherited.finalAgenda)
    add('Resultado anual', shown(own.finalAgenda), shown(inherited.finalAgenda));
  else if (own.finalAgenda || inherited.finalAgenda)
    changes.push({ policy: 'Resultado anual', ...OWN_DATES_V1 });
  const when = (at: string | null | undefined) => (at ? whenV1(at) : 'Não definido');
  for (const key of Object.keys(CALENDAR_LABELS_V1) as CalendarDateKeyV1[])
    add(CALENDAR_LABELS_V1[key], when(own[key]), when(inherited[key]));
  return changes.length ? changes : [{ policy: SETTINGS_LABELS_V1.calendar, ...OWN_DATES_V1 }];
}
function settingChangesV1(
  field: SettingsFieldV1,
  own: OverrideV1,
  inherited: OverrideV1,
  now: number,
): CustomizationChangeV1[] {
  if (field === 'calendar') return calendarChangesV1(own.calendar!, inherited.calendar!, now);
  if (field === 'risk')
    return (Object.keys(RISK_LABELS_V1) as (keyof typeof RISK_LABELS_V1)[])
      .filter((name) => own.risk![name] !== inherited.risk![name])
      .map((name) => ({
        policy: RISK_LABELS_V1[name],
        own: riskLimitTextV1(name, own.risk![name]),
        inherited: riskLimitTextV1(name, inherited.risk![name]),
      }));
  let words = (value: OverrideV1): string => booleanLabelsV1(field)[value[field] ? 0 : 1];
  if (field === 'accessEnabled') words = (value) => accessWordsV1(value, now);
  if (field === 'allowedPeriods')
    words = (value) => value.allowedPeriods!.map(periodLabelV1).join(', ') || 'Nenhum período';
  return [{ policy: SETTINGS_LABELS_V1[field], own: words(own), inherited: words(inherited) }];
}
/** The subject of each option in Políticas; the ones not listed are lines of Notas. */
const SUBJECTS_V1: Partial<Record<SettingsFieldV1, PolicyCategoryV1>> = {
  accessEnabled: 'access',
  accessSchedule: 'access',
  showTermClosing: 'closing',
  termClosingConclusive: 'closing',
  showFrequency: 'frequency',
  showIncidents: 'incidents',
  showSchedule: 'schedule',
  risk: 'security',
};
/** The subject of the first difference listed, where its owner opens. */
export function customizationSubjectV1(row: CustomizationRowV1): PolicyCategoryV1 {
  if (row.publications.length) return 'grades';
  const [field] = Object.keys(row.value ?? {}) as SettingsFieldV1[];
  return field ? (SUBJECTS_V1[field] ?? 'grades') : 'access';
}
/** Every difference of an owner, by what returns to the default together. */
export function customizationResetChoicesV1(
  row: CustomizationRowV1,
  now: number,
): CustomizationResetChoiceV1[] {
  const scope = row.scope;
  // A shift owns options only: it never has publication choices to reset.
  const choices =
    scope.kind === 'shift'
      ? []
      : row.publications.flatMap((item) => {
          const choice = publicationResetChoiceV1(scope, item, row.publicationVersion);
          return choice ? [choice] : [];
        });
  // The switch of the access and its schedules are one unit, whichever of them differs.
  const fields = new Set(
    (Object.keys(row.value ?? {}) as SettingsFieldV1[]).map((field) =>
      field === 'accessSchedule' ? 'accessEnabled' : field,
    ),
  );
  for (const field of fields)
    choices.push({
      id: `setting:${field}`,
      label: SETTINGS_LABELS_V1[field],
      changes: settingChangesV1(field, row.value!, row.inheritedValue!, now),
      command: (idempotencyKey) => ({
        contractVersion: 1,
        operation: 'settings-inherit',
        scope: row.scope,
        keys: field === 'accessEnabled' ? ['accessEnabled', 'accessSchedule'] : [field],
        expectedVersion: row.settingsVersion,
        idempotencyKey,
      }),
    });
  if (row.blocked && row.scope.kind === 'account' && row.accountVersion !== null) {
    const { academicYear, accountId } = row.scope,
      expectedVersion = row.accountVersion;
    choices.push({
      id: 'block',
      label: 'Bloqueio de acesso',
      changes: [{ policy: 'Bloqueio de acesso', own: 'Bloqueado', inherited: 'Sem bloqueio' }],
      command: (idempotencyKey) => ({
        contractVersion: 1,
        operation: 'block',
        blocked: false,
        academicYear,
        accountId,
        expectedVersion,
        confirmed: true,
        idempotencyKey,
      }),
    });
  }
  return choices;
}
