import type { TeachersPanelChangeV1 } from '../../../../shared/teachers/panel-v1';
import type { GodparentV1 } from '../../../../shared/teachers/portal-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { recordClassChangesV1, type ActorV1 } from './class-changes-v1';
import { refuse, type ScopeV1 } from './portal-scope-v1';
import type { ClassGridV1 } from './school-grid-v1';
import { classGridsV1 } from './sync-teachers-v1';

/*
 * The godparents of a class (BN-DEC-196): up to three of its teachers, chosen in the Centro, and the only ones who
 * arrange its Mapa de Sala. Whoever stops teaching the class is no longer one of them.
 */
type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** The godparents of each class of a year, in the order the school chose them, by the grids of that year. */
export async function godparentsV1(
  tx: TxV1,
  year: number,
  grids: readonly ClassGridV1[],
): Promise<Map<number, GodparentV1[]>> {
  const rows = await tx.query<Row>(
    `SELECT p.turma_id,p.oid::text,c.nome,
      (SELECT COALESCE(json_agg(s.codigo),'[]') FROM gradebook.professor_smecel s WHERE s.oid=p.oid)::text AS codes
    FROM gradebook.padrinho p JOIN gradebook.turma t ON t.id=p.turma_id
    JOIN gradebook.professor_conta c ON c.oid=p.oid AND c.no_grupo WHERE t.ano=$1 ORDER BY p.turma_id,p.vaga`,
    [year],
  );
  const teachers = new Map(
    grids.map((grid) => [grid.classId, (grid.teachers ?? []).map(({ sourceId }) => sourceId)]),
  );
  const found = new Map<number, GodparentV1[]>();
  for (const row of rows) {
    const classId = Number(row.turma_id);
    const codes = JSON.parse(String(row.codes)) as string[];
    if (teachers.get(classId)?.some((code) => codes.includes(code)))
      found.set(classId, [
        ...(found.get(classId) ?? []),
        { oid: String(row.oid), name: String(row.nome) },
      ]);
  }
  return found;
}

/** These are the godparents of the class from now on, in place of the ones `before`; false, for it to be undone, when
 * the class has others by now or one of them does not teach it. */
export async function chooseGodparentsV1(
  tx: TxV1,
  year: number,
  { classId, before, oids }: Extract<TeachersPanelChangeV1, { operation: 'godparents' }>,
  actor: ActorV1,
): Promise<boolean> {
  const grids = await classGridsV1(tx, year);
  const chosen = async () => (await godparentsV1(tx, year, grids)).get(Number(classId)) ?? [];
  const were = await chosen();
  const isNow = (asked: readonly string[]) => were.map(({ oid }) => oid).join() === asked.join();
  // Asked again because the answer was lost on the way, it is so already.
  if (isNow(oids)) return true;
  if (!isNow(before)) return false;
  await tx.executeNative(
    `DELETE FROM gradebook.padrinho p USING gradebook.turma t
    WHERE t.id=p.turma_id AND t.ano=$1 AND t.id=$2`,
    [year, Number(classId)],
  );
  await tx.executeNative(
    `INSERT INTO gradebook.padrinho(turma_id,vaga,oid,por)
    SELECT $1,x.vaga,x.oid::uuid,$3::uuid FROM jsonb_array_elements_text($2::text::jsonb) WITH ORDINALITY AS x(oid,vaga)
    JOIN gradebook.professor_conta c ON c.oid=x.oid::uuid`,
    [Number(classId), JSON.stringify(oids), actor.oid],
  );
  const now = await chosen();
  const names = (people: readonly GodparentV1[]) =>
    people.length ? { nomes: people.map(({ name }) => name) } : null;
  await recordClassChangesV1(tx, actor, [
    { classId: Number(classId), kind: 'padrinho', before: names(were), after: names(now) },
  ]);
  return now.length === oids.length;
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
