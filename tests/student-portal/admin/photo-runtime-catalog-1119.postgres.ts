import { readFileSync } from 'node:fs';
import postgres from 'postgres';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { beforeAll, afterAll, expect, it } from 'vitest';
import { PhotoCatalogRepositoryV1 } from '../../../server/student-photos/catalog-repository-v1';
import {
  PhotoWriteRepositoryV1,
  type PhotoWriteDatabaseV1,
} from '../../../server/student-photos/write-repository-v1';
import {
  photoWriteFingerprintV1,
  type PhotoAssetV1,
  type PhotoWriteContextV1,
  photoVariantMetadataV1,
} from '../../../shared/student-photos/write-v1';
import { migrationsOfV1 } from '../../support/school-database-v1';
import { portalTestDatabaseUrlV1 } from '../support/postgres-target-v1';

const target = portalTestDatabaseUrlV1('Photo catalog tests require disposable local PostgreSQL');
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const name = 'photo_runtime_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
let db: ReturnType<typeof postgres>,
  created = false;
let portrait: Uint8Array, avatar: Uint8Array;
const actor = crypto.randomUUID();
const hash = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
function adapter(): PhotoWriteDatabaseV1 {
  return {
    transaction: async (work) => {
      const box = await db.begin(async (tx) => {
        await tx.unsafe('SET LOCAL ROLE gradebook_app');
        return {
          value: await work({
            query: async (text, parameters = []) =>
              Array.from(await tx.unsafe(text, [...parameters] as never[])),
          }),
        };
      });
      return box.value;
    },
  };
}
function asset(
  bytes: Uint8Array,
  width: number,
  height: number,
  uid: string,
  requestId?: string,
  variant: 'portrait' | 'avatar' = 'portrait',
): PhotoAssetV1 {
  const digest = hash(bytes);
  return {
    driveId: 'student-photos',
    itemId: requestId
      ? `write/${uid}/${requestId}/${variant}-${digest}.webp`
      : `legacy/${uid}/${digest}.webp`,
    etag: digest,
    width,
    height,
    byteSize: bytes.length,
    sha256: digest,
  };
}
function planOf(assets: { portrait: PhotoAssetV1; avatar: PhotoAssetV1 }) {
  const metadata = (value: PhotoAssetV1) =>
    photoVariantMetadataV1.parse({
      width: value.width,
      height: value.height,
      byteSize: value.byteSize,
      sha256: value.sha256,
    });
  return { portrait: metadata(assets.portrait), avatar: metadata(assets.avatar) };
}
let people = 0;
/** A student of 2026 with an account, whose id is not the student's own. */
async function person() {
  const context: PhotoWriteContextV1 = { studentUid: crypto.randomUUID(), actorId: actor };
  const accountId = crypto.randomUUID();
  const studentId = ++people;
  await db.unsafe('INSERT INTO gradebook.student_identity(id) VALUES($1)', [context.studentUid]);
  await db.unsafe('INSERT INTO gradebook.aluno(id,ano,student_uid) VALUES($1,2026,$2)', [
    studentId,
    context.studentUid,
  ]);
  await db.unsafe('INSERT INTO student_portal.account(id,student_uid) VALUES($1,$2)', [
    accountId,
    context.studentUid,
  ]);
  return {
    context,
    accountId,
    studentId,
    catalog: new PhotoCatalogRepositoryV1(adapter()),
    writer: new PhotoWriteRepositoryV1(adapter()),
  };
}
beforeAll(async () => {
  await cluster.unsafe('CREATE DATABASE ' + name);
  created = true;
  const url = new URL(target);
  url.pathname = '/' + name;
  db = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  await db.unsafe(
    `CREATE SCHEMA gradebook;CREATE TABLE gradebook.student_identity(id uuid PRIMARY KEY);
    CREATE TABLE gradebook.aluno(id integer PRIMARY KEY,ano integer,student_uid uuid REFERENCES gradebook.student_identity(id));
    CREATE SCHEMA student_portal;CREATE TABLE student_portal.account(id uuid PRIMARY KEY,student_uid uuid REFERENCES gradebook.student_identity(id));`,
    [],
    { prepare: false },
  );
  for (const path of migrationsOfV1('student-photos'))
    await db.unsafe(readFileSync('migrations/' + path, 'utf8'), [], { prepare: false });
  portrait = new Uint8Array(
    await sharp({ create: { width: 30, height: 40, channels: 3, background: '#446699' } })
      .webp({ quality: 92 })
      .toBuffer(),
  );
  avatar = new Uint8Array(
    await sharp({ create: { width: 32, height: 32, channels: 3, background: '#446699' } })
      .webp({ quality: 92 })
      .toBuffer(),
  );
}, 30_000);
afterAll(async () => {
  await db?.end({ timeout: 2 });
  if (created) await cluster.unsafe('DROP DATABASE ' + name);
  await cluster.end({ timeout: 2 });
});

