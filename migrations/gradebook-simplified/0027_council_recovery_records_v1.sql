-- Besides its decisions (1 approved, 2 rejected, 3 rejected for absence), the Conselho records what
-- the sheet left blank in a student's recoveries: 4 missed them (N/C) and 5 failed by the school's
-- rules (R/R) (owner decision of 03/12/2026, PR #1559). The calculation takes them only where a
-- recovery applies and is blank: a grade in the sheet always wins. One row per student, as before:
-- a new record replaces the one before.
-- The code published with this migration no longer writes the session's and the count's version nor
-- the texts the Conselho stopped asking for (BN-DEC-049): until 0028 drops those columns, they take a
-- default. Widening the CHECK and adding defaults change no row, and the code published before keeps
-- working: apply before the code that records 4 and 5.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.conselho_decisao DROP CONSTRAINT conselho_decisao_codigo_ck;
ALTER TABLE gradebook.conselho_decisao
  ADD CONSTRAINT conselho_decisao_codigo_ck CHECK ((decisao = ANY (ARRAY[1, 2, 3, 4, 5]))),
  ALTER COLUMN justificativa SET DEFAULT 'Conselho de Classe';
ALTER TABLE gradebook.conselho_votacao
  ALTER COLUMN versao SET DEFAULT 1,
  ALTER COLUMN justificativa SET DEFAULT 'Conselho de Classe';
ALTER TABLE gradebook.conselho_sessao ALTER COLUMN versao SET DEFAULT 1;
COMMIT;
