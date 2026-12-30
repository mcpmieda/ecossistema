-- What the robot of the teachers' portal asked of Claude (BN-DEC-159): how many requests each person made
-- on each day, and what they cost, in millionths of a dollar. What was asked is not kept anywhere.
-- Additive. Apply BEFORE the deploy, after 0039.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE gradebook.assistente_uso (
  dia date NOT NULL,
  oid uuid NOT NULL,
  pedidos integer NOT NULL CHECK (pedidos > 0),
  custo_micros bigint NOT NULL DEFAULT 0 CHECK (custo_micros >= 0),
  PRIMARY KEY (dia, oid)
);
ALTER TABLE gradebook.assistente_uso ENABLE ROW LEVEL SECURITY;
CREATE POLICY gradebook_app_backend_v1 ON gradebook.assistente_uso FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
REVOKE ALL ON gradebook.assistente_uso FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON gradebook.assistente_uso TO gradebook_app;
COMMIT;
