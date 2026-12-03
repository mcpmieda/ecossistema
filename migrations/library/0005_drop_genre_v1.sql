-- Biblioteca: genres removed (owner decision of 03/12/2026: "remover completamente o cadastro de
-- gênero"). The tables and their rows go; nothing else refers to them.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DROP TABLE library.title_genre;
DROP TABLE library.genre;
COMMIT;
