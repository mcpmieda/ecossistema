-- Besides its decisions (1 approved, 2 rejected, 3 rejected for absence), the Conselho records what
-- the sheet left blank in a student's recoveries: 4 missed them (N/C) and 5 failed by the school's
-- rules (R/R) (owner decision of 03/12/2026, PR #1559). The calculation takes them only where a
-- recovery applies and is blank: a grade in the sheet always wins. One row per student, as before:
-- a new record replaces the one before. Widening the CHECK changes no row, and no code published
-- before writes 4 or 5: apply before the code that records them.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.conselho_decisao DROP CONSTRAINT conselho_decisao_codigo_ck;
ALTER TABLE gradebook.conselho_decisao
  ADD CONSTRAINT conselho_decisao_codigo_ck CHECK ((decisao = ANY (ARRAY[1, 2, 3, 4, 5])));
COMMIT;
