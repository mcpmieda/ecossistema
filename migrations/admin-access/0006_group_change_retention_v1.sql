-- Audit of 25/11/2026 (BD-025), owner decision D06 of 29/11/2026: the history of the groups is kept
-- for five months. Each line holds the sign-in name of a person, and the Centro shows only the 100
-- latest. admin_access had no retention routine, so a daily pg_cron job (Supabase only, as in
-- collector 0007/0008) deletes the older lines in bounded batches; the application role keeps only
-- SELECT and INSERT. The code does not depend on it: apply before or after the deploy.
BEGIN;
SET LOCAL lock_timeout='5s';
SELECT cron.schedule(
  'admin-access-group-history-retention-v1',
  '35 3 * * *',
  $task$
  DELETE FROM admin_access.group_change_v1 WHERE id IN (
    SELECT id FROM admin_access.group_change_v1
    WHERE at<now()-interval '5 months'
    ORDER BY at LIMIT 5000);
  $task$
);
COMMIT;
