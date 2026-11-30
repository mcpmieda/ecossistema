import { z } from 'zod';
import {
  frequencyPayloadHashV2,
  type FrequencyActorV2,
} from '../../shared/attendance-contracts/frequency-v2';
import { CollectorAuthorizationStoreV1 } from './authorization-store-v1';
import { collectorOpaqueHashV1 } from './pairing-store-v1';
import {
  collectorLeaseExpiryV1,
  CollectorDirectoryErrorV1,
  readCollectorDirectoryV1,
  type CollectorDirectoryDependenciesV1,
  type CollectorDirectoryEvidenceV1,
  type CollectorGrantBindingV1,
} from './directory-v1';
import {
  COLLECTOR_AUDIENCE_V1,
  collectorAccountKeyV1,
  collectorProofPathV1,
  collectorPublicKeyV1,
  issueCollectorChallengeV1,
  verifyCollectorDeviceProofV1,
  type CollectorDeviceProofRecordV1,
  type CollectorChallengeV1,
  type CollectorProofPurposeV1,
} from './device-proof-v1';

const date = z
  .union([z.date(), z.string().datetime({ offset: true })])
  .transform((value) => (value instanceof Date ? value.getTime() : Date.parse(value)));
const snapshotSchema = z.object({
  device_id: z.string().uuid(),
  device_generation: z.number().int().positive(),
  tenant_id: z.string().uuid(),
  actor_id: z.string().uuid(),
  public_key: collectorPublicKeyV1,
  key_thumbprint: z.string(),
  device_revoked_at: date.nullable(),
  grant_id: z.string().uuid(),
  client_id: z.string().uuid(),
  grant_generation: z.number().int().positive(),
  credential_version: z.number().int().nonnegative(),
  origin_authenticated_at: date,
  state: z.enum(['active', 'needs_reauth', 'revoked']),
  grant_revoked_at: date.nullable(),
  directory_authorized: z.boolean(),
  directory_checked_at: date.nullable(),
  directory_valid_until: date.nullable(),
});
type Snapshot = z.infer<typeof snapshotSchema>;
/** Built once, not on every request; one copy for revoke, authorize and authorizeFrequency. */
const deviceIdSchema = z.string().uuid(),
  nonceSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/u);
const challengeRowSchema = z.object({
  generation: z.number().int().positive(),
  key_thumbprint: z.string(),
  issued_at: date,
  expires_at: date,
});
export class CollectorAccessErrorV1 extends Error {
  constructor(readonly reason: 'denied' | 'unavailable' | 'reauthentication-required') {
    super('collector-access-' + reason);
  }
}
const binding = (row: Snapshot): CollectorGrantBindingV1 => ({
  tenantId: row.tenant_id,
  actorId: row.actor_id,
  clientId: row.client_id,
  grantId: row.grant_id,
  generation: row.grant_generation,
  version: row.credential_version,
  originAuthenticatedAt: row.origin_authenticated_at,
});
const record = (row: Snapshot): CollectorDeviceProofRecordV1 => ({
  deviceId: row.device_id,
  generation: row.device_generation,
  tenantId: row.tenant_id,
  actorId: row.actor_id,
  publicKey: row.public_key,
  keyThumbprint: row.key_thumbprint,
  revokedAt: row.device_revoked_at,
});
const evidence = (row: Snapshot): CollectorDirectoryEvidenceV1 | null =>
  row.directory_authorized &&
  row.directory_checked_at !== null &&
  row.directory_valid_until !== null
    ? {
        tenantId: row.tenant_id,
        actorId: row.actor_id,
        grantId: row.grant_id,
        grantGeneration: row.grant_generation,
        originAuthenticatedAt: row.origin_authenticated_at,
        directoryCheckedAt: row.directory_checked_at,
        directoryValidUntil: row.directory_valid_until,
      }
    : null;
/** Renew directory evidence that has less than this left (window is 5 minutes). */
const DIRECTORY_RENEW_MARGIN_MS = 90_000;
/** Purpose-bound nonce storage, the same when a challenge is saved and when it is consumed: one
 * proof can never be replayed under another purpose. */
function noncePrefixV1(purpose: CollectorProofPurposeV1, requestHash?: string): string {
  if (purpose === 'collector-revoke') return 'collector-revoke:';
  if (purpose === 'collector-frequency') return 'collector-frequency:' + requestHash + ':';
  return '';
}

/** Internal broker only. No handler may serialize snapshots or directory results.
 * Public methods emit only a challenge or a collector-specific authorization receipt. */
