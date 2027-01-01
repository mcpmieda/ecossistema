import { assessmentNamesSchemaV1 } from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import type { PeriodIdV1, TermIdV1 } from '../../../../shared/teachers/panel-v1';
import type {
  ActivityWasV1,
  ClassChangeV1,
  ClassHistoryV1,
} from '../../../../shared/teachers/portal-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { termOfV1, textOrNullV1 } from './agenda-v1';
import type { ClassFactsV1 } from './class-changes-v1';
import { partNameV1, writtenMarkV1 } from './mark-history-v1';
import { subjectV1 } from './portal-scope-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

type Row = Record<string, unknown>;

/** More than a class ever changes in a year: what is read of its history at once. */
const MOST_V1 = 4000;
/** SQL: who changed it (`m`), for the one who asks ($1), and when. */
const WHO_SQL_V1 = `to_char(m.em AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at,m.nome AS "by",c.oid::text AS oid,
  CASE WHEN m.por=$1::uuid THEN 'self' WHEN c.oid IS NOT NULL THEN 'teacher' ELSE 'office' END AS role`;
const whoOf = (row: Row) => ({
  at: String(row.at),
  by: {
    name: String(row.by),
    as: row.role as ClassChangeV1['by']['as'],
    oid: textOrNullV1(row.oid),
  },
});
const points = (milli: number | null) => (milli === null ? null : milli / 1000);

/** What is not a grade, from the way it is kept to the way it is told. */
function changeOf(row: Row): ClassChangeV1 {
  const common = {
    id: `t${String(row.id)}`,
    ...whoOf(row),
    term: row.trimestre === null ? null : (Number(row.trimestre) as PeriodIdV1),
  };
  const read = <Kind extends keyof ClassFactsV1>(value: unknown) =>
    value === null ? null : (JSON.parse(value as string) as ClassFactsV1[Kind]);
  const both = <Kind extends keyof ClassFactsV1, Told>(
    tell: (kept: ClassFactsV1[Kind]) => Told,
  ) => {
    const [before, after] = [read<Kind>(row.antes), read<Kind>(row.depois)];
    return { before: before && tell(before), after: after && tell(after) };
  };
  switch (row.tipo as keyof ClassFactsV1) {
    case 'atividade':
      return {
        ...common,
        kind: 'activity',
        part: String(row.instrumento_id),
        ...both<'atividade', ActivityWasV1>(({ nome, valor, inicio, fim }) => ({
          name: nome,
          max: points(valor),
          from: inicio,
          to: fim,
        })),
      };
    case 'avaliacoes': {
      const tell = (kept: ClassFactsV1['avaliacoes'] | null) => ({
        first: points(kept?.primeira ?? null),
        second: points(kept?.segunda ?? null),
      });
      const [before, after] = [read<'avaliacoes'>(row.antes), read<'avaliacoes'>(row.depois)];
      return { ...common, kind: 'assessments', before: tell(before), after: tell(after) };
    }
    case 'prazo':
      return { ...common, kind: 'release', ...both<'prazo', string>(({ ate }) => ate) };
    case 'saida':
      return {
        ...common,
        kind: 'settled',
        student: String(row.aluno_id),
        name: String(row.student),
        isBack: row.depois === null,
      };
    case 'mapa':
      return { ...common, kind: 'seats', before: read<'mapa'>(row.antes) };
    case 'sala':
      return { ...common, kind: 'room', ...both<'sala', number>(({ sala }) => sala) };
    case 'padrinho':
      return {
        ...common,
        kind: 'godparents',
        ...both<'padrinho', readonly string[]>(({ nomes }) => nomes),
      };
  }
}

/** Every change of a class of the teacher in the subject, from the newest: each grade typed, changed or
 * taken away, and whatever else somebody did there. */
export async function readClassHistoryV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  id: string,
): Promise<ClassHistoryV1> {
  return database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    const entry = await enterPortalV1(tx, person, Number(id));
    const { offerId, classId } = await subjectV1(tx, entry, id);
    const [year] = await tx.query<Row>(
      'SELECT nomes_avaliacoes::text AS names FROM gradebook.ano_letivo WHERE ano=$1',
      [entry.year],
    );
    const names = assessmentNamesSchemaV1.parse(JSON.parse(String(year!.names)));
    const marks = await tx.query<Row>(
      `SELECT m.id::text AS id,${WHO_SQL_V1},m.trimestre,m.slot,m.instrumento_id,m.descricao,m.aluno_id,
        a.nome AS student,m.antes,m.depois
      FROM gradebook.nota_mudanca m JOIN gradebook.aluno a ON a.id=m.aluno_id
      LEFT JOIN gradebook.professor_conta c ON c.oid=m.por
      WHERE m.oferta_id=$2 ORDER BY m.id DESC LIMIT ${MOST_V1}`,
      [person.oid, offerId],
    );
    const others = await tx.query<Row>(
      `SELECT m.id::text AS id,${WHO_SQL_V1},m.trimestre,m.tipo,m.instrumento_id,m.aluno_id,
        m.antes::text AS antes,m.depois::text AS depois,a.nome AS student
      FROM gradebook.turma_mudanca m LEFT JOIN gradebook.aluno a ON a.id=m.aluno_id
      LEFT JOIN gradebook.professor_conta c ON c.oid=m.por
      WHERE m.turma_id=$3 AND (m.oferta_id=$2 OR m.oferta_id IS NULL) ORDER BY m.id DESC LIMIT ${MOST_V1}`,
      [person.oid, offerId, classId],
    );
    const typed = marks.map((row): ClassChangeV1 => {
      const term: TermIdV1 = termOfV1(row.trimestre);
      return {
        id: `n${String(row.id)}`,
        ...whoOf(row),
        term,
        kind: 'mark',
        student: String(row.aluno_id),
        name: String(row.student),
        part: textOrNullV1(row.instrumento_id),
        partName: partNameV1(row, names),
        before: writtenMarkV1(row.antes),
        after: writtenMarkV1(row.depois),
      };
    });
    return [...typed, ...others.map(changeOf)].sort((a, b) => b.at.localeCompare(a.at));
  });
}
