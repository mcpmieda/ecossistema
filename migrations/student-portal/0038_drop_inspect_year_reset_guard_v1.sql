-- Audit of 25/11/2026, ENX-019 (owner decision D19: unused pieces are removed). The reset guard of
-- 0004/0005 has no caller: the year reset uses prepare/consume/complete_year_reset_v1, which check
-- the linked accounts by themselves (0014). Dropping it also removes its EXECUTE for gradebook_app.
-- No code calls it, so it applies after the Worker of this delivery; no data is changed.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DROP FUNCTION student_portal.inspect_year_reset_guard_v1(smallint);
COMMIT;
