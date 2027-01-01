-- "Compartilhados com você", of the school's OneDrive itself (BN-DEC-195). Microsoft has no way for an application to ask
-- what is shared with an account, so the drive is read once and then only what changed:
-- - `nuvem_indice`: every folder, by its id and the one it is in (`pai`), and what has a sharing of its own
--   (`partilhada`), with the accounts Microsoft told (`contas`: their ids, and the e-mails of the school; null while it
--   was not asked). No name of a file is here, and nothing here opens anything: in each request Microsoft is asked again.
-- - `nuvem_leitura`: how far the reading went, and whose turn it is to go on with it.
-- The test year never uses them: in it nobody sees a file of a teacher.
-- Additive. Apply BEFORE the deploy, after 0048.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE gradebook.nuvem_indice (
  item text PRIMARY KEY CHECK (item ~ '^[A-Za-z0-9!_-]{8,120}$'),
  pai text,
  pasta boolean NOT NULL,
  partilhada boolean NOT NULL,
  contas text[]
);
CREATE INDEX nuvem_indice_contas_idx ON gradebook.nuvem_indice USING gin (contas);
CREATE INDEX nuvem_indice_espera_idx ON gradebook.nuvem_indice (item) WHERE partilhada AND contas IS NULL;
CREATE TABLE gradebook.nuvem_leitura (
  unica boolean PRIMARY KEY DEFAULT true CHECK (unica),
  proximo text,
  lidos integer NOT NULL DEFAULT 0,
  pronta_em timestamptz,
  vez_ate timestamptz
);

ALTER TABLE gradebook.nuvem_indice ENABLE ROW LEVEL SECURITY;
ALTER TABLE gradebook.nuvem_leitura ENABLE ROW LEVEL SECURITY;
CREATE POLICY gradebook_app_backend_v1 ON gradebook.nuvem_indice FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
CREATE POLICY gradebook_app_backend_v1 ON gradebook.nuvem_leitura FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
REVOKE ALL ON gradebook.nuvem_indice, gradebook.nuvem_leitura FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON gradebook.nuvem_indice, gradebook.nuvem_leitura TO gradebook_app;
COMMIT;
