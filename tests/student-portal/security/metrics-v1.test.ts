// @vitest-environment node
import { expect, it } from 'vitest';
import {
  emitPortalOperationBurstMetricV1,
  portalOperationBurstMetricV1,
  emitPortalAuthBurstMetricV1,
  emitPortalAuthResultMetricV1,
  emitPortalMetricV1,
  measurePortalSqlV1,
  portalAuthBurstMetricV1,
  portalAuthResultMetricV1,
  portalMetricV1,
} from '../../../server/student-portal/observability/metrics-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';

it('exports only numeric aggregates and never serializes driver data or parameters', async () => {
  const sql: StudentPortalPostgresSqlV1 = {
    unsafe: async () => {
      throw { code: '55P03', message: 'SYNTHETIC_SECRET', query: 'SYNTHETIC_SQL' };
    },
    begin: (op) => op(sql),
  };
  const measured = measurePortalSqlV1(sql);
  await expect(
    measured.sql.begin((tx) => Promise.resolve(tx.unsafe('SYNTHETIC_SQL', ['SYNTHETIC_VALUE']))),
  ).rejects.toMatchObject({ code: '55P03' });
  const metric = measured.snapshot('admin-command', 'unavailable');
  expect(metric).toMatchObject({ queries: 1, rows: 0, lockTimeouts: 1, statementTimeouts: 0 });
  expect(JSON.stringify(metric)).not.toContain('SYNTHETIC');
  expect(
    portalMetricV1.safeParse({ ...metric, openRoleMs: 1, applicationMs: 2, attempts: 2 }).success,
  ).toBe(true);
  expect(portalMetricV1.safeParse({ ...metric, operation: 'publication' }).success).toBe(false);
  for (const extra of ['url', 'query', 'accountId', 'token', 'birthYear', 'ip', 'name']) {
    expect(portalMetricV1.safeParse({ ...metric, [extra]: 'SYNTHETIC_SECRET' }).success).toBe(
      false,
    );
  }
  expect(() =>
    emitPortalMetricV1(metric, () => {
      throw new Error('sink-unavailable');
    }),
  ).not.toThrow();
  const emitted: unknown[] = [];
  emitPortalMetricV1(metric, (value) => emitted.push(value));
  expect(emitted).toEqual([metric]);
});

it('accepts only bounded auth-burst aggregates', () => {
  const burst = { event: 'student-portal-auth-burst-v1', outcome: 'global-limited' } as const;
  expect(portalAuthBurstMetricV1.parse(burst)).toEqual(burst);
  expect(portalAuthBurstMetricV1.safeParse({ ...burst, subject: 'SYNTHETIC_SECRET' }).success).toBe(
    false,
  );

  const emitted: unknown[] = [];
  emitPortalAuthBurstMetricV1(burst, (value) => emitted.push(value));
  emitPortalAuthBurstMetricV1({ ...burst, subject: 'SYNTHETIC_SECRET' } as never, (value) =>
    emitted.push(value),
  );
  expect(emitted).toEqual([burst]);
});

it('accepts only a terminal auth result without reasons; next only with required (#1207)', () => {
  const base = { event: 'student-portal-auth-result-v1', step: 'login' } as const;
  expect(portalAuthResultMetricV1.parse({ ...base, outcome: 'denied' })).toEqual({
    ...base,
    outcome: 'denied',
  });
  expect(
    portalAuthResultMetricV1.parse({ ...base, outcome: 'required', next: 'risk' }),
  ).toMatchObject({ next: 'risk' });
  for (const invalid of [
    { ...base, outcome: 'required' },
    { ...base, outcome: 'denied', next: 'pin' },
    { ...base, outcome: 'denied', reason: 'retry-needed' },
    { ...base, outcome: 'denied', auditReason: 'retry-needed' },
    { ...base, outcome: 'issued', accountId: 'SYNTHETIC_SECRET' },
    { ...base, outcome: 'issued', device: { platform: 'ios' } },
    { ...base, step: 'session', outcome: 'issued' },
    { ...base, outcome: 'SYNTHETIC_SECRET' },
  ])
    expect(portalAuthResultMetricV1.safeParse(invalid).success).toBe(false);
  expect(() =>
    emitPortalAuthResultMetricV1({ ...base, outcome: 'issued' }, () => {
      throw new Error('sink');
    }),
  ).not.toThrow();
});

it('limits operation metrics to fixed family/result/duration and ignores failing sinks', () => {
  const metric = {
    event: 'student-portal-operation-burst-v1',
    operation: 'photo',
    outcome: 'limited',
    elapsedMs: 2,
  };
  expect(portalOperationBurstMetricV1.safeParse(metric).success).toBe(true);
  for (const field of ['accountId', 'key', 'ip', 'sql', 'token', 'cookie', 'payload'])
    expect(
      portalOperationBurstMetricV1.safeParse({ ...metric, [field]: 'SYNTHETIC' }).success,
    ).toBe(false);
  expect(
    portalOperationBurstMetricV1.safeParse({ ...metric, operation: 'unbounded-input' }).success,
  ).toBe(false);
  expect(() =>
    emitPortalOperationBurstMetricV1(metric, () => {
      throw new Error('sink');
    }),
  ).not.toThrow();
});
