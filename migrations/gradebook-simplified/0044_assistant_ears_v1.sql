-- Who writes down what is said to the robot of the teachers' portal, chosen in the Painel dos Professores: the
-- browser's own maker or Whisper on Cloudflare, which the school pays (BN-DEC-170). Of each request it is kept
-- which of them it was, and of each day how many seconds were written down: a day may have only that.
-- Additive. Apply BEFORE the deploy, after 0043.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE gradebook.painel_professores ADD COLUMN assistente_ouvinte text NOT NULL DEFAULT 'navegador'
  CHECK (assistente_ouvinte IN ('navegador', 'cloudflare'));
ALTER TABLE gradebook.assistente_pedido ADD COLUMN ouvinte text
  CHECK (ouvinte IN ('navegador', 'cloudflare'));
ALTER TABLE gradebook.assistente_uso ADD COLUMN voz_segundos integer NOT NULL DEFAULT 0 CHECK (voz_segundos >= 0),
  DROP CONSTRAINT assistente_uso_pedidos_check,
  ADD CONSTRAINT assistente_uso_pedidos_check CHECK (pedidos >= 0);
COMMIT;
