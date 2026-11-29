-- SEG-022 / decision D07 of 29/11/2026: before activation the wrong PINs no longer start over when
-- a block or the window ends, and a password or account reset now clears the account's count.
-- Resets made before that Worker kept the count from when the account was active (wrong passwords
-- included), which would now count as wrong PINs with no end. This one-time cleanup starts every
-- account not yet (re)activated from zero. Apply once, after the Worker with the D07 rule is
-- published (a reset made before it would keep its count again); replaying it is harmless.
-- Data only; no schema, owner or grant change.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DELETE FROM student_portal.auth_attempt t
USING student_portal.account a
WHERE a.id = t.account_id AND a.auth_state <> 'active';
COMMIT;
