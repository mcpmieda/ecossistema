// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { StudentPortalPostgresQueryV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { installResetSchemaFixtureV1 } from '../year-reset/schema-fixture';
import { ACADEMIC_FIXTURE_SQL_V1 } from './academic-fixture-v1';
import {
  ACADEMIC_STUDENT_QUERY_V1,
  readOfficialInTransactionV1,
  readOfficialV1,
} from './live-academic-source-fixture-v1';
import { AcademicStudentReaderPostgresV1 } from '../../../server/student-portal/academic/academic-reader-v1';

let pg: PGlite;
let sql: StudentPortalPostgresQueryV1;
let count = 0;
let revision: string;
const link = { academicYear: 2026, studentId: 910001 } as const;

beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(readFileSync('migrations/gradebook-simplified/0001_current_schema.sql', 'utf8'));
  await installResetSchemaFixtureV1(pg);
  await pg.exec(ACADEMIC_FIXTURE_SQL_V1);
  sql = {
    async unsafe<R extends Record<string, unknown>>(
      query: string,
      parameters: readonly unknown[] = [],
    ) {
      count += 1;
      return (await pg.query<R>(query, [...parameters])).rows;
    },
  };
  revision = String(
    (
      await pg.query<{ revision: string }>(
        "SELECT academic_generation||':'||academic_counter::text AS revision FROM student_portal.academic_revision WHERE academic_year=2026",
      )
    ).rows[0]!.revision,
  );
}, 30_000);
beforeEach(async () => {
  await pg.exec('BEGIN');
  count = 0;
});
// Rollback restores every synthetic case, including deleted instruments and link movements.
import { afterEach } from 'vitest';
afterEach(async () => {
  await pg.exec('ROLLBACK');
});
afterAll(async () => {
  await pg?.close();
});

