// @vitest-environment node
// Real disposable PostgreSQL concurrency test: NEVER runs against Supabase.
import postgres from 'postgres';
import { readFile } from 'node:fs/promises';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { CollectorPairingStoreV1 } from '../../server/collector/pairing-store-v1';
import {
  CollectorAuthorizationStoreV1,
  type CollectorSqlV1,
} from '../../server/collector/authorization-store-v1';
import {
  collectorKeyThumbprintV1,
  type CollectorPublicKeyV1,
} from '../../server/collector/device-proof-v1';

const url = process.env.ATTENDANCE_TEST_POSTGRES_URL;
const expectedMarker = '00000000-0000-4000-8000-000000000001';
let connection: ReturnType<typeof postgres>,
  pool: ReturnType<typeof postgres>,
  store: CollectorPairingStoreV1,
  adapter: CollectorSqlV1,
  publicKey: CollectorPublicKeyV1;

beforeAll(async () => {
  if (!url) return; // The generic npm test has no isolated PostgreSQL service.
  if (!url.includes('127.0.0.1:5432/attendance_ephemeral_'))
    throw new Error('disposable-native-postgres-required');
  // Multi-statement migrations must use exactly one reserved connection.
  connection = postgres(url, { max: 1, prepare: false, connect_timeout: 5 });
  const evidence = await connection.unsafe(
    'SELECT marker::text AS marker FROM public.attendance_test_sandbox_v1',
  );
  if (evidence.length !== 1 || evidence[0]?.marker !== expectedMarker)
    throw new Error('disposable-native-postgres-marker-required');
  for (const migration of [
    '0001_device_authorization.sql',
    '0002_pending_pairings.sql',
    '0006_pairing_rate_v1.sql',
    '0009_atomic_pairing_admission_v2.sql',
    '0015_session_authorization_v1.sql',
    '0018_drop_delegated_sign_in_columns_v1.sql',
    '0019_pairing_network_scope_v1.sql',
    '0021_pairing_states_v1.sql',
  ]) {
    await connection.unsafe(
      await readFile(new URL('../../migrations/collector/' + migration, import.meta.url), 'utf8'),
    );
  }
  const key = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ]);
  const jwk = await crypto.subtle.exportKey('jwk', key.publicKey);
  publicKey = { kty: 'EC', crv: 'P-256', x: jwk.x!, y: jwk.y!, ext: true };
  // A separate pool with multiple real connections reproduces races.
  pool = postgres(url, { max: 25, prepare: false, connect_timeout: 5 });
  adapter = {
    query: async <T extends Record<string, unknown>>(statement: string, params: unknown[]) =>
      Array.from(await pool.unsafe(statement, params as never[])) as T[],
  };
  store = new CollectorPairingStoreV1(adapter);
}, 60_000);
afterAll(async () => {
  if (pool) await pool.end({ timeout: 2 });
  if (connection) await connection.end({ timeout: 2 });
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
const scope = (n: string) => 'client:' + n.repeat(64);
const offer = (target: string) =>
  store.createAdmitted(target, {
    id: crypto.randomUUID(),
    publicKey,
    pollHash: 'd'.repeat(64),
    displayCode: '123456',
    createdAt: Date.now(),
  });
const globalCount = async () =>
  Number(
    (
      await connection.unsafe(
        "SELECT requests FROM collector_auth.pairing_rate_v1 WHERE scope='global'",
      )
    )[0]?.requests ?? 0,
  );
describe.skipIf(!url)('real PostgreSQL multi-connection pairing admission', () => {
  it('authorizes a real PostgreSQL pairing exactly once among 24 concurrent clicks', async () => {
    await connection.unsafe(
      'TRUNCATE collector_auth.pairings,collector_auth.challenges,collector_auth.devices,collector_auth.oauth_grants,collector_auth.pairing_rate_v1',
    );
    const id = crypto.randomUUID(),
      now = Date.now();
    await insertPairing(adapter, {
      id,
      publicKey,
      pollHash: 'e'.repeat(64),
      displayCode: '123456',
      createdAt: now,
    });
    const click = () => {
      const binding = {
        tenantId: '11111111-1111-4111-8111-111111111111',
        actorId: '22222222-2222-4222-8222-222222222222',
        clientId: '33333333-3333-4333-8333-333333333333',
        grantId: crypto.randomUUID(),
        generation: 1,
        version: 0,
        originAuthenticatedAt: now - 60_000,
      };
      return store.authorize({
        pairingId: id,
        binding,
        directory: {
          tenantId: binding.tenantId,
          actorId: binding.actorId,
          grantId: binding.grantId,
          grantGeneration: 1,
          originAuthenticatedAt: binding.originAuthenticatedAt,
          directoryCheckedAt: now - 1000,
          directoryValidUntil: now + 299_000,
        },
      });
    };
    const outcomes = await Promise.all(Array.from({ length: 24 }, click));
    expect(outcomes.filter(Boolean)).toHaveLength(1);
    const committed = await connection.unsafe(
      `SELECT p.state,(SELECT count(*)::integer FROM collector_auth.oauth_grants) AS grants,
        (SELECT count(*)::integer FROM collector_auth.devices) AS devices
      FROM collector_auth.pairings p WHERE p.id=$1`,
      [id],
    );
    expect(committed[0]).toMatchObject({ state: 'completed', grants: 1, devices: 1 });
    expect(await click()).toBe(false); // No replay.
  });
  it('admits only one of 24 concurrent callers when their local budget is 29', async () => {
    await connection.unsafe('TRUNCATE collector_auth.pairings,collector_auth.pairing_rate_v1');
    await connection.unsafe(
      "INSERT INTO collector_auth.pairing_rate_v1(scope,requests) VALUES('global',5),($1,29)",
      [scope('a')],
    );
    const outcomes = await Promise.all(Array.from({ length: 24 }, () => offer(scope('a'))));
    expect(outcomes.filter(Boolean)).toHaveLength(1);
    expect(await globalCount()).toBe(6);
    const local = (
      await connection.unsafe(
        'SELECT requests FROM collector_auth.pairing_rate_v1 WHERE scope=$1',
        [scope('a')],
      )
    )[0];
    expect(local?.requests).toBe(30);
  });
  it('atomically admits only one pairing at capacity 79, with unique origins', async () => {
    await connection.unsafe('TRUNCATE collector_auth.pairings,collector_auth.pairing_rate_v1');
    const seed = crypto.randomUUID();
    await insertPairing(adapter, {
      id: seed,
      publicKey,
      pollHash: 'f'.repeat(64),
      displayCode: '123456',
      createdAt: Date.now(),
    });
    await connection.unsafe(
      `INSERT INTO collector_auth.pairings(id,public_key,key_thumbprint,poll_hash,display_code,created_at,expires_at)
      SELECT gen_random_uuid(),p.public_key,p.key_thumbprint,p.poll_hash,'123456',p.created_at,p.expires_at
      FROM collector_auth.pairings p CROSS JOIN generate_series(1,78) n WHERE p.id=$1`,
      [seed],
    );
    const results = await Promise.all(
      Array.from({ length: 24 }, (_, i) => offer('client:' + i.toString(16).padStart(64, '0'))),
    );
    expect(results.filter(Boolean)).toHaveLength(1);
    const pending = await connection.unsafe(
      "SELECT count(*)::integer AS n FROM collector_auth.pairings WHERE state='pending'",
    );
    expect(pending[0]?.n).toBe(80);
    expect(await globalCount()).toBe(1);
  });
});

describe.skipIf(!url)('real PostgreSQL multi-connection request authorization', () => {
  it('consumes one device nonce once among 24 concurrent requests', async () => {
    const id = () => crypto.randomUUID();
    const [grant, device, tenant, actor, client] = [id(), id(), id(), id(), id()];
    const keyThumbprint = await collectorKeyThumbprintV1(publicKey);
    const nonceHash = crypto.randomUUID().replaceAll('-', '').repeat(2);
    await adapter.query(
      `INSERT INTO collector_auth.oauth_grants(id,tenant_id,actor_id,client_id,generation,credential_version,
      origin_authenticated_at,state,directory_authorized,directory_checked_at,directory_valid_until)
      SELECT $1,$2,$3,$4,1,0,t-interval '1 hour','active',true,t,t+interval '5 minutes'
      FROM (SELECT date_trunc('milliseconds',clock_timestamp()) AS t) stamp`,
      [grant, tenant, actor, client],
    );
    await adapter.query(
      `INSERT INTO collector_auth.devices(id,grant_id,tenant_id,actor_id,public_key,key_thumbprint,generation,created_at)
      VALUES($1,$2,$3,$4,$5::text::jsonb,$6,1,clock_timestamp())`,
      [device, grant, tenant, actor, JSON.stringify(publicKey), keyThumbprint],
    );
    await adapter.query(
      `INSERT INTO collector_auth.challenges(nonce_hash,device_id,generation,key_thumbprint,issued_at,expires_at)
      SELECT $1,$2,1,$3,t,t+interval '60 seconds' FROM (SELECT clock_timestamp() AS t) stamp`,
      [nonceHash, device, keyThumbprint],
    );
    await adapter.query(
      `INSERT INTO collector_auth.pairings(id,public_key,key_thumbprint,poll_hash,display_code,created_at,expires_at,state,device_id,claimed_at)
      SELECT $1,d.public_key,d.key_thumbprint,$2,'654321',t,t+interval '10 minutes','completed',d.id,t
      FROM collector_auth.devices d CROSS JOIN (SELECT clock_timestamp() AS t) stamp WHERE d.id=$3`,
      [id(), nonceHash, device],
    );
    const authorization = new CollectorAuthorizationStoreV1(adapter);
    const proof = {
      deviceId: device,
      generation: 1,
      tenantId: tenant,
      actorId: actor,
      clientId: client,
      keyThumbprint,
      nonceHash,
      maximumExpiry: Date.now() + 300_000,
    };
    const attempts = await Promise.all(
      Array.from({ length: 24 }, () => authorization.consumeAndAuthorize(proof)),
    );
    expect(attempts.filter((value) => value !== null)).toHaveLength(1);
  });
});
