-- What the robot of the teachers' portal says out loud, as Google made it (BN-DEC-198): each phrase is made once. The
-- letters of each month are counted apart, before each one is asked for, because Google charges what is over its free
-- ones. No name and no grade is in any of them.
-- In a schema of its own: Google's bill is one, and the year of test (0047), which copies the five schemas of the
-- school, has these same sounds and letters.
-- Additive. Apply BEFORE the deploy: without it the robot speaks with the browser's own voice.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE SCHEMA robo_voz;
REVOKE ALL ON SCHEMA robo_voz FROM PUBLIC;
GRANT USAGE ON SCHEMA robo_voz TO gradebook_app;

CREATE TABLE robo_voz.frase (
  voz text NOT NULL CHECK (length(voz) BETWEEN 1 AND 60),
  texto text NOT NULL CHECK (length(texto) BETWEEN 1 AND 200),
  audio bytea NOT NULL CHECK (octet_length(audio) BETWEEN 1 AND 262144),
  PRIMARY KEY (voz, texto)
);
CREATE TABLE robo_voz.mes (
  mes date PRIMARY KEY CHECK (extract(day FROM mes) = 1),
  letras integer NOT NULL CHECK (letras > 0)
);
ALTER TABLE robo_voz.frase ENABLE ROW LEVEL SECURITY;
ALTER TABLE robo_voz.mes ENABLE ROW LEVEL SECURITY;
CREATE POLICY gradebook_app_backend_v1 ON robo_voz.frase FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
CREATE POLICY gradebook_app_backend_v1 ON robo_voz.mes FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
REVOKE ALL ON robo_voz.frase, robo_voz.mes FROM PUBLIC;
GRANT SELECT, INSERT ON robo_voz.frase TO gradebook_app;
GRANT SELECT, INSERT, UPDATE ON robo_voz.mes TO gradebook_app;
COMMIT;
