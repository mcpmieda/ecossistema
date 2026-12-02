-- Biblioteca (docs/biblioteca/ESPECIFICACAO.md, 02/12/2026): a fifth area the administrator may open
-- to a person, such as the librarian. Only widens the accepted list; existing grants stay valid.
-- Apply BEFORE the deploy that offers the area: the code only writes areas this check accepts.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE admin_access.area_grant_v1 DROP CONSTRAINT area_grant_v1_areas_check;
ALTER TABLE admin_access.area_grant_v1 ADD CONSTRAINT area_grant_v1_areas_check CHECK (
  cardinality(areas) BETWEEN 1 AND 5
  AND areas <@ ARRAY['desempenho', 'importacao', 'painel-do-aluno', 'saude', 'biblioteca']::text[]
);
COMMIT;
