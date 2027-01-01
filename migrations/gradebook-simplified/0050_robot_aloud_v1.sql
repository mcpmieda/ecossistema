-- What the robot of the teachers' portal says out loud, as Google made it (BN-DEC-198): each phrase is made once, and
-- the letters of the ones made in a month are what Google counts. No name and no grade is in any of them.
-- Additive. Apply BEFORE the deploy: without it the robot speaks with the browser's own voice.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE gradebook.voz_alta (
  voz text NOT NULL,
  texto text NOT NULL CHECK (length(texto) BETWEEN 1 AND 200),
  audio bytea NOT NULL,
  em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (voz, texto)
);
ALTER TABLE gradebook.voz_alta ENABLE ROW LEVEL SECURITY;
CREATE POLICY gradebook_app_backend_v1 ON gradebook.voz_alta FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
REVOKE ALL ON gradebook.voz_alta FROM PUBLIC;
GRANT SELECT, INSERT ON gradebook.voz_alta TO gradebook_app;
COMMIT;