it('resolves account, card still to come and academic reference to the same permanent identity', async () => {
  const p = await person();
  const portal = (accountId: string, academicYear = 2026) =>
    p.catalog.resolve({ source: 'portal', academicYear, accountIds: [accountId] });
  expect(await portal(p.accountId)).toBe(p.context.studentUid);
  expect(
    await p.catalog.resolve({
      source: 'gradebook',
      academicYear: 2026,
      studentIds: [p.studentId],
    }),
  ).toBe(p.context.studentUid);
  // Before the first card the list gives the student's own id: the photo does not wait for it.
  await db.unsafe('DELETE FROM student_portal.account WHERE id=$1', [p.accountId]);
  expect(await portal(p.context.studentUid)).toBe(p.context.studentUid);
  // Nobody of another school year, nor an id that is of no student.
  await expect(portal(p.context.studentUid, 2027)).rejects.toMatchObject({ code: 'not-found' });
  await expect(portal(p.accountId)).rejects.toMatchObject({ code: 'not-found' });
});

it('publishes committed Storage paths, clears recovery bytes and revokes on removal', async () => {
  const p = await person();
  await p.catalog.initialize(p.context);
  const command = {
    requestId: crypto.randomUUID(),
    expectedRevision: null,
    kind: 'replace' as const,
  };
  const assets = {
    portrait: asset(portrait, 30, 40, p.context.studentUid, command.requestId),
    avatar: asset(avatar, 32, 32, p.context.studentUid, command.requestId, 'avatar'),
  };
  await p.writer.claim(p.context, command, planOf(assets), { portrait, avatar });
  await p.writer.commit(p.context, command.requestId, assets);
  await p.catalog.publish(p.context, 'portrait', assets.portrait);
  await p.catalog.publish(p.context, 'avatar', assets.avatar);
  await p.writer.complete(p.context, command.requestId);
  expect((await p.catalog.state(p.context)).portalReady).toBe(true);
  expect(
    await db.unsafe('SELECT request_id FROM student_photos.write_payload_v1 WHERE request_id=$1', [
      command.requestId,
    ]),
  ).toHaveLength(0);
  const remove = {
    requestId: crypto.randomUUID(),
    expectedRevision: command.requestId,
    kind: 'remove' as const,
  };
  await p.writer.claim(
    p.context,
    remove,
    { portrait: null, avatar: null },
    { portrait: null, avatar: null },
  );
  const delivery = await db.unsafe(
    'SELECT storage_path,revoked_at IS NOT NULL AS revoked FROM student_photos.portal_delivery_v1 WHERE student_uid=$1',
    [p.context.studentUid],
  );
  expect(delivery[0]).toMatchObject({ storage_path: null, revoked: true });
});

