// @vitest-environment node
import { expect, it } from 'vitest';
import { gradeSeenV1 } from '../../../../src/features/student-portal-admin/settings/grades-tab-v1';
import { effectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import type { PublicationItemV1 } from '../../../../src/features/student-portal-admin/publication/publication-values-v1';
import { settingsFixtureV1 } from './fixtures-v1';

/** Every period shown now (agenda switched on, no scheduled change). */
function shownSettingsA7() {
  const settings = settingsFixtureV1();
  const open = { enabled: true, schedule: [] };
  return effectiveSettingsV1.parse({
    ...settings,
    value: {
      ...settings.value,
      calendar: {
        ...settings.value.calendar,
        disclosure: {
          mode: 'agenda',
          periods: { T1: open, T2: open, T3: open, REC1: open, REC2: open, REC3: open },
        },
      },
    },
  });
}
const published: PublicationItemV1 = {
  period: 'T1',
  version: 9,
  state: 'published',
  availableRevision: 'synthetic:2026:revision:2',
  publishedRevision: 'synthetic:2026:revision:2',
};
const seen = (item: PublicationItemV1) => gradeSeenV1(shownSettingsA7(), item, Date.now());

it('A7: the state of a trimester never says "Os alunos veem agora" for a partial publication', () => {
  expect(seen({ ...published, publishedCount: 3, targetCount: 40 })).toMatchObject({
    tone: 'warning',
    text: 'Só 3 de 40 alunos veem agora',
  });
});

it('A7: a full publication keeps "Os alunos veem agora"', () => {
  expect(seen(published)).toMatchObject({ tone: 'success', text: 'Os alunos veem agora' });
});

it('shows nothing that is not published, whatever its agenda says', () => {
  expect(seen({ ...published, state: 'available', publishedRevision: null })).toMatchObject({
    tone: 'neutral',
    text: 'Ainda não publicadas',
  });
});
