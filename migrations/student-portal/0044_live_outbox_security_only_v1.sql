-- ENX-003 (audit of 25/11/2026): the live outbox keeps only what a socket receives. The only
-- client is the student's security channel; the ADM opens no socket and the academic channel has
-- no consumer, so the 'admin' rows and the student rows that are not security notices were
-- claimed, published and deleted for nobody. Same triggers, owner and grants (CREATE OR REPLACE);
-- the security rows keep the 0017 rule exactly. Apply after the Worker without the admin and
-- academic channels is published; both Workers already handle either set of rows.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE OR REPLACE FUNCTION student_portal.enqueue_revision_live_event_v1() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, student_portal
AS $$
BEGIN
  IF NEW.academic_year <> 2026 OR NEW.cause NOT IN ('relation','academic-policy','portal-link') THEN
    RETURN NEW;
  END IF;
  INSERT INTO student_portal.live_event_outbox_v1
    (source_event_id,audience,domain,academic_year,version,student_ids,occurred_at,security_relevant)
  VALUES (NEW.event_id,'student','gradebook',NEW.academic_year,NEW.data_version,NEW.student_ids,NEW.occurred_at,true)
  ON CONFLICT (source_event_id,audience,domain) DO NOTHING;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION student_portal.enqueue_portal_live_event_v1() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, student_portal
AS $$
DECLARE
  event_account uuid;
  event_class integer;
BEGIN
  IF NEW.result IS DISTINCT FROM 'success' OR NEW.kind NOT IN ('activated','password-reset',
    'account-reset','qr-regenerated','blocked','unblocked','session-revoked','settings-changed',
    'links-closed') THEN
    RETURN NEW;
  END IF;
  event_account := COALESCE(NEW.account_id,
    CASE WHEN NEW.scope_json->>'kind'='account' THEN (NEW.scope_json->>'accountId')::uuid END);
  event_class := CASE WHEN NEW.scope_json->>'kind'='class' THEN (NEW.scope_json->>'classId')::integer END;
  INSERT INTO student_portal.live_event_outbox_v1
    (source_event_id,audience,domain,academic_year,version,account_id,class_id,occurred_at,security_relevant)
  VALUES (NEW.event_id,'student','portal',2026,NEW.version::text,event_account,event_class,NEW.occurred_at,true)
  ON CONFLICT (source_event_id,audience,domain) DO NOTHING;
  RETURN NEW;
END
$$;

-- Pending rows nobody receives. Delivered rows age out through the existing retention.
DELETE FROM student_portal.live_event_outbox_v1
WHERE delivered_at IS NULL AND (audience = 'admin' OR NOT security_relevant);
COMMIT;
