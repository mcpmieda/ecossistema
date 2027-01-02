import type {
  NoticeV1,
  PeriodIdV1,
  ReleaseV1,
  ResourceV1,
  ShiftV1,
  TermIdV1,
} from '../../../../shared/teachers/panel-v1';
import type { AssistantEarsV1, AssistantWayV1 } from '../../../../shared/teachers/assistant-v1';
import type { PortalBookingV1 } from '../../../../shared/teachers/portal-v1';
import { PACES_V1 } from '../../../../shared/teachers/robot-voice-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';

/*
 * What the Painel dos Professores of the Centro and the teachers' own portal read the same way.
 */
type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** The BN database answers booleans as 1/0. */
export const yesV1 = (value: unknown) => value === true || value === 1;
export const textOrNullV1 = (value: unknown) => (value === null ? null : String(value as string));
export const shiftOfV1 = (turno: unknown): ShiftV1 => (String(turno).startsWith('M') ? 'M' : 'T');
export const termOfV1 = (value: unknown) => Number(value) as TermIdV1;
/** The activities have ten places in a trimester (`instrumento.slot`). */
export const ACTIVITY_SLOTS_V1 = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
/** SQL: a student (`v`) who is in the classroom. */
export const IN_CLASSROOM_SQL_V1 = '(v.situacao IS NULL OR v.situacao IN (1,2,7))';
/** SQL: what the teacher has in the year of the page ($1 `PortalEntryV1.year`, $2 its `offers`). */
export const MINE_SQL_V1 = `SELECT o.id,o.turma_id,o.disciplina_id FROM gradebook.oferta o
  WHERE o.ano=$1 AND o.id IN (SELECT value::integer FROM jsonb_array_elements_text($2::text::jsonb))`;
/** Everybody with a line in the classes, who left them too: what changes in one shows in their pages. */
export async function everybodyOfV1(tx: TxV1, classIds: readonly number[]): Promise<number[]> {
  const rows = await tx.query<Row>(
    `SELECT DISTINCT aluno_id FROM gradebook.vinculo
    WHERE turma_id IN (SELECT value::integer FROM jsonb_array_elements_text($1::text::jsonb))`,
    [JSON.stringify(classIds)],
  );
  return rows.map((row) => Number(row.aluno_id));
}

export async function resourcesV1(tx: TxV1): Promise<ResourceV1[]> {
  const rows = await tx.query<Row>(
    'SELECT id,nome,tipo,ativo::int AS active FROM gradebook.recurso ORDER BY id',
    [],
  );
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.nome),
    kind: row.tipo === 'sala' ? 'sala' : 'projetor',
    active: yesV1(row.active),
  }));
}
/** Every booking of the year from a day on (SQL), with the name of who made it. */
export async function bookingsV1(
  tx: TxV1,
  year: number,
  since: string,
): Promise<PortalBookingV1[]> {
  const rows = await tx.query<Row>(
    `SELECT r.id::text,r.recurso,to_char(r.dia,'YYYY-MM-DD') AS day,r.turno,r.aula,r.turma_id,r.oid::text,c.nome,t.codigo
    FROM gradebook.reserva r JOIN gradebook.turma t ON t.id=r.turma_id JOIN gradebook.professor_conta c ON c.oid=r.oid
    WHERE t.ano=$1 AND r.dia>=${since} ORDER BY r.dia,r.turno,r.aula`,
    [year],
  );
  return rows.map((row) => ({
    id: String(row.id),
    resource: String(row.recurso),
    day: String(row.day),
    shift: shiftOfV1(row.turno),
    lesson: Number(row.aula),
    classId: String(row.turma_id),
    oid: String(row.oid),
    teacher: String(row.nome),
    code: String(row.codigo),
  }));
}
export async function noticesV1(tx: TxV1): Promise<NoticeV1[]> {
  const rows = await tx.query<Row>(
    `SELECT id::text,texto,to_char(ate,'YYYY-MM-DD') AS until FROM gradebook.aviso_professor
    WHERE ate>=${SCHOOL_TODAY_SQL_V1} ORDER BY em`,
    [],
  );
  return rows.map((row) => ({
    id: String(row.id),
    text: String(row.texto),
    until: String(row.until),
  }));
}
export async function releasesV1(tx: TxV1, year: number): Promise<ReleaseV1[]> {
  const rows = await tx.query<Row>(
    `SELECT o.turma_id,d.nome AS subject,l.trimestre,to_char(l.ate,'YYYY-MM-DD') AS until FROM gradebook.prazo_liberado l
    JOIN gradebook.oferta o ON o.id=l.oferta_id JOIN gradebook.disciplina d ON d.id=o.disciplina_id
    WHERE o.ano=$1 AND l.ate>=${SCHOOL_TODAY_SQL_V1} ORDER BY l.ate`,
    [year],
  );
  return rows.map((row) => ({
    classId: String(row.turma_id),
    subject: String(row.subject),
    term: Number(row.trimestre) as PeriodIdV1,
    until: String(row.until),
  }));
}
/** Who writes down what is said to the robot, as the database calls them. */
export const EARS_NAMES_V1 = { browser: 'navegador', cloudflare: 'cloudflare' } as const;
export const earsOfV1 = (value: unknown): AssistantEarsV1 =>
  value === EARS_NAMES_V1.cloudflare ? 'cloudflare' : 'browser';
/** And who understands it. */
export const WAY_NAMES_V1 = { both: 'gratis-ia', claude: 'so-ia' } as const;
const wayOfV1 = (value: unknown): AssistantWayV1 =>
  value === WAY_NAMES_V1.both ? 'both' : 'claude';
/** The same, for a page that is open already. */
export async function readWayV1(
  database: GradebookPostgresTransactionalPortV1,
): Promise<AssistantWayV1> {
  const [row] = await database.transaction((tx) =>
    tx.query<Row>('SELECT assistente_caminho AS way FROM gradebook.painel_professores', []),
  );
  return wayOfV1(row?.way);
}
/** What the assistant may do, as the Painel dos Professores says. */
export const ASSISTANT_COLUMNS_V1 = `assistente::int AS "on",assistente_notas::int AS grades,
  assistente_reservas::int AS bookings,assistente_voz::int AS voice,assistente_registro::int AS keeps,assistente_ouvinte AS ears,assistente_caminho AS way,
  (SELECT ritmo FROM robo_voz.ajuste) AS pace,(SELECT curta::int FROM robo_voz.ajuste) AS brief`;
export const assistantOfV1 = (row: Row | undefined) => ({
  on: yesV1(row?.on),
  grades: yesV1(row?.grades),
  bookings: yesV1(row?.bookings),
  voice: yesV1(row?.voice),
  keeps: yesV1(row?.keeps),
  way: wayOfV1(row?.way),
  ears: earsOfV1(row?.ears),
  pace: PACES_V1.find((pace) => pace === Number(row?.pace)) ?? 100,
  brief: yesV1(row?.brief),
});