export class CollectorAccessServiceV1 {
  constructor(
    private readonly store: CollectorAuthorizationStoreV1,
    private readonly config: { tenantId: string; clientId: string; adminGroupId: string },
    private readonly dependencies: CollectorDirectoryDependenciesV1,
  ) {}

  private async active(deviceId: string, forRevoke = false): Promise<Snapshot> {
    const value = snapshotSchema.safeParse(
      await this.store.snapshot(deviceIdSchema.parse(deviceId), forRevoke),
    );
    if (!value.success) throw new CollectorAccessErrorV1('denied');
    const row = value.data;
    if (
      (!forRevoke &&
        (row.device_revoked_at !== null ||
          row.grant_revoked_at !== null ||
          row.state !== 'active')) ||
      row.tenant_id !== this.config.tenantId ||
      row.client_id !== this.config.clientId
    )
      throw new CollectorAccessErrorV1('denied');
    return row;
  }

  async challenge(
    deviceId: string,
    purpose: CollectorProofPurposeV1 = 'collector-access',
    requestHash?: string,
  ): Promise<CollectorChallengeV1> {
    const row = await this.active(deviceId, purpose === 'collector-revoke');
    const challenge = await issueCollectorChallengeV1(
      { ...record(row), revokedAt: purpose === 'collector-revoke' ? null : row.device_revoked_at },
      this.dependencies.now(),
      purpose,
      requestHash,
    );
    const prefix = noncePrefixV1(purpose, challenge.requestHash);
    await this.store.saveChallenge({
      nonceHash: await collectorOpaqueHashV1(prefix + challenge.nonce),
      deviceId: row.device_id,
      generation: challenge.generation,
      keyThumbprint: challenge.keyThumbprint,
      issuedAt: challenge.issuedAt,
      expiresAt: challenge.expiresAt,
    });
    return challenge;
  }

  /** The saved challenge this proof answers, rebuilt from the database and verified: one rule for
   * the three purposes. */
  private async proven(
    input: { deviceId: string; nonce: string; signature: string },
    purpose: CollectorProofPurposeV1,
    requestHash?: string,
  ): Promise<{ row: Snapshot; hash: string }> {
    const revoke = purpose === 'collector-revoke';
    const row = await this.active(input.deviceId, revoke),
      nonce = nonceSchema.parse(input.nonce),
      hash = await collectorOpaqueHashV1(noncePrefixV1(purpose, requestHash) + nonce);
    const saved = challengeRowSchema.safeParse(await this.store.challenge(input.deviceId, hash));
    if (!saved.success) throw new CollectorAccessErrorV1('denied');
    const challenge: CollectorChallengeV1 = {
      deviceId: row.device_id,
      generation: saved.data.generation,
      accountKey: await collectorAccountKeyV1(row.tenant_id, row.actor_id),
      keyThumbprint: saved.data.key_thumbprint,
      nonce,
      audience: COLLECTOR_AUDIENCE_V1,
      method: 'POST',
      path: collectorProofPathV1(purpose),
      purpose,
      ...(requestHash === undefined ? {} : { requestHash }),
      issuedAt: saved.data.issued_at,
      expiresAt: saved.data.expires_at,
    };
    try {
      await verifyCollectorDeviceProofV1({
        record: revoke ? { ...record(row), revokedAt: null } : record(row),
        challenge,
        signature: input.signature,
        now: this.dependencies.now(),
        purpose,
      });
    } catch {
      throw new CollectorAccessErrorV1('denied');
    }
    return { row, hash };
  }

  async revoke(input: {
    deviceId: string;
    nonce: string;
    signature: string;
  }): Promise<{ revoked: true }> {
    const { row, hash } = await this.proven(input, 'collector-revoke');
    if (
      !(await this.store.consumeAndRevoke({
        deviceId: row.device_id,
        generation: row.device_generation,
        tenantId: row.tenant_id,
        actorId: row.actor_id,
        clientId: row.client_id,
        keyThumbprint: row.key_thumbprint,
        nonceHash: hash,
      }))
    )
      throw new CollectorAccessErrorV1('denied');
    return { revoked: true };
  }

