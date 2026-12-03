-- BD-008 / BD-016 (auditoria de 25/11/2026): two indexes with idx_scan = 0 in production.
-- The Auditoria class filter ORs subject_class_id with scope_json, which has no index, so the
-- planner never uses student_portal_audit_subject_class_idx_v1 (0016); it only costs a write on
-- every audit insert. No query filters or orders link_closure by closed_at (0003).
-- Plain DROP INDEX inside the transaction: both tables are small and the lock lasts milliseconds.
-- No constraint depends on them; no data, owner or grant is changed. No code reads them, so it
-- can be applied before or after the Worker.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DROP INDEX IF EXISTS student_portal.student_portal_audit_subject_class_idx_v1;
DROP INDEX IF EXISTS student_portal.student_portal_link_closure_time_idx_v1;
COMMIT;
