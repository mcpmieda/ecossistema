-- Regras do Conselho por ano (BN-DEC-070): o limite de disciplinas abaixo do mínimo após a
-- recuperação passa a ter tela (0 desliga) e o "aprovado no conselho anterior" ganha a chave do ano.
-- Aplicar antes do deploy: a tela grava bloquear_conselho_anterior. As leituras usam padrão false,
-- então o código antigo continua funcionando com a coluna nova.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
ALTER TABLE gradebook.ano_letivo
  ADD COLUMN bloquear_conselho_anterior boolean NOT NULL DEFAULT false;
ALTER TABLE gradebook.ano_letivo DROP CONSTRAINT ano_letivo_max_componentes_conselho_ck;
ALTER TABLE gradebook.ano_letivo ADD CONSTRAINT ano_letivo_max_componentes_conselho_ck
  CHECK (max_componentes_conselho BETWEEN 0 AND 999);
COMMIT;
