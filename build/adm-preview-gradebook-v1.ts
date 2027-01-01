import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { IncomingMessage } from 'node:http';
import type { PGlite } from '@electric-sql/pglite';
import { TEST_YEAR_HEADER_V1, TEST_YEAR_PATH_V1 } from '../shared/test-year-v1';
import type { Plugin, ViteDevServer } from 'vite';
import { inventedCloudV1 } from './adm-preview-cloud-v1';
import type { PortalCompositionEnvV1 } from '../server/student-portal/composition/config-v1';
import type { StudentPortalPostgresSqlV1 } from '../server/student-portal/persistence/postgres-persistence-v1';
import type {
  PortalAdminServiceBindingV1,
  TrustedAdminContextV1,
} from '../shared/student-portal-contracts/ports-v1';

/*
 * Local preview only (never part of a build): serves the Banco, the Painel do Aluno, the Conciliação
 * and the Biblioteca from the real route handlers, over a PGlite database with the school's whole
 * schema that starts with invented classes, students, marks and Portal accounts.
 * The database is kept in a git-ignored folder of this machine, so what is imported in the
 * preview is still there after a restart. Nothing leaves the machine. Deleting the folder, or
 * changing a migration or the seed, starts again from the invented data.
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const MIGRATIONS = path.join(ROOT, 'migrations');
/** The migrations in the order production got them, and the database under each application's role. */
const SCHOOL = 'tests/support/school-database-v1.ts';
type SchoolV1 = typeof import('../tests/support/school-database-v1');
const STORE = path.join(ROOT, 'node_modules/.cache/adm-preview-gradebook');
/** The database this process has open: a restarted server lets go of it before opening it again. */
const OPEN = Symbol.for('adm-preview-gradebook-open');
const ACTOR = '11111111-1111-4111-8111-111111111111';
/** The handlers' own address in the local environment (vite.admin-preview.config.ts). */
const ORIGIN = 'http://127.0.0.1:4175';

// Deterministic 0..999 per (instrument, student), so reloads show the same marks. Two of every
// three students do well in everything, so the charts also show students at or above the minimum.
const SPREAD = "(abs(hashtext(i.id::text || ':' || v.aluno_id::text)) % 1000)";
const SEED = `
  -- As in production, 2026 has its grades in workbooks.
  INSERT INTO gradebook.ano_letivo
    (ano,max_componentes_conselho,max_recuperacoes_regimento,bloquear_conselho_anterior,notas_no_site)
    VALUES (2026,2,18,true,false);
  INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno)
    SELECT row_number() OVER (ORDER BY g, l),2026,g || l,g || 'º ANO ' || l,g,
      CASE WHEN l IN ('A','C','E') THEN 'M' ELSE 'T' END
    FROM (VALUES (6,'A'),(6,'B'),(6,'C'),(6,'D'),(6,'E'),(7,'A'),(7,'B'),(7,'C'),(7,'D'),
                 (8,'A'),(8,'B'),(8,'C'),(8,'D'),(9,'A'),(9,'B'),(9,'C'),(9,'D')) classes(g, l);
  INSERT INTO gradebook.professor (id,ano,nome) VALUES
    (1,2026,'HELENA DUARTE'),(2,2026,'MARCOS TAVARES'),(3,2026,'LÍVIA NOGUEIRA'),
    (4,2026,'RAFAEL PIMENTEL'),(5,2026,'CECÍLIA BARROS'),(6,2026,'OTÁVIO LACERDA');
  INSERT INTO gradebook.disciplina (id,ano,nome) VALUES
    (1,2026,'PORTUGUÊS'),(2,2026,'MATEMÁTICA'),(3,2026,'HISTÓRIA'),(4,2026,'GEOGRAFIA'),
    (5,2026,'CIÊNCIAS'),(6,2026,'ARTE'),(7,2026,'RELIGIÃO'),(8,2026,'REDAÇÃO'),
    (9,2026,'ED. FÍSICA'),(10,2026,'ÉTICA'),(11,2026,'INGLÊS'),(12,2026,'COMPUTAÇÃO');
  INSERT INTO gradebook.oferta (id,ano,turma_id,professor_id,disciplina_id)
    SELECT t.id*100+d.id,2026,t.id,((t.id+d.id) % 6)+1,d.id
    FROM gradebook.turma t CROSS JOIN gradebook.disciplina d;
  INSERT INTO gradebook.aluno (id,ano,nome)
    SELECT t*100+n,2026,
      (ARRAY['ALICE','BERNARDO','CLARA','DAVI','ELISA','FELIPE','GABRIELA','HEITOR','ISABELA','JOÃO',
             'LARA','MIGUEL','NINA','OTTO','PIETRA','RAUL','SOFIA','THEO','VALENTINA','YURI','ZOÉ','CAIO'])[n]
      || ' ' ||
      (ARRAY['ANDRADE','BRAGA','CORDEIRO','DANTAS','ESTEVES'])[((t-1) % 5)+1]
      || ' ' ||
      (ARRAY['MONTE','PRADO','QUEIROZ','ROCHA','SALES','TELES','UCHOA','VIDAL','XAVIER','ZANETTI','LEAL'])[((n*7+t) % 11)+1]
    FROM generate_series(1,17) t CROSS JOIN generate_series(1,22) n;
  INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
    SELECT 2026,t,n,t*100+n,CASE WHEN n=21 THEN 2 ELSE NULL END,NULL
    FROM generate_series(1,17) t CROSS JOIN generate_series(1,22) n;
  INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao)
    SELECT o.id*100+tri*20+s,o.id,tri,s,
      CASE s WHEN 1 THEN y.trimestre_avaliacao1[tri] WHEN 11 THEN y.trimestre_qualitativo[tri]
        ELSE y.trimestre_total[tri]-y.trimestre_qualitativo[tri]-y.trimestre_avaliacao1[tri] END,
      CASE WHEN s=1 THEN 'TRABALHO' WHEN s=2 THEN 'ATIVIDADE' ELSE 'PROVA' END
    FROM gradebook.oferta o JOIN gradebook.ano_letivo y ON y.ano=o.ano CROSS JOIN generate_series(1,3) tri
      CROSS JOIN (VALUES (1),(2),(11)) slots(s);
  INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
    SELECT i.id,v.aluno_id,(i.maximo * (CASE WHEN v.aluno_id % 3 <> 1 THEN 680 + ${SPREAD} * 32 / 100
      ELSE 350 + ${SPREAD} * 65 / 100 END) / 1000 / 250) * 250
    FROM gradebook.instrumento i
    JOIN gradebook.oferta o ON o.id=i.oferta_id
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id AND v.situacao IS NULL
    WHERE (i.trimestre < 3 OR i.slot = 1) AND ${SPREAD} % 37 <> 0;
  -- In every class a student the Conselho only takes notice of: N/C (19) recorded in the sheet's
  -- recovery of every term.
  INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec_nc_mask)
    SELECT o.id,v.aluno_id,7
    FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE v.numero = 19;
  -- And two students for BN-DEC-070, also only for notice: 20 loses three components after taking
  -- their recoveries (above the limit of 2); 18, approved by the previous Conselho, loses one.
  UPDATE gradebook.nota n SET valor=0
    FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE n.instrumento_id=i.id AND n.aluno_id=v.aluno_id
      AND ((v.numero=20 AND o.disciplina_id IN (1,2,3)) OR (v.numero=18 AND o.disciplina_id=1));
  INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask)
    SELECT o.id,v.aluno_id,0,0,0,0
    FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE (v.numero=20 AND o.disciplina_id IN (1,2,3)) OR (v.numero=18 AND o.disciplina_id=1);
  UPDATE gradebook.aluno a SET conselho_anterior=true,conselho_anterior_por='${ACTOR}'
    FROM gradebook.vinculo v WHERE v.aluno_id=a.id AND v.numero=18;
  -- And one whose recoveries have started to come: 17 recovered Português's 1º trimestre, kept the
  -- 2º above the minimum and still waits for the 3º's recovery.
  UPDATE gradebook.nota n SET valor=CASE WHEN i.trimestre=1 THEN 0 ELSE i.maximo END
    FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE n.instrumento_id=i.id AND n.aluno_id=v.aluno_id
      AND v.numero=17 AND o.disciplina_id=1 AND i.trimestre<3;
  INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec_nc_mask)
    SELECT o.id,v.aluno_id,20000,0
    FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE v.numero=17 AND o.disciplina_id=1;
  -- And a component whose class has not started the 3º trimestre yet: 6D's Inglês.
  DELETE FROM gradebook.nota n USING gradebook.instrumento i, gradebook.oferta o, gradebook.turma t
    WHERE n.instrumento_id=i.id AND i.oferta_id=o.id AND o.turma_id=t.id
      AND t.codigo='6D' AND o.disciplina_id=11 AND i.trimestre=3;
  -- Everybody's registration in the Smecel, but the last of each class: it tells the year of birth,
  -- the first access's PIN (2015 for the 6º ano).
  SET session_replication_role=replica;
  INSERT INTO gradebook.student_reconciliation_scope_v1
    (academic_year,generation,revision,current_batch_id,name_source)
    VALUES (2026,gen_random_uuid(),1,md5('list')::uuid,'report');
  INSERT INTO gradebook.student_report_batch_v1(id,academic_year,generation,actor_id,source_evidence,
      normalization_version,digest,request_digest,idempotency_key,base_revision,base_academic_revision,
      state,expires_at,class_links,applied_revision)
    SELECT current_batch_id,academic_year,generation,'${ACTOR}','unknown',1,md5('list')||md5('list'),
      md5('list')||md5('list'),gen_random_uuid(),0,'',
      'applied',now()+interval '30 days','[]',1 FROM gradebook.student_reconciliation_scope_v1;
  INSERT INTO gradebook.student_report_class_v1
    (id,academic_year,label,class_key,shift,shift_key,stage_label,stage,gradebook_class_id)
    SELECT md5('class'||id)::uuid,ano,label,label,turno,turno,etapa||'º Ano',etapa,id
    FROM (SELECT *,codigo||' '||ano||' - '||CASE turno WHEN 'M' THEN 'MATUTINO' ELSE 'VESPERTINO' END AS label
      FROM gradebook.turma) t;
  INSERT INTO gradebook.student_source_record_v1
    (id,academic_year,current_observation_id,last_batch_id,review_required)
    SELECT md5('record'||aluno_id)::uuid,ano,md5('reading'||aluno_id)::uuid,md5('list')::uuid,false
    FROM gradebook.vinculo WHERE numero<22;
  INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,version,batch_id,
      report_class_id,name,name_key,birth_date,filiation1,filiation1_key,inep,inep_key,enrollment_hash,
      shift,shift_key,status,status_key)
    SELECT md5('reading'||a.id)::uuid,a.ano,md5('record'||a.id)::uuid,1,md5('list')::uuid,md5('class'||t.id)::uuid,
      a.nome,a.nome,make_date(2021-t.etapa,a.id%12+1,a.id%28+1),'RESPONSAVEL '||a.id,'RESPONSAVEL '||a.id,
      lpad(a.id::text,12,'0'),lpad(a.id::text,12,'0'),md5(a.id::text)||md5(a.id::text),
      t.turno,t.turno,'MATRICULADO','MATRICULADO'
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id
      JOIN gradebook.turma t ON t.id=v.turma_id WHERE v.numero<22;
  INSERT INTO gradebook.student_source_link_v1(academic_year,source_id,student_uid,version,decision_id)
    SELECT a.ano,md5('record'||a.id)::uuid,a.student_uid,1,gen_random_uuid()
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE v.numero<22;
  INSERT INTO gradebook.student_report_profile_v1(academic_year,student_uid,source_id,observation_id,version)
    SELECT a.ano,a.student_uid,md5('record'||a.id)::uuid,md5('reading'||a.id)::uuid,1
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE v.numero<22;
  SET session_replication_role=origin;
`;

