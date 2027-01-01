import type { PeriodIdV1 } from '../../../../shared/teachers/panel-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';

/** Whoever is signed in. */
export type ActorV1 = { readonly oid: string; readonly name: string };
/** As `turma_mudanca` keeps what changed besides the grades, each kind with its own facts: the points
 * in thousandths and the days as 'AAAA-MM-DD'. */
export type ClassFactsV1 = {
  atividade: {
    nome: string | null;
    valor: number | null;
    inicio: string | null;
    fim: string | null;
  };
  avaliacoes: { primeira: number | null; segunda: number | null };
  /** Until when a trimester is open again. */
  prazo: { ate: string };
  /** A student who left has no more grade to be typed. */
  saida: { aluno: number };
  /** Who sits where, as `mapa_sala`. */
  mapa: readonly (string | null)[];
  sala: { sala: number };
  /** The godparents, by their names. */
  padrinho: { nomes: readonly string[] };
};
type ChangeV1 = {
  [Kind in keyof ClassFactsV1]: {
    readonly classId: number;
    /** Without a subject, it is of the whole class. */
    readonly offerId?: number;
    readonly term?: PeriodIdV1;
    /** Which activity. */
    readonly part?: number;
    readonly student?: number;
    readonly kind: Kind;
    /** Null for what did not exist, and for what was taken away. */
    readonly before: ClassFactsV1[Kind] | null;
    readonly after: ClassFactsV1[Kind] | null;
  };
}[keyof ClassFactsV1];

/** Writes in the history of the classes what somebody changed in them. What is as it was is no change. */
export async function recordClassChangesV1(
  tx: GradebookPostgresTransactionV1,
  { oid, name }: ActorV1,
  changes: readonly ChangeV1[],
): Promise<void> {
  await tx.executeNative(
    `INSERT INTO gradebook.turma_mudanca(turma_id,oferta_id,trimestre,instrumento_id,aluno_id,tipo,antes,depois,por,nome)
    SELECT x."classId",x."offerId",x.term,x.part,x.student,x.kind,x.before,x.after,$2::uuid,$3
    FROM jsonb_to_recordset($1::text::jsonb) AS x("classId" integer,"offerId" integer,term smallint,part integer,
      student integer,kind text,before jsonb,after jsonb)
    WHERE x.before IS DISTINCT FROM x.after`,
    [JSON.stringify(changes), oid, name],
  );
}
