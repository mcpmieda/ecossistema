-- When a school year begins, in one place (BN-DEC-132): the Centro, the Portal and the roll call
-- read the same view, and nothing turns by the clock alone.
-- - `starts_on` is the first school day of a complete calendar (200 school days), as confirmed by
--   whoever saved it. Null while the calendar is a draft: a draft opens nothing.
-- - `school_year_v1.started`: that day came (the school's day) and the year has classes.
-- 2026 keeps its first day, from the calendar already marked. No other data changes. Additive: the
-- code before it never reads either one. Depends on 0029 and 0053.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE student_portal.school_calendar_v1 ADD COLUMN starts_on date;
UPDATE student_portal.school_calendar_v1 calendar SET starts_on = marked.first_day
FROM (
  SELECT academic_year, min((day->>'date')::date) AS first_day
  FROM student_portal.school_calendar_v1 CROSS JOIN LATERAL jsonb_array_elements(days_json) day
  WHERE day->>'kind' IN ('letivo', 'sabado-letivo', 'evento-letivo')
  GROUP BY academic_year HAVING count(*) = 200
) marked WHERE marked.academic_year = calendar.academic_year;

CREATE VIEW student_portal.school_year_v1 AS
SELECT y.ano AS academic_year, c.starts_on,
  COALESCE(c.starts_on <= (now() AT TIME ZONE 'America/Bahia')::date, false)
    AND EXISTS (SELECT 1 FROM gradebook.turma t WHERE t.ano = y.ano) AS started
FROM gradebook.ano_letivo y
LEFT JOIN student_portal.school_calendar_v1 c ON c.academic_year = y.ano;

REVOKE ALL ON student_portal.school_year_v1 FROM PUBLIC;
DO $$ DECLARE client_role text; BEGIN
  FOREACH client_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = client_role) THEN
      EXECUTE format('REVOKE ALL ON student_portal.school_year_v1 FROM %I', client_role);
    END IF;
  END LOOP;
END $$;
GRANT SELECT ON student_portal.school_year_v1 TO gradebook_app, student_portal_app;
COMMIT;
