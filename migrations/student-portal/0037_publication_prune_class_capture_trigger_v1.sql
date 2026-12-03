-- Audit of 25/11/2026, BUG-002 and BD-007. Depends on 0026. No data, owner or grant is changed.
-- BUG-002: the pruning raised every target to the auto-approval pin whatever its class, but the
-- readers (SCOPED_SELECTION_V2 and the Personalizações summary) apply the pin only in the pin's class
-- and show an edition only in its own class. A student who left a class without auto-update for one
-- with it, and came back, lost the edition released in the old class at the next nightly pruning.
-- A target is now raised to the pin only when the newest edition at or below it belongs to the pin's
-- class (or there is none, or it has no class); otherwise the target keeps its own edition.
-- Known limit: the pin is one row per student. If it later moves to a third class and the student
-- returns to the pin's old class with auto-update off there, the readers fall back to the release
-- target (as before this migration) and its edition may already be pruned; a pin per class would
-- close it.
-- BD-007: the preparation trigger ran the capture at the commit of every academic_revision update,
-- most of them only moving reset_counter or portal_link_counter (Coletor writes, Portal links, link
-- closures), and the capture returned at once. The capture reads only academic_generation and
-- academic_counter, so the trigger now fires only when one of them is set, or on INSERT.
-- Compatible with the Worker before and after it.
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
  )
  DELETE FROM student_portal.publication_source_v2 s
  USING keep_from k, h
  WHERE s.academic_year=2026 AND s.student_id=k.student_id AND s.generation=h.generation
    AND s.revision<k.revision;
  GET DIAGNOSTICS removed = ROW_COUNT;
  RETURN removed;
END $$;

DROP TRIGGER student_portal_prepare_publication_v2 ON student_portal.academic_revision;
CREATE CONSTRAINT TRIGGER student_portal_prepare_publication_v2
  AFTER INSERT OR UPDATE OF academic_generation, academic_counter ON student_portal.academic_revision
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
  EXECUTE FUNCTION student_portal.prepare_publication_after_commit_v2();

COMMIT;
