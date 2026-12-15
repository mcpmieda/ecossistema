-- Owner request of 15/12/2026: the Ficha's "Data de referência" is one date for the whole school,
-- kept in the database and seen applied by every operator, as the report cards' notice (0003),
-- instead of one per person. It lives in the same one row of the school's records choices. Null is
-- "today". Additive, no data changed; the server reading it answers 503 for the notice too until it
-- is applied, so apply it before the server.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE admin_preferences.report_card_notice_v1 ADD COLUMN reference_date date;

COMMIT;
