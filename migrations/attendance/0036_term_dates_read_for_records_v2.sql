-- Ficha do aluno: faltas por trimestre (owner request of 06/12/2026, after PR #1610). The Ficha of
-- the ADM prints each student's absences of each term, and the terms' first and last days are the
-- "Datas principais" of the Portal's school calendar (student_portal.setting, the school's
-- 'calendar' value). The ADM's runtime role gains the reading of that one row and of nothing else
-- of the Portal's settings: no class or account setting, no other value. Read only; the Portal's
-- role alone still writes it. Additive, no data changed. Without it the Ficha prints with the
-- terms' absences blank, so it may be applied before or after the server of the same change.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
-- The grant is of the whole table and the policy alone keeps the reading to one row.
DO $$
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'student_portal.setting'::regclass) THEN
    RAISE EXCEPTION 'student_portal.setting has no row level security';
  END IF;
END $$;
GRANT SELECT ON student_portal.setting TO gradebook_app;
CREATE POLICY gradebook_app_school_calendar_read_v1 ON student_portal.setting
  FOR SELECT TO gradebook_app USING (scope_kind = 'school' AND field_key = 'calendar');
COMMIT;
