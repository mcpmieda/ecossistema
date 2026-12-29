-- The Painel dos Professores (owner decisions F1 to F8, step 5 of the 2027 transition): who the
-- teachers are, what each one teaches, where, until when the grades are typed, and what their portal
-- lends and answers.
-- - `ano_letivo.notas_no_site`: from 2027 on the grades are typed in the teachers' portal; the years
--   already open keep their workbooks. The importer refuses a year of the portal, so a grade never has
--   two sources.
-- - `ano_letivo.portal_desde`: the day from which the teachers' portal opens on the year; without one,
--   2 January. Until then it goes on with the year before, which stays to be looked at while
--   `painel_professores.anos_anteriores` is on (owner decision of 29/12/2026).
-- - `professor_conta`: the accounts of the PROFESSORES group of the Entra, of every year. `acesso`
--   starts off: only the Centro turns it on. Who leaves the group keeps the line, without the access.
-- - `professor_smecel`: a teacher as the Smecel has them, and the account they are. Without `oid`,
--   somebody says who it is.
-- - `professor.smecel_codigo`: the line of the year of that teacher, so that a name corrected in the
--   Smecel is not another teacher.
-- - The points of the year, in thousandths, are of each year and no longer of the code (owner request of
--   29/12/2026): the whole year, each trimester and, in it, the activities (`qualitativo`) and the 1st
--   assessment; the 2nd one, which the school calls simulado (`nomes_avaliacoes`), is worth the rest.
--   There is no default: the years already in the database
--   get here what they were graded with (every assessment of 2025 and 2026 has these maxima, read on
--   29/12/2026), and a new year takes the points of the one before (Portal 0059). The check refuses what
--   does not add up: the trimesters make the year, every part is worth something, and the minimum fits
--   in the year.
-- - `avaliacoes_da_escola`: who says what each of the two assessments is worth. The school, for every
--   class, as every year starts; or each teacher, in each class's subject, always within what the two are
--   worth together.
-- - `prazo_lancamento`: the last day the grades of a trimester are typed; `prazo_liberado`: a class's
--   subject open again after it. `trimestre` 4 is the final recovery, typed once the 3º trimestre closes.
-- - The teacher makes the activities, each with a name, what it is worth and when it happens
--   (`instrumento.inicio` and `fim`, the same day when it is a single one). `atividade_padrao`: the ones
--   the school leaves ready, if it wants to, in the place they have in the trimester; the name and the
--   points are optional, and nothing here is needed for a teacher to make theirs.
-- - `recurso`, `reserva`, `aviso_professor` and `painel_professores` (one line): the agenda, the
--   notices and what the whole portal and its assistant may do.
-- - From 2027 on a subject has one line in a class, whoever teaches it: with two, the Desempenho of the
--   class does not open.
-- Additive. Apply BEFORE the deploy, after attendance 0041.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE gradebook.ano_letivo
  ADD COLUMN notas_no_site boolean NOT NULL DEFAULT false,
  ADD COLUMN portal_desde date CHECK (extract(year FROM portal_desde) BETWEEN ano - 1 AND ano),
  ADD COLUMN avaliacoes_da_escola boolean NOT NULL DEFAULT true,
  ADD COLUMN total_anual integer,
  ADD COLUMN trimestre_total integer[],
  ADD COLUMN trimestre_qualitativo integer[],
  ADD COLUMN trimestre_avaliacao1 integer[];
UPDATE gradebook.ano_letivo SET total_anual = 100000, trimestre_total = '{30000,30000,40000}',
  trimestre_qualitativo = '{16500,16500,22000}', trimestre_avaliacao1 = '{8500,8500,13000}'
  WHERE total_anual IS NULL;
ALTER TABLE gradebook.ano_letivo
  ALTER COLUMN notas_no_site SET DEFAULT true,
  ALTER COLUMN total_anual SET NOT NULL,
  ALTER COLUMN trimestre_total SET NOT NULL,
  ALTER COLUMN trimestre_qualitativo SET NOT NULL,
  ALTER COLUMN trimestre_avaliacao1 SET NOT NULL,
  ADD CONSTRAINT ano_letivo_pontos_ck CHECK (
    total_anual BETWEEN 10000 AND 1000000 AND minimo_aprovacao BETWEEN 1 AND total_anual
    AND array_length(trimestre_total, 1) = 3 AND array_position(trimestre_total, NULL) IS NULL
    AND array_length(trimestre_qualitativo, 1) = 3 AND array_position(trimestre_qualitativo, NULL) IS NULL
    AND array_length(trimestre_avaliacao1, 1) = 3 AND array_position(trimestre_avaliacao1, NULL) IS NULL
    AND trimestre_total[1] + trimestre_total[2] + trimestre_total[3] = total_anual
    AND 0 < ALL (trimestre_qualitativo) AND 0 < ALL (trimestre_avaliacao1)
    AND trimestre_qualitativo[1] + trimestre_avaliacao1[1] < trimestre_total[1]
    AND trimestre_qualitativo[2] + trimestre_avaliacao1[2] < trimestre_total[2]
    AND trimestre_qualitativo[3] + trimestre_avaliacao1[3] < trimestre_total[3]
  );
ALTER TABLE gradebook.turma ADD COLUMN sala smallint CHECK (sala BETWEEN 1 AND 8);
ALTER TABLE gradebook.instrumento
  ADD COLUMN inicio date,
  ADD COLUMN fim date,
  ADD CONSTRAINT instrumento_periodo_ck CHECK ((inicio IS NULL) = (fim IS NULL) AND inicio <= fim);
