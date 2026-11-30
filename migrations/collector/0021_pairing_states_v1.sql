-- Audit 25/11/2026 (ENX-016): 'confirmed' and 'exchanging' were states of the delegated Microsoft
-- sign-in only (0018 refused to run while a pairing was in them). Since the one-click authorization
-- (0015) the server writes only 'pending', 'completed' and 'cancelled', so the pairing CHECK accepts
-- only those, and the admission (create_pairing_limited_v2) counts the active pairings as the
-- 'pending' ones. Same signature, owner and grants; otherwise the function of 0019, whose
-- client_scope it keeps (APPLY AFTER 0019). The retention job follows in 0022. No data changes:
-- refused while any pairing is still in one of those states.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM collector_auth.pairings WHERE state IN ('confirmed', 'exchanging')) THEN
    RAISE EXCEPTION 'pairing-states-v1: a pairing is still in a delegated sign-in state';
  END IF;
END $$;
ALTER TABLE collector_auth.pairings
  DROP CONSTRAINT pairings_state_check,
  ADD CONSTRAINT pairings_state_check CHECK (state IN ('pending', 'completed', 'cancelled'));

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
    WHERE expires_at>observed_at AND state='pending'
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