/** The Biblioteca: a kit of seven textbooks for each series, delivered whole, in part or not at all
 * depending on the class, and a small literary collection with loans on time, late and returned.
 * Every title and author is invented. */
const LIBRARY_SEED = `
  INSERT INTO library.place (name) VALUES ('BIBLIOTECA'),('SALA DE LEITURA');
  INSERT INTO library.place (parent_id,name)
    SELECT id,'ESTANTE '||n FROM library.place, generate_series(1,4) n WHERE name='BIBLIOTECA' ORDER BY n;
  INSERT INTO library.place (parent_id,name)
    SELECT id,'PRATELEIRA '||n FROM library.place, generate_series(1,3) n WHERE name LIKE 'ESTANTE%'
    ORDER BY id,n;
  INSERT INTO library.subject (name,code) VALUES ('PORTUGUÊS','POR'),('MATEMÁTICA','MAT'),
    ('CIÊNCIAS','CIE'),('HISTÓRIA','HIS'),('GEOGRAFIA','GEO'),('INGLÊS','ING'),('ARTE','ART');
  INSERT INTO library.title (kind,name,authors,publisher,year,subject_id,grade,cycle_start,cycle_end,place_id)
    SELECT 'did','TRILHAS DE EXEMPLO: '||s.name,ARRAY['AUTORA INVENTADA'],'EDITORA DE EXEMPLO',2023,
      s.id,g,2024,2027,p.id
    FROM generate_series(6,9) g CROSS JOIN library.subject s
    JOIN library.place p ON p.name='ESTANTE '||(g-5) ORDER BY g,s.id;
  -- A cycle that is over, still in the shelves.
  INSERT INTO library.title (kind,name,authors,publisher,year,subject_id,grade,cycle_start,cycle_end)
    SELECT 'did','CADERNO ANTIGO DE EXEMPLO',ARRAY['AUTOR INVENTADO'],'EDITORA DE EXEMPLO',2019,id,6,2020,2023
    FROM library.subject WHERE code='MAT';
  CREATE TEMP TABLE reader AS
    SELECT a.student_uid,t.codigo,t.etapa,v.numero,
      row_number() OVER (PARTITION BY t.etapa ORDER BY t.codigo,v.numero)::int AS seq
    FROM gradebook.vinculo v JOIN gradebook.turma t ON t.id=v.turma_id
    JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE v.situacao IS NULL;
  INSERT INTO library.copy (title_id,prefix,seq,condition,label_printed_on)
    SELECT t.id,s.code||t.grade,n,(ARRAY['otimo','bom','bom','regular'])[n%4+1],
      CASE WHEN n%23<>0 THEN date '2026-02-02' END
    FROM library.title t JOIN library.subject s ON s.id=t.subject_id
    CROSS JOIN LATERAL generate_series(1,(SELECT max(seq)+6 FROM reader WHERE etapa=t.grade)) n
    WHERE t.cycle_end>2026 ORDER BY t.id,n;
  INSERT INTO library.copy (title_id,prefix,seq,condition)
    SELECT t.id,'MAT6',900+n,'ruim' FROM library.title t, generate_series(1,12) n WHERE t.cycle_end=2023;
  -- 6A, 7A and 8A have the kit but for three students; 6B and 9A have half of it; 7B gave it back.
  INSERT INTO library.loan (copy_id,student_uid,out_on,returned_on,return_condition,out_by,in_by)
    SELECT c.id,r.student_uid,date '2026-02-09'+r.numero%5,
      CASE WHEN r.codigo='7B' THEN date '2026-12-14' END,
      CASE WHEN r.codigo='7B' THEN 'bom' END,'SECRETARIA DE EXEMPLO',
      CASE WHEN r.codigo='7B' THEN 'SECRETARIA DE EXEMPLO' END
    FROM reader r JOIN library.subject s ON true
    JOIN library.copy c ON c.prefix=s.code||r.etapa AND c.seq=r.seq
    WHERE r.codigo IN ('6A','6B','7A','7B','8A','9A') AND r.numero<>12
      AND NOT (r.numero IN (5,17) AND s.code IN ('ART','ING','GEO'))
      AND NOT (r.codigo IN ('6B','9A') AND s.code IN ('HIS','GEO','ING','ART'));
  -- Loans of the literary books: some late, most given back.
  INSERT INTO library.title (kind,name,authors,publisher,year,place_id)
    SELECT 'lit',
      (ARRAY['O MAPA','A CASA','O RELÓGIO','A PONTE','O JARDIM','A CARTA','O FAROL','A ILHA'])[(n-1)/6+1]
      ||' '||(ARRAY['DO VENTO','DAS PEDRAS','DE PAPEL','SEM PORTAS','DO AVESSO','DA CHUVA'])[(n-1)%6+1],
      ARRAY[(ARRAY['DORA','CAETANA','IVO','BENTO','LINA'])[n%5+1]||' '||
        (ARRAY['VENTURA','MONTEMOR','SALGADO','PESTANA'])[n%4+1]],
      'EDITORA DE EXEMPLO',2000+n%24,p.id
    FROM generate_series(1,48) n JOIN LATERAL (
      SELECT id FROM library.place WHERE name LIKE 'PRATELEIRA%' ORDER BY id OFFSET n%12 LIMIT 1) p ON true
    ORDER BY n;
  INSERT INTO library.copy (title_id,prefix,seq,condition,label_printed_on)
    SELECT id,'LIT',row_number() OVER (ORDER BY id,n),(ARRAY['otimo','bom','regular'])[id%3+1],
      CASE WHEN id%7<>0 THEN date '2026-03-02' END
    FROM library.title CROSS JOIN LATERAL generate_series(1,id%3+1) n WHERE kind='lit';
  INSERT INTO library.loan (copy_id,student_uid,out_on,due_on,returned_on,return_condition,out_by,in_by)
    SELECT c.id,r.student_uid,current_date-(10+r.seq%25),current_date-(10+r.seq%25)+15,
      CASE WHEN c.seq%3=0 THEN current_date-(r.seq%8) END,CASE WHEN c.seq%3=0 THEN 'bom' END,
      'SECRETARIA DE EXEMPLO',CASE WHEN c.seq%3=0 THEN 'SECRETARIA DE EXEMPLO' END
    FROM library.copy c JOIN reader r ON r.etapa=6+c.seq%4 AND r.seq=c.seq WHERE c.prefix='LIT' AND c.seq%2=1;
  INSERT INTO library.loan (copy_id,teacher_oid,teacher_name,out_on,due_on,out_by)
    SELECT id,'22222222-2222-4222-8222-222222222222','HELENA DUARTE',current_date-5,current_date+25,
      'SECRETARIA DE EXEMPLO' FROM library.copy WHERE code='LIT-00002';
  UPDATE library.copy c SET status='emprestado' FROM library.loan l
    WHERE l.copy_id=c.id AND l.returned_on IS NULL;
  -- One lost by who has it, one nobody finds.
  UPDATE library.copy SET status='perdido' WHERE code IN ('MAT6-0008','LIT-00007');
  UPDATE library.copy SET status='sumiu' WHERE code IN ('POR9-0070','LIT-00004');
  INSERT INTO library.counter (prefix,last) SELECT prefix,max(seq) FROM library.copy GROUP BY prefix;
  DROP TABLE reader;
`;

