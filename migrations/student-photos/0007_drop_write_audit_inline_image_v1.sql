-- Audit of 25/11/2026 (BD-015, ENX-018), owner decisions D06, D19 and D25 of 29/11/2026.
-- Removes what the Centro no longer writes or calls since the deploy that precedes it:
--   * student_photos.write_audit_v1, the step-by-step trail of each photo save, never read. Who
--     changed the photo and when stays in write_operation_v1 (actor_id, created_at, updated_at);
--   * image_webp in asset_delivery_v1 and portal_delivery_v1, always NULL since the Storage cutover
--     (0005): storage_path becomes mandatory in asset_delivery_v1;
--   * initialize_family_v1(uuid,uuid,jsonb,jsonb), whose last two arguments could only be NULL: the
--     Centro creates the empty family with the same INSERT as a first save.
-- APPLY AFTER that deploy. Aborts without changing anything if an inline image still exists.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM student_photos.asset_delivery_v1 WHERE image_webp IS NOT NULL OR storage_path IS NULL)
    OR EXISTS(SELECT 1 FROM student_photos.portal_delivery_v1 WHERE image_webp IS NOT NULL)
  THEN RAISE EXCEPTION 'photo-inline-bytes-present'; END IF;
END $$;

DROP TABLE student_photos.write_audit_v1;

-- Same functions as 0005, keeping owner and grants, without the column (PL/pgSQL bodies do not
-- register a dependency on it, so they are replaced before the column is dropped).
CREATE OR REPLACE FUNCTION student_photos.revoke_changed_portrait_v1()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
  IF NEW.assets->'portrait' IS DISTINCT FROM OLD.assets->'portrait'
    OR (NEW.revision IS DISTINCT FROM OLD.revision AND NEW.assets->'portrait'='null'::jsonb) THEN
    UPDATE student_photos.portal_delivery_v1
      SET storage_path=NULL,revoked_at=statement_timestamp()
      WHERE student_uid=NEW.student_uid;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION student_photos.publish_storage_asset_v1(p_uid uuid,p_actor uuid,p_variant text,p_asset jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE family student_photos.photo_family_v1%ROWTYPE; image_revision uuid;
  digest text; object_path text; w integer; h integer; size integer;
BEGIN
  SELECT * INTO family FROM student_photos.photo_family_v1 WHERE student_uid=p_uid FOR UPDATE;
  IF NOT FOUND OR family.revision IS NULL OR p_actor IS NULL OR p_variant IS NULL
    OR p_variant NOT IN ('portrait','avatar')
    OR p_asset IS NULL OR family.assets->p_variant IS DISTINCT FROM p_asset
    THEN RAISE EXCEPTION 'photo-storage-publication-conflict' USING ERRCODE='40001'; END IF;
  digest:=p_asset->>'sha256'; object_path:=p_asset->>'itemId';
  w:=(p_asset->>'width')::integer; h:=(p_asset->>'height')::integer;
  size:=(p_asset->>'byteSize')::integer;
  IF p_asset->>'driveId' IS DISTINCT FROM 'student-photos' OR digest IS NULL
    OR digest !~ '^[a-f0-9]{64}$' OR object_path IS NULL OR size IS NULL OR w IS NULL OR h IS NULL
    OR p_asset->>'etag' IS DISTINCT FROM digest
    OR object_path NOT IN ('legacy/'||p_uid::text||'/'||digest||'.webp',
      'write/'||p_uid::text||'/'||family.revision::text||'/'||p_variant||'-'||digest||'.webp')
    OR size NOT BETWEEN 20 AND (CASE WHEN p_variant='portrait' THEN 131072 ELSE 65536 END)
    OR w NOT BETWEEN 1 AND 900 OR h NOT BETWEEN 1 AND 1200
    OR (p_variant='portrait' AND w*4<>h*3)
    OR (p_variant='avatar' AND (w<>h OR w>320))
    THEN RAISE EXCEPTION 'photo-storage-asset-invalid' USING ERRCODE='22023'; END IF;
  INSERT INTO student_photos.asset_delivery_v1(student_uid,variant,revision,source_asset,storage_path)
    VALUES(p_uid,p_variant,gen_random_uuid(),p_asset,object_path)
    ON CONFLICT(student_uid,variant) DO UPDATE SET revision=EXCLUDED.revision,
      source_asset=EXCLUDED.source_asset,storage_path=EXCLUDED.storage_path,
      updated_at=statement_timestamp()
      WHERE student_photos.asset_delivery_v1.source_asset IS DISTINCT FROM EXCLUDED.source_asset;
  SELECT revision INTO image_revision FROM student_photos.asset_delivery_v1 WHERE student_uid=p_uid AND variant=p_variant;
  IF p_variant='portrait' THEN
    INSERT INTO student_photos.portal_delivery_v1(student_uid,revision,source_revision,approved_source_revision,
      source_sha256,portrait_sha256,width,height,storage_path,byte_size,image_use_authorized,
      authorized_by,authorized_at,authorization_reference,approved_by,approved_at,revoked_at)
    VALUES(p_uid,image_revision,family.revision,family.revision,digest,digest,w,h,object_path,size,true,
      p_actor,statement_timestamp(),'enrollment-authorization-confirmed-2026-09-23',p_actor,statement_timestamp(),NULL)
    ON CONFLICT(student_uid) DO UPDATE SET revision=EXCLUDED.revision,source_revision=EXCLUDED.source_revision,
      approved_source_revision=EXCLUDED.approved_source_revision,source_sha256=EXCLUDED.source_sha256,
      portrait_sha256=EXCLUDED.portrait_sha256,width=EXCLUDED.width,height=EXCLUDED.height,
      storage_path=EXCLUDED.storage_path,byte_size=EXCLUDED.byte_size,image_use_authorized=true,
      authorized_by=EXCLUDED.authorized_by,authorized_at=EXCLUDED.authorized_at,
      authorization_reference=EXCLUDED.authorization_reference,approved_by=EXCLUDED.approved_by,
      approved_at=EXCLUDED.approved_at,revoked_at=NULL
    WHERE student_photos.portal_delivery_v1.revision IS DISTINCT FROM EXCLUDED.revision
      OR student_photos.portal_delivery_v1.revoked_at IS NOT NULL;
  END IF;
END $$;

-- The CHECKs on image_webp (0001, 0003) fall with the column.
ALTER TABLE student_photos.asset_delivery_v1 DROP CONSTRAINT asset_delivery_one_location_v1,
  DROP COLUMN image_webp, ALTER COLUMN storage_path SET NOT NULL;
ALTER TABLE student_photos.portal_delivery_v1 DROP COLUMN image_webp;
DROP FUNCTION student_photos.initialize_family_v1(uuid,uuid,jsonb,jsonb);

COMMIT;
