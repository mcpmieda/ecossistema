-- Biblioteca: the two foreign keys that had no index. Without them, deleting books reads the whole
-- history of loans and every photo once for each copy, and one copy's history reads all the loans.
-- Additive: the code works before and after it.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE INDEX loan_copy ON library.loan (copy_id);
CREATE INDEX photo_loan ON library.photo (loan_id) WHERE loan_id IS NOT NULL;
COMMIT;