/** 2027, the first year of the teachers' portal: fifteen classes in the school's eight rooms, and
 * the week of each as the Coletor reads it from the Smecel. The subjects, and whose they are, come
 * from it when the Painel dos Professores opens. One teacher has another name in the Smecel, one
 * class has no room and two share one. */
const PORTAL_YEAR_SEED = `
  INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno,sala)
    SELECT 200+n,2027,codigo,left(codigo,1)||'º ANO '||right(codigo,1),left(codigo,1)::int,
      CASE WHEN right(codigo,1) IN ('A','B') THEN 'M' ELSE 'T' END,sala
    FROM (VALUES (1,'6A',3),(2,'6B',5),(3,'6C',4),(4,'6D',1),(5,'7A',6),(6,'7B',1),(7,'7C',2),(8,'7D',7),
                 (9,'8A',2),(10,'8B',8),(11,'8C',3),(12,'8D',4),(13,'9A',4),(14,'9B',7),(15,'9C',NULL)) c(n,codigo,sala);
  INSERT INTO gradebook.aluno (id,ano,nome)
    SELECT 20000+t*100+n,2027,
      (ARRAY['ALANA','BERNARDO','CAMILA','DAVI','EDUARDA','FELIPE','GIOVANA','HEITOR','ISADORA','JOÃO PEDRO',
             'LARISSA','MIGUEL','NATÁLIA','OTÁVIO','PAULA','RAFAEL','SOFIA','THIAGO','VITÓRIA','YASMIN','YURI','ZULMIRA'])[n]
      || ' ' ||
      (ARRAY['AMARAL','BARRETO','CAMPELO','DANTAS','ESTEVES','FIGUEIRA','GUIMARÃES'])[((t*3+n*5) % 7)+1]
      || ' ' ||
      (ARRAY['HOLANDA','JUNQUEIRA','LACERDA','MACEDO','NOVAES','PEIXOTO','QUEIROZ','REZENDE','SAMPAIO'])[((n*7+t) % 9)+1]
    FROM generate_series(1,15) t CROSS JOIN generate_series(1,22) n;
  INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id)
    SELECT 2027,200+t,n,20000+t*100+n FROM generate_series(1,15) t CROSS JOIN generate_series(1,22) n;
  -- With the lessons going one student went from the 9C to the 9A and another one the other way, and
  -- the last of the 6A came from outside the school.
  UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=428-turma_id
    WHERE (turma_id,numero) IN ((215,1),(213,10));
  INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
    SELECT 2027,turma_relacionada_id,23,aluno_id,7,turma_id FROM gradebook.vinculo WHERE ano=2027 AND situacao=6;
  INSERT INTO gradebook.entrada_turma (aluno_id,turma_id,de_turma_id,em)
    SELECT aluno_id,turma_id,turma_relacionada_id,current_date-9 FROM gradebook.vinculo WHERE ano=2027 AND situacao=7
    UNION ALL SELECT aluno_id,turma_id,NULL,current_date-12 FROM gradebook.vinculo WHERE turma_id=201 AND numero=22;
  SET session_replication_role=replica;
  -- Ten rounds of lessons, the same in 2026: at each time a class is in the next one, so nobody is in two
  -- classes at once. A round of two subjects has them by turns. Each has its teacher in the morning and in
  -- the afternoon.
  WITH person(code,name) AS (VALUES ('301','HELENA DUARTE'),('302','MARCOS TAVARES'),('303','LÍVIA NOGUEIRA'),
      ('304','RAFAEL PIMENTEL'),('305','CECILIA DE BARROS LIMA'),('306','OTÁVIO LACERDA'),('307','RENATA FONTES'),
      ('308','SÉRGIO AMARAL'),('309','PAULO VILELA'),('310','TÂNIA MOURA')),
  round(n,subject,other,morning,afternoon) AS (VALUES (0,'LÍNGUA PORTUGUESA','LÍNGUA PORTUGUESA','301','303'),
      (1,'MATEMÁTICA','MATEMÁTICA','302','306'),(2,'HISTÓRIA','HISTÓRIA','304','304'),(3,'GEOGRAFIA','GEOGRAFIA','307','310'),
      (4,'CIÊNCIAS','CIÊNCIAS','305','308'),(5,'REDAÇÃO','REDAÇÃO','303','301'),(6,'ARTE','ENSINO RELIGIOSO','309','307'),
      (7,'LÍNGUA INGLESA','LÍNGUA INGLESA','306','302'),(8,'COMPUTAÇÃO','ÉTICA','310','309'),
      (9,'EDUCAÇÃO FÍSICA','EDUCAÇÃO FÍSICA','308','305')),
  lesson AS (SELECT t.ano,t.id AS class_id,place,CASE left(t.turno,1) WHEN 'M' THEN r.morning ELSE r.afternoon END AS code,
      CASE row_number() OVER (PARTITION BY t.id,r.n ORDER BY place)%2 WHEN 1 THEN r.subject ELSE r.other END AS subject
    FROM gradebook.turma t CROSS JOIN generate_series(0,24) place JOIN round r ON r.n=(place+t.id)%10),
  grid AS (SELECT ano,class_id,md5('grid'||class_id)::uuid AS id,
      jsonb_agg(jsonb_build_object('weekday',place/5+1,'slot',place%5+1,'subject',subject) ORDER BY place) AS lessons,
      jsonb_agg(DISTINCT jsonb_build_object('subject',subject,'sourceId',code,'name',person.name)) AS teachers
    FROM lesson JOIN person USING (code) GROUP BY ano,class_id),
  version AS (INSERT INTO attendance.schedule_version_v2(id,academic_year,class_id,source_version,source_class_id,
      source_class_label,content_hash,lessons_json,observed_at,actor_id,device_id)
    SELECT id,ano,class_id,'sha256:'||repeat('a',64),class_id::text,class_id::text,repeat('a',43),lessons,make_date(ano,1,1),
      '${ACTOR}','${ACTOR}' FROM grid)
  INSERT INTO attendance.schedule_state_v2(academic_year,class_id,current_version_id,last_observed_at,last_received_at,teachers_json)
    SELECT ano,class_id,id,now(),now(),teachers FROM grid;
  -- Everybody registered in the Smecel, whose form says who is a boy and who is a girl.
  INSERT INTO gradebook.student_reconciliation_scope_v1(academic_year,generation,revision,name_source)
    VALUES (2027,gen_random_uuid(),1,'report') ON CONFLICT DO NOTHING;
  INSERT INTO gradebook.student_source_record_v1(id,academic_year,current_observation_id,last_batch_id,review_required)
    SELECT md5('r'||id)::uuid,ano,md5('o'||id)::uuid,md5('list27')::uuid,false FROM gradebook.aluno WHERE ano=2027;
  INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,version,batch_id,report_class_id,name,name_key,
      birth_date,enrollment_hash,shift,shift_key,status,status_key)
    SELECT md5('o'||id)::uuid,ano,md5('r'||id)::uuid,1,md5('list27')::uuid,md5('list27')::uuid,nome,nome,'2015-05-10',
      md5(id::text)||md5(id::text),'MATUTINO','MATUTINO','MATRICULADO','MATRICULADO' FROM gradebook.aluno WHERE ano=2027;
  INSERT INTO gradebook.student_source_link_v1(academic_year,source_id,student_uid,version,decision_id)
    SELECT ano,md5('r'||id)::uuid,student_uid,1,gen_random_uuid() FROM gradebook.aluno WHERE ano=2027;
  INSERT INTO gradebook.student_report_profile_v1(academic_year,student_uid,source_id,observation_id,version)
    SELECT ano,student_uid,md5('r'||id)::uuid,md5('o'||id)::uuid,1 FROM gradebook.aluno WHERE ano=2027;
  INSERT INTO attendance.student_report_profile_v2(academic_year,enrollment_hash,profile_json,observed_at,received_at)
    SELECT ano,md5(id::text)||md5(id::text),
      jsonb_build_object('sex',CASE WHEN nome ~ '^([A-ZÀ-Ú]+A|YASMIN) ' THEN 'FEMININO' ELSE 'MASCULINO' END),now(),now()
    FROM gradebook.aluno WHERE ano=2027;
  SET session_replication_role=origin;
  -- The PROFESSORES group: the preview has no Entra.
  INSERT INTO gradebook.professor_conta (oid,nome,email,acesso)
    SELECT md5(nome)::uuid,nome,replace(lower(translate(nome,'áéíóúâêôãõç','aeiouaeoaoc')),' ','.')||'@escola.example',n<4
    FROM (VALUES (1,'Helena Duarte'),(2,'Marcos Tavares'),(3,'Lívia Nogueira'),(4,'Rafael Pimentel'),(5,'Cecília Barros'),
      (6,'Otávio Lacerda'),(7,'Renata Fontes'),(8,'Sérgio Amaral'),(9,'Beatriz Coutinho'),(10,'Paulo Vilela'),
      (11,'Tânia Moura')) p(n,nome);
`;