  private async fresh(row: Snapshot): Promise<Snapshot> {
    const existing = evidence(row);
    // Evidence about to expire is renewed now: the grant returned here covers
    // the requests that follow it (status, lease, send), and evidence that ran
    // out a few seconds after this check made them fail as not-authorized.
    let stillValid = false;
    if (existing) {
      try {
        collectorLeaseExpiryV1(binding(row), existing, this.dependencies.now());
        stillValid = true;
      } catch {
        /* Expired directory evidence never gets extended by local revocation checks. */
      }
      if (
        stillValid &&
        existing.directoryValidUntil - this.dependencies.now() > DIRECTORY_RENEW_MARGIN_MS
      )
        return row;
    }
    try {
      return await this.renew(row);
    } catch (error) {
      // An early renewal that could not run (another request is renewing, the
      // directory is briefly down) keeps the evidence that is still valid.
      if (stillValid && error instanceof CollectorAccessErrorV1 && error.reason === 'unavailable')
        return row;
      throw error;
    }
  }

  private async renew(row: Snapshot): Promise<Snapshot> {
    const owner = crypto.randomUUID(),
      source = binding(row);
    if (!(await this.store.claimRefresh(source.grantId, source.generation, source.version, owner)))
      throw new CollectorAccessErrorV1('unavailable');
    try {
      const checked = await readCollectorDirectoryV1({
        binding: source,
        expectedTenantId: this.config.tenantId,
        expectedClientId: this.config.clientId,
        adminGroupId: this.config.adminGroupId,
        dependencies: this.dependencies,
      });
      if (
        !(await this.store.commitRefresh({
          grantId: source.grantId,
          generation: source.generation,
          version: source.version,
          owner,
          directoryCheckedAt: checked.directoryCheckedAt,
        }))
      )
        throw new CollectorAccessErrorV1('denied');
      return await this.active(row.device_id);
    } catch (error) {
      if (error instanceof CollectorDirectoryErrorV1 && error.reason !== 'unavailable') {
        await this.store.suspendGrant(source.grantId, source.generation, owner);
        throw new CollectorAccessErrorV1('reauthentication-required');
      }
      throw error instanceof CollectorAccessErrorV1
        ? error
        : new CollectorAccessErrorV1('unavailable');
    } finally {
      // Never in place of the original error: the claim also lapses by itself in 20 s.
      await this.store
        .releaseRefresh(source.grantId, source.generation, source.version, owner)
        .catch(() => undefined);
    }
  }

  /** Fresh directory evidence, then the nonce consumed while device and grant are still as proven. */
  private async consumeFresh(row: Snapshot, hash: string) {
    const current = await this.fresh(row),
      checked = evidence(current);
    if (
      !checked ||
      current.device_generation !== row.device_generation ||
      current.grant_id !== row.grant_id
    )
      throw new CollectorAccessErrorV1('denied');
    collectorLeaseExpiryV1(binding(current), checked, this.dependencies.now());
    const expires = await this.store.consumeAndAuthorize({
      deviceId: current.device_id,
      generation: current.device_generation,
      tenantId: current.tenant_id,
      actorId: current.actor_id,
      clientId: current.client_id,
      keyThumbprint: current.key_thumbprint,
      nonceHash: hash,
      maximumExpiry: checked.directoryValidUntil,
    });
    if (expires === null) throw new CollectorAccessErrorV1('denied');
    return { current, checked, expires };
  }

  async authorize(input: { deviceId: string; nonce: string; signature: string }) {
    const { row, hash } = await this.proven(input, 'collector-access');
    const { current, checked, expires } = await this.consumeFresh(row, hash);
    return {
      contractVersion: 2,
      authenticated: true,
      authorized: true,
      capability: 'frequency.collector.use',
      identityKey:
        current.device_id +
        ':' +
        (await collectorAccountKeyV1(current.tenant_id, current.actor_id)),
      expiresAt: new Date(expires).toISOString(),
      checkedAt: new Date(this.dependencies.now()).toISOString(),
      directoryCheckedAt: new Date(checked.directoryCheckedAt).toISOString(),
      directoryValidUntil: new Date(checked.directoryValidUntil).toISOString(),
      revocationChecked: true,
    };
  }

  /** Internal authorization for this exact payload; never a reusable bearer or caller-supplied identity. */
  async authorizeFrequency(
    input: { deviceId: string; nonce: string; signature: string },
    payload: unknown,
  ): Promise<FrequencyActorV2> {
    const requestHash = await frequencyPayloadHashV2(payload);
    const { row, hash } = await this.proven(input, 'collector-frequency', requestHash);
    const { current } = await this.consumeFresh(row, hash);
    return {
      mode: 'device',
      actorId: current.actor_id,
      tenantId: current.tenant_id,
      deviceId: current.device_id,
      deviceGeneration: current.device_generation,
      keyThumbprint: current.key_thumbprint,
    };
  }
}
