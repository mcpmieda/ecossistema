-- Owner decision of 30/12/2026 (#1744): what makes somebody an administrator of the Centro, or takes
-- over the account of one, waits for another person of the Secretaria. lock_request_v1 keeps the
-- change as it was asked, and who asked and who answered. A request nobody answered stops counting
-- after three days (LOCK_REQUEST_HOURS_V1). Never a password: it is made when the change runs.
-- Additive. Without this table those changes are refused: apply it before the deploy.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'gradebook_app') THEN
    RAISE EXCEPTION 'lock-request-v1 requires the dedicated gradebook_app role';
  END IF;
  IF to_regnamespace('admin_access') IS NULL THEN
    RAISE EXCEPTION 'lock-request-v1 requires admin_access (0001_area_grant_v1)';
  END IF;
END $$;

CREATE TABLE admin_access.lock_request_v1 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asked_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  asked_by_oid uuid NOT NULL,
  asked_by text NOT NULL CHECK (char_length(asked_by) BETWEEN 1 AND 200),
  change text NOT NULL CHECK (change IN (
    'add-member', 'save-rule', 'create', 'edit', 'enable', 'restore', 'reset-password', 'reset-mfa'
  )),
  input jsonb NOT NULL CHECK (jsonb_typeof(input) = 'object'),
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 1 AND 320),
  detail text CHECK (detail IS NULL OR char_length(detail) <= 300),
  answer text CHECK (answer IN ('approved', 'refused', 'withdrawn')),
  answered_at timestamptz,
  answered_by_oid uuid,
  answered_by text CHECK (answered_by IS NULL OR char_length(answered_by) BETWEEN 1 AND 200),
  CONSTRAINT lock_request_v1_answered CHECK (
    num_nonnulls(answer, answered_at, answered_by_oid, answered_by) IN (0, 4)
  ),
  -- Two people, whatever the server says; only whoever asked gives up.
  CONSTRAINT lock_request_v1_two_people CHECK (
    answer IS NULL OR (answered_by_oid = asked_by_oid) = (answer = 'withdrawn')
  )
);
CREATE INDEX lock_request_v1_waiting ON admin_access.lock_request_v1 (asked_at) WHERE answer IS NULL;

REVOKE ALL ON admin_access.lock_request_v1 FROM PUBLIC;
DO $$
DECLARE role_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role', 'student_portal_app'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
      EXECUTE format('REVOKE ALL ON admin_access.lock_request_v1 FROM %I', role_name);
    END IF;
  END LOOP;
END $$;
ALTER TABLE admin_access.lock_request_v1 ENABLE ROW LEVEL SECURITY;
CREATE POLICY lock_request_backend_v1 ON admin_access.lock_request_v1
  FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
-- What was asked, by whom and when, never changes: only the answer is written.
GRANT SELECT, INSERT ON admin_access.lock_request_v1 TO gradebook_app;
GRANT UPDATE (answer, answered_at, answered_by_oid, answered_by)
  ON admin_access.lock_request_v1 TO gradebook_app;

-- Kept for five months, as the histories it stands beside (0006 and 0008). Only Supabase has pg_cron:
-- a database without it keeps every line.
DO $$ BEGIN
  IF to_regnamespace('cron') IS NOT NULL THEN
    PERFORM cron.schedule(
      'admin-access-lock-request-retention-v1',
      '45 3 * * *',
      $task$
      DELETE FROM admin_access.lock_request_v1 WHERE id IN (
        SELECT id FROM admin_access.lock_request_v1
        WHERE asked_at<now()-interval '5 months'
        ORDER BY asked_at LIMIT 5000);
      $task$
    );
  END IF;
END $$;
COMMIT;