CREATE TABLE gradebook.atividade_padrao (
  ano smallint NOT NULL REFERENCES gradebook.ano_letivo(ano) ON DELETE CASCADE,
  trimestre smallint NOT NULL CHECK (trimestre BETWEEN 1 AND 3),
  posicao smallint NOT NULL CHECK (posicao BETWEEN 1 AND 10),
  nome text CHECK (char_length(btrim(nome)) BETWEEN 1 AND 80),
  maximo integer CHECK (maximo > 0),
  PRIMARY KEY (ano, trimestre, posicao),
  CHECK (nome IS NOT NULL OR maximo IS NOT NULL)
);

CREATE TABLE gradebook.professor_conta (
  oid uuid PRIMARY KEY,
  nome text NOT NULL CHECK (length(btrim(nome)) > 0),
  email text,
  no_grupo boolean NOT NULL DEFAULT true,
  acesso boolean NOT NULL DEFAULT false,
  visto_em timestamptz,
  CHECK (no_grupo OR NOT acesso)
);
CREATE TABLE gradebook.professor_smecel (
  codigo text PRIMARY KEY CHECK (codigo ~ '^[1-9][0-9]{0,11}$'),
  nome text NOT NULL CHECK (length(btrim(nome)) > 0),
  oid uuid REFERENCES gradebook.professor_conta(oid)
);
CREATE INDEX professor_smecel_oid_idx ON gradebook.professor_smecel (oid);
ALTER TABLE gradebook.professor
  ADD COLUMN smecel_codigo text REFERENCES gradebook.professor_smecel(codigo),
  ADD CONSTRAINT professor_ano_smecel_uk UNIQUE (ano, smecel_codigo);
CREATE UNIQUE INDEX oferta_turma_disciplina_uidx ON gradebook.oferta (turma_id, disciplina_id) WHERE ano >= 2027;

CREATE TABLE gradebook.prazo_lancamento (
  ano smallint NOT NULL REFERENCES gradebook.ano_letivo(ano) ON DELETE CASCADE,
  trimestre smallint NOT NULL CHECK (trimestre BETWEEN 1 AND 4),
  fecha_em date NOT NULL,
  PRIMARY KEY (ano, trimestre),
  CHECK (extract(year FROM fecha_em) BETWEEN ano AND ano + 1)
);
CREATE TABLE gradebook.prazo_liberado (
  oferta_id integer NOT NULL REFERENCES gradebook.oferta(id) ON DELETE CASCADE,
  trimestre smallint NOT NULL CHECK (trimestre BETWEEN 1 AND 4),
  ate date NOT NULL,
  por uuid NOT NULL,
  PRIMARY KEY (oferta_id, trimestre)
);
CREATE TABLE gradebook.recurso (
  id text PRIMARY KEY,
  nome text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('projetor', 'sala')),
  ativo boolean NOT NULL DEFAULT true
);
INSERT INTO gradebook.recurso (id, nome, tipo) VALUES
  ('projetor-1', 'Projetor 1', 'projetor'),
  ('projetor-2', 'Projetor 2', 'projetor'),
  ('projetor-3', 'Projetor 3', 'projetor'),
  ('video', 'Sala de vídeo', 'sala');
CREATE TABLE gradebook.reserva (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recurso text NOT NULL REFERENCES gradebook.recurso(id),
  dia date NOT NULL,
  aula smallint NOT NULL CHECK (aula BETWEEN 1 AND 8),
  turno text NOT NULL,
  turma_id integer NOT NULL REFERENCES gradebook.turma(id) ON DELETE CASCADE,
  oid uuid NOT NULL REFERENCES gradebook.professor_conta(oid),
  UNIQUE (recurso, dia, turno, aula)
);
CREATE INDEX reserva_turma_idx ON gradebook.reserva (turma_id);
CREATE INDEX reserva_oid_idx ON gradebook.reserva (oid);
CREATE TABLE gradebook.aviso_professor (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  texto text NOT NULL CHECK (char_length(btrim(texto)) BETWEEN 1 AND 160),
  ate date NOT NULL,
  por uuid NOT NULL,
  em timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE gradebook.painel_professores (
  unico boolean PRIMARY KEY DEFAULT true CHECK (unico),
  portal_aberto boolean NOT NULL DEFAULT false,
  anos_anteriores boolean NOT NULL DEFAULT true,
  assistente boolean NOT NULL DEFAULT false,
  assistente_notas boolean NOT NULL DEFAULT true,
  assistente_reservas boolean NOT NULL DEFAULT true,
  assistente_voz boolean NOT NULL DEFAULT false,
  pedidos_por_dia smallint NOT NULL DEFAULT 30 CHECK (pedidos_por_dia BETWEEN 1 AND 500),
  gasto_por_mes integer NOT NULL DEFAULT 100 CHECK (gasto_por_mes BETWEEN 0 AND 1000)
);
INSERT INTO gradebook.painel_professores DEFAULT VALUES;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['atividade_padrao', 'professor_conta', 'professor_smecel', 'prazo_lancamento', 'prazo_liberado',
      'recurso', 'reserva', 'aviso_professor', 'painel_professores'] LOOP
    EXECUTE format('ALTER TABLE gradebook.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY gradebook_app_backend_v1 ON gradebook.%I FOR ALL TO gradebook_app USING (true) WITH CHECK (true)', t);
    EXECUTE format('REVOKE ALL ON gradebook.%I FROM PUBLIC', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON gradebook.%I TO gradebook_app', t);
  END LOOP;
END
$$;
-- The subjects of the year are born at once: PostgreSQL samples the tables again after it.
GRANT MAINTAIN ON gradebook.oferta, gradebook.instrumento TO gradebook_app;
COMMIT;