/** The 1º trimestre of 2027 already going: two activities, the 1ª avaliação typed in part of the
 * classes and nothing of the 2ª. The portal is open to who has access. */
const PORTAL_GRADES_SEED = `
  WITH marked(de,ate,kind,note) AS (VALUES
    ('2027-03-13'::date,'2027-03-13'::date,'sabado-letivo',NULL),('2027-04-10','2027-04-10','sabado-letivo',NULL),
    ('2027-08-14','2027-08-14','sabado-letivo',NULL),('2027-09-18','2027-09-18','sabado-letivo',NULL),
    ('2027-10-23','2027-10-23','sabado-letivo',NULL),('2027-11-20','2027-11-20','sabado-letivo',NULL),
    ('2027-02-11','2027-02-12','evento','Jornada pedagógica'),('2027-03-26','2027-03-26','feriado','Paixão de Cristo'),
    ('2027-04-21','2027-04-21','feriado','Tiradentes'),('2027-04-22','2027-04-23','evento',NULL),
    ('2027-05-27','2027-05-27','feriado','Corpus Christi'),('2027-05-28','2027-05-28','recesso','Ponto facultativo'),
    ('2027-06-21','2027-07-09','recesso','Recesso junino'),('2027-09-07','2027-09-07','feriado','Independência do Brasil'),
    ('2027-10-11','2027-10-11','recesso','Ponto facultativo'),('2027-10-12','2027-10-12','feriado','Nossa Senhora Aparecida'),
    ('2027-10-15','2027-10-15','feriado','Dia do Professor'),('2027-11-01','2027-11-01','recesso',NULL),
    ('2027-11-02','2027-11-02','feriado','Finados'),('2027-11-15','2027-11-15','feriado','Proclamação da República'),
    ('2027-12-08','2027-12-08','feriado','Padroeira da cidade'),('2027-12-20','2027-12-22','evento','Estudos e avaliações de recuperação'))
  INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,version,updated_by,starts_on)
    SELECT 2027,json_agg(json_strip_nulls(json_build_object('date',day::date,'kind',coalesce(kind,'letivo'),'note',note)))::text::jsonb,
      1,'${ACTOR}',current_date-60
    FROM generate_series('2027-02-08'::date,'2027-12-22','1 day') day LEFT JOIN marked ON day BETWEEN de AND ate
    WHERE extract(isodow FROM day)<6 AND (kind IS NOT NULL OR day BETWEEN '2027-02-15' AND '2027-12-17') OR kind='sabado-letivo'
    ON CONFLICT (academic_year) DO UPDATE SET days_json=EXCLUDED.days_json,starts_on=EXCLUDED.starts_on;
  UPDATE student_portal.setting SET value_json=value_json||'{"yearStartsAt":"2027-02-15T03:00:00Z",
      "t1EndsAt":"2027-05-15T03:00:00Z","t2StartsAt":"2027-05-17T03:00:00Z","t2EndsAt":"2027-09-04T03:00:00Z",
      "t3StartsAt":"2027-09-08T03:00:00Z","t3EndsAt":"2027-12-18T03:00:00Z"}'
    WHERE scope_key='school:2027' AND field_key='calendar';
  INSERT INTO gradebook.prazo_lancamento VALUES (2027,1,'2027-05-14') ON CONFLICT DO NOTHING;
  UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true,assistente_voz=true;
  UPDATE gradebook.ano_letivo SET portal_desde='2026-12-01',nomes_avaliacoes='{"1:1":"1ª avaliação","1:2":"Simulado",
    "2:1":"1ª avaliação","2:2":"Simulado","3:1":"1ª avaliação","3:2":"Simulado"}' WHERE ano=2027;
  INSERT INTO gradebook.aviso_professor(texto,ate,por)
    VALUES ('Reunião pedagógica na sexta, às 17h30.',current_date+20,'${ACTOR}');
  INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao,inicio,fim)
    SELECT o.id,1,a.slot,a.maximo,a.nome,a.inicio::date,a.fim::date FROM gradebook.oferta o
    CROSS JOIN (VALUES (11,5000,'Caderno','2027-03-02','2027-04-30'),(12,6500,'Seminário','2027-04-16','2027-04-16'))
      a(slot,maximo,nome,inicio,fim) WHERE o.ano=2027 AND (a.slot=11 OR o.id%3<>0);
  INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
    SELECT i.id,v.aluno_id,CASE WHEN ${SPREAD}%31=0 THEN NULL
      ELSE (i.maximo*(350+(abs(hashtext(v.aluno_id::text))%450)+${SPREAD}/5)/1000/500)*500 END
    FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id AND i.trimestre=1 AND i.slot IN (1,11,12)
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE o.ano=2027 AND (i.slot=11 OR (i.slot=12 AND o.id%2=0) OR (i.slot=1 AND v.numero<=(o.id*7)%23));
  -- The one who came to the 9A did it all, in both classes: together it is more than there is.
  UPDATE gradebook.nota n SET valor=i.maximo FROM gradebook.instrumento i
    WHERE i.id=n.instrumento_id AND n.aluno_id=21501;
  -- Two of the 6A's teachers are its godparents, and only one of the 6B's.
  INSERT INTO gradebook.padrinho(turma_id,vaga,oid,por)
    SELECT t.id,x.vaga,c.oid,'${ACTOR}' FROM (VALUES ('6A',1,'Helena Duarte'),('6A',2,'Marcos Tavares'),('6B',1,'Marcos Tavares'))
      x(codigo,vaga,nome) JOIN gradebook.turma t ON t.ano=2027 AND t.codigo=x.codigo JOIN gradebook.professor_conta c ON c.nome=x.nome;
  -- What one of the teachers typed and asked of the robot, for their record in the Painel.
  INSERT INTO gradebook.nota_mudanca(oferta_id,aluno_id,trimestre,slot,instrumento_id,depois,por,nome,em)
    SELECT i.oferta_id,n.aluno_id,1,1,i.id,n.valor::text,c.oid,c.nome,now()-interval '2 days'
    FROM gradebook.nota n JOIN gradebook.instrumento i ON i.id=n.instrumento_id AND i.trimestre=1 AND i.slot=1
    JOIN gradebook.oferta o ON o.id=i.oferta_id AND o.ano=2027 JOIN gradebook.turma t ON t.id=o.turma_id AND t.turno LIKE 'M%'
    JOIN gradebook.disciplina d ON d.id=o.disciplina_id AND d.nome='PORTUGUÊS'
    JOIN gradebook.professor_conta c ON c.nome='Helena Duarte' WHERE n.valor IS NOT NULL ORDER BY n.aluno_id;
  INSERT INTO gradebook.assistente_pedido(oid,origem,ouvinte,texto,resposta,entendeu,onde,custo_micros,abriu_ms,falou_ms,escreveu_ms,respondeu_ms,em)
    SELECT c.oid,r.* FROM gradebook.professor_conta c CROSS JOIN (VALUES
      ('texto',NULL,'como ficou a turma na prova','A média do 6A na 1ª avaliação é 5,6.','portal','6A, notas',0,NULL::integer,NULL::integer,NULL::integer,40,now()-interval '26 hours'),
      ('voz','navegador','quem melhorou mais do trimestre passado','Ainda não há outro trimestre para comparar.','ia','6A, sala',2600,130,2400,310,2100,now()-interval '25 hours'),
      ('cartao',NULL,'Quem está abaixo da média','Seis alunos do 6A estão abaixo da média.','portal','6A, notas',0,NULL,NULL,NULL,30,now()-interval '24 hours')) r
    WHERE c.nome='Helena Duarte';
  -- The weeks before, each with more of them for nothing, and what went to Claude already put right.
  INSERT INTO gradebook.assistente_pedido(oid,origem,texto,resposta,entendeu,onde,custo_micros,respondeu_ms,em,resolvido_em)
    SELECT c.oid,'texto','quem faltou ontem e hoje','Ninguém do 6A faltou nos dois dias.',
      CASE WHEN n*100<(35+6*(8-week))*(14+week%3*5) THEN 'portal' ELSE 'ia' END,'6A, sala',
      CASE WHEN n*100<(35+6*(8-week))*(14+week%3*5) THEN 0 ELSE 2600 END,40,now()-week*interval '7 days'-n*interval '40 minutes',now()
    FROM gradebook.professor_conta c CROSS JOIN generate_series(1,8) week CROSS JOIN LATERAL generate_series(0,13+week%3*5) n
    WHERE c.nome='Lívia Nogueira' AND week<>4;
  -- And what did not go well, with what there was around it, for "O que melhorar".
  INSERT INTO gradebook.assistente_pedido(oid,origem,ouvinte,texto,resposta,entendeu,acao,onde,custo_micros,respondeu_ms,em,retrato)
    SELECT c.oid,r.origem,r.ouvinte,r.texto,r.resposta,r.entendeu,r.acao::jsonb,r.onde,r.custo,r.ms,now()-r.ha::interval,
      jsonb_build_object('v',1,'at',jsonb_build_object('page',r.pagina,'class',r.turma,'subject',CASE WHEN r.turma IS NOT NULL THEN 'Português' END,'term',1,
        'student',r.aluno,'window',NULL,'file',NULL,'waits',NULL),'read',r.leu::jsonb,'voice',r.voz::jsonb,
        'device',jsonb_build_object('kind','phone','system','Android','browser','Chrome 143','version','prévia'))
        ||COALESCE(r.depois::jsonb,'{}')
    FROM (VALUES
      ('Helena Duarte','voz','navegador','desce um pouco para mim ver o restante','Não consigo rolar a tela. Deslize com o dedo.','ia','{"do":"say","line":"Não consigo rolar a tela."}',
        '6A, notas',2600,2900,'5 hours','notas','6A',NULL,'{"as":"move","extra":"ver o restante","unknown":["restante"],"several":false}',
        '{"others":["desce um pouco para mim ver restante"],"quiet":900}','{"after":{"did":"went","to":{"page":"sala","class":"6A","student":false},"in":7}}'),
      ('Helena Duarte','voz','navegador','eu tenho alguma aula na sala do porão?','Não sei qual é essa sala.','ia','{"do":"ask","line":"Qual sala?","choices":[]}',
        'Hoje',2500,2400,'4 hours','hoje',NULL,NULL,'{"as":null,"extra":null,"unknown":["porão"],"several":false}','{"others":["eu tenho alguma aula na sala do pulmão"],"quiet":null}',NULL),
      ('Marcos Tavares','texto',NULL,'abre a turma do porão','Não entendi qual turma.','ia','{"do":"ask","line":"Qual turma?","choices":[]}',
        'Semana',2400,2100,'3 hours','semana',NULL,NULL,'{"as":"open","extra":"do porão","unknown":["porão"],"several":false}',NULL,NULL),
      ('Helena Duarte','voz','navegador','esse três é do terceiro trimestre mesmo','Não encontrei essa nota. De quem é?','ia','{"do":"ask","line":"De quem é?","choices":[]}',
        '6A, notas',2700,2600,'2 hours','notas','6A','6A:4','{"as":"open","extra":"esse três … mesmo","unknown":[],"several":false}','{"others":[],"quiet":1100}',
        '{"after":{"did":"closed","to":null,"in":5}}'),
      ('Marcos Tavares','texto',NULL,'o Zoroastro tirou 8','Não achei ninguém com esse nome.','ninguem',NULL,
        '6A, sala',0,90,'100 minutes','sala','6A',NULL,'{"as":null,"extra":null,"unknown":["Zoroastro"],"several":false}',NULL,NULL),
      ('Helena Duarte','texto',NULL,'mostra os faltosos da turma','Dois alunos do 6A faltaram mais de 5 vezes.','portal',NULL,
        '6A, sala',0,40,'61 minutes','sala','6A',NULL,NULL,NULL,NULL),
      ('Helena Duarte','texto',NULL,'não, eram os faltosos do 6B','Um aluno do 6B faltou mais de 5 vezes.','portal',NULL,
        '6A, sala',0,40,'3645 seconds','sala','6A',NULL,NULL,NULL,NULL)
    ) r(nome,origem,ouvinte,texto,resposta,entendeu,acao,onde,custo,ms,ha,pagina,turma,aluno,leu,voz,depois)
    JOIN gradebook.professor_conta c ON c.nome=r.nome ORDER BY r.ha::interval DESC;
  SELECT student_portal.record_gradebook_change_v1(gen_random_uuid(),2027::smallint,'marks',true,
    ARRAY[]::integer[],statement_timestamp());
`;

