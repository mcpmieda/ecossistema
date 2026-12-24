// @vitest-environment node
import { describe, it, expect } from 'vitest';
import {
  publicationCommandV1,
  publicationItemsV1,
  publicationObservationV1,
} from '../../../../src/features/student-portal-admin/publication/publication-values-v1';
import { SYNTHETIC_ID_V1 } from '../../fixtures/contracts-fixtures-v1';
import { SETTINGS_CLASS_V1 } from '../settings/fixtures-v1';
import { publicationFixtureV1, publicationResponseV1, PUBLICATION_ACCOUNT_V1 } from './fixtures-v1';
describe('publication decisions use only server revisions', () => {
  it('preserves the selected period and exact source/CAS revision', () => {
    const item = publicationFixtureV1().items[1]!;
    expect(
      publicationCommandV1(SETTINGS_CLASS_V1, item, 'publish-update', SYNTHETIC_ID_V1),
    ).toEqual({
      contractVersion: 1,
      operation: 'publish-update',
      scope: SETTINGS_CLASS_V1,
      period: 'T2',
      expectedVersion: 9,
      targetDataVersion: 'synthetic:2026:revision:2',
      idempotencyKey: SYNTHETIC_ID_V1,
    });
    expect(
      publicationCommandV1(SETTINGS_CLASS_V1, item, 'unpublish', SYNTHETIC_ID_V1),
    ).not.toHaveProperty('targetDataVersion');
  });
  it('cannot approve no-data or update an unpublished period', () => {
    const items = publicationFixtureV1().items;
    expect(() =>
      publicationCommandV1(SETTINGS_CLASS_V1, items[2]!, 'publish', SYNTHETIC_ID_V1),
    ).toThrow();
    expect(() =>
      publicationCommandV1(SETTINGS_CLASS_V1, items[0]!, 'publish-update', SYNTHETIC_ID_V1),
    ).toThrow();
    expect(() =>
      publicationCommandV1(SETTINGS_CLASS_V1, items[0]!, 'unpublish', SYNTHETIC_ID_V1),
    ).toThrow();
  });
  it('rejects missing/duplicate periods and mixed CAS, and puts the periods in order', () => {
    const fixture = publicationFixtureV1();
    for (const items of [
      fixture.items.slice(1),
      fixture.items.map((item, index) => (index === 1 ? fixture.items[0]! : item)),
      fixture.items.map((item, index) => ({ ...item, version: index === 1 ? 10 : 9 })),
    ])
      expect(() => publicationItemsV1(publicationResponseV1({ items }))).toThrow();
    expect(
      publicationItemsV1(publicationResponseV1({ items: [...fixture.items].reverse() })),
    ).toEqual(fixture.items);
  });
  it('never treats an aggregated matching revision as every profile materialized', () => {
    const fixture = publicationFixtureV1(),
      command = publicationCommandV1(
        SETTINGS_CLASS_V1,
        fixture.items[0]!,
        'publish',
        SYNTHETIC_ID_V1,
      );
    expect(publicationObservationV1(SETTINGS_CLASS_V1, command, fixture.items)).toBe('waiting');
    fixture.items[0]!.publishedRevision = fixture.items[0]!.availableRevision;
    expect(publicationObservationV1(SETTINGS_CLASS_V1, command, fixture.items)).toBe('waiting');
    fixture.items[0]!.state = 'published';
    expect(publicationObservationV1(SETTINGS_CLASS_V1, command, fixture.items)).toBe('reported');
    expect(
      publicationObservationV1(
        PUBLICATION_ACCOUNT_V1,
        { ...command, scope: PUBLICATION_ACCOUNT_V1 },
        fixture.items,
      ),
    ).toBe('confirmed');
    fixture.items[0]!.publishedRevision = 'mixed:synthetic';
    expect(publicationObservationV1(SETTINGS_CLASS_V1, command, fixture.items)).toBe('waiting');
  });
});
