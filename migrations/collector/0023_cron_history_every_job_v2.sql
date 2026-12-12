-- Supabase-only pg_cron. Owner request of 11/12/2026 (database audit) and finding BD-021 of the
-- audit of 25/11/2026: the daily history cleanup (0008, list updated in 0010) named the jobs whose
-- runs it removed, and admin-access-group-history-retention-v1 (admin-access/0006) was not in the
-- list: one run row a day that nothing removed.
-- The run history of every pg_cron job now leaves after 7 days, the same age and batch as before,
-- so a new job needs no change here. No job, schedule or other data is changed.
BEGIN;
SET LOCAL lock_timeout='5s';
SELECT cron.schedule(
  'collector-frequency-cron-history-v2',
  '5 2 * * *',
  $task$
  DELETE FROM cron.job_run_details WHERE runid IN (
    SELECT d.runid FROM cron.job_run_details d
    WHERE d.end_time<clock_timestamp()-interval '7 days'
    ORDER BY d.end_time LIMIT 2500 FOR UPDATE OF d SKIP LOCKED
  );
  $task$
);
COMMIT;