type LoadV1 = <Module>(file: string) => Promise<Module>;
type Handler = (
  request: Request,
  env: unknown,
  afterCommit: () => void,
) => Promise<Response | null>;

const ROUTES = [
  ['assessment-names-routes-v1', 'handleAssessmentNamesRequestV1'],
  ['registrations-routes-v1', 'handleRegistrationsRequestV1'],
  ['school-year-routes-v1', 'handleSchoolYearRequestV1'],
  ['operational-workspace-routes-v1', 'handleOperationalWorkspaceRequestV1'],
  ['performance-routes-v1', 'handlePerformanceRequestV1'],
  ['council-routes-v1', 'handleCouncilWorkspaceRequestV1'],
  ['student-records-routes-v1', 'handleStudentRecordsRequestV1'],
  ['student-records-routes-v1', 'handleReportCardQrRequestV1'],
  ['student-records-routes-v1', 'handleReportCardSealsRequestV1'],
  ['student-records-routes-v1', 'handleReportCardNoticeRequestV1'],
  ['council-live-routes-v1', 'handleCouncilLiveRequestV1'],
  ['teachers-panel-routes-v1', 'handleTeachersPanelRequestV1'],
  ['teachers-portal-routes-v1', 'handleTeachersPortalRequestV1'],
  ['teachers-cloud-routes-v1', 'handleTeachersCloudRequestV1'],
  ['teachers-cloud-routes-v1', 'handleTeachersCloudPanelRequestV1'],
] as const;
/** What this preview answers by itself; everything else is synthetic (src/adm-preview). */
const SERVED =
  /^\/api\/(?:(?:gradebook|library|council-live|student-portal\/admin|student-reconciliation)\/|platform\/test-year$)/u;

