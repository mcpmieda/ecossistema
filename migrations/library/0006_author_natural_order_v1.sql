-- Biblioteca: authors saved as the publishers' register writes them ("LOBATO, MONTEIRO") become
-- "MONTEIRO LOBATO", as people write them (owner request of 03/12/2026). New ones are saved so.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
UPDATE library.title SET authors = ARRAY(
  SELECT CASE WHEN author ~ '^[^,]+,[^,]+$'
    THEN trim(split_part(author, ',', 2)) || ' ' || trim(split_part(author, ',', 1))
    ELSE author END
  FROM unnest(authors) WITH ORDINALITY AS a(author, position) ORDER BY position
)
WHERE EXISTS (SELECT 1 FROM unnest(authors) AS a(author) WHERE author ~ '^[^,]+,[^,]+$');
COMMIT;
