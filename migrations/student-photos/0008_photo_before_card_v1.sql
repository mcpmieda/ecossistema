-- A student's photo no longer waits for the Portal's account, which is created with the first QR card
-- (BN-DEC-132): the 'portal' reference is the account or, before the card, the id of the person, the
-- one the account will have. The student must be of the asked year, as before. Same signature, owner
-- and grants; before the deploy it answers the same for every account.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE OR REPLACE FUNCTION student_photos.resolve_student_v1(p_source text,p_year integer,p_reference text)
 RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE result uuid;
BEGIN
  IF p_source='portal' THEN
    SELECT student_uid INTO result FROM gradebook.aluno WHERE ano=p_year AND student_uid=COALESCE(
      (SELECT student_uid FROM student_portal.account WHERE id=p_reference::uuid),p_reference::uuid);
  ELSIF p_source='gradebook' AND p_reference ~ '^[0-9]{1,10}$' THEN
    SELECT student_uid INTO result FROM gradebook.aluno WHERE id=p_reference::bigint AND ano=p_year;
  ELSE RAISE EXCEPTION 'photo-subject-invalid' USING ERRCODE='22023'; END IF;
  RETURN result;
END $$;
COMMIT;
