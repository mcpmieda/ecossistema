-- Who teaches each subject of a class (owner decisions F3 and F4 of 22/12/2026, BN-DEC-149): the Smecel
-- writes it on the weekly grid itself, so it comes with it, by the same `schedule-collect`. Only what holds
-- now is kept, not the history; the Portal's readers do not return it.
-- [{subject, sourceId, name}]: the subject as the grid names it, the teacher's code and name in the Smecel.
-- NULL: never read (a grid sent by a Coletor from before it).
-- APPLY BEFORE THE DEPLOY of the server that writes it. Additive.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
ALTER TABLE attendance.schedule_state_v2 ADD COLUMN teachers_json jsonb
 CHECK(jsonb_typeof(teachers_json)='array' AND jsonb_array_length(teachers_json)<=30);
COMMIT;