/** One folder per schema and seed: a change in a migration or in the seed starts a new database
 * instead of reading one built for another schema. */
function storeKey(): string {
  const hash = createHash('sha256')
    .update(SEED)
    .update(LIBRARY_SEED)
    .update(PORTAL_YEAR_SEED)
    .update(PORTAL_GRADES_SEED);
  hash.update(readFileSync(path.join(ROOT, SCHOOL)));
  for (const file of readdirSync(MIGRATIONS, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.sql'))
    .sort())
    hash.update(file).update(readFileSync(path.join(MIGRATIONS, file)));
  return hash.digest('hex').slice(0, 16);
}

/** The schema and the invented data, once for each new database. */
async function buildDatabase(pg: PGlite, school: SchoolV1, load: LoadV1): Promise<void> {
  await school.installSchoolSchemaV1(pg);
  await pg.exec(SEED);
  await pg.exec(LIBRARY_SEED);
  // The seed chose its own ids: move each counter past them, or a Relação imported in the preview
  // would be given an id the seed already took.
  await pg.exec(`DO $$ DECLARE c record; BEGIN
    FOR c IN SELECT table_name, column_name FROM information_schema.columns
              WHERE table_schema = 'gradebook' AND is_identity = 'YES' LOOP
      EXECUTE format(
        'SELECT setval(pg_get_serial_sequence(%L, %L), GREATEST((SELECT COALESCE(max(%I), 0) FROM gradebook.%I), 1))',
        'gradebook.' || c.table_name, c.column_name, c.column_name, c.table_name);
    END LOOP;
  END $$;`);
  await school.openPortalV1(pg, 2026);
  await pg.exec(
    school.inYearSqlV1(2027, 'SELECT student_portal.open_school_year_v1(2027::smallint);'),
  );
  await pg.exec(PORTAL_YEAR_SEED);
  const { openTeachersPanelV1 } = await load<
    typeof import('../server/gradebook/application/teachers/teachers-panel-v1')
  >('/server/gradebook/application/teachers/teachers-panel-v1.ts');
  // The subjects of the classes, as the panel makes them from the Smecel's week.
  await openTeachersPanelV1(school.gradebookDatabaseV1(pg), 2027, null);
  await pg.exec(school.inYearSqlV1(2027, PORTAL_GRADES_SEED));
  // As the autovacuum does in production a minute later. PGlite has nobody to do it, and without it a
  // new year reads for seconds and a change of the year's rules, which publishes the whole school
  // again, takes minutes.
  await pg.exec('ANALYZE');
}

/** The Painel do Aluno's service as the Portal's Worker composes it (composition/admin-v1.ts), with
 * invented keys, and a student's first access. */
async function createPortal(load: LoadV1, sql: StudentPortalPostgresSqlV1, tenantId: string) {
  const [{ PortalAdminApiV1 }, { AuthServiceV1 }, { portalKeysV1 }, { withAuditSqlV1 }] =
    await Promise.all([
      load<typeof import('../server/student-portal/admin/api-v1')>(
        '/server/student-portal/admin/api-v1.ts',
      ),
      load<typeof import('../server/student-portal/auth/auth-service-v1')>(
        '/server/student-portal/auth/auth-service-v1.ts',
      ),
      load<typeof import('../server/student-portal/composition/config-v1')>(
        '/server/student-portal/composition/config-v1.ts',
      ),
      load<typeof import('../server/student-portal/observability/audit-context-v1')>(
        '/server/student-portal/observability/audit-context-v1.ts',
      ),
    ]);
  const key = (byte: number) => JSON.stringify({ 1: Buffer.alloc(32, byte).toString('base64') });
  const keys = portalKeysV1({
    PASSWORD_PEPPER: key(1),
    QR_HMAC_KEYS: key(2),
  } as PortalCompositionEnvV1);
  const api = (audited: StudentPortalPostgresSqlV1) =>
    new PortalAdminApiV1(audited, { ...keys, tenantId, scopedPublication: true });
  const service: PortalAdminServiceBindingV1 = {
    query: async (context, query) =>
      query.operation === 'presence'
        ? {
            contractVersion: 1,
            requestId: context.requestId,
            state: 'presence',
            connectedStudents: 0,
            observedAt: new Date().toISOString(),
            windowSeconds: 60,
          }
        : api(sql).query(context, query),
    command: (context, command) =>
      api(withAuditSqlV1(sql, null, context)).command(context, command),
  };
  const auth = new AuthServiceV1(sql, keys.cryptoPort, keys.pepperVersion, {
    verify: async () => true,
  });
  const enter = async (qr: string, pin: string) => {
    const proof = await auth.challenge({ contractVersion: 1, qr, pin }, crypto.randomUUID());
    if (proof.state !== 'password-creation') throw new Error(`primeiro acesso: ${proof.state}`);
    const password = '482913';
    await auth.activate(
      {
        contractVersion: 1,
        challenge: proof.challenge,
        password,
        confirmation: password,
        keepConnected: true,
      },
      crypto.randomUUID(),
    );
  };
  return { service, enter };
}

/** Cards for every class but the last, and the first students of 6A already in the Portal. */
async function seedAccounts(
  { service, enter }: Awaited<ReturnType<typeof createPortal>>,
  tenantId: string,
): Promise<void> {
  const administrator = (): TrustedAdminContextV1 => ({
    actorId: ACTOR,
    actorName: 'Preview Local',
    tenantId,
    requestId: crypto.randomUUID(),
    capability: 'platform.settings.write',
    authenticatedAt: new Date().toISOString(),
    clientIp: null,
  });
  for (let classId = 1; classId < 17; classId++) {
    const list = await service.query(administrator(), {
      contractVersion: 2,
      operation: 'accounts-read',
      scope: { kind: 'class', academicYear: 2026, classId },
      page: { limit: 100 },
    });
    if (list.state !== 'accounts-read') throw new Error(`lista da turma: ${list.state}`);
    const printed = await service.command(administrator(), {
      contractVersion: 1,
      operation: 'qr-batch',
      academicYear: 2026,
      classId,
      accountIds: list.items
        .filter((item) => item.firstAccess.state !== 'birth-missing')
        .map((item) => item.accountId),
      mode: 'qr-name',
      expectedVersion: list.scopeVersion,
      idempotencyKey: crypto.randomUUID(),
      confirmed: true,
    });
    if (printed.state !== 'qr') throw new Error(`cartões da turma: ${printed.state}`);
    if (classId === 1) for (const card of printed.cards.slice(0, 8)) await enter(card.qr, '2015');
  }
}

async function createBackend(server: ViteDevServer) {
  const { PGlite } = await import('@electric-sql/pglite');
  const load: LoadV1 = <Module>(file: string) => server.ssrLoadModule(file) as Promise<Module>;
  const [school, { testEnv, adminSessionCookieV1 }] = await Promise.all([
    load<SchoolV1>(`/${SCHOOL}`),
    load<typeof import('../tests/fixtures')>('/tests/fixtures.ts'),
  ]);
  const folder = path.join(STORE, storeKey());
  const ready = path.join(folder, 'ready');
  const open = globalThis as { [OPEN]?: { close(): Promise<void> } };
  await open[OPEN]?.close().catch(() => undefined);
  const start = () => {
    rmSync(STORE, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    return new PGlite(path.join(folder, 'data'), { relaxedDurability: true });
  };
  let fresh = !existsSync(ready);
  let pg = fresh ? start() : new PGlite(path.join(folder, 'data'), { relaxedDurability: true });
  try {
    await pg.waitReady;
  } catch {
    // Left unreadable by a hard stop: the invented data again, and what was imported once more.
    await pg.close().catch(() => undefined);
    pg = start();
    fresh = true;
    await pg.waitReady;
  }
  open[OPEN] = pg;
  if (fresh) await buildDatabase(pg, school, load);
  const portal = await createPortal(
    load,
    school.roleSqlV1(pg, 'student_portal_app'),
    testEnv.TENANT_ID,
  );
  if (fresh) {
    await seedAccounts(portal, testEnv.TENANT_ID);
    writeFileSync(ready, '');
  }
  const { asksTestYearV1, markedV1, openSchoolSqlV1 } = await load<
    typeof import('../server/platform/test-year-v1')
  >('/server/platform/test-year-v1.ts');
  const { changeTestYearV1, readTestYearV1 } = await load<
    typeof import('../server/platform/test-year-http-v1')
  >('/server/platform/test-year-http-v1.ts');
  const testPortal = await createPortal(
    load,
    openSchoolSqlV1(markedV1(''), () => school.roleSqlV1(pg, 'student_portal_app')),
    testEnv.TENANT_ID,
  );
  const { serveLibrary } = await load<{
    serveLibrary(request: Request, env: unknown): Promise<Response>;
  }>('/server/library/http.ts');
  const { servePortalAdminV1 } = await load<{
    servePortalAdminV1(
      request: Request,
      env: unknown,
      binding: PortalAdminServiceBindingV1,
    ): Promise<Response>;
  }>('/server/student-portal/http/admin/handler-v1.ts');
  const { handleStudentReconciliationRequestV1 } = await load<
    Record<'handleStudentReconciliationRequestV1', Handler>
  >('/server/student-identity/reconciliation/http-v1.ts');
  const routes = await Promise.all(
    ROUTES.map(
      async ([file, name]) =>
        (await load<Record<string, Handler>>(`/server/gradebook/http/${file}.ts`))[name]!,
    ),
  );
  // The import route itself, without the production database wrapper.
  const importRoute = await load<Record<string, unknown>>(
    '/functions/api/gradebook/import-persistence.ts',
  );
  const importHandler = importRoute.handleGradebookImportPersistenceV9 as (
    request: Request,
    env: unknown,
    afterCommit: () => void,
    observation: unknown,
  ) => Promise<Response>;
  const importObservation = importRoute.createImportObservationV1 as () => unknown;
  // Errors the route throws get the same V9 status and body as in production (onRequest).
  const importError = (error: unknown) => {
    const answer = (importRoute.importPersistenceErrorResponseV9 as (e: unknown) => Response)(
      error,
    );
    if (answer.status >= 500) server.config.logger.error(`[adm-preview] ${describeError(error)}`);
    return answer;
  };
  const schoolEnv = {
    ...testEnv,
    OFFICIAL_ORIGIN: ORIGIN,
    RUNTIME_ENVIRONMENT: 'local',
    // No Entra here: the Biblioteca lists no teachers and the Painel dos Professores keeps the
    // invented ones, instead of calling Graph.
    GROUP_PROFESSOR_ID: '',
    GRADEBOOK_STORAGE_PROVIDER: 'postgres',
    GRADEBOOK_DATABASE: school.gradebookDatabaseV1(pg),
    // The report card's QR, invented: a well-formed login that opens nothing; and the selos
    // brilhantes, invented from the student's id (none for some).
    PORTAL_SERVICE: {
      ...portal.service,
      reportCardSeals: async (_context: unknown, input: { studentIds: number[] }) => ({
        contractVersion: 1,
        state: 'ready',
        seals: input.studentIds.map((studentId) => ({ studentId, seals: (studentId * 7) % 13 })),
      }),
      reportCardQrs: async (_context: unknown, input: { studentIds: number[] }) => ({
        contractVersion: 1,
        state: 'ready',
        cards: input.studentIds.map((studentId) => {
          const credential = ('previewboletim' + studentId).padEnd(40, '0');
          return {
            studentId,
            qr: `https://aluno.escolaieda.com/access#v1.${credential}.1.${'0'.repeat(43)}`,
          };
        }),
      }),
    },
    // An invented OneDrive, in memory: a restart brings back the files it begins with.
    TEACHERS_DRIVE: await inventedCloudV1(
      (
        await load<typeof import('../server/gradebook/application/teachers/cloud/memory-drive-v1')>(
          '/server/gradebook/application/teachers/cloud/memory-drive-v1.ts',
        )
      ).memoryDriveV1,
      pg,
    ),
    // The Conselho ao vivo's rooms in memory, without sockets: the screens ask for the room.
    COUNCIL_ROOM: (
      await load<Record<'memoryCouncilRoomsV1', () => unknown>>(
        '/server/gradebook/council-live/memory-rooms-v1.ts',
      )
    ).memoryCouncilRoomsV1(),
  };
  const testYearEnv = {
    ...schoolEnv,
    GRADEBOOK_DATABASE: school.testYearDatabaseV1(pg),
    PORTAL_SERVICE: { ...schoolEnv.PORTAL_SERVICE, ...testPortal.service },
  };
  const testYearAnswer = async (method: string, body: Buffer) => {
    const db = schoolEnv.GRADEBOOK_DATABASE;
    const testYear =
      method === 'GET'
        ? await readTestYearV1(db)
        : await changeTestYearV1(db, JSON.parse(body.toString()).operation, ACTOR, (work) =>
            work(testYearEnv.GRADEBOOK_DATABASE),
          );
    return Response.json({ testYear });
  };
  return {
    async handle(
      pathname: string,
      search: string,
      method: string,
      body: Buffer,
      /** The page's own cookies (a phone's seat in the Conselho ao vivo). */
      cookies = '',
      type = 'application/json',
      /** What else the page said (`ASKS`). */
      said: Record<string, string> = {},
    ) {
      const cookie = await adminSessionCookieV1({
        oid: ACTOR,
        name: 'Preview Local',
        username: 'preview@example.invalid',
        roles: ['ADMINISTRADOR'],
      });
      const request = () =>
        new Request(ORIGIN + pathname + search, {
          method,
          headers: {
            Origin: ORIGIN,
            'Content-Type': type,
            Cookie: [cookie, cookies].filter(Boolean).join('; '),
            ...said,
          },
          body: method === 'GET' || method === 'HEAD' ? undefined : new Uint8Array(body),
        });
      if (pathname === TEST_YEAR_PATH_V1) return testYearAnswer(method, body);
      const env = asksTestYearV1(request()) ? testYearEnv : schoolEnv;
      if (pathname.startsWith('/api/library/')) return serveLibrary(request(), env);
      if (pathname.startsWith('/api/student-portal/admin/'))
        return servePortalAdminV1(request(), env, env.PORTAL_SERVICE);
      if (pathname === '/api/student-reconciliation/v1')
        return handleStudentReconciliationRequestV1(request(), env, () => undefined);
      if (pathname === '/api/gradebook/import-persistence')
        return importHandler(request(), env, () => undefined, importObservation()).catch(
          importError,
        );
      if (pathname === '/api/gradebook/student-records' && body.includes('"incidents"'))
        return inventedIncidentsV1(JSON.parse(body.toString('utf8')), async (classId) =>
          (
            await pg.query<{ id: number; numero: number }>(
              'SELECT aluno_id AS id,numero FROM gradebook.vinculo WHERE turma_id=$1 ORDER BY numero',
              [classId],
            )
          ).rows.map((row) => ({ id: row.id, count: row.numero % 4 })),
        );
      // Nothing was read from the Smecel in the preview.
      if (search.includes('faltas=1'))
        return Response.json(
          Object.fromEntries(
            (
              await pg.query<{ id: string; counts: Record<string, number> }>(
                `SELECT o.id::text AS id,json_object_agg(v.aluno_id,
                  CASE WHEN v.aluno_id%3=0 THEN (v.aluno_id*7+o.disciplina_id)%8 ELSE 0 END) AS counts
                FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id WHERE o.ano=2027 GROUP BY o.id`,
              )
            ).rows.map(({ id, counts }) => [id, counts]),
          ),
        );
      const yearOf = new URLSearchParams(search).get('faltas-do-ano');
      if (yearOf)
        return Response.json(
          Object.fromEntries(
            (
              await pg.query<{ id: number }>(
                'SELECT v.aluno_id AS id FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id WHERE o.id=$1',
                [Number(yearOf)],
              )
            ).rows.map(({ id }) => [id, (id * 7 + Number(yearOf)) % 23]),
          ),
        );
      for (const route of routes) {
        const response = await route(request(), env, () => undefined);
        if (!response) continue;
        return pathname === '/api/gradebook/student-records'
          ? withInventedAttendanceV1(response)
          : response;
      }
      return null;
    },
  };
}

type InventedSheetsV1 = {
  readonly state?: string;
  readonly year?: number;
  readonly students?: readonly { readonly id: number; readonly frequency: unknown }[];
};
/** The sheets with an invented attendance where there is none: nothing was read from the Smecel in the
 * preview. Lessons on weekdays from February to December, but July's recess; the absences
 * by the student's number. */
async function withInventedAttendanceV1(response: Response): Promise<Response> {
  const body = (await response
    .clone()
    .json()
    .catch(() => null)) as InventedSheetsV1 | null;
  if (body?.state !== 'ready' || !body.students) return response;
  const first = `${body.year}-02-02`;
  const LESSONS = 5;
  /** The letter of an invented day and the lessons missed in it. */
  const dayOf = (draw: number, id: number): readonly [string, number] => {
    if (draw < id % 7) return ['a', LESSONS];
    if (draw < 8) return ['s', 2];
    return [draw < 10 ? 'j' : 'o', 0];
  };
  const invented = (id: number) => {
    const months = new Array<number>(12).fill(0);
    let days = '';
    let lessons = 0;
    for (let index = 0; index < 318; index++) {
      const date = new Date(Date.parse(`${first}T12:00:00Z`) + index * 86_400_000);
      const recess = date.getUTCMonth() === 6 && date.getUTCDate() < 20;
      if (recess || date.getUTCDay() % 6 === 0) {
        days += '-';
        continue;
      }
      const [letter, missed] = dayOf((index * 37 + id * 53) % 97, id);
      days += letter;
      months[date.getUTCMonth()]! += missed;
      lessons += LESSONS;
    }
    const sum = (from: number, to: number) => months.slice(from, to).reduce((a, b) => a + b, 0);
    return {
      days: { first, days },
      lessons,
      absences: sum(0, 12),
      months,
      terms: [sum(0, 5), sum(5, 8), sum(8, 12)],
      subjects: [],
    };
  };
  return Response.json({
    ...body,
    students: body.students.map((student) => ({
      ...student,
      frequency: student.frequency ?? invented(student.id),
    })),
  });
}

/** The disciplinary records, invented: nothing was read from the Smecel in the preview. None
 * to three for each student, by the number in the class. */
async function inventedIncidentsV1(
  asked: { year: number; classId: number },
  studentsOf: (classId: number) => Promise<readonly { id: number; count: number }[]>,
): Promise<Response> {
  const account =
    'Relato inventado para o preview: o estudante saiu da sala sem autorização durante a aula, foi chamado pela coordenação e a família foi avisada. Combinou-se que o fato não se repetiria e que a situação seria acompanhada nas semanas seguintes pela equipe da escola.';
  const invented = [
    { kind: 'SUSPENSÃO', date: '2026-10-21', days: 3, description: account },
    { kind: 'ADVERTÊNCIA', date: '2026-08-12', days: null, description: account },
    { kind: 'OUTRAS', date: '2026-04-07', days: null, description: 'Relato curto, inventado.' },
  ];
  const students = (await studentsOf(asked.classId)).filter((student) => student.count > 0);
  return Response.json({
    contractVersion: 1,
    state: 'incidents',
    year: asked.year,
    classId: asked.classId,
    students: students.map(({ id, count }) => ({ id, incidents: invented.slice(0, count) })),
  });
}

const describeError = (error: unknown) =>
  error instanceof Error ? (error.stack ?? error.message) : String(error);

/** What a page says of a request besides its address: that it is in the test year, which part of a file it
 * wants and where the parts of another go. */
const ASKS = [TEST_YEAR_HEADER_V1, 'range', 'x-nuvem-envio'];
const asksHeader = ({ headers }: IncomingMessage): Record<string, string> =>
  Object.fromEntries(
    ASKS.flatMap((name) => (headers[name] ? [[name, String(headers[name])]] : [])),
  );
const readBody = (request: IncomingMessage) =>
  new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });

