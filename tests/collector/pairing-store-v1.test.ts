// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import {
  CollectorPairingStoreV1,
  collectorOpaqueHashV1,
  type CollectorPairingAuthorizationV1,
} from '../../server/collector/pairing-store-v1';
import type { CollectorSqlV1 } from '../../server/collector/authorization-store-v1';
import {
  collectorKeyThumbprintV1,
  type CollectorPublicKeyV1,
} from '../../server/collector/device-proof-v1';
import { retentionJobSqlV2 } from '../attendance/synthetic-fixture-v2';
let db: PGlite, publicKey: CollectorPublicKeyV1;
beforeAll(async () => {
  db = new PGlite();
  for (const name of [
    '0001_device_authorization.sql',
    '0002_pending_pairings.sql',
    '0006_pairing_rate_v1.sql',
    '0009_atomic_pairing_admission_v2.sql',
    '0015_session_authorization_v1.sql',
    '0018_drop_delegated_sign_in_columns_v1.sql',
    '0019_pairing_network_scope_v1.sql',
    '0021_pairing_states_v1.sql',
  ])
    await db.exec(
      await readFile(new URL('../../migrations/collector/' + name, import.meta.url), 'utf8'),
    );
  const key = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ]);
  const exported = await crypto.subtle.exportKey('jwk', key.publicKey);
  publicKey = { kty: 'EC', crv: 'P-256', x: exported.x!, y: exported.y!, ext: true };
}, 60_000);
afterAll(async () => {
  await db.close();
});
/** Pending pairing without network admission, as written before collector/0009. */
async function insertPairing(
  sql: CollectorSqlV1,
  input: {
    id: string;
    publicKey: CollectorPublicKeyV1;
    pollHash: string;
    displayCode: string;
    createdAt: number;
  },
) {
  await sql.query(
    `INSERT INTO collector_auth.pairings(id,public_key,key_thumbprint,poll_hash,display_code,created_at,expires_at)
    VALUES($1,$2::text::jsonb,$3,$4,$5,$6,$6::timestamptz+interval '10 minutes')`,
    [
      input.id,
      JSON.stringify(input.publicKey),
      await collectorKeyThumbprintV1(input.publicKey),
      input.pollHash,
      input.displayCode,
      new Date(input.createdAt).toISOString(),
    ],
  );
}
const id = '11111111-1111-4111-8111-111111111111',
  tenant = '22222222-2222-4222-8222-222222222222';
const actor = '33333333-3333-4333-8333-333333333333',
  client = '44444444-4444-4444-8444-444444444444';
