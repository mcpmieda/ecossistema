-- R/R stops coming from the sheets (owner decision of 09/12/2026, PR #1641): the regimento is
-- calculated, and "R/R" is only how its recoveries read. The importer stops writing the mask, so
-- the column and its checks go. Apply after the Portal's 0045, which stops reading it, and after
-- the code that no longer writes it is published.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.fechamento DROP COLUMN rec_rr_mask;
COMMIT;
