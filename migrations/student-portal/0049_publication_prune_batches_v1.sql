-- Owner request of 11/12/2026. Depends on 0037. No data, owner or grant is changed.
-- The nightly pruning removed every unreachable edition in one statement, under the Worker's 5 s
-- statement limit. The first night with too much to remove did not finish, nothing was removed, and
-- every night after it had more: no pruning completed again (cleanup "unavailable" with a statement
-- timeout every night at 03:00:54 UTC) and publication_source_v2 reached 24 463 editions of 385
-- students, 136 MB of a 500 MB database, about 21 500 of them unreachable.
-- The function now removes at most 500 editions per call, the oldest first, and returns how many
-- it removed; the caller repeats until it returns 0 (scheduled-v1.ts). Which editions are
-- unreachable is decided exactly as in 0037.
-- Compatible with the Worker before and after it: the older Worker removes one batch per night.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE OR REPLACE FUNCTION student_portal.prune_publication_source_v1()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE removed integer;
BEGIN
  -- The same locks as the preparation of a new edition: no capture runs meanwhile.
  PERFORM pg_advisory_xact_lock_shared(613,0);
  PERFORM pg_advisory_xact_lock(613,2026);
  WITH h AS (
    SELECT generation, revision FROM student_portal.publication_source_head_v2 WHERE academic_year=2026
  ), students AS (
    SELECT DISTINCT s.student_id FROM student_portal.publication_source_v2 s, h
    WHERE s.academic_year=2026 AND s.generation=h.generation
  ), targets AS (
    SELECT st.student_id, split_part(p.published_revision,':',2)::numeric AS revision
    FROM students st
    JOIN student_portal.account a ON a.academic_year=2026 AND a.gradebook_student_id=st.student_id
    JOIN student_portal.publication p ON p.account_id=a.id, h
    WHERE p.published_revision IS NOT NULL AND split_part(p.published_revision,':',1)=h.generation::text
    UNION
    SELECT st.student_id, split_part(r.target_revision,':',2)::numeric
    FROM students st CROSS JOIN student_portal.publication_release_v2 r, h
    WHERE r.academic_year=2026 AND r.target_revision IS NOT NULL
      AND split_part(r.target_revision,':',1)=h.generation::text
    UNION
    SELECT st.student_id, h.revision FROM students st, h
  ), caps AS (
    -- The edition of a target is shown only in its own class, and the pin applies only in the pin's
    -- class: an edition of another class stays reachable when the student goes back there.
    SELECT t.student_id, CASE WHEN e.class_id<>pin.class_id THEN t.revision
      ELSE GREATEST(t.revision, COALESCE(pin.revision,0)) END AS cap
    FROM targets t CROSS JOIN h
    LEFT JOIN student_portal.publication_auto_approval_v2 pin ON pin.academic_year=2026
      AND pin.student_id=t.student_id AND pin.generation=h.generation
    LEFT JOIN LATERAL (SELECT s.class_id FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=2026 AND s.student_id=t.student_id AND s.generation=h.generation
        AND s.revision<=t.revision ORDER BY s.revision DESC LIMIT 1) e ON true
  ), keep_from AS (
    SELECT c.student_id, min(e.revision) AS revision
    FROM caps c CROSS JOIN h
    JOIN LATERAL (SELECT s.revision FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=2026 AND s.student_id=c.student_id AND s.generation=h.generation
        AND s.revision<=c.cap ORDER BY s.revision DESC LIMIT 1) e ON true
    GROUP BY c.student_id
  ), batch AS (
    -- One bounded batch: a backlog drains over the calls instead of failing whole.
    SELECT s.student_id, s.generation, s.revision
    FROM student_portal.publication_source_v2 s
    JOIN keep_from k ON k.student_id=s.student_id, h
    WHERE s.academic_year=2026 AND s.generation=h.generation AND s.revision<k.revision
    ORDER BY s.revision, s.student_id LIMIT 500
  )
  DELETE FROM student_portal.publication_source_v2 s
  USING batch b
  WHERE s.academic_year=2026 AND s.student_id=b.student_id AND s.generation=b.generation
    AND s.revision=b.revision;
  GET DIAGNOSTICS removed = ROW_COUNT;
  RETURN removed;
END $$;

COMMIT;
