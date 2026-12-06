-- Owner request of 06/12/2026 (PR #1610): the Ficha carries the school's letterhead, and
-- Configurações lets the administrator change it for another of about the same size. One image for
-- the whole school, a JPEG of at most 1 MB, with who chose it and when. It is the school's own
-- document header (photograph and contacts): kept here, read only by people signed in to the
-- Centro, never a file of the public repository. Additive, no data changed. Candidate: apply after
-- authorization. Before it is applied the reading answers 503 and the Ficha shows the school's
-- name in place of the letterhead, so it may be applied before or after the server.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE admin_preferences.school_letterhead_v1 (
  id smallint PRIMARY KEY CHECK (id = 1),
  image_jpeg bytea NOT NULL CHECK (octet_length(image_jpeg) BETWEEN 1024 AND 1048576),
  updated_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  updated_by uuid NOT NULL
);

REVOKE ALL ON admin_preferences.school_letterhead_v1 FROM PUBLIC;
DO $$
DECLARE role_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role', 'student_portal_app'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
      EXECUTE format('REVOKE ALL ON admin_preferences.school_letterhead_v1 FROM %I', role_name);
    END IF;
  END LOOP;
END $$;
ALTER TABLE admin_preferences.school_letterhead_v1 ENABLE ROW LEVEL SECURITY;
CREATE POLICY school_letterhead_backend_v1 ON admin_preferences.school_letterhead_v1
  FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE ON admin_preferences.school_letterhead_v1 TO gradebook_app;
COMMIT;
