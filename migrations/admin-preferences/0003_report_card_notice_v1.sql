-- Owner request of 09/12/2026 (PR #1640): the report cards' "Avisos e informações" is one text for
-- the whole school, written in the Boletim's bar and printed under every card in the letter size
-- chosen with it, the same for every operator. One row, with who wrote it last and when; never a
-- student's data. Separate schema, as view preferences and the letterhead, so the academic
-- catalog, backups and year reset stay unchanged. Additive, no data changed. Candidate: apply after
-- authorization. Before it is applied the reading answers 503 and the Boletim shows the text empty
-- and cannot keep it, so it may be applied before or after the server.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE admin_preferences.report_card_notice_v1 (
  id smallint PRIMARY KEY CHECK (id = 1),
  notice text NOT NULL CHECK (char_length(notice) <= 300),
  size text NOT NULL DEFAULT 'medium' CHECK (size IN ('small', 'medium', 'large')),
  updated_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  updated_by uuid NOT NULL
);

REVOKE ALL ON admin_preferences.report_card_notice_v1 FROM PUBLIC;
DO $$
DECLARE role_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role', 'student_portal_app'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
      EXECUTE format('REVOKE ALL ON admin_preferences.report_card_notice_v1 FROM %I', role_name);
    END IF;
  END LOOP;
END $$;
ALTER TABLE admin_preferences.report_card_notice_v1 ENABLE ROW LEVEL SECURITY;
CREATE POLICY report_card_notice_backend_v1 ON admin_preferences.report_card_notice_v1
  FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE ON admin_preferences.report_card_notice_v1 TO gradebook_app;
COMMIT;
