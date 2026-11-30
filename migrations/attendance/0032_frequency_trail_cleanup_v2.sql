-- Audit 25/11/2026 (BUG-049, BD-002, BD-003). No data changed; apply AFTER the server of the same change.
--   * attendance.prune_superseded_evidence_v2: the nightly notices EVIDENCE_WITHOUT_ORIGIN and
--     EVIDENCE_UNPROVEN were a new line in attendance.failure_v2 every night the anomaly lasted (up to
--     seven equal lines in the Banco's frequency panel). The line of the night before is now counted
--     again ('· N vezes desde ...', already shown by the panel) with the current count. Otherwise the
--     function of 0028: same pruning rules, checks, rule_version, signature and grants. Its current
--     body is this one.
--   * attendance.pruned_origin_v2_occurrence_idx (0009) was never used: nothing reads that trail by
--     occurrence_id (not a foreign key); the year reset reads it by year (pruned_origin_v2_student_idx).
--   * attendance.incident_v2.student_name and last_seen_at, and the counters of incident_state_v2
--     (last_received_at, incidents, unresolved_students), have no reader. They stop being NOT NULL so
--     that a later server can stop writing them; a later migration drops them.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

DROP INDEX attendance.pruned_origin_v2_occurrence_idx;
ALTER TABLE attendance.incident_v2 ALTER COLUMN student_name DROP NOT NULL, ALTER COLUMN last_seen_at DROP NOT NULL;
ALTER TABLE attendance.incident_state_v2 ALTER COLUMN last_received_at DROP NOT NULL,
  ALTER COLUMN incidents DROP NOT NULL, ALTER COLUMN unresolved_students DROP NOT NULL;

CREATE OR REPLACE FUNCTION attendance.prune_superseded_evidence_v2(p_dry_run boolean DEFAULT false, p_note text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SET search_path=pg_catalog,pg_temp SET work_mem='32MB' SET lock_timeout='5s' AS $$
DECLARE
  v_run bigint; v_superseded bigint; v_without bigint; v_orphaned bigint;
  v_marks bigint:=0; v_coverage bigint:=0; v_rows bigint:=0; v_batches bigint:=0;
  v_counts jsonb; v_checks jsonb;
BEGIN
  DROP TABLE IF EXISTS pg_temp.prune_candidate_v2;
  CREATE TEMP TABLE prune_candidate_v2 ON COMMIT DROP AS
  WITH latest AS MATERIALIZED (
    -- Each ficha's newest coverage of a day: what it says, today, about that day.
    SELECT DISTINCT ON (b.academic_year,b.class_id,c.record_key,c.date)
      b.academic_year,b.class_id,c.record_key,c.date,c.slots_json
    FROM attendance.coverage_v2 c JOIN attendance.batch_v2 b ON b.id=c.batch_id
    ORDER BY b.academic_year,b.class_id,c.record_key,c.date,b.received_at DESC,b.id DESC),
  evidence AS MATERIALIZED (
    -- Every evidence line with its four keys first, so it meets `latest` on all four at once
    -- (joined through the batch, the planner matched each class's coverage with each of its batches).
    SELECT p.occurrence_id,p.batch_id,p.record_key,b.academic_year,b.class_id,o.date,o.slot
    FROM attendance.origin_v2 p JOIN attendance.occurrence_v2 o ON o.id=p.occurrence_id
    JOIN attendance.batch_v2 b ON b.id=p.batch_id),
  lines AS MATERIALIZED (
    -- Each evidence line: does its ficha's latest coverage of the day have the lesson?
    SELECT e.occurrence_id,e.batch_id,e.record_key,(l.slots_json @> to_jsonb(e.slot)) AS has_lesson
    FROM evidence e JOIN latest l ON l.academic_year=e.academic_year AND l.class_id=e.class_id
      AND l.record_key=e.record_key AND l.date=e.date),
  lessons AS MATERIALIZED (
    -- Per absence and ficha: does that ficha's latest coverage of the day have the lesson? And how
    -- many fichas of the absence do (one pass, instead of matching every line with every other).
    SELECT occurrence_id,record_key,key_lesson,
      count(*) FILTER (WHERE key_lesson) OVER (PARTITION BY occurrence_id) AS lesson_keys
    FROM (SELECT occurrence_id,record_key,bool_or(has_lesson) AS key_lesson
      FROM lines GROUP BY occurrence_id,record_key) k),
  base AS (
    SELECT p.occurrence_id,p.batch_id,p.record_key,p.mark,o.academic_year,o.student_uid,o.date,o.shift,o.slot,
      b.class_id,b.received_at
    FROM attendance.origin_v2 p JOIN attendance.occurrence_v2 o ON o.id=p.occurrence_id
    JOIN attendance.batch_v2 b ON b.id=p.batch_id
    WHERE NOT EXISTS(SELECT 1 FROM attendance.conflict_v2 c WHERE c.occurrence_id=p.occurrence_id AND c.state='open')),
  found AS (
    -- A newer reading of the same ficha already holds this absence.
    SELECT base.*,'superseded'::text AS reason FROM base
    WHERE EXISTS(SELECT 1 FROM attendance.origin_v2 q JOIN attendance.batch_v2 n ON n.id=q.batch_id
      WHERE q.occurrence_id=base.occurrence_id AND q.record_key=base.record_key
        AND n.academic_year=base.academic_year AND n.class_id=base.class_id AND n.received_at>base.received_at)
    UNION ALL
    -- The ficha says it had no such lesson; another ficha of the student had it and holds the absence.
    SELECT base.*,'record-without-lesson' FROM base
    JOIN lines x ON x.occurrence_id=base.occurrence_id AND x.batch_id=base.batch_id AND x.record_key=base.record_key
    WHERE NOT x.has_lesson
      AND NOT EXISTS(SELECT 1 FROM attendance.class_state_v2 cs
        WHERE cs.academic_year=base.academic_year AND cs.last_batch_id=base.batch_id)
      -- Another ficha of the same absence has the lesson in its latest coverage of the day.
      AND EXISTS(SELECT 1 FROM lessons k WHERE k.occurrence_id=base.occurrence_id AND k.record_key=base.record_key
        AND k.lesson_keys-(CASE WHEN k.key_lesson THEN 1 ELSE 0 END)>0))
  SELECT DISTINCT ON (occurrence_id,batch_id,record_key) * FROM found
  ORDER BY occurrence_id,batch_id,record_key,(reason='superseded') DESC;

  -- Safety: every absence keeps at least one evidence line, or nothing happens.
  SELECT count(*) INTO v_orphaned FROM (SELECT DISTINCT occurrence_id FROM prune_candidate_v2) c
  WHERE NOT EXISTS(SELECT 1 FROM attendance.origin_v2 p WHERE p.occurrence_id=c.occurrence_id
    AND NOT EXISTS(SELECT 1 FROM prune_candidate_v2 x
      WHERE x.occurrence_id=p.occurrence_id AND x.batch_id=p.batch_id AND x.record_key=p.record_key));
  IF v_orphaned>0 THEN
    RAISE EXCEPTION 'prune-would-orphan-occurrence: %',v_orphaned USING ERRCODE='23514';
  END IF;

  SELECT count(*) FILTER (WHERE reason='superseded'),count(*) FILTER (WHERE reason='record-without-lesson')
    INTO v_superseded,v_without FROM prune_candidate_v2;
  INSERT INTO attendance.prune_run_v2(rule_version,dry_run,note)
    VALUES('0009-record-without-lesson',p_dry_run,p_note) RETURNING id INTO v_run;

  IF NOT p_dry_run THEN
    INSERT INTO attendance.pruned_origin_v2(run_id,reason,occurrence_id,batch_id,record_key,mark,academic_year,
      student_uid,date,shift,slot,class_id,batch_received_at)
    SELECT v_run,reason,occurrence_id,batch_id,record_key,mark,academic_year,student_uid,date,shift,slot,class_id,received_at
    FROM prune_candidate_v2;
    DELETE FROM attendance.origin_v2 p USING prune_candidate_v2 c
    WHERE p.occurrence_id=c.occurrence_id AND p.batch_id=c.batch_id AND p.record_key=c.record_key;

    WITH gone AS (
      DELETE FROM attendance.source_mark_v2 m USING attendance.batch_v2 b
      WHERE b.id=m.batch_id
        AND EXISTS(SELECT 1 FROM attendance.source_mark_v2 q JOIN attendance.batch_v2 n ON n.id=q.batch_id
          WHERE q.record_key=m.record_key AND q.date=m.date AND q.slot=m.slot
            AND n.academic_year=b.academic_year AND n.class_id=b.class_id AND n.received_at>b.received_at)
      RETURNING 1)
    SELECT count(*) INTO v_marks FROM gone;

    WITH gone AS (
      DELETE FROM attendance.coverage_v2 c USING attendance.batch_v2 b
      WHERE b.id=c.batch_id
        AND EXISTS(SELECT 1 FROM attendance.coverage_v2 q JOIN attendance.batch_v2 n ON n.id=q.batch_id
          WHERE q.record_key=c.record_key AND q.date=c.date
            AND n.academic_year=b.academic_year AND n.class_id=b.class_id AND n.received_at>b.received_at)
      RETURNING 1)
    SELECT count(*) INTO v_coverage FROM gone;

    WITH gone AS (
      DELETE FROM attendance.source_row_v2 s USING attendance.batch_v2 b
      WHERE b.id=s.batch_id
        AND EXISTS(SELECT 1 FROM attendance.source_row_v2 q JOIN attendance.batch_v2 n ON n.id=q.batch_id
          WHERE q.record_key=s.record_key
            AND n.academic_year=b.academic_year AND n.class_id=b.class_id AND n.received_at>b.received_at)
        AND NOT EXISTS(SELECT 1 FROM attendance.origin_v2 p WHERE p.batch_id=s.batch_id AND p.record_key=s.record_key)
        AND NOT EXISTS(SELECT 1 FROM attendance.coverage_v2 c WHERE c.batch_id=s.batch_id AND c.record_key=s.record_key)
        AND NOT EXISTS(SELECT 1 FROM attendance.source_mark_v2 m WHERE m.batch_id=s.batch_id AND m.record_key=s.record_key)
      RETURNING 1)
    SELECT count(*) INTO v_rows FROM gone;

    WITH gone AS (
      DELETE FROM attendance.batch_v2 b
      WHERE NOT EXISTS(SELECT 1 FROM attendance.source_row_v2 s WHERE s.batch_id=b.id)
        AND NOT EXISTS(SELECT 1 FROM attendance.class_state_v2 cs
          WHERE cs.academic_year=b.academic_year AND cs.last_batch_id=b.id)
      RETURNING 1)
    SELECT count(*) INTO v_batches FROM gone;
  END IF;

  -- Health after the run (a simulation reads it as it is now). Both stay 0 in a sound diary:
  -- an absence with no evidence at all, and evidence only from fichas without that lesson (this
  -- rule cannot prove another ficha holds it, so it is left for review, never removed).
  WITH latest AS MATERIALIZED (
    SELECT DISTINCT ON (b.academic_year,b.class_id,c.record_key,c.date)
      b.academic_year,b.class_id,c.record_key,c.date,c.slots_json
    FROM attendance.coverage_v2 c JOIN attendance.batch_v2 b ON b.id=c.batch_id
    ORDER BY b.academic_year,b.class_id,c.record_key,c.date,b.received_at DESC,b.id DESC),
  evidence AS MATERIALIZED (
    -- Only absences still stored. One the Smecel erased (mark NULL) keeps its evidence lines and
    -- is no absence to prove any more.
    SELECT p.occurrence_id,p.record_key,b.academic_year,b.class_id,o.date,o.slot
    FROM attendance.origin_v2 p JOIN attendance.occurrence_v2 o ON o.id=p.occurrence_id
    JOIN attendance.batch_v2 b ON b.id=p.batch_id
    WHERE o.mark IS NOT NULL),
  keyed AS MATERIALIZED (
    -- Per absence and ficha: its lines whose ficha has no such lesson, and whether the ficha has it.
    SELECT e.occurrence_id,e.record_key,bool_or(l.slots_json @> to_jsonb(e.slot)) AS key_lesson,
      count(*) FILTER (WHERE NOT (l.slots_json @> to_jsonb(e.slot))) AS without
    FROM evidence e JOIN latest l ON l.academic_year=e.academic_year AND l.class_id=e.class_id
      AND l.record_key=e.record_key AND l.date=e.date
    GROUP BY e.occurrence_id,e.record_key),
  counted AS (
    SELECT k.*,count(*) FILTER (WHERE k.key_lesson) OVER (PARTITION BY k.occurrence_id) AS lesson_keys FROM keyed k)
  SELECT jsonb_build_object(
    'occurrencesWithoutEvidence',
      (SELECT count(*) FROM attendance.occurrence_v2 o
        WHERE NOT EXISTS(SELECT 1 FROM attendance.origin_v2 p WHERE p.occurrence_id=o.id)),
    -- Lines whose ficha lacks the lesson while no OTHER ficha of the absence has it.
    'unprovenRecordWithoutLesson',
      (SELECT coalesce(sum(without),0) FROM counted
        WHERE lesson_keys-(CASE WHEN key_lesson THEN 1 ELSE 0 END)=0))
  INTO v_checks;

  v_counts:=jsonb_build_object('origins',v_superseded+v_without,'superseded',v_superseded,
    'recordWithoutLesson',v_without,'marks',v_marks,'coverage',v_coverage,'sourceRows',v_rows,'batches',v_batches);
  UPDATE attendance.prune_run_v2 SET counts=v_counts,checks=v_checks WHERE id=v_run;
  -- A check above zero shows in the Banco's frequency panel, in the seven-day failure trail: one line
  -- per check, counted again each night it persists (last night's line is still within 36 hours).
  IF NOT p_dry_run THEN
    WITH v(code,n) AS (VALUES('EVIDENCE_WITHOUT_ORIGIN',(v_checks->>'occurrencesWithoutEvidence')::bigint),
                             ('EVIDENCE_UNPROVEN',(v_checks->>'unprovenRecordWithoutLesson')::bigint)),
    repeated AS (
      UPDATE attendance.failure_v2 f SET last_at=clock_timestamp(),occurrences=f.occurrences+1,
        detail=format('Revisar %s registro(s) no banco.',v.n)
      FROM v WHERE v.n>0 AND f.fingerprint='admin|evidence-pruning|'||v.code
        AND f.last_at>clock_timestamp()-interval '36 hours'
      RETURNING v.code)
    INSERT INTO attendance.failure_v2(origin,operation,code,detail,fingerprint)
    SELECT 'admin','evidence-pruning',v.code,format('Revisar %s registro(s) no banco.',v.n),'admin|evidence-pruning|'||v.code
    FROM v WHERE v.n>0 AND v.code NOT IN (SELECT code FROM repeated);
  END IF;
  RETURN v_counts||jsonb_build_object('run',v_run,'dryRun',p_dry_run,'checks',v_checks);
END $$;
COMMIT;