export function admPreviewGradebookV1(): Plugin {
  return {
    name: 'adm-preview-gradebook',
    apply: 'serve',
    configureServer(server) {
      let backend: ReturnType<typeof createBackend> | undefined;
      server.middlewares.use((request, response, next) => {
        const url = new URL(request.url ?? '/', 'http://127.0.0.1');
        if (!SERVED.test(url.pathname)) return next();
        const fail = (status: number, detail: string) => {
          response.writeHead(status, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
          });
          response.end(JSON.stringify({ state: 'unavailable', preview: detail }));
        };
        void (async () => {
          try {
            // Only a failed start is retried: a failed request keeps the data already imported.
            backend ??= createBackend(server).catch((error: unknown) => {
              backend = undefined;
              throw error;
            });
            const ready = await backend;
            const result = await ready.handle(
              url.pathname,
              url.search,
              request.method ?? 'GET',
              await readBody(request),
              request.headers.cookie ?? '',
              request.headers['content-type'],
              asksHeader(request),
            );
            if (!result) return fail(503, 'sem manipulador sintético');
            // Set-Cookie may come more than once; the plain object would keep only one.
            const headers = Object.fromEntries(result.headers);
            const cookiesOut = result.headers.getSetCookie();
            response.writeHead(
              result.status,
              cookiesOut.length ? { ...headers, 'set-cookie': cookiesOut } : headers,
            );
            response.end(Buffer.from(await result.arrayBuffer()));
          } catch (error) {
            server.config.logger.error(`[adm-preview] ${describeError(error)}`);
            fail(500, error instanceof Error ? error.message : 'erro');
          }
        })();
      });
    },
  };
}