async function fixture(age = 0) {
  await db.exec(
    'TRUNCATE collector_auth.pairings,collector_auth.challenges,collector_auth.devices,collector_auth.oauth_grants',
  );
  const sql: CollectorSqlV1 = {
    query: async <T extends Record<string, unknown>>(statement: string, parameters: unknown[]) =>
      (await db.query<T>(statement, parameters)).rows,
  };
  const store = new CollectorPairingStoreV1(sql),
    now = Date.now(),
    pollHash = await collectorOpaqueHashV1('synthetic-private-poll-secret');
  await insertPairing(sql, {
    id,
    publicKey,
    pollHash,
    displayCode: '123456',
    createdAt: now - age,
  });
  const grantId = crypto.randomUUID(),
    binding = {
      tenantId: tenant,
      actorId: actor,
      clientId: client,
      grantId,
      generation: 1,
      version: 0,
      originAuthenticatedAt: now - 1000,
    };
  const authorization: CollectorPairingAuthorizationV1 = {
    pairingId: id,
    binding,
    directory: {
      tenantId: tenant,
      actorId: actor,
      grantId,
      grantGeneration: 1,
      originAuthenticatedAt: binding.originAuthenticatedAt,
      directoryCheckedAt: now,
      directoryValidUntil: now + 300_000,
    },
  };
  return { store, pollHash, authorization };
}
describe('owner-only pending pairing and atomic initial registration', () => {
  it('enforces rate windows without counting denied requests', async () => {
    const f = await fixture(),
      one = 'client:' + 'a'.repeat(64),
      two = 'client:' + 'b'.repeat(64);
    await db.exec('TRUNCATE collector_auth.pairing_rate_v1');
    const offer = async (scope: string) =>
      f.store.createAdmitted(scope, {
        id: crypto.randomUUID(),
        publicKey,
        pollHash: 'e'.repeat(64),
        displayCode: '123456',
        createdAt: Date.now(),
      });
    for (let i = 0; i < 30; i++) expect(await offer(one)).toBe(true);
    expect(await offer(one)).toBe(false);
    expect(await offer(two)).toBe(true);
    let global = (
      await db.query<{ requests: number }>(
        "SELECT requests FROM collector_auth.pairing_rate_v1 WHERE scope='global'",
      )
    ).rows[0];
    expect(global?.requests).toBe(31);
    await db.exec(
      "UPDATE collector_auth.pairing_rate_v1 SET window_started_at=clock_timestamp()-interval '11 minutes'",
    );
    expect(await offer(one)).toBe(true);
    global = (
      await db.query<{ requests: number }>(
        "SELECT requests FROM collector_auth.pairing_rate_v1 WHERE scope='global'",
      )
    ).rows[0];
    expect(global?.requests).toBe(1);
    const count = (
      await db.query<{ n: string }>('SELECT count(*)::text AS n FROM collector_auth.pairings')
    ).rows[0];
    expect(Number(count?.n)).toBe(33);
  });
  it('does not create client scopes after global exhaustion', async () => {
    const f = await fixture();
    await db.exec('TRUNCATE collector_auth.pairing_rate_v1');
    await db.exec(
      "INSERT INTO collector_auth.pairing_rate_v1(scope,requests) VALUES('global',120)",
    );
    const before = (
      await db.query<{ n: string }>(
        'SELECT count(*)::text AS n FROM collector_auth.pairing_rate_v1',
      )
    ).rows[0]!.n;
    for (let i = 0; i < 20; i++)
      expect(
        await f.store.createAdmitted('client:' + i.toString(16).padStart(64, '0'), {
          id: crypto.randomUUID(),
          publicKey,
          pollHash: 'd'.repeat(64),
          displayCode: '123456',
          createdAt: Date.now(),
        }),
      ).toBe(false);
    const after = (
      await db.query<{ n: string }>(
        'SELECT count(*)::text AS n FROM collector_auth.pairing_rate_v1',
      )
    ).rows[0]!.n;
    expect(after).toBe(before);
  });
  it('does not consume global slots on origin limit or pending cap rejection', async () => {
    const f = await fixture(),
      one = 'client:' + 'f'.repeat(64),
      other = 'client:' + 'e'.repeat(64);
    await db.exec('TRUNCATE collector_auth.pairing_rate_v1');
    await db.query(
      "INSERT INTO collector_auth.pairing_rate_v1(scope,requests) VALUES($1,30),('global',10)",
      [one],
    );
    const offer = (scope: string) =>
      f.store.createAdmitted(scope, {
        id: crypto.randomUUID(),
        publicKey,
        pollHash: 'b'.repeat(64),
        displayCode: '123456',
        createdAt: Date.now(),
      });
    for (let i = 0; i < 25; i++) expect(await offer(one)).toBe(false);
    expect(
      (
        await db.query<{ requests: number }>(
          "SELECT requests FROM collector_auth.pairing_rate_v1 WHERE scope='global'",
        )
      ).rows[0]?.requests,
    ).toBe(10);
    expect(await offer(other)).toBe(true);
    await db.exec(`INSERT INTO collector_auth.pairings(id,public_key,key_thumbprint,poll_hash,display_code,created_at,expires_at)
      SELECT gen_random_uuid(),p.public_key,p.key_thumbprint,p.poll_hash,'123456',t.at,t.at+interval '10 minutes'
      FROM collector_auth.pairings p CROSS JOIN generate_series(1,77) n
      CROSS JOIN (SELECT clock_timestamp() AS at) t WHERE p.id='${id}'`);
    // One original fixture, one admitted second scope, 77 extras => 79;
    expect(await offer('client:' + 'c'.repeat(64))).toBe(true);
    const before = (
      await db.query<{ requests: number }>(
        "SELECT requests FROM collector_auth.pairing_rate_v1 WHERE scope='global'",
      )
    ).rows[0]?.requests;
    expect(await offer('client:' + 'd'.repeat(64))).toBe(false);
    expect(
      (
        await db.query<{ requests: number }>(
          "SELECT requests FROM collector_auth.pairing_rate_v1 WHERE scope='global'",
        )
      ).rows[0]?.requests,
    ).toBe(before);
    expect(
      Number(
        (
          await db.query<{ n: string }>(
            "SELECT count(*)::text AS n FROM collector_auth.pairings WHERE state='pending'",
          )
        ).rows[0]?.n,
      ),
    ).toBe(80);
  });
  it('accepts only the states the one-click authorization writes (collector/0021)', async () => {
    await fixture();
    for (const state of ['confirmed', 'exchanging'])
      await expect(
        db.query('UPDATE collector_auth.pairings SET state=$1 WHERE id=$2', [state, id]),
      ).rejects.toMatchObject({ code: '23514' });
    await db.query("UPDATE collector_auth.pairings SET state='cancelled' WHERE id=$1", [id]);
  });
  it('rolls back both budgets if the pending INSERT fails', async () => {
    const f = await fixture();
    await db.exec('TRUNCATE collector_auth.pairing_rate_v1');
    await expect(
      f.store.createAdmitted('client:' + 'a'.repeat(64), {
        id,
        publicKey,
        pollHash: 'f'.repeat(64),
        displayCode: '123456',
        createdAt: Date.now(),
      }),
    ).rejects.toThrow();
    expect((await db.query('SELECT scope FROM collector_auth.pairing_rate_v1')).rows).toHaveLength(
      0,
    );
  });
  it('reveals neither public key nor poll secret in browser view and isolates polling', async () => {
    const f = await fixture(),
      view = await f.store.browserView(id);
    expect(view?.display_code).toBe('123456');
    expect(view).not.toHaveProperty('poll_hash');
    expect(view).not.toHaveProperty('public_key');
    expect(await f.store.poll(id, 'f'.repeat(64))).toBeNull();
    expect(await f.store.poll(id, f.pollHash)).toEqual({ state: 'pending', device_id: null });
  });
  it('keeps the network each pairing was admitted from, also readable before collector/0019', async () => {
    const f = await fixture(),
      scope = 'client:' + 'a'.repeat(64),
      admitted = crypto.randomUUID();
    await db.exec('TRUNCATE collector_auth.pairing_rate_v1');
    expect((await f.store.browserView(id))?.client_scope).toBeNull();
    expect(
      await f.store.createAdmitted(scope, {
        id: admitted,
        publicKey,
        pollHash: 'e'.repeat(64),
        displayCode: '654321',
        createdAt: Date.now(),
      }),
    ).toBe(true);
    expect((await f.store.browserView(admitted))?.client_scope).toBe(scope);
    // D25: the server is published before the migration is applied.
    const before = new PGlite();
    try {
      for (const name of [
        '0001_device_authorization.sql',
        '0002_pending_pairings.sql',
        '0015_session_authorization_v1.sql',
        '0018_drop_delegated_sign_in_columns_v1.sql',
      ])
        await before.exec(
          await readFile(new URL('../../migrations/collector/' + name, import.meta.url), 'utf8'),
        );
      const beforeSql: CollectorSqlV1 = {
        query: async <T extends Record<string, unknown>>(statement: string, values: unknown[]) =>
          (await before.query<T>(statement, values)).rows,
      };
      const store = new CollectorPairingStoreV1(beforeSql);
      await insertPairing(beforeSql, {
        id,
        publicKey,
        pollHash: f.pollHash,
        displayCode: '123456',
        createdAt: Date.now(),
      });
      expect(await store.browserView(id)).toMatchObject({
        display_code: '123456',
        client_scope: null,
      });
    } finally {
      await before.close();
    }
  });
  it('authorizes a pending pairing once: one new grant and device with its key and origin', async () => {
    const f = await fixture();
    const results = await Promise.all(
      Array.from({ length: 8 }, () => f.store.authorize(f.authorization)),
    );
    expect(results.filter(Boolean)).toHaveLength(1);
    const grant = (
      await db.query<{ origin_authenticated_at: Date; state: string; actor_id: string }>(
        'SELECT origin_authenticated_at,state,actor_id FROM collector_auth.oauth_grants',
      )
    ).rows;
    expect(grant).toHaveLength(1);
    expect(grant[0]!.origin_authenticated_at.getTime()).toBe(
      f.authorization.binding.originAuthenticatedAt,
    );
    expect(grant[0]).toMatchObject({ state: 'active', actor_id: actor });
    const devices = (
      await db.query<{ public_key: unknown }>('SELECT public_key FROM collector_auth.devices')
    ).rows;
    expect(devices).toHaveLength(1);
    expect(devices[0]!.public_key).toEqual(publicKey);
    expect((await f.store.poll(id, f.pollHash))?.state).toBe('completed');
    expect(await f.store.browserView(id)).toBeNull();
  });
  it('authorizes only with evidence of the same grant, checked within its window', async () => {
    const f = await fixture(),
      { binding, directory } = f.authorization;
    const refused: CollectorPairingAuthorizationV1[] = [
      { ...f.authorization, pairingId: crypto.randomUUID() },
      { ...f.authorization, binding: { ...binding, generation: 2 } },
      { ...f.authorization, binding: { ...binding, version: 1 } },
      { ...f.authorization, directory: { ...directory, actorId: tenant } },
      { ...f.authorization, directory: { ...directory, grantId: crypto.randomUUID() } },
      {
        ...f.authorization,
        directory: { ...directory, originAuthenticatedAt: directory.originAuthenticatedAt - 1 },
      },
      {
        ...f.authorization,
        directory: { ...directory, directoryValidUntil: directory.directoryValidUntil + 1 },
      },
      {
        ...f.authorization,
        directory: {
          ...directory,
          directoryCheckedAt: directory.directoryCheckedAt - 301_000,
          directoryValidUntil: directory.directoryValidUntil - 301_000,
        },
      },
      {
        ...f.authorization,
        directory: {
          ...directory,
          directoryCheckedAt: directory.directoryCheckedAt + 60_000,
          directoryValidUntil: directory.directoryValidUntil + 60_000,
        },
      },
    ];
    for (const attempt of refused) expect(await f.store.authorize(attempt)).toBe(false);
    expect((await db.query('SELECT id FROM collector_auth.oauth_grants')).rows).toHaveLength(0);
    expect(await f.store.authorize(f.authorization)).toBe(true);
  });
  it('cancellation and expiry prevent the authorization', async () => {
    const f = await fixture();
    await f.store.cancel(id, f.pollHash);
    expect(await f.store.authorize(f.authorization)).toBe(false);
    expect((await f.store.poll(id, f.pollHash))?.state).toBe('cancelled');
    const expired = await fixture(601_000);
    expect(await expired.store.browserView(id)).toBeNull();
    expect(await expired.store.authorize(expired.authorization)).toBe(false);
    expect(await expired.store.poll(id, expired.pollHash)).toBeNull();
  });
  it('a cancellation after the authorization retires the unclaimed grant and device', async () => {
    const f = await fixture();
    expect(await f.store.authorize(f.authorization)).toBe(true);
    await f.store.cancel(id, f.pollHash);
    expect(await f.store.claim(id, f.pollHash)).toBe(false);
    const rows = (
      await db.query<{ state: string; revoked: boolean }>(
        `SELECT g.state,d.revoked_at IS NOT NULL AS revoked FROM collector_auth.oauth_grants g
        JOIN collector_auth.devices d ON d.grant_id=g.id`,
      )
    ).rows;
    expect(rows).toEqual([{ state: 'revoked', revoked: true }]);
  });
  it('the retention job retires an expired unclaimed pairing and purges only finished rows (collector/0022)', async () => {
    const f = await fixture();
    expect(await f.store.authorize(f.authorization)).toBe(true);
    const device = (await db.query<{ id: string }>('SELECT id FROM collector_auth.devices'))
      .rows[0]!.id;
    // Authorized, never claimed by its computer, and now expired.
    await db.query(
      `WITH stamp AS MATERIALIZED (SELECT clock_timestamp() AS now)
      UPDATE collector_auth.pairings SET created_at=stamp.now-interval '11 minutes',
      expires_at=stamp.now-interval '1 minute' FROM stamp WHERE id=$1`,
      [id],
    );
    const pairing = (
      age: string,
      state: string,
      code: string,
    ) => `INSERT INTO collector_auth.pairings(id,public_key,key_thumbprint,poll_hash,display_code,created_at,expires_at,state)
      SELECT gen_random_uuid(),public_key,key_thumbprint,poll_hash,'${code}',t.ts,t.ts+interval '10 minutes','${state}'
      FROM collector_auth.pairings,(SELECT clock_timestamp()-interval '${age}' AS ts) t WHERE id='${id}'`;
    await db.exec(
      pairing('2 days', 'cancelled', '000001') + ';' + pairing('1 hour', 'cancelled', '000002'),
    );
    const challenge = (
      nonce: string,
      age: string,
    ) => `INSERT INTO collector_auth.challenges(nonce_hash,device_id,generation,key_thumbprint,issued_at,expires_at)
      SELECT '${nonce.repeat(64)}',id,1,key_thumbprint,t.ts,t.ts+interval '60 seconds'
      FROM collector_auth.devices,(SELECT clock_timestamp()-interval '${age}' AS ts) t WHERE id='${device}'`;
    await db.exec(challenge('a', '2 hours') + ';' + challenge('b', '0 seconds'));
    await db.exec(
      retentionJobSqlV2(
        'expired',
        'revoked',
        'retired',
        'cancelled',
        'challenge_cleanup',
        'pairing_cleanup',
      ),
    );
    expect(
      (
        await db.query(
          `SELECT g.state,d.revoked_at IS NOT NULL AS revoked FROM collector_auth.oauth_grants g
          JOIN collector_auth.devices d ON d.grant_id=g.id`,
        )
      ).rows,
    ).toEqual([{ state: 'revoked', revoked: true }]);
    expect(
      (
        await db.query(
          'SELECT display_code,state,device_id FROM collector_auth.pairings ORDER BY display_code',
        )
      ).rows,
    ).toEqual([
      { display_code: '000002', state: 'cancelled', device_id: null },
      { display_code: '123456', state: 'cancelled', device_id: null },
    ]);
    expect((await db.query('SELECT nonce_hash FROM collector_auth.challenges')).rows).toEqual([
      { nonce_hash: 'b'.repeat(64) },
    ]);
  });
  it('rolls back the new grant when device registration fails inside the same statement', async () => {
    const f = await fixture();
    await db.exec(`CREATE FUNCTION collector_auth.synthetic_reject_device() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'synthetic-device-failure'; END; $$;
      CREATE TRIGGER synthetic_reject_device BEFORE INSERT ON collector_auth.devices FOR EACH ROW EXECUTE FUNCTION collector_auth.synthetic_reject_device();`);
    try {
      await expect(f.store.authorize(f.authorization)).rejects.toThrow('synthetic-device-failure');
      expect((await db.query('SELECT id FROM collector_auth.oauth_grants')).rows).toHaveLength(0);
      expect((await f.store.poll(id, f.pollHash))?.state).toBe('pending');
    } finally {
      await db.exec(
        'DROP TRIGGER synthetic_reject_device ON collector_auth.devices;DROP FUNCTION collector_auth.synthetic_reject_device();',
      );
    }
  });
});
