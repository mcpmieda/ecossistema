-- Owner decisions of 18/12/2026 and request of 29/12/2026 (#1744): the Secretaria manages the
-- school's Microsoft 365 accounts from the Centro. account_change_v1 records who did what to which
-- account, and how it ended. The account is kept by its sign-in name, so the history can be read
-- after the account is gone; detail holds the job title before and after, never a password.
-- Additive. Without this table the changes still happen and are logged, but the screen shows no
-- history: apply it before the deploy.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'gradebook_app') THEN
    RAISE EXCEPTION 'account-history-v1 requires the dedicated gradebook_app role';
  END IF;
  IF to_regnamespace('admin_access') IS NULL THEN
    RAISE EXCEPTION 'account-history-v1 requires admin_access (0001_area_grant_v1)';
  END IF;
END $$;

CREATE TABLE admin_access.account_change_v1 (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT statement_timestamp(),
  actor_oid uuid NOT NULL,
  actor_name text NOT NULL CHECK (char_length(actor_name) BETWEEN 1 AND 200),
  action text NOT NULL CHECK (action IN (
    'create', 'edit', 'disable', 'enable', 'reset-password', 'end-sessions', 'reset-mfa', 'delete',
    'restore'
  )),
  account_id uuid,
  account text NOT NULL CHECK (char_length(account) BETWEEN 1 AND 320),
  detail text CHECK (detail IS NULL OR char_length(detail) <= 300),
  outcome text NOT NULL CHECK (outcome IN ('done', 'partial', 'failed')),
  correlation_id text CHECK (correlation_id IS NULL OR char_length(correlation_id) <= 64)
);
CREATE INDEX account_change_v1_at ON admin_access.account_change_v1 (at DESC);

REVOKE ALL ON admin_access.account_change_v1 FROM PUBLIC;
DO $$
DECLARE role_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role', 'student_portal_app'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
      EXECUTE format('REVOKE ALL ON admin_access.account_change_v1 FROM %I', role_name);
    END IF;
  END LOOP;
END $$;
ALTER TABLE admin_access.account_change_v1 ENABLE ROW LEVEL SECURITY;
CREATE POLICY account_change_backend_v1 ON admin_access.account_change_v1
  FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
-- The history is only appended to and read.
GRANT SELECT, INSERT ON admin_access.account_change_v1 TO gradebook_app;

-- Kept for five months, as the history of the groups (0006, owner decision D06 of 29/11/2026). Only
-- Supabase has pg_cron: a database without it keeps every line.
DO $$ BEGIN
  IF to_regnamespace('cron') IS NOT NULL THEN
    PERFORM cron.schedule(
      'admin-access-account-history-retention-v1',
      '40 3 * * *',
      $task$
      DELETE FROM admin_access.account_change_v1 WHERE id IN (
        SELECT id FROM admin_access.account_change_v1
        WHERE at<now()-interval '5 months'
        ORDER BY at LIMIT 5000);
      $task$
    );
  END IF;
END $$;
COMMIT;
