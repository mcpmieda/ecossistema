-- Audit findings BD-019 and ENX-017 (owner decision D19 of 29/11/2026). gradebook.importacao_diagnostico
-- holds only the current snapshot of each source: every snapshot deletes and inserts, so primeiro_em was
-- always the moment of the last change and ocorrencias always 1, and no screen read them. ultimo_em stays
-- (order of the Auditoria). Dropping ocorrencias also drops importacao_diagnostico_ocorrencias_ck.
-- The 'legacy' origin of 0019 was transitional: the next snapshot of the same file, from any origin,
-- replaced those rows. A 'legacy' row left behind by a snapshot of the same file (same year and name, or
-- same bytes) goes as it went before; the rest become 'manual', which the next snapshot of the same file,
-- manual or OneDrive, still replaces. Apply after the code that no longer reads the two columns or the
-- 'legacy' origin.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DELETE FROM gradebook.importacao_diagnostico l
WHERE l.origem = 'legacy'
  AND EXISTS (
    SELECT 1 FROM gradebook.importacao_diagnostico d
    WHERE d.origem <> 'legacy'
      AND ((d.ano IS NOT DISTINCT FROM l.ano AND d.arquivo = l.arquivo) OR d.hash = l.hash)
  );
UPDATE gradebook.importacao_diagnostico SET origem = 'manual' WHERE origem = 'legacy';
ALTER TABLE gradebook.importacao_diagnostico DROP CONSTRAINT importacao_diagnostico_origem_ck;
ALTER TABLE gradebook.importacao_diagnostico ADD CONSTRAINT importacao_diagnostico_origem_ck
  CHECK (origem = 'manual' OR origem ~ '^onedrive:[!-~]{1,200}$');
ALTER TABLE gradebook.importacao_diagnostico DROP COLUMN primeiro_em, DROP COLUMN ocorrencias;
COMMIT;
