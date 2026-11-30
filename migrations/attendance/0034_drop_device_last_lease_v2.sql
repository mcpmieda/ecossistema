-- Audit 25/11/2026 (ENX-033). attendance.device_status_v2.last_lease_at (0019) was written at every
-- lease and read by nothing: the preferred computer's rule reads only lease_waiting_since. The server
-- of the same change no longer writes it. No other data changed.
-- APPLY AFTER THE DEPLOY of that server: the previous one still writes the column at every lease.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE attendance.device_status_v2 DROP COLUMN last_lease_at;
COMMIT;
