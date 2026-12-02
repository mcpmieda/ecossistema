-- Biblioteca (docs/biblioteca/ESPECIFICACAO.md, owner approval of 02/12/2026): literary collection
-- and textbooks. Additive: its own schema, read and written only by the Centro's backend
-- (gradebook_app). Students come from the Relação (gradebook.student_identity); nothing about a
-- student is copied here. Only what the specification keeps is stored: no state history, no
-- inventory records, no deleted rows. Apply before the deploy that opens the area.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'gradebook_app') THEN
    RAISE EXCEPTION 'library-v1 requires the dedicated gradebook_app role';
  END IF;
END $$;

CREATE SCHEMA library;
REVOKE ALL ON SCHEMA library FROM PUBLIC;

CREATE TABLE library.genre (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 1 AND 60)
);

-- Free hierarchy: BIBLIOTECA > ESTANTE 3 > PRATELEIRA 2.
CREATE TABLE library.place (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  parent_id integer REFERENCES library.place(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60)
);
CREATE UNIQUE INDEX place_name ON library.place (coalesce(parent_id, 0), name);

-- The subject's code goes on every textbook label (MAT7-0042): "LIT" belongs to the literary books.
CREATE TABLE library.subject (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 1 AND 60),
  code text NOT NULL UNIQUE CHECK (code ~ '^[A-Z]{2,5}$' AND code <> 'LIT')
);

CREATE TABLE library.title (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('lit', 'did')),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  authors text[] NOT NULL DEFAULT '{}' CHECK (cardinality(authors) <= 10),
  publisher text CHECK (char_length(publisher) <= 120),
  year smallint CHECK (year BETWEEN 1500 AND 2100),
  volume text CHECK (char_length(volume) <= 20),
  isbn text CHECK (isbn ~ '^[0-9]{9}[0-9X]$|^[0-9]{13}$'),
  place_id integer REFERENCES library.place(id) ON DELETE RESTRICT,
  -- Textbooks: subject, grade (6 for 6º ano) and cycle years, fixed once labels exist.
  subject_id integer REFERENCES library.subject(id) ON DELETE RESTRICT,
  grade smallint CHECK (grade BETWEEN 1 AND 12),
  cycle_start smallint CHECK (cycle_start BETWEEN 2000 AND 2100),
  cycle_end smallint CHECK (cycle_end BETWEEN 2000 AND 2100),
  CHECK (
    (kind = 'did') = (subject_id IS NOT NULL AND grade IS NOT NULL AND cycle_start IS NOT NULL
      AND cycle_end IS NOT NULL)
  ),
  CHECK (cycle_end >= cycle_start)
);

CREATE TABLE library.title_genre (
  title_id integer NOT NULL REFERENCES library.title(id) ON DELETE CASCADE,
  genre_id integer NOT NULL REFERENCES library.genre(id) ON DELETE RESTRICT,
  PRIMARY KEY (title_id, genre_id)
);

-- The last number given to each code prefix (LIT, MAT7, ...): a code is never given twice.
CREATE TABLE library.counter (
  prefix text PRIMARY KEY CHECK (prefix ~ '^[A-Z]{2,5}[0-9]{0,2}$'),
  last integer NOT NULL CHECK (last > 0)
);

CREATE TABLE library.copy (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title_id integer NOT NULL REFERENCES library.title(id) ON DELETE CASCADE,
  prefix text NOT NULL,
  seq integer NOT NULL CHECK (seq > 0),
  code text GENERATED ALWAYS AS (
    prefix || '-' || lpad(seq::text, CASE WHEN prefix = 'LIT' THEN 5 ELSE 4 END, '0')
  ) STORED,
  status text NOT NULL DEFAULT 'disponivel'
    CHECK (status IN ('disponivel', 'emprestado', 'sumiu', 'perdido')),
  condition text CHECK (condition IN ('otimo', 'bom', 'regular', 'ruim')),
  -- A copy kept apart from its title's place.
  place_id integer REFERENCES library.place(id) ON DELETE RESTRICT,
  UNIQUE (prefix, seq),
  UNIQUE (code)
);
CREATE INDEX copy_title ON library.copy (title_id);

-- A literary loan (due date) or a textbook delivery (none). Open while returned_on is null; a
-- lost copy keeps its loan open, so the reader keeps the pending item.
CREATE TABLE library.loan (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  copy_id integer NOT NULL REFERENCES library.copy(id) ON DELETE CASCADE,
  student_uid uuid REFERENCES gradebook.student_identity(id) ON DELETE RESTRICT,
  teacher_oid uuid,
  teacher_name text CHECK (char_length(teacher_name) BETWEEN 1 AND 200),
  out_on date NOT NULL,
  due_on date,
  returned_on date,
  return_condition text CHECK (return_condition IN ('otimo', 'bom', 'regular', 'ruim')),
  note text CHECK (char_length(note) BETWEEN 1 AND 300),
  out_by text NOT NULL CHECK (char_length(out_by) BETWEEN 1 AND 200),
  in_by text CHECK (char_length(in_by) BETWEEN 1 AND 200),
  CHECK ((student_uid IS NULL) <> (teacher_oid IS NULL)),
  CHECK ((teacher_oid IS NULL) = (teacher_name IS NULL)),
  CHECK (returned_on IS NULL OR returned_on >= out_on)
);
CREATE UNIQUE INDEX loan_open ON library.loan (copy_id) WHERE returned_on IS NULL;
CREATE INDEX loan_student ON library.loan (student_uid) WHERE student_uid IS NOT NULL;
CREATE INDEX loan_teacher ON library.loan (teacher_oid) WHERE teacher_oid IS NOT NULL;

-- WebP files in the private Storage bucket library-photos. A return photo keeps its loan.
CREATE TABLE library.photo (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title_id integer NOT NULL REFERENCES library.title(id) ON DELETE CASCADE,
  loan_id integer REFERENCES library.loan(id) ON DELETE SET NULL,
  cover boolean NOT NULL DEFAULT false,
  path text NOT NULL UNIQUE CHECK (path ~ '^t[0-9]+/[0-9a-f-]{36}\.webp$')
);
CREATE UNIQUE INDEX photo_cover ON library.photo (title_id) WHERE cover;
CREATE INDEX photo_title ON library.photo (title_id);

DO $$
DECLARE role_name text;
DECLARE table_name text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role', 'student_portal_app'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
      EXECUTE format('REVOKE ALL ON SCHEMA library FROM %I', role_name);
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA library FROM %I', role_name);
    END IF;
  END LOOP;
  FOREACH table_name IN ARRAY ARRAY['genre', 'place', 'subject', 'title', 'title_genre', 'counter',
    'copy', 'loan', 'photo'] LOOP
    EXECUTE format('REVOKE ALL ON library.%I FROM PUBLIC', table_name);
    EXECUTE format('ALTER TABLE library.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format(
      'CREATE POLICY %I ON library.%I FOR ALL TO gradebook_app USING (true) WITH CHECK (true)',
      table_name || '_backend', table_name);
  END LOOP;
END $$;
GRANT USAGE ON SCHEMA library TO gradebook_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA library TO gradebook_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA library TO gradebook_app;

-- The private bucket for the photos (Supabase only; absent in local test databases).
DO $$ BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('library-photos', 'library-photos', false, 1048576, ARRAY['image/webp'])
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
COMMIT;
