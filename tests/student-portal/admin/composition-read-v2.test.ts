// @vitest-environment node
import { expect, it } from 'vitest';
import { portalAdminRpcV1 } from '../../../server/student-portal/composition/admin-v1';
import { assertPortalMonitoringContextV1 } from '../../../server/student-portal/composition/monitoring-v1';
import { portalReconciliationCredentialsRpcV1 } from '../../../server/student-portal/composition/reconciliation-v1';
import { portalReportCardQrRpcV1 } from '../../../server/student-portal/composition/report-card-qr-v1';
import { readContextV2, READ_CLASS_V2, READ_TENANT_V2 } from './read-fixture-v2';
const env = {
  PORTAL_ENVIRONMENT: 'production',
  PORTAL_ORIGIN: 'https://aluno.escolaieda.com',
  PORTAL_ADMIN_TENANT_ID: READ_TENANT_V2,
  PORTAL_SERVING_ENABLED: 'false',
};
const input = { contractVersion: 2, operation: 'accounts-read', scope: READ_CLASS_V2, page: {} };
it('recognizes V2 at the actual RPC boundary while preserving the serving, tenant and write guards', async () => {
  expect((await portalAdminRpcV1(env, 'query', readContextV2(), input)).state).toBe('unavailable');
  expect(
    (await portalAdminRpcV1(env, 'query', readContextV2(), { ...input, role: 'ADMINISTRADOR' }))
      .state,
  ).toBe('invalid-request');
  expect(
    (
      await portalAdminRpcV1(
        { ...env, PORTAL_ENVIRONMENT: 'preview' },
        'query',
        readContextV2(),
        input,
      )
    ).state,
  ).toBe('forbidden');
  expect(
    (
      await portalAdminRpcV1(
        env,
        'query',
        { ...readContextV2(), tenantId: crypto.randomUUID() },
        input,
      )
    ).state,
  ).toBe('forbidden');
  expect((await portalAdminRpcV1(env, 'command', readContextV2(), input)).state).toBe('forbidden');
  expect(
    (
      await portalAdminRpcV1(
        env,
        'command',
        { ...readContextV2(), capability: 'platform.settings.write' },
        input,
      )
    ).state,
  ).toBe('invalid-request');
});
it('refuses a context signed more than five minutes ago at every private RPC', async () => {
  const stale = {
    ...readContextV2(),
    capability: 'platform.settings.write' as const,
    authenticatedAt: new Date(Date.now() - 301_000).toISOString(),
  };
  const serving = { ...env, PORTAL_SERVING_ENABLED: 'true' };
  expect((await portalAdminRpcV1(serving, 'query', stale, input)).state).toBe('forbidden');
  expect((await portalReconciliationCredentialsRpcV1(serving, stale, {})).state).toBe('forbidden');
  expect((await portalReportCardQrRpcV1(serving, stale, {})).state).toBe('forbidden');
  expect(() => assertPortalMonitoringContextV1(serving, stale)).toThrow('portal-monitor-forbidden');
});
it("guards the report cards' QR: a valid request only, and only while the Portal serves", async () => {
  const request = { contractVersion: 1, studentIds: [101, 102] };
  expect((await portalReportCardQrRpcV1(env, readContextV2(), request)).state).toBe('unavailable');
  expect(
    (await portalReportCardQrRpcV1(env, readContextV2(), { ...request, studentIds: [7, 7] })).state,
  ).toBe('invalid-request');
  expect(
    (
      await portalReportCardQrRpcV1(
        env,
        { ...readContextV2(), tenantId: crypto.randomUUID() },
        request,
      )
    ).state,
  ).toBe('forbidden');
});
