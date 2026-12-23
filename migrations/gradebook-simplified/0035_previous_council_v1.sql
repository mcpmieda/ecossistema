-- Whether the previous year's Conselho approved each student (BN-DEC-070), in one place: the Centro
-- reads it for the year's rule and in Cadastros, and the Portal in its publication.
-- `approved`: the mark made by hand in Cadastros or, without one, what the year before says of the
-- same person (`student_uid`), from 2027 on: the 2025 in the database is made of tests.
-- - True: the Conselho approved the student, in a year the grades decided.
-- - False: the student was here and the Conselho did not approve.
-- - Null, for the school to say: not here that year; left for another school, whose Conselho nobody
--   told us about; or approved, and a grade changed after the vote. That grade is worth more than
--   the vote (BN-DEC-100), and whether the decision still stands is of that year's calculation
--   (`effectiveCouncilDecisionV1`), which is not repeated here. The total the workbook writes by
--   itself (`campo` 7) takes no part in it.
-- Nothing is written: a decision of the year before that changes is read as it is now.
-- shortcut: only the student's own grades are looked at. A rule of that year changed after the vote
-- (minimum, limit of components, regimento, previous Conselho) may undo the decision too and leaves
-- nothing to notice it by; keep when each rule changed if the school ever changes one after a vote.
-- No data is changed. Depends on the Portal's 0018. Apply before the code that reads the view.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE VIEW gradebook.previous_council_v1 AS
SELECT a.id AS student_id, COALESCE(a.conselho_anterior, before.approved) AS approved
FROM gradebook.aluno a
LEFT JOIN LATERAL (
  SELECT CASE
    WHEN d.decisao IS DISTINCT FROM 1 OR NOT (v.situacao IS NULL OR v.situacao = 7) THEN false
    WHEN NOT EXISTS (
      SELECT 1 FROM gradebook.fechamento_historico h
      JOIN gradebook.importacao i ON i.id = h.importacao_id
      WHERE h.aluno_id = p.id AND h.campo <> 7 AND i.criado_em > d.registrado_em
    ) THEN true
  END AS approved
  FROM gradebook.aluno p
  JOIN gradebook.vinculo v ON v.aluno_id = p.id AND v.situacao IS DISTINCT FROM 6
  LEFT JOIN gradebook.conselho_decisao d ON d.aluno_id = p.id
  WHERE a.ano >= 2027 AND p.student_uid = a.student_uid AND p.ano = a.ano - 1
    AND v.situacao IS DISTINCT FROM 4
) before ON true;
REVOKE ALL ON gradebook.previous_council_v1 FROM PUBLIC;
GRANT SELECT ON gradebook.previous_council_v1 TO gradebook_app;
COMMIT;
