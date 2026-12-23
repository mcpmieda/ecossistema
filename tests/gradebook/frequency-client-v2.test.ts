// @vitest-environment node
import { expect, it } from 'vitest';
import { createFrequencyAdminClientV2 } from '../../src/features/gradebook/import/frequency-client-v2';

/** The status the server sends the ADM: the student report's state goes only to the Coletor. */
function serverStatus(extra: Record<string, unknown> = {}) {
  return {
    contractVersion: 2,
    state: 'ready',
    academicYear: 2026,
    serverTime: '2026-11-10T21:14:00.000Z',
    reading: 'agenda',
    settings: {
      revision: 7,
      paused: false,
      schedule: null,
      reportSchedule: {
        timezone: 'America/Sao_Paulo',
        enabled: true,
        every: 60,
        from: '07:00',
        to: '17:00',
        weekdays: [1, 2, 3, 4, 5],
      },
    },
    lease: null,
    classes: [],
    devices: [],
    collections: [],
    conflicts: [],
    unresolved: [],
    failures: [],
    ...extra,
  };
}
const answer = (body: unknown) => async () => Response.json(body);

it('accepts the status with the student report agenda', async () => {
  const client = createFrequencyAdminClientV2(answer(serverStatus()));
  const status = await client.status(new AbortController().signal, 2026);
  expect(status.settings.reportSchedule?.every).toBe(60);
});

it('accepts the status without a report agenda', async () => {
  const body = serverStatus();
  body.settings.reportSchedule = null as never;
  const client = createFrequencyAdminClientV2(answer(body));
  await expect(client.status(new AbortController().signal, 2026)).resolves.toMatchObject({
    settings: { reportSchedule: null },
  });
});

it('still refuses an unknown field', async () => {
  const client = createFrequencyAdminClientV2(answer(serverStatus({ surprise: true })));
  await expect(client.status(new AbortController().signal, 2026)).rejects.toMatchObject({
    state: 'unavailable',
  });
});
