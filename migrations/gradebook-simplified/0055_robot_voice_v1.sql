-- How the robot of the teachers' portal sounds, as the school chooses it in the Painel dos Professores (BN-DEC-207):
-- the voice, how fast it speaks and whether it says only what has to be said. A phrase made before is of the voice and
-- of the pace it was made with.
-- One line, in the schema of the voice: the year of test speaks with the same one.
-- Additive. Apply BEFORE the deploy, after 0050: the panel and the portal read it. The code before it goes on as it was.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE robo_voz.ajuste (
  unico boolean PRIMARY KEY DEFAULT true CHECK (unico),
  voz text NOT NULL DEFAULT 'Puck' CHECK (voz ~ '^[A-Z][a-z]{2,19}$'),
  ritmo smallint NOT NULL DEFAULT 100 CHECK (ritmo BETWEEN 25 AND 400),
  curta boolean NOT NULL DEFAULT false
);
INSERT INTO robo_voz.ajuste DEFAULT VALUES;
ALTER TABLE robo_voz.ajuste ENABLE ROW LEVEL SECURITY;
CREATE POLICY gradebook_app_backend_v1 ON robo_voz.ajuste FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
REVOKE ALL ON robo_voz.ajuste FROM PUBLIC;
GRANT SELECT, UPDATE ON robo_voz.ajuste TO gradebook_app;

ALTER TABLE robo_voz.frase ADD COLUMN ritmo smallint NOT NULL DEFAULT 100 CHECK (ritmo BETWEEN 25 AND 400);
ALTER TABLE robo_voz.frase DROP CONSTRAINT frase_pkey, ADD PRIMARY KEY (voz, ritmo, texto);
COMMIT;
