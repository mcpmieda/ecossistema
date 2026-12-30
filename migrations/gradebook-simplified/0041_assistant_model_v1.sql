-- Which model of Claude the robot of the teachers' portal asks, chosen in the Painel dos Professores
-- (BN-DEC-159). What each one is and costs is in the code (assistant-v1.ts).
-- Additive. Apply BEFORE the deploy, after 0040.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE gradebook.painel_professores ADD COLUMN assistente_modelo text NOT NULL DEFAULT 'opus'
  CHECK (assistente_modelo IN ('opus', 'sonnet', 'haiku'));
COMMIT;
