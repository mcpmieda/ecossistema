-- Biblioteca: the state photo belongs to one copy (owner decision of 03/12/2026: the state is the
-- copy's, so its photo is taken in the copy's record). A return photo takes its loan's copy, and
-- every photo keeps the day it was taken. Additive: photos already stored keep working.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE library.photo
  ADD COLUMN copy_id integer REFERENCES library.copy(id) ON DELETE CASCADE,
  ADD COLUMN taken_on date NOT NULL DEFAULT current_date;
UPDATE library.photo p SET copy_id = l.copy_id, taken_on = coalesce(l.returned_on, p.taken_on)
  FROM library.loan l WHERE l.id = p.loan_id;
CREATE INDEX photo_copy ON library.photo (copy_id) WHERE copy_id IS NOT NULL;
COMMIT;
