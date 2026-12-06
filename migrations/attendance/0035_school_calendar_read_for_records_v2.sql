-- Ficha individual do aluno (PR #1608, owner decision 06/12/2026). The Ficha of the ADM prints each
-- student's attendance of the year, counted as the Portal counts it (server/attendance/
-- student-years-v2.ts): only the school days of the calendar marked in the ADM count. The ADM's
-- runtime role already reads the attendance tables (0001); here it gains the reading of the calendar,
-- and nothing else of the Portal's schema. Read only: the calendar is still written by the Portal's
-- role alone. Additive; no data changed. Without it the Ficha prints with no attendance block, so it
-- may be applied before or after the server of the same change.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
GRANT USAGE ON SCHEMA student_portal TO gradebook_app;
GRANT SELECT ON student_portal.school_calendar_v1 TO gradebook_app;
CREATE POLICY gradebook_app_read_v1 ON student_portal.school_calendar_v1
  FOR SELECT TO gradebook_app USING (true);
COMMIT;
