-- A school year is born with Frequência, Horário and Ocorrências on in the Portal (BN-DEC-147, owner
-- decision of 26/12/2026): what the Coletor reads shows from the first day. Same signature, owner and
-- grants as in 0056; the years already created do not change. Before or after the deploy, and before
-- the next year is created. Current body of open_school_year_v1: this one.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE OR REPLACE FUNCTION student_portal.open_school_year_v1(p_year smallint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE
  v_last smallint;
  v_scope jsonb := jsonb_build_object('kind','school','academicYear',p_year);
  v_off jsonb := '{"enabled":false,"schedule":[]}';
BEGIN
  PERFORM student_portal.assert_year_reset_locks_v1(p_year,false);
  SELECT max(ano) INTO v_last FROM gradebook.ano_letivo;
  IF p_year IS DISTINCT FROM v_last+1 THEN
    RAISE EXCEPTION 'school-year-not-next' USING ERRCODE='22023';
  END IF;
  -- The rules of the year before stay until somebody changes them.
  INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho,nomes_avaliacoes,
      max_recuperacoes_regimento,bloquear_conselho_anterior)
    SELECT p_year,minimo_aprovacao,max_componentes_conselho,nomes_avaliacoes,
      max_recuperacoes_regimento,bloquear_conselho_anterior FROM gradebook.ano_letivo WHERE ano=v_last;
  PERFORM student_portal.ensure_year_coordination_v1(p_year);
  INSERT INTO student_portal.publication_control_v2(academic_year,enabled) VALUES(p_year,true);
  INSERT INTO student_portal.school_bells_v1(academic_year,bells_json,version,updated_by)
    SELECT p_year,bells_json,1,updated_by FROM student_portal.school_bells_v1 WHERE academic_year=v_last;
  -- How the Portal shows the marks goes on as it was; no trimester nor result starts released.
  INSERT INTO student_portal.setting(scope_key,field_key,scope_kind,academic_year,value_json,source_scope_json,version)
    SELECT 'school:'||p_year,field_key,'school',p_year,value_json,v_scope,1 FROM student_portal.setting
      WHERE scope_key='school:'||v_last
        AND field_key IN ('showPartials','autoUpdate','showTermClosing','termClosingConclusive','risk')
    UNION ALL
    SELECT 'school:'||p_year,f.field_key,'school',p_year,f.value_json,v_scope,1 FROM (VALUES
      ('accessEnabled','true'::jsonb),('accessSchedule','[]'::jsonb),('allowedPeriods','[]'::jsonb),
      ('showFinalResult','false'::jsonb),('showFrequency','true'::jsonb),('showSchedule','true'::jsonb),
      ('showIncidents','true'::jsonb),
      ('calendar',jsonb_build_object('timezone','America/Bahia','enrollmentStartsAt',NULL,'yearStartsAt',NULL,
        't1EndsAt',NULL,'t2StartsAt',NULL,'t2EndsAt',NULL,'t3StartsAt',NULL,'t3EndsAt',NULL,'recoveriesStartAt',NULL,
        'yearEndsAt',NULL,'finalDisclosureAt',NULL,'finalAgenda',v_off,'finalWithT3',false,
        'disclosure',jsonb_build_object('mode','agenda','periods',jsonb_build_object('T1',v_off,'T2',v_off,'T3',v_off,
          'REC1',v_off,'REC2',v_off,'REC3',v_off))))) f(field_key,value_json);
END
$fn$;
COMMIT;
