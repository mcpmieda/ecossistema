-- Biblioteca: each copy keeps the day its label was printed (owner decision of 03/12/2026); null is
-- a copy without a label. Copies registered before start without one: the owner confirms them by
-- the chip or by printing. Additive: the code before it does not read the column.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE library.copy ADD COLUMN label_printed_on date;
COMMIT;
