-- Owner decision D03 (29/11/2026, audit SEG-004): the one-click authorization of 17/11/2026 is valid
-- only when the pairing is opened from the same network (public IP) as the collector that asked for
-- it. Each pairing keeps the pseudonymous scope it was admitted with: the keyed hash of
-- CF-Connecting-IP that pairing_rate_v1 already uses, never the address. Same function signature,
-- owner and grants as 0009; collector_runtime already inserts into the whole table (0003).
-- Additive for the code on either side of it: the server reads the column only if it exists.
-- Pairings still pending when it is applied have no scope; they expire in 10 minutes.
-- APPLY BEFORE 14/12/2026, when the server starts refusing pairings without the same network.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE collector_auth.pairings ADD COLUMN client_scope text
  CHECK (client_scope ~ '^client:[a-f0-9]{64}$');

CREATE OR REPLACE FUNCTION collector_auth.create_pairing_limited_v2(
  p_scope text,
  p_id uuid,
  p_public_key text,
  p_key_thumbprint text,
  p_poll_hash text,
  p_display_code text,
  p_created_at timestamptz
) RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY INVOKER
SET search_path=pg_catalog,collector_auth
AS $admit$
DECLARE
  observed_at timestamptz;
BEGIN
  IF p_scope !~ '^client:[a-f0-9]{64}$' THEN
    RETURN FALSE;
  END IF;
  -- Global admission is deliberately serialized across connections (0009).
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('collector-auth-pairing-admission-v2',0));
  observed_at := clock_timestamp();

  IF EXISTS (
    SELECT 1 FROM collector_auth.pairing_rate_v1
    WHERE scope=p_scope AND window_started_at>=observed_at-interval '10 minutes' AND requests>=30
  ) OR EXISTS (
    SELECT 1 FROM collector_auth.pairing_rate_v1
    WHERE scope='global' AND window_started_at>=observed_at-interval '10 minutes' AND requests>=120
  ) OR (
    SELECT count(*) FROM collector_auth.pairings
    WHERE expires_at>observed_at AND state IN ('pending','confirmed','exchanging')
  )>=80 THEN
    RETURN FALSE;
  END IF;

  INSERT INTO collector_auth.pairing_rate_v1(scope,window_started_at,requests)
  VALUES('global',observed_at,1)
  ON CONFLICT(scope) DO UPDATE SET
    requests=CASE WHEN collector_auth.pairing_rate_v1.window_started_at<observed_at-interval '10 minutes'
      THEN 1 ELSE collector_auth.pairing_rate_v1.requests+1 END,
    window_started_at=CASE WHEN collector_auth.pairing_rate_v1.window_started_at<observed_at-interval '10 minutes'
      THEN observed_at ELSE collector_auth.pairing_rate_v1.window_started_at END;

  INSERT INTO collector_auth.pairing_rate_v1(scope,window_started_at,requests)
  VALUES(p_scope,observed_at,1)
  ON CONFLICT(scope) DO UPDATE SET
    requests=CASE WHEN collector_auth.pairing_rate_v1.window_started_at<observed_at-interval '10 minutes'
      THEN 1 ELSE collector_auth.pairing_rate_v1.requests+1 END,
    window_started_at=CASE WHEN collector_auth.pairing_rate_v1.window_started_at<observed_at-interval '10 minutes'
      THEN observed_at ELSE collector_auth.pairing_rate_v1.window_started_at END;

  INSERT INTO collector_auth.pairings(id,public_key,key_thumbprint,poll_hash,display_code,created_at,expires_at,client_scope)
  VALUES(p_id,p_public_key::jsonb,p_key_thumbprint,p_poll_hash,p_display_code,p_created_at,p_created_at+interval '10 minutes',p_scope);

  RETURN TRUE;
END;
$admit$;
COMMIT;
