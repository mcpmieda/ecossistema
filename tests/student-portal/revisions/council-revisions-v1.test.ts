// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRelationalCouncilV3 } from '../../../server/gradebook/application/council/relational-council-v3';
import type { GradebookPostgresDatabaseV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { gradebookDatabaseV1, schoolDatabaseV1 } from '../../support/school-database-v1';

const ACTOR = '11111111-1111-4111-8111-111111111111';
let pg: PGlite;
let database: GradebookPostgresDatabaseV1;

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo VALUES (2026,60000,2);
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno) VALUES
      (10,2026,'6A','TURMA SINTETICA',6,'M');
    INSERT INTO gradebook.professor (id,ano,nome) VALUES (1,2026,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina (id,ano,nome) VALUES (1,2026,'MATEMATICA');
    INSERT INTO gradebook.oferta (id,ano,turma_id,professor_id,disciplina_id) VALUES (10,2026,10,1,1);
    INSERT INTO gradebook.aluno (id,ano,nome) VALUES
      (1,2026,'ALUNO ELEGIVEL'),(2,2026,'ALUNO APROVADO'),(3,2026,'ALUNO TRANSFERIDO');
    INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id,situacao) VALUES
      (2026,10,1,1,NULL),(2026,10,2,2,NULL),(2026,10,3,3,4);
    INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao)
      SELECT 100+t*10+s,10,t,s,15000,'AVALIACAO SINTETICA'
      FROM generate_series(1,3) t CROSS JOIN generate_series(1,2) s;
    INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
      SELECT id,1,0 FROM gradebook.instrumento;
    INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
      SELECT id,2,15000 FROM gradebook.instrumento;
    INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
      SELECT id,3,15000 FROM gradebook.instrumento;
    INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask,u_fonte)
      VALUES (10,1,10000,10000,10000,0,30000);
  `);
  database = gradebookDatabaseV1(pg);
}, 60_000);
afterAll(async () => {
  await pg?.close();
});

function request(operation: string, extra: Record<string, unknown> = {}) {
  return { contractVersion: 3, operation, year: 2026, classId: 10, ...extra };
}

async function counters() {
  return (
    await pg.query<{
      academic: number;
      reset: number;
    }>(`SELECT academic_counter::integer AS academic,
    reset_counter::integer AS reset FROM student_portal.academic_revision WHERE academic_year=2026`)
  ).rows[0]!;
}

describe('Council producer academic classification', () => {
  it('records opening as a write that changes nothing the Portal publishes, and only once', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    const before = await counters();
    expect(await service.execute(request('open'))).toMatchObject({
      state: 'ready',
      workspace: { session: { state: 'open' } },
    });
    // The year reset learns of the write; the Portal's academic data version stays where it was.
    const after = { academic: before.academic, reset: before.reset + 1 };
    expect(await counters()).toEqual(after);
    // Opening again writes nothing, so it records nothing.
    expect(await service.execute(request('open'))).toMatchObject({
      state: 'ready',
      workspace: { session: { state: 'open' } },
    });
    expect(await counters()).toEqual(after);
    expect(
      (
        await pg.query(
          "SELECT affects_academic,affects_reset,student_ids FROM student_portal.revision_event WHERE cause='council'",
        )
      ).rows,
    ).toEqual([{ affects_academic: false, affects_reset: true, student_ids: [] }]);
  });
});
