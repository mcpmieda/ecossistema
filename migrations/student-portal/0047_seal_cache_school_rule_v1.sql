-- Selos brilhantes counted from every prepared mark (owner decision of 10/12/2026). The stored
-- totals were the family's published view under the old rule; their fingerprints no longer match
-- and the minute work (seal-warm-v1) only looks for students without a total, an expired total or
-- a newer edition. Removing the derived rows lets that work count the whole school again in a few
-- minutes, instead of the first ADM filter doing it. Derived data only: no mark, account or policy
-- changes. Apply once after the Worker deploy; running it again only makes the work count again.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
-- Every row: account_id is the primary key, never null.
DELETE FROM student_portal.seal_count_cache_v1 WHERE account_id IS NOT NULL;
COMMIT;
