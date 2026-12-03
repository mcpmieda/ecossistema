-- Biblioteca: the series a textbook can be registered for (owner request of 03/12/2026: 6º to 9º
-- ano, with a registry). A series is its number, shown as "6º ANO"; one in use cannot go.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE TABLE library.grade (
  number smallint PRIMARY KEY CHECK (number BETWEEN 1 AND 12)
);
INSERT INTO library.grade (number) VALUES (6), (7), (8), (9);
-- The series textbooks already use stay offered.
INSERT INTO library.grade (number)
  SELECT DISTINCT grade FROM library.title WHERE grade IS NOT NULL ON CONFLICT DO NOTHING;
ALTER TABLE library.title ADD CONSTRAINT title_grade_registered
  FOREIGN KEY (grade) REFERENCES library.grade (number) ON DELETE RESTRICT;

DO $$
DECLARE role_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role', 'student_portal_app'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
      EXECUTE format('REVOKE ALL ON library.grade FROM %I', role_name);
    END IF;
  END LOOP;
END $$;
REVOKE ALL ON library.grade FROM PUBLIC;
ALTER TABLE library.grade ENABLE ROW LEVEL SECURITY;
CREATE POLICY grade_backend ON library.grade FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON library.grade TO gradebook_app;
COMMIT;
