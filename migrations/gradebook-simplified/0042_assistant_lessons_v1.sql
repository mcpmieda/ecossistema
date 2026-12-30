-- What the school teaches the robot of the teachers' portal, in its own words, written in the Painel dos
-- Professores (BN-DEC-163): how it calls its assessments, whom to look for. It goes with the rules that
-- are in the code (assistant-rules-v1.ts).
-- Additive. Apply BEFORE the deploy, after 0041.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE gradebook.painel_professores ADD COLUMN assistente_ensino text NOT NULL DEFAULT ''
  CHECK (length(assistente_ensino) <= 3000);
COMMIT;
