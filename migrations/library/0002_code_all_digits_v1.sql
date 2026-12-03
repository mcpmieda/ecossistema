-- Review of PR #1573: lpad cut a number longer than the width (textbook nº 10000 became
-- MAT7-1000, the code of nº 1000). The width is now only a minimum: every digit stays. Codes up to
-- nº 9999 (textbooks) and 99999 (literary) are unchanged. Needs PostgreSQL 17 (SET EXPRESSION).
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE library.copy ALTER COLUMN code SET EXPRESSION AS (
  prefix || '-' || lpad(
    seq::text,
    greatest(length(seq::text), CASE WHEN prefix = 'LIT' THEN 5 ELSE 4 END),
    '0'
  )
);
COMMIT;
