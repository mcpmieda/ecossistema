// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { portalMaintenanceHealthV1 } from '../../../server/student-portal/observability/maintenance-health-v1';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresResultV1,
} from '../../../server/student-portal/persistence/postgres-persistence-v1';

function query(fixture: Record<string, unknown>, liveOutbox = true): StudentPortalPostgresQueryV1 {
  return {
    unsafe: async <Row extends Record<string, unknown> = Record<string, unknown>>(sql: string) => {
      const rows = sql.includes("to_regclass('student_portal.live_event_outbox_v1')")
        ? [{ live_outbox: liveOutbox }]
        : [fixture];
      return Object.assign(rows, {
        count: rows.length,
      }) as unknown as StudentPortalPostgresResultV1<Row>;
    },
  };
}

const healthy = {
  expired_ip: 0,
  expired_audit: 0,
  overdue_ip: false,
  live_backlog: false,
  live_pending: 0,
  live_retrying: 0,
  oldest_live_due_ms: 0,
  waiting_connections: 0,
  oldest_waiting_query_ms: 0,
} as const;

describe('portal maintenance health bounded backlog metrics', () => {
  it('returns only aggregate depth and age for the live queue', async () => {
    const health = await portalMaintenanceHealthV1(
      query({
        ...healthy,
        live_pending: 185,
        live_retrying: 12,
        oldest_live_due_ms: 91_000,
      }),
    );

    expect(health).toMatchObject({
      status: 'normal',
      liveOutboxAvailable: true,
      livePending: 185,
      liveRetrying: 12,
      oldestLiveDueMs: 91_000,
    });
    for (const forbidden of ['accountId', 'studentId', 'classId', 'payload', 'sql'])
      expect(Object.keys(health)).not.toContain(forbidden);
  });

  it('still sends the constant legacy queue keys required by the previous Centro', async () => {
    // The official deploy publishes the Portal Worker before the Centro, whose previous validator
    // accepts only this exact key set.
    const health = await portalMaintenanceHealthV1(query(healthy));
    expect(Object.keys(health).sort()).toEqual(
      [
        'status',
        'liveOutboxAvailable',
        'expiredIp',
        'expiredAudit',
        'backlog',
        'exhausted',
        'publicationDue',
        'oldestPublicationDueMs',
        'liveBacklog',
        'livePending',
        'liveRetrying',
        'oldestLiveDueMs',
        'waitingConnections',
        'oldestWaitingQueryMs',
      ].sort(),
    );
    expect(health).toMatchObject({
      backlog: false,
      exhausted: false,
      publicationDue: 0,
      oldestPublicationDueMs: 0,
    });
  });

  it('marks a stale live outbox as attention without escalating normal retries', async () => {
    await expect(
      portalMaintenanceHealthV1(
        query({
          ...healthy,
          live_backlog: true,
          live_pending: 73,
          live_retrying: 9,
          oldest_live_due_ms: 301_000,
        }),
      ),
    ).resolves.toMatchObject({
      status: 'attention',
      liveBacklog: true,
      livePending: 73,
      liveRetrying: 9,
    });
  });

  it('keeps overdue raw IP purges at intervention priority', async () => {
    await expect(
      portalMaintenanceHealthV1(query({ ...healthy, overdue_ip: true, expired_ip: 3 })),
    ).resolves.toMatchObject({ status: 'intervention', expiredIp: 3 });
  });

  it('keeps pre-0011 Portal catalogs diagnosable with neutral live metrics', async () => {
    await expect(portalMaintenanceHealthV1(query(healthy, false))).resolves.toMatchObject({
      status: 'normal',
      liveOutboxAvailable: false,
      liveBacklog: false,
      livePending: 0,
      liveRetrying: 0,
      oldestLiveDueMs: 0,
    });
  });
});
