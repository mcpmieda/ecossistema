-- "Coletar agora" in the Centro (owner decision 26/12/2026, BN-DEC-148): the ADM asks for a reading of
-- the frequency or of the student list, and the first computer that takes the request makes it. One row
-- for each kind, the last request: the readings themselves keep their own receipts.
-- APPLY BEFORE THE DEPLOY of the server that reads it: every status of the Coletor does.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE TABLE attendance.collection_request_v2 (
 kind text PRIMARY KEY CHECK(kind IN ('frequency','report')),
 id uuid NOT NULL,
 requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 requested_by uuid NOT NULL,
 -- The computer that took it, and how its reading ended (code NULL: it went through).
 device_id uuid, taken_at timestamptz, finished_at timestamptz,
 code text CHECK(code ~ '^[A-Z_]{1,60}$'),
 CHECK((device_id IS NULL)=(taken_at IS NULL)),
 CHECK(finished_at IS NULL OR taken_at IS NOT NULL),
 CHECK(code IS NULL OR finished_at IS NOT NULL)
);
ALTER TABLE attendance.collection_request_v2 ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance.collection_request_v2 FORCE ROW LEVEL SECURITY;
REVOKE ALL ON attendance.collection_request_v2 FROM PUBLIC,anon,authenticated,student_portal_app;
GRANT SELECT,INSERT,UPDATE ON attendance.collection_request_v2 TO gradebook_app;
CREATE POLICY frequency_runtime_v2 ON attendance.collection_request_v2 TO gradebook_app USING(true) WITH CHECK(true);
COMMIT;
