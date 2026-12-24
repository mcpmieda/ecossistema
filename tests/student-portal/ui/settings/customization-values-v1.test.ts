// @vitest-environment node
import { expect, it } from 'vitest';
import type { CustomizationRowV1 } from '../../../../shared/student-portal-contracts/customizations-v1';
import { DEFAULT_RISK_V1 } from '../../../../shared/student-portal-contracts/policy-v1';
import {
  customizationResetChoicesV1,
  customizationSubjectV1,
} from '../../../../src/features/student-portal-admin/settings/customization-values-v1';
import { EMPTY_CALENDAR_V1, SYNTHETIC_ID_V1 } from '../../fixtures/contracts-fixtures-v1';
import { SETTINGS_CLASS_V1 } from './fixtures-v1';

const NOW = Date.parse('2026-09-16T12:00:00Z');
type OverrideV1 = NonNullable<CustomizationRowV1['value']>;
const rowOf = (own: OverrideV1 | null, inherited: OverrideV1 | null): CustomizationRowV1 => ({
  id: 'class:2026:900001',
  scope: SETTINGS_CLASS_V1,
  label: 'Turma sintética',
  classLabel: 'Turma sintética',
  classId: 900001,
  accountState: null,
  accountVersion: null,
  settingsVersion: 7,
  publicationVersion: 9,
  value: own,
  inheritedValue: inherited,
  schoolValue: inherited,
  blocked: false,
  publications: [],
  updatedAt: '2026-09-16T12:00:00Z',
});
const choices = (own: OverrideV1, inherited: OverrideV1) =>
  customizationResetChoicesV1(rowOf(own, inherited), NOW);
const changes = (own: OverrideV1, inherited: OverrideV1) =>
  choices(own, inherited).flatMap((choice) =>
    choice.changes.map((change) => [change.policy, change.own, change.inherited]),
  );

it('returns the access to the default with its schedules, whichever of them differs', () => {
  const opens = [{ at: '2026-09-17T10:00:00Z', action: 'open' as const }];
  for (const [own, inherited] of [
    [{ accessSchedule: opens }, { accessSchedule: [] }],
    [{ accessEnabled: false }, { accessEnabled: true }],
    [
      { accessEnabled: false, accessSchedule: opens },
      { accessEnabled: true, accessSchedule: [] },
    ],
  ] as const) {
    const found = choices(own as OverrideV1, inherited as OverrideV1);
    // One line, and never the switch without its schedules.
    expect(found).toHaveLength(1);
    expect(found[0]!.command(SYNTHETIC_ID_V1)).toMatchObject({
      operation: 'settings-inherit',
      keys: ['accessEnabled', 'accessSchedule'],
    });
  }
  expect(
    changes(
      { accessEnabled: false, accessSchedule: opens },
      { accessEnabled: true, accessSchedule: [] },
    ),
  ).toEqual([['Acesso ao Portal', 'Fechado até 17/09, 07:00', 'Aberto']]);
});

it('names only the security limits that differ', () => {
  expect(
    changes(
      { risk: { ...DEFAULT_RISK_V1, challengeAfter: 4, blockSeconds: 1800 } },
      { risk: { ...DEFAULT_RISK_V1, challengeAfter: 3, blockSeconds: 900 } },
    ),
  ).toEqual([
    ['Pedir verificação após', '4 tentativas', '3 tentativas'],
    ['Tempo de bloqueio', '30 min', '15 min'],
  ]);
});

it('names the trimesters, the annual result and the dates that differ, each in its own words', () => {
  const hidden = { enabled: false, schedule: [] };
  const agenda = (T1: object, T2: object) => ({
    mode: 'agenda' as const,
    periods: { T1, T2, T3: hidden, REC1: hidden, REC2: hidden, REC3: hidden },
  });
  const calendar = (value: object) =>
    ({ calendar: { ...EMPTY_CALENDAR_V1, ...value } }) as unknown as OverrideV1;
  expect(
    changes(
      calendar({
        disclosure: agenda(hidden, {
          enabled: true,
          schedule: [{ at: '2026-12-18T21:00:00Z', action: 'close' }],
        }),
        finalWithT3: true,
        t3EndsAt: '2026-12-16T03:00:00Z',
      }),
      calendar({ disclosure: agenda({ enabled: true, schedule: [] }, hidden) }),
    ),
  ).toEqual([
    ['Notas do 1º trimestre', 'Oculto', 'Visível'],
    ['Notas do 2º trimestre', 'Visível até 18/12, 18:00', 'Oculto'],
    ['Resultado anual com o 3º trimestre', 'Visível', 'Oculto'],
    ['Encerramento do 3º trimestre', '16/12, 00:00', 'Não definido'],
  ]);
  // The older dates do not compare with an agenda one by one.
  expect(
    changes(
      calendar({ disclosure: agenda(hidden, hidden) }),
      calendar({ disclosure: { mode: 'single', at: null, periods: ['T1'] } }),
    ),
  ).toEqual([['Notas dos trimestres', 'Datas próprias', 'Datas do padrão']]);
});

it.each<[string, OverrideV1 | null]>([
  ['access', { accessSchedule: [] }],
  ['grades', { showPartials: false }],
  ['grades', { calendar: EMPTY_CALENDAR_V1 }],
  ['closing', { termClosingConclusive: true }],
  ['frequency', { showFrequency: false, risk: DEFAULT_RISK_V1 }],
  ['incidents', { showIncidents: false }],
  ['schedule', { showSchedule: false }],
  ['security', { risk: DEFAULT_RISK_V1 }],
  // Only blocked: the block of a student is about the access.
  ['access', null],
])('opens the owner on %s, the subject of the first difference', (subject, value) => {
  expect(customizationSubjectV1(rowOf(value, value))).toBe(subject);
});
