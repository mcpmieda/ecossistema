-- What the Conselho left unused once it keeps only its current state (BN-DEC-049) and records votes and
-- reasons without commands or texts (owner decision and authorization of 03/12/2026, PR #1559):
-- the idempotency keys of the earlier commands, the session's and the count's version, and the texts of
-- the decision and of the count. No view, function or trigger reads them (the Portal's view of the
-- decisions reads only the student and the code) and the code published before this migration no
-- longer writes them (0027 gave them a default meanwhile). Production had no row in any of these
-- tables on 04/12/2026. Apply after the deploy of that code, with 0023.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DROP TABLE gradebook.conselho_idempotencia;
ALTER TABLE gradebook.conselho_sessao DROP COLUMN versao;
ALTER TABLE gradebook.conselho_votacao DROP COLUMN versao, DROP COLUMN justificativa;
ALTER TABLE gradebook.conselho_decisao DROP COLUMN justificativa;
COMMIT;
