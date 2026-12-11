-- O histórico do conselho anterior nunca foi usado (BN-DEC-070): a auditoria fica nas colunas
-- conselho_anterior_por/_em e na revisão do Portal. Aborta se houver qualquer linha.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM gradebook.conselho_anterior_historico) THEN
    RAISE EXCEPTION 'conselho_anterior_historico tem linhas';
  END IF;
END $$;
DROP TABLE gradebook.conselho_anterior_historico;
COMMIT;