describe('official academic snapshot and self allowlist', () => {
  it('classifies official and partial values from the same revision without rounding or changing AM/U', async () => {
    for (const [minimum, am1, expected] of [
      [60000, 17999, false],
      [60000, 18000, true],
      [75000, 22499, false],
      [75000, 22500, true],
    ] as const) {
      await pg.query('UPDATE gradebook.ano_letivo SET minimo_aprovacao=$1 WHERE ano=2026', [
        minimum,
      ]);
      await pg.query('UPDATE gradebook.fechamento SET am1_fonte=$1 WHERE oferta_id=910001', [am1]);
      await pg.query(
        "SELECT * FROM student_portal.record_gradebook_change_v1($1::uuid,2026::smallint,'academic-policy',true,ARRAY[910001],statement_timestamp())",
        [crypto.randomUUID()],
      );
      const current = (
        await pg.query<{ revision: string }>(
          "SELECT academic_generation||':'||academic_counter::text AS revision FROM student_portal.academic_revision WHERE academic_year=2026",
        )
      ).rows[0]!.revision;
      count = 0;
      const result = await readOfficialInTransactionV1(sql, link, current);
      expect(count).toBe(1);
      expect(result!.subjects[1]!.periods[0]!.final).toEqual({
        kind: 'score',
        valueMilli: am1,
        maximumMilli: 30000,
        meetsMinimum: expected,
      });
      expect(result!.subjects[1]!.officialAnnual).toEqual({
        kind: 'score',
        valueMilli: 99000,
        maximumMilli: null,
        meetsMinimum: null,
      });
      expect(result!.subjects[1]!.periods[1]!.final).toEqual({ kind: 'absent' });
      expect(result!.subjects[1]!.periods[2]!.final).toMatchObject({
        valueMilli: 0,
        meetsMinimum: false,
      });
      expect(await readOfficialV1(sql, link, revision)).toBeNull();
      for (const [value, classified] of [
        [5062, false],
        [5063, true],
      ] as const) {
        if (minimum !== 75000) continue;
        await pg.query(
          'UPDATE gradebook.nota SET valor=$1 WHERE aluno_id=910001 AND instrumento_id=(SELECT id FROM gradebook.instrumento WHERE oferta_id=910001 AND trimestre=1 AND slot=1)',
          [value],
        );
        await pg.query(
          "SELECT * FROM student_portal.record_gradebook_change_v1($1::uuid,2026::smallint,'marks',true,ARRAY[910001],statement_timestamp())",
          [crypto.randomUUID()],
        );
        const partialRevision = (
          await pg.query<{ revision: string }>(
            "SELECT academic_generation||':'||academic_counter::text AS revision FROM student_portal.academic_revision WHERE academic_year=2026",
          )
        ).rows[0]!.revision;
        const self = await readOfficialV1(sql, link, partialRevision);
        const partial = self!.subjects[1]!.periods[0]!.partials![0]!.mark;
        expect(partial).toEqual({
          kind: 'score',
          value: value / 1000,
          maximum: 6.75,
          meetsMinimum: classified,
        });
      }
    }
  });

  it('reads one snapshot in one query and preserves official AM/U, zero and absent values', async () => {
    const result = await readOfficialInTransactionV1(sql, link, revision);
    expect(count).toBe(1);
    expect(result?.subjects.map((subject) => subject.label)).toEqual(['PORTUGUES', 'MATEMATICA']);
    expect(result?.subjects.map((subject) => subject.order)).toEqual([0, 1]);
    const math = result!.subjects[1]!;
    expect(math.periods[0]!.final).toMatchObject({
      kind: 'score',
      valueMilli: 25000,
      maximumMilli: 30000,
    });
    expect(math.periods[1]!.final).toEqual({ kind: 'absent' });
    expect(math.periods[2]!.final).toMatchObject({ kind: 'score', valueMilli: 0 });
    expect(math.officialAnnual).toMatchObject({
      kind: 'score',
      valueMilli: 99000,
      maximumMilli: null,
    });
    expect(math.periods[0]!.partials![0]!.mark).toMatchObject({ kind: 'score', valueMilli: 0 });
    expect(
      math.periods
        .filter((period) => period.period.startsWith('REC'))
        .map((period) => period.final.kind),
    ).toEqual(['recovery-pending', 'recovery-pending', 'recovery-pending']);
  });

  it('projects only allowed self fields and does not expose internal annual or third-party facts', async () => {
    const result = await readOfficialV1(sql, link, revision);
    expect(count).toBe(1);
    expect(result?.profile).toMatchObject({
      name: 'SYNTHETIC ACADEMIC ONE',
      classLabel: 'SYNTHETIC ACADEMIC CLASS',
      result: 'in-progress',
    });
    expect(result?.subjects[1]!.periods[0]!.final).toMatchObject({ value: 25, maximum: 30 });
    expect(JSON.stringify(result)).not.toMatch(
      /officialAnnual|classId|offerId|source|formula|weight|teacher|PRIVATE TEACHER|ACADEMIC OTHER|99000/,
    );
  });

  it('preserves N/C in an applicable recovery, over a council approval', async () => {
    await pg.exec(`UPDATE gradebook.fechamento SET rec_nc_mask=1,rec3=0 WHERE oferta_id=910001;
      INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,justificativa,registrado_por) VALUES (910001,1,'SYNTHETIC ONLY','11111111-1111-4111-8111-111111111111');`);
    const result = await readOfficialInTransactionV1(sql, link, revision);
    expect(result!.subjects[1]!.periods.slice(3)[0]!.final).toEqual({ kind: 'nc' });
    // Another component's recovery is still to come: one N/C fails the year all the same.
    expect(result!.profile).toMatchObject({
      result: 'failed',
      annualSituation: 'failed-no-show',
    });
  });

  it('fails by the regimento with the year limit and the 3º trimestre in the class, over a council approval', async () => {
    await pg.exec(
      "INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,justificativa,registrado_por) VALUES (910001,1,'SYNTHETIC ONLY','11111111-1111-4111-8111-111111111111')",
    );
    const [row] = await sql.unsafe(ACADEMIC_STUDENT_QUERY_V1, [2026, 910001]);
    const read = (regiment: { regiment_limit: number; regiment_ready: boolean }) =>
      new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(link, revision, {
        ...row!,
        ...regiment,
      })!.student;
    const failed = read({ regiment_limit: 3, regiment_ready: true });
    expect(failed.profile).toMatchObject({
      result: 'failed',
      annualSituation: 'failed-repeat',
      regimentLimit: 3,
    });
    expect(failed.subjects[1]!.periods.filter((period) => period.period.startsWith('REC'))).toEqual(
      [
        { period: 'REC1', final: { kind: 'rr' } },
        { period: 'REC2', final: { kind: 'rr' } },
        { period: 'REC3', final: { kind: 'rr' } },
      ],
    );
    // Above the count, before the class has its 3º trimestre or with the rule off: no regimento.
    for (const regiment of [
      { regiment_limit: 99, regiment_ready: true },
      { regiment_limit: 3, regiment_ready: false },
      { regiment_limit: 0, regiment_ready: true },
    ])
      expect(read(regiment).profile.annualSituation).not.toBe('failed-repeat');
  });

  it('fails a student approved by the previous Conselho only when the edition carries the rule (BN-DEC-070)', async () => {
    // Zero in every applicable recovery: two components lost, within the limit of 2, and approved
    // by the Conselho.
    await pg.exec('UPDATE gradebook.fechamento SET rec1=0,rec2=0,rec3=0 WHERE aluno_id=910001');
    await pg.exec(
      "INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,justificativa,registrado_por) VALUES (910001,1,'SYNTHETIC ONLY','11111111-1111-4111-8111-111111111111')",
    );
    const [row] = await sql.unsafe(ACADEMIC_STUDENT_QUERY_V1, [2026, 910001]);
    const read = (extra: Record<string, unknown>) =>
      new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(link, revision, {
        ...row!,
        ...extra,
      })!.student.profile;
    // An edition prepared before 0048 carries no field: the rule is off and the decision counts.
    const { previous_council: _absent, ...before0048 } = row!;
    expect(
      new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(link, revision, before0048)!
        .student.profile,
    ).toMatchObject({ result: 'approved', annualSituation: 'approved-by-council' });
    expect(read({ previous_council: false })).toMatchObject({
      annualSituation: 'approved-by-council',
    });
    expect(read({ previous_council: true })).toMatchObject({
      result: 'failed',
      annualSituation: 'failed-after-recovery',
    });
    // With a recovery still to be recorded nothing is lost yet: voted on like any other (BN-DEC-100).
    await pg.exec(
      'UPDATE gradebook.fechamento SET rec1=NULL,rec2=NULL,rec3=NULL WHERE aluno_id=910001',
    );
    const [pending] = await sql.unsafe(ACADEMIC_STUDENT_QUERY_V1, [2026, 910001]);
    expect(read({ ...pending!, previous_council: true })).toMatchObject({
      result: 'approved',
      annualSituation: 'approved-by-council',
    });
  });

  it('releases the result of a student above the limit even when the sheet total disagrees (BN-DEC-070)', async () => {
    // Every term and the year's total in the sheet, so only the limit decides the release.
    await pg.exec(
      'UPDATE gradebook.fechamento SET am2_fonte=0,rec1=0,rec2=0,rec3=0,u_fonte=12345 WHERE aluno_id=910001',
    );
    const [row] = await sql.unsafe(ACADEMIC_STUDENT_QUERY_V1, [2026, 910001]);
    const read = (limit: number) =>
      new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(link, revision, {
        ...row!,
        max_council_components: limit,
      })!;
    const above = read(1);
    expect(above.student.profile.annualSituation).toBe('failed-after-recovery');
    expect(above.finalAuthority.global).toBe(true);
    // Within the limit the Conselho decides, and the sheet's total must agree to release it.
    const within = read(2);
    expect(within.student.profile.annualSituation).toBe('in-recovery');
    expect(within.finalAuthority.global).toBe(false);
  });

  it('releases the result of a student approved directly, whose sheet has no post-recovery total', async () => {
    // Every mark at its maximum and the three trimesters in the sheet. With no recovery the student
    // is not in the sheet's REC tab, so there is no U (SOURCE_CONTRACT: U is post-REC only).
    await pg.exec(
      'UPDATE gradebook.nota n SET valor=i.maximo FROM gradebook.instrumento i WHERE i.id=n.instrumento_id AND n.aluno_id=910001',
    );
    await pg.exec(
      'UPDATE gradebook.fechamento SET am1_fonte=30000,am2_fonte=30000,am3_fonte=40000,u_fonte=NULL WHERE aluno_id=910001',
    );
    const [row] = await sql.unsafe(ACADEMIC_STUDENT_QUERY_V1, [2026, 910001]);
    const read = new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(
      link,
      revision,
      row!,
    )!;
    expect(read.student.profile.annualSituation).toBe('approved-direct');
    expect(read.finalAuthority.global).toBe(true);
    expect([...read.finalAuthority.subjectIds].sort()).toEqual([910001, 910002]);
    // The year's total is the sheet's own: its three trimesters added up.
    expect(read.student.subjects.map((subject) => subject.officialAnnual)).toEqual([
      { kind: 'score', valueMilli: 100000, maximumMilli: null, meetsMinimum: null },
      { kind: 'score', valueMilli: 100000, maximumMilli: null, meetsMinimum: null },
    ]);
  });

  it('releases the result of a student one N/C fails, which no sheet total can agree with (BN-DEC-099)', async () => {
    // The three trimesters in the sheet, the recoveries missed and, as in the real sheets, no U:
    // an N/C leaves the REC tab without a total.
    await pg.exec(
      'UPDATE gradebook.fechamento SET am2_fonte=0,u_fonte=NULL,rec_nc_mask=7 WHERE aluno_id=910001',
    );
    const [row] = await sql.unsafe(ACADEMIC_STUDENT_QUERY_V1, [2026, 910001]);
    const missed = new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(
      link,
      revision,
      row!,
    )!;
    expect(missed.student.profile).toMatchObject({
      result: 'failed',
      annualSituation: 'failed-no-show',
    });
    expect(missed.finalAuthority.global).toBe(true);
    // Each subject's own result too: a failure that has no total waits for no total.
    expect(missed.student.subjects.map((subject) => subject.annualSituation)).toEqual([
      'failed-no-show',
      'failed-no-show',
    ]);
    expect([...missed.finalAuthority.subjectIds].sort()).toEqual([910001, 910002]);
  });

  it('releases an N/C failure even with a trimester the sheet left blank (BN-DEC-112)', async () => {
    // A student who stopped coming: the 3º trimestre blank in the sheet and the recoveries missed.
    await pg.exec(
      'UPDATE gradebook.fechamento SET am2_fonte=0,am3_fonte=NULL,u_fonte=NULL,rec_nc_mask=7 WHERE aluno_id=910001',
    );
    const [row] = await sql.unsafe(ACADEMIC_STUDENT_QUERY_V1, [2026, 910001]);
    const missed = new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(
      link,
      revision,
      row!,
    )!;
    expect(missed.student.profile).toMatchObject({
      result: 'failed',
      annualSituation: 'failed-no-show',
    });
    expect(missed.finalAuthority.global).toBe(true);
    expect([...missed.finalAuthority.subjectIds].sort()).toEqual([910001, 910002]);
  });

  it('keeps a Council decision while the recovery is still to be recorded, and ignores it once the grades approve', async () => {
    // Recovery still pending: the Council votes on that student too, so its decision shows.
    await pg.exec(
      "INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,justificativa,registrado_por) VALUES (910001,2,'SYNTHETIC ONLY','11111111-1111-4111-8111-111111111111')",
    );
    expect((await readOfficialV1(sql, link, revision))?.profile).toMatchObject({
      result: 'failed',
      annualSituation: 'failed-by-council',
    });
    // Recoveries that approve every component: the student no longer goes to the Council.
    await pg.exec(
      'UPDATE gradebook.fechamento SET rec1=30000,rec2=30000,rec3=40000 WHERE aluno_id=910001',
    );
    const approved = await readOfficialV1(sql, link, revision);
    expect(approved?.profile.result).not.toBe('failed');
    expect(approved?.profile.annualSituation).not.toBe('failed-by-council');
  });

  it('takes a blank recovery the Council recorded as N/C, as the sheet would', async () => {
    // The codes of 0027, inside this test's transaction.
    await pg.exec(`ALTER TABLE gradebook.conselho_decisao DROP CONSTRAINT conselho_decisao_codigo_ck,
      ADD CONSTRAINT conselho_decisao_codigo_ck CHECK ((decisao = ANY (ARRAY[1, 2, 3, 4])))`);
    await pg.exec(
      "INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,justificativa,registrado_por) VALUES (910001,4,'SYNTHETIC ONLY','11111111-1111-4111-8111-111111111111')",
    );
    expect((await readOfficialV1(sql, link, revision))?.profile).toMatchObject({
      result: 'failed',
      annualSituation: 'failed-no-show',
    });
    // Every recovery recorded in the sheet: the record changes nothing.
    await pg.exec(
      'UPDATE gradebook.fechamento SET rec1=30000,rec2=30000,rec3=40000 WHERE aluno_id=910001',
    );
    expect((await readOfficialV1(sql, link, revision))?.profile.annualSituation).not.toBe(
      'failed-repeat',
    );
  });

  it('applies formal attendance decision only to regular/7 and keeps assisted without global outcome', async () => {
    // Zero in every applicable recovery: the student fails and goes to the Council.
    await pg.exec('UPDATE gradebook.fechamento SET rec1=0,rec2=0,rec3=0 WHERE aluno_id=910001');
    await pg.exec(
      "INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,justificativa,registrado_por) VALUES (910001,3,'SYNTHETIC ONLY','11111111-1111-4111-8111-111111111111')",
    );
    expect((await readOfficialV1(sql, link, revision))?.profile).toMatchObject({
      result: 'failed-attendance',
      annualSituation: 'failed-by-absence',
    });
    await pg.exec(
      'UPDATE gradebook.vinculo SET situacao=7,turma_relacionada_id=910002 WHERE aluno_id=910001',
    );
    expect((await readOfficialV1(sql, link, revision))?.profile.result).toBe('failed-attendance');
    await pg.exec(
      'UPDATE gradebook.vinculo SET situacao=2,turma_relacionada_id=NULL WHERE aluno_id=910001',
    );
    const assisted = await readOfficialV1(sql, link, revision);
    expect(assisted?.profile).toMatchObject({
      result: 'not-applicable',
      academicState: 'assisted',
    });
    expect(assisted?.profile).not.toHaveProperty('annualSituation');
    expect(assisted?.subjects.some((subject) => subject.annualSituation !== undefined)).toBe(false);
    // A regular student with these grades has recoveries to take, some marks below the minimum.
    await pg.exec('UPDATE gradebook.vinculo SET situacao=NULL WHERE aluno_id=910001');
    const regular = await readOfficialV1(sql, link, revision);
    const periodsOf = (student: typeof regular) =>
      student!.subjects.flatMap((subject) => subject.periods);
    const meets = (student: typeof regular) =>
      new Set(
        periodsOf(student)
          .flatMap((period) => [period.final, ...(period.partials ?? []).map((item) => item.mark)])
          .flatMap((item) => (item.kind === 'score' ? [item.meetsMinimum] : [])),
      );
    expect(periodsOf(regular).some((period) => period.period.startsWith('REC'))).toBe(true);
    expect(meets(regular).has(false)).toBe(true);
    await pg.exec('UPDATE gradebook.vinculo SET situacao=1 WHERE aluno_id=910001');
    const special = await readOfficialV1(sql, link, revision);
    expect(special?.profile).toMatchObject({
      result: 'approved',
      academicState: 'special',
      annualSituation: 'approved-special',
    });
    // BN-DEC-095: no recovery, and every grade at or above the minimum, as in the Banco.
    expect(periodsOf(special).some((period) => period.period.startsWith('REC'))).toBe(false);
    expect([...meets(special)]).toEqual([true]);
  });

  it('uses instrument-wide activity evidence without returning another student mark or inventing a maximum', async () => {
    await pg.exec(`INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo,descricao) VALUES
      (919001,910001,1,12,NULL,'2'),(919002,910001,1,13,NULL,'3');
      INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES (919001,910002,17001);`);
    const result = await readOfficialInTransactionV1(sql, link, revision);
    const partials = result!.subjects[1]!.periods[0]!.partials!;
    expect(partials.find((item) => item.assessmentId === 919001)?.mark).toEqual({ kind: 'absent' });
    expect(partials.some((item) => item.assessmentId === 919002)).toBe(false);
    expect(JSON.stringify(result)).not.toContain('17001');
    await pg.exec(
      'INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES (919001,910001,0)',
    );
    const updated = await readOfficialInTransactionV1(sql, link, revision);
    expect(
      updated!.subjects[1]!.periods[0]!.partials!.find((item) => item.assessmentId === 919001)
        ?.mark,
    ).toEqual({ kind: 'score', valueMilli: 0, maximumMilli: null, meetsMinimum: null });
  });

  it('shortens an activity description longer than the Portal label instead of failing', async () => {
    const description = 'SYNTHETIC LONG ACTIVITY '.repeat(20).trim();
    await pg.exec(`INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo,descricao) VALUES
      (919101,910001,1,12,1000,'${description}');
      INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES (919101,910001,500);`);
    const result = await readOfficialV1(sql, link, revision);
    const label = result?.subjects
      .flatMap((subject) => subject.periods.flatMap((period) => period.partials ?? []))
      .find((partial) => partial.assessmentId === 919101)?.label;
    expect(label).toHaveLength(120);
    expect(label).toBe(`${description.slice(0, 119)}…`);
  });

  it('omits nonapplicable recovery even when a source value exists', async () => {
    await pg.exec(`UPDATE gradebook.nota n SET valor=i.maximo FROM gradebook.instrumento i WHERE n.instrumento_id=i.id AND n.aluno_id=910001;
      UPDATE gradebook.fechamento SET rec1=1000;`);
    const result = await readOfficialV1(sql, link, revision);
    expect(result!.subjects.every((subject) => subject.periods.length === 3)).toBe(true);
    expect(result!.profile.result).toBe('approved');
  });

  it('fails closed for stale revisions, wrong year/id and current exit or historical-only bindings', async () => {
    expect(await readOfficialV1(sql, link, `${'a'.repeat(32)}:999`)).toBeNull();
    expect(await readOfficialV1(sql, { ...link, studentId: 919999 }, revision)).toBeNull();
    await expect(
      readOfficialV1(
        sql,
        { academicYear: 2025, studentId: 910001 } as unknown as typeof link,
        revision,
      ),
    ).rejects.toThrow();
    for (const status of [3, 4, 5, 6]) {
      await pg.exec(
        `UPDATE gradebook.vinculo SET situacao=${status},turma_relacionada_id=${status === 6 ? '910002' : 'NULL'} WHERE aluno_id=910001`,
      );
      expect(await readOfficialV1(sql, link, revision)).toBeNull();
    }
  });

  it('uses the current class after a move and rejects ambiguous bindings', async () => {
    await pg.exec(`UPDATE gradebook.vinculo SET turma_id=910002 WHERE aluno_id=910001`);
    expect(await readOfficialV1(sql, link, revision)).toMatchObject({
      profile: { classLabel: 'SYNTHETIC NEXT CLASS' },
      subjects: [],
    });
    // Only this disposable rollback transaction simulates a corrupted pre-constraint snapshot.
    await pg.exec(
      'DROP INDEX gradebook.vinculo_um_corrente_por_aluno_uidx; INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,910001,3,910001)',
    );
    expect(await readOfficialV1(sql, link, revision)).toBeNull();
  });

  it('rejects a second offer for the same subject instead of merging identities or truncating', async () => {
    await pg.exec(`INSERT INTO gradebook.professor(id,ano,nome) VALUES (919999,2026,'SYNTHETIC OTHER TEACHER');
      INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES (919999,2026,910001,919999,910001);`);
    await expect(readOfficialV1(sql, link, revision)).rejects.toThrow();
  });

  it('preserves all thirteen legitimate partials, including parallel recovery and ten qualitative activities', async () => {
    await pg.exec(`INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo,descricao)
      SELECT 920000+s,910001,1,s,1000,'SYNTHETIC EXTRA '||s FROM generate_series(12,20) s;
      INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo,descricao) VALUES (920003,910001,1,3,13500,'SYNTHETIC PARALLEL');`);
    const result = await readOfficialV1(sql, link, revision);
    const partials = result?.subjects.find((subject) => subject.subjectId === 910001)?.periods[0]
      ?.partials;
    expect(partials).toHaveLength(13);
    expect(new Set(partials?.map((partial) => partial.assessmentId)).size).toBe(13);
    expect(partials?.find((partial) => partial.assessmentId === 920003)?.label).toBe(
      'SYNTHETIC PARALLEL',
    );
    for (let slot = 12; slot <= 20; slot++)
      expect(partials?.some((partial) => partial.assessmentId === 920000 + slot)).toBe(true);
    expect(count).toBe(1);
  });

  it('grades the parallel exam against AV1+AV2 even when its row carries a maximum of its own', async () => {
    // Synthetic T1: AV1+AV2 maxima 6750+6750; PARA recorded with its own maximum of 10.
    await pg.exec(`INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo,descricao)
      VALUES (920003,910001,1,3,10000,'SYNTHETIC PARALLEL');
      INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES (920003,910001,7000);`);
    const result = await readOfficialInTransactionV1(sql, link, revision);
    const parallel = result?.subjects
      .find((subject) => subject.subjectId === 910001)
      ?.periods[0]?.partials?.find((partial) => partial.assessmentId === 920003);
    expect(parallel?.mark).toEqual({
      kind: 'score',
      valueMilli: 7000,
      maximumMilli: 13500,
      meetsMinimum: false,
    });
  });

  it('does not fabricate a term engine result when required assessment maximums are unavailable', async () => {
    await pg.exec(
      'UPDATE gradebook.instrumento SET maximo=NULL WHERE oferta_id=910001 AND trimestre=2 AND slot=1',
    );
    await expect(readOfficialV1(sql, link, revision)).rejects.toThrow(
      'AV1 and AV2 must exist with positive maximums',
    );
  });
});
