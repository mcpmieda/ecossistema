-- How many requests a teacher makes in a day has no most of its own: what holds the money is what the school lets
-- the robot spend in a month (BN-DEC-159). The number is kept as the month's is, so that any one fits.
-- Apply BEFORE the deploy, after 0044: the code of before works the same with it.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE gradebook.painel_professores DROP CONSTRAINT painel_professores_pedidos_por_dia_check,
  ALTER COLUMN pedidos_por_dia TYPE integer,
  ADD CONSTRAINT painel_professores_pedidos_por_dia_check CHECK (pedidos_por_dia >= 1);
COMMIT;
