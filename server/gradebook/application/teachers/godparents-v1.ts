import type { TeachersPanelChangeV1 } from '../../../../shared/teachers/panel-v1';
import type { GodparentV1 } from '../../../../shared/teachers/portal-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import type { ActorV1 } from './class-changes-v1';
import { refuse, type ScopeV1 } from './portal-scope-v1';
import { classGridsV1 } from './sync-teachers-v1';

/*
 * The godparents of a class (BN-DEC-196): up to three of its teachers, chosen in the Centro, and the only ones who
 * arrange its Mapa de Sala. Whoever stops teaching the class is no longer one of them.
 */
type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** Who teaches each class of a year now, by their account. */
async function classTeachersV1(tx: TxV1, year: number): Promise<Map<number, Set<string>>> {
  const accounts = new Map(
    (
      await tx.query<Row>(
        'SELECT codigo,oid::text FROM gradebook.professor_smecel WHERE oid IS NOT NULL',
        [],
      )
    ).map((row) => [String(row.codigo), String(row.oid)]),
  );
  return new Map(
    (await classGridsV1(tx, year)).map(({ classId, teachers }) => [
      classId,
      new Set((teachers ?? []).flatMap(({ sourceId }) => accounts.get(sourceId) ?? [])),
    ]),
  );
}

/** The godparents of each class of a year, in the order the school chose them. */
export async function godparentsV1(tx: TxV1, year: number): Promise<Map<number, GodparentV1[]>> {
  const rows = await tx.query<Row>(
    `SELECT p.turma_id,p.oid::text,c.nome FROM gradebook.padrinho p JOIN gradebook.turma t ON t.id=p.turma_id
    JOIN gradebook.professor_conta c ON c.oid=p.oid AND c.no_grupo WHERE t.ano=$1 ORDER BY p.turma_id,p.vaga`,
    [year],
  );
  const found = new Map<number, GodparentV1[]>();
  if (!rows.length) return found;
  const teachers = await classTeachersV1(tx, year);
  for (const row of rows) {
    const [classId, oid] = [Number(row.turma_id), String(row.oid)];
    if (teachers.get(classId)?.has(oid))
      found.set(classId, [...(found.get(classId) ?? []), { oid, name: String(row.nome) }]);
  }
  return found;
}

/** Whether these may be the godparents of the class: then they are, in place of the ones before. */
export async function chooseGodparentsV1(
  tx: TxV1,
  year: number,
  { classId, oids }: Extract<TeachersPanelChangeV1, { operation: 'godparents' }>,
  actor: ActorV1,
): Promise<boolean> {
  const teachers = (await classTeachersV1(tx, year)).get(Number(classId));
  if (!teachers || oids.some((oid) => !teachers.has(oid))) return false;
  await tx.executeNative('DELETE FROM gradebook.padrinho WHERE turma_id=$1', [Number(classId)]);
  await tx.executeNative(
    `INSERT INTO gradebook.padrinho(turma_id,vaga,oid,por)
    SELECT $1,x.vaga,x.oid::uuid,$3::uuid FROM jsonb_array_elements_text($2::text::jsonb) WITH ORDINALITY AS x(oid,vaga)`,
    [Number(classId), JSON.stringify(oids), actor.oid],
  );
  return true;
}

/** Only a godparent arranges the class, and only while they teach it: `of` is a subject of theirs. Whoever of the
 * administration is in the place of a teacher does what that teacher does. */
export async function mustBeGodparentV1(tx: TxV1, { entry, of }: ScopeV1): Promise<void> {
  const [found] = await tx.query<Row>(
    'SELECT 1 AS one FROM gradebook.padrinho WHERE turma_id=$1 AND oid=$2::uuid',
    [of.classId, entry.oid],
  );
  if (!found) refuse('not-godparent');
}
