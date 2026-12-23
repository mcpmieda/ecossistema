-- The Portal's readers of 2026 only, without the year, have no caller since the server of 0038 is in
-- production (BN-DEC-135). Applied AFTER that deploy: until then, going back to the server of before is
-- only another deploy. No data changes.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
GRANT frequency_portal_bridge_v2 TO CURRENT_USER;
DROP FUNCTION attendance.read_portal_schedule_v1(uuid,uuid);
DROP FUNCTION attendance.read_portal_incidents_v1(uuid,uuid);
DROP FUNCTION attendance.acknowledge_portal_incident_v1(uuid,uuid,uuid);
DROP FUNCTION attendance.portal_current_rows_v1(uuid);
REVOKE frequency_portal_bridge_v2 FROM CURRENT_USER;
COMMIT;
