-- What was asked of the robot of the teachers' portal, what it answered and who understood it: the page by
-- itself, for nothing, or Claude, and at what cost (BN-DEC-167). The school trains the robot with it, reads it
-- in the Painel dos Professores and keeps it for 90 days (asked-v1.ts), or not at all (`assistente_registro`).
-- Additive. Apply BEFORE the deploy, after 0042.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE gradebook.assistente_pedido (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  em timestamptz NOT NULL DEFAULT clock_timestamp(),
  oid uuid NOT NULL,
  origem text NOT NULL CHECK (origem IN ('voz', 'texto', 'cartao')),
  texto text NOT NULL CHECK (length(texto) BETWEEN 1 AND 2000),
  resposta text NOT NULL CHECK (length(resposta) BETWEEN 1 AND 2000),
  entendeu text NOT NULL CHECK (entendeu IN ('portal', 'ia', 'ninguem')),
  acao jsonb,
  onde text NOT NULL CHECK (length(onde) <= 80),
  custo_micros integer NOT NULL CHECK (custo_micros >= 0),
  abriu_ms integer CHECK (abriu_ms >= 0),
  falou_ms integer CHECK (falou_ms >= 0),
  escreveu_ms integer CHECK (escreveu_ms >= 0),
  respondeu_ms integer NOT NULL CHECK (respondeu_ms >= 0)
);
CREATE INDEX assistente_pedido_oid_idx ON gradebook.assistente_pedido (oid, id DESC);
CREATE INDEX assistente_pedido_em_idx ON gradebook.assistente_pedido (em);
ALTER TABLE gradebook.assistente_pedido ENABLE ROW LEVEL SECURITY;
CREATE POLICY gradebook_app_backend_v1 ON gradebook.assistente_pedido FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
REVOKE ALL ON gradebook.assistente_pedido FROM PUBLIC;
GRANT SELECT, INSERT, DELETE ON gradebook.assistente_pedido TO gradebook_app;
GRANT USAGE, SELECT ON SEQUENCE gradebook.assistente_pedido_id_seq TO gradebook_app;

ALTER TABLE gradebook.painel_professores ADD COLUMN assistente_registro boolean NOT NULL DEFAULT true;
COMMIT;