it('keeps recovery fenced and denies public writes to private catalog tables', async () => {
  const p = await person();
  await p.catalog.initialize(p.context);
  const command = {
    requestId: crypto.randomUUID(),
    expectedRevision: null,
    kind: 'replace' as const,
  };
  const assets = {
    portrait: asset(portrait, 30, 40, p.context.studentUid, command.requestId),
    avatar: asset(avatar, 32, 32, p.context.studentUid, command.requestId, 'avatar'),
  };
  const receipt = await p.writer.claim(p.context, command, planOf(assets), { portrait, avatar });
  const next = { ...p.context, actorId: crypto.randomUUID() };
  const fingerprint = await photoWriteFingerprintV1(next, command, receipt.plan);
  await adapter().transaction((tx) =>
    tx.query('SELECT student_photos.takeover_write_v1($1::uuid,$2::uuid,$3::uuid,$4)', [
      next.studentUid,
      next.actorId,
      command.requestId,
      fingerprint,
    ]),
  );
  await expect(p.writer.commit(p.context, command.requestId, assets)).rejects.toThrow(
    'receipt-conflict',
  );
  expect((await p.writer.commit(next, command.requestId, assets)).actorId).toBe(next.actorId);
  const audit = await db.unsafe(
    'SELECT previous_actor::text,acting_actor::text FROM student_photos.recovery_audit_v1 WHERE request_id=$1',
    [command.requestId],
  );
  expect(audit[0]).toMatchObject({ previous_actor: p.context.actorId, acting_actor: next.actorId });
  await expect(
    p.catalog.publish(next, 'portrait', { ...assets.portrait, itemId: 'write/other.webp' }),
  ).rejects.toThrow('photo-storage-publication-conflict');
  const roles = await db.unsafe(
    "SELECT has_function_privilege('student_portal_app','student_photos.publish_storage_asset_v1(uuid,uuid,text,jsonb)','EXECUTE') AS portal_publish",
  );
  expect(roles[0]).toMatchObject({ portal_publish: false });
  const grants = await db.unsafe(
    "SELECT has_table_privilege('gradebook_app','student_photos.asset_delivery_v1','INSERT') AS direct_insert,has_table_privilege('student_portal_app','student_photos.asset_delivery_v1','DELETE') AS portal_delete",
  );
  expect(grants[0]).toMatchObject({ direct_insert: false, portal_delete: false });
});

it('reads the avatar image of several subjects in one statement, as the runtime role', async () => {
  const edited = await person();
  await edited.catalog.initialize(edited.context);
  const command = {
    requestId: crypto.randomUUID(),
    expectedRevision: null,
    kind: 'replace' as const,
  };
  const assets = {
    portrait: asset(portrait, 30, 40, edited.context.studentUid, command.requestId),
    avatar: asset(avatar, 32, 32, edited.context.studentUid, command.requestId, 'avatar'),
  };
  await edited.writer.claim(edited.context, command, planOf(assets), { portrait, avatar });
  await edited.writer.commit(edited.context, command.requestId, assets);
  // A portrait without an avatar, written straight into the catalog.
  const adopted = await person();
  const original = asset(portrait, 30, 40, adopted.context.studentUid);
  await db.unsafe(
    "INSERT INTO student_photos.photo_family_v1(student_uid,revision,assets) VALUES($1::uuid,gen_random_uuid(),jsonb_build_object('portrait',$2::text::jsonb,'avatar',NULL))",
    [adopted.context.studentUid, JSON.stringify(original)],
  );
  const without = await person();
  const portal = (accountId: string) => ({
    source: 'portal' as const,
    academicYear: 2026,
    accountIds: [accountId],
  });
  // The avatar when there is one, the portrait while there is none, nothing without a photo,
  // and no person at all for a reference that resolves to nobody.
  expect(
    await edited.catalog.avatarFamilies([
      portal(edited.accountId),
      portal(adopted.accountId),
      portal(without.accountId),
      portal(crypto.randomUUID()),
      { source: 'gradebook', academicYear: 2026, studentIds: [edited.studentId] },
    ]),
  ).toEqual([
    { uid: edited.context.studentUid, asset: assets.avatar },
    { uid: adopted.context.studentUid, asset: original },
    { uid: without.context.studentUid, asset: null },
    null,
    { uid: edited.context.studentUid, asset: assets.avatar },
  ]);
});
