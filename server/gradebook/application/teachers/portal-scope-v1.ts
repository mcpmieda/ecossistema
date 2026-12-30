import type { MarkConflictV1, PortalRefusalV1 } from '../../../../shared/teachers/portal-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { MINE_SQL_V1 } from './agenda-v1';
import type { PortalEntryV1, PortalPersonV1, PortalYearV1 } from './portal-v1';

/*
 * What every change of the teachers' portal stands on: the class's subject it is about, one of the
 * teacher's, and how it is refused.
 */
type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** Nothing of the request is saved, and the page says why. */
export class RefusedV1 extends Error {
  constructor(
    readonly reason: PortalRefusalV1,
    readonly at?: string,
  ) {
    super(reason);
  }
}
export const refuse = (reason: PortalRefusalV1): never => {
  throw new RefusedV1(reason);
};

/** The class's subject a change is about, one of the teacher's. */
export type SubjectV1 = { offerId: number; classId: number; subject: string; turno: string };
export type ScopeV1 = {
  entry: PortalEntryV1;
  person: PortalPersonV1;
  about: PortalYearV1;
  of: SubjectV1;
};

export async function subjectV1(
  tx: TxV1,
  { year, offers }: PortalEntryV1,
  id: string,
): Promise<SubjectV1> {
  const [row] = await tx.query<Row>(
    `SELECT m.turma_id,d.nome AS subject,t.turno FROM (${MINE_SQL_V1}) m JOIN gradebook.disciplina d ON d.id=m.disciplina_id
    JOIN gradebook.turma t ON t.id=m.turma_id WHERE m.id=$3`,
    [year, offers, Number(id)],
  );
  if (!row) return refuse('not-yours');
  return {
    offerId: Number(id),
    classId: Number(row.turma_id),
    subject: String(row.subject),
    turno: String(row.turno),
  };
}
/** Who last changed each grade that stayed; `places` says where in the history each one is. */
export async function withAuthorsV1<Now>(
  tx: TxV1,
  { entry, person, of }: ScopeV1,
  places: ReadonlyMap<string, Row>,
  conflicts: readonly Omit<MarkConflictV1<Now>, 'by'>[],
): Promise<MarkConflictV1<Now>[]> {
  const rows = await tx.query<Row>(
    `SELECT DISTINCT ON(m.aluno_id,m.trimestre,m.slot) m.aluno_id,m.trimestre,m.slot,m.nome,
      CASE WHEN m.por IN ($2::uuid,$3::uuid) THEN 'self' WHEN c.oid IS NOT NULL THEN 'teacher' ELSE 'office' END AS role,
      to_char(m.em AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"') AS at
    FROM gradebook.nota_mudanca m LEFT JOIN gradebook.professor_conta c ON c.oid=m.por
    WHERE m.oferta_id=$1 ORDER BY m.aluno_id,m.trimestre,m.slot,m.id DESC`,
    [of.offerId, person.oid, entry.oid],
  );
  const authors = new Map(
    rows.map((row) => [
      [row.trimestre, row.slot, row.aluno_id].join(' '),
      {
        name: String(row.nome),
        as: row.role as NonNullable<MarkConflictV1['by']>['as'],
        at: String(row.at),
      },
    ]),
  );
  return conflicts.map((conflict) => {
    const { trimestre, slot } = places.get(conflict.part)!;
    const by = authors.get([trimestre, slot, conflict.student].join(' '));
    return { ...conflict, by: by ?? null };
  });
}
