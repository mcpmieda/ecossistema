-- "R/R" comes from the sheets again, as text only (owner decision of 14/12/2026, BN-DEC-081): the
-- regimento goes on being calculated, and a recovery reads "R/R" only where the teacher typed it.
-- The mask the 0030 dropped comes back as it was (0007), with nothing marked: the marks arrive
-- with the next import of each sheet. Apply before the code that writes it is published.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.fechamento
  ADD COLUMN rec_rr_mask SMALLINT NOT NULL DEFAULT 0;
ALTER TABLE gradebook.fechamento
  ADD CONSTRAINT fechamento_rec_rr_mask_ck CHECK (rec_rr_mask BETWEEN 0 AND 7),
  ADD CONSTRAINT fechamento_rec1_rr_ck CHECK (((rec_rr_mask::integer & 1) = 0) OR rec1 IS NULL),
  ADD CONSTRAINT fechamento_rec2_rr_ck CHECK (((rec_rr_mask::integer & 2) = 0) OR rec2 IS NULL),
  ADD CONSTRAINT fechamento_rec3_rr_ck CHECK (((rec_rr_mask::integer & 4) = 0) OR rec3 IS NULL),
  ADD CONSTRAINT fechamento_rec_masks_disjuntos_ck CHECK ((rec_nc_mask::integer & rec_rr_mask::integer) = 0);
COMMIT;
