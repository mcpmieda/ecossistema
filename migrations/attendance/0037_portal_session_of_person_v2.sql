-- The Portal's account is of a person, of no school year (BN-DEC-132, student-portal 0055): the
-- readers' session rule asks for a valid session of an account that is not blocked, and nothing of a
-- year. Which years the student may open is the Portal's own rule, checked before each read
-- (server/student-portal/auth/transaction-v1.ts); the readers here still have the marks of 2026 only.
-- Same signature, owner and grants. The bodies of the readers: read_portal_frequency_v4 in 0033,
-- read_portal_schedule_v1 in 0031, the incident readers in 0018. No data changes; the code before the
-- deploy works the same.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER POLICY frequency_portal_accounts_v2 ON student_portal.account USING (true);
ALTER POLICY frequency_portal_sessions_v2 ON student_portal.session USING (true);
GRANT CREATE ON SCHEMA attendance TO frequency_portal_bridge_v2;
GRANT frequency_portal_bridge_v2 TO CURRENT_USER;
SELECT set_config('attendance.migration_role',current_user,true);
SET LOCAL ROLE frequency_portal_bridge_v2;

CREATE OR REPLACE FUNCTION attendance.portal_session_student_v1(p_account uuid,p_session uuid) RETURNS uuid
 LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT a.student_uid FROM student_portal.account a JOIN student_portal.session s ON s.account_id=a.id
  WHERE a.id=p_account AND s.id=p_session AND NOT a.blocked
   AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.security_version=a.security_version $$;

DO $$ BEGIN EXECUTE format('SET LOCAL ROLE %I',current_setting('attendance.migration_role')); END $$;
REVOKE CREATE ON SCHEMA attendance FROM frequency_portal_bridge_v2;
REVOKE frequency_portal_bridge_v2 FROM CURRENT_USER;
COMMIT;
