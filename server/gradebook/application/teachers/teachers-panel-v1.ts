import type {
  ReleaseV1,
  TeachersPanelChangeV1,
  TeachersPanelV1,
} from '../../../../shared/teachers/panel-v1';
import type { SpeakerV1 } from '../../../../shared/teachers/robot-voice-v1';
import { assessmentLabelV1 } from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { quantitativeMilliV1 } from '../../../../shared/gradebook-contracts/settings/year-points-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import type { AssistantModelV1 } from '../../../../shared/teachers/assistant-v1';
import type { TeacherAccountV1 } from '../../../platform/groups/teachers-group-v1';
import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import {
  ASSISTANT_COLUMNS_V1,
  assistantOfV1,
  EARS_NAMES_V1,
  WAY_NAMES_V1,
  bookingsV1,
  IN_CLASSROOM_SQL_V1,
  noticesV1,
  releasesV1,
  resourcesV1,
  shiftOfV1,
  termOfV1,
  textOrNullV1,
  yesV1,
} from './agenda-v1';
import { ROBOT_VOICE_COLUMNS_V1 } from './aloud-v1';
import { freeWeeksV1, triedEarsV1 } from './asked-v1';
import { paidSqlV1 } from './asks-v1';
import { recordClassChangesV1, type ActorV1 } from './class-changes-v1';
import { chooseGodparentsV1, godparentsV1 } from './godparents-v1';
import { solveCasesV1 } from './improve-v1';
import { PORTAL_SINCE_SQL_V1, portalYearV1 } from './portal-v1';
import { offersOfGridV1, type ClassGridV1 } from './school-grid-v1';
import { saveSecondAssessmentV1 } from './second-assessment-v1';
import {
  classGridsV1,
  dropOffersV1,
  planOffersV1,
  syncAccountsV1,
  syncSmecelTeachersV1,
  unusedOffersV1,
  writeOffersV1,
} from './sync-teachers-v1';

type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** What was asked no longer fits what the school has: another person changed it, or there are grades. */
export class TeachersPanelRefusalV1 extends Error {
  constructor(readonly status: 404 | 409) {
    super('teachers-panel-refused');
  }
}
const all = (tx: TxV1, sql: string, parameters: (string | number)[] = []) =>
  tx.query<Row>(sql, parameters);
/** Something was there to change. */
async function must(tx: TxV1, sql: string, parameters: (string | number | null)[]): Promise<void> {
  const { changes } = await tx.executeNative(sql, parameters);
  if (changes === 0) throw new TeachersPanelRefusalV1(409);
}

type YearV1 = { fromPortal: boolean; locked: boolean };
async function yearV1(tx: TxV1, year: number): Promise<YearV1> {
  const [row] = await all(
    tx,
    `SELECT y.notas_no_site::int AS from_portal,(EXISTS(SELECT 1 FROM gradebook.importacao m WHERE m.ano=y.ano AND m.tipo=2)
      OR EXISTS(SELECT 1 FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id
        JOIN gradebook.nota n ON n.instrumento_id=i.id WHERE o.ano=y.ano))::int AS locked
    FROM gradebook.ano_letivo y WHERE y.ano=$1`,
    [year],
  );
  if (!row) throw new TeachersPanelRefusalV1(404);
  return {
    fromPortal: yesV1(row.from_portal),
    // The years of before the Smecel list have their grades where they always had.
    locked: !isReportYearV1(year) || yesV1(row.locked),
  };
}

/** Who teaches what: as the Smecel has it. */
async function teachingV1(tx: TxV1, grids: readonly ClassGridV1[]) {
  const offers = new Map(
    grids.map((grid) => [
      grid.classId,
      offersOfGridV1(grid).map(({ subject, codes }) => ({ subject, teachers: codes })),
    ]),
  );
  const used = new Set([...offers.values()].flat().flatMap(({ teachers }) => teachers));
  const smecel = await all(tx, 'SELECT codigo,nome,oid::text FROM gradebook.professor_smecel');
  return {
    offers,
    smecel: smecel
      .map((row) => ({
        code: String(row.codigo),
        name: String(row.nome),
        oid: textOrNullV1(row.oid),
      }))
      .filter(({ code }) => used.has(code)),
  };
}

async function readPanelV1(tx: TxV1, year: number): Promise<TeachersPanelV1> {
  const { fromPortal, locked } = await yearV1(tx, year);
  const about = await portalYearV1(tx, year);
  const grids = await classGridsV1(tx, year);
  const { offers, smecel } = await teachingV1(tx, grids);
  const godparents = await godparentsV1(tx, year, grids);
  const [settings] = await all(
    tx,
    `SELECT portal_aberto::int AS open,anos_anteriores::int AS past,${ASSISTANT_COLUMNS_V1},assistente_modelo,assistente_ensino,
      pedidos_por_dia,gasto_por_mes,${paidSqlV1()}::text AS paid,${ROBOT_VOICE_COLUMNS_V1} FROM gradebook.painel_professores`,
  );
  const years = await all(
    tx,
    `SELECT y.ano,to_char(${PORTAL_SINCE_SQL_V1},'YYYY-MM-DD') AS since FROM gradebook.ano_letivo y ORDER BY y.ano DESC`,
  );
  const teachers = await all(
    tx,
    `SELECT oid::text,nome,email,acesso::int AS access,to_char(visto_em AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"') AS seen
    FROM gradebook.professor_conta WHERE no_grupo ORDER BY nome`,
  );
  const classes = await all(
    tx,
    'SELECT id,codigo,turno,sala FROM gradebook.turma WHERE ano=$1 ORDER BY codigo',
    [year],
  );
  // Only of a trimester already being graded: before it everything is blank.
  const missing = fromPortal
    ? await all(
        tx,
        `WITH part AS MATERIALIZED (SELECT o.id AS oferta_id,o.turma_id,o.disciplina_id,i.id,i.trimestre,i.slot
          FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id WHERE o.ano=$1),
        started AS MATERIALIZED (SELECT DISTINCT part.trimestre FROM part
          JOIN gradebook.nota n ON n.instrumento_id=part.id AND n.valor IS NOT NULL),
        brought AS MATERIALIZED (SELECT oferta_id,aluno_id,trimestre,slot FROM gradebook.nota_trazida_v1)
        SELECT part.turma_id,d.nome AS subject,part.trimestre,count(*)::int AS many
        FROM started JOIN part USING (trimestre) JOIN gradebook.disciplina d ON d.id=part.disciplina_id
        JOIN gradebook.vinculo v ON v.turma_id=part.turma_id AND ${IN_CLASSROOM_SQL_V1}
        LEFT JOIN gradebook.nota n ON n.instrumento_id=part.id AND n.aluno_id=v.aluno_id
        WHERE part.slot IN (1,2) AND n.instrumento_id IS NULL
          AND NOT EXISTS(SELECT 1 FROM brought b WHERE b.oferta_id=part.oferta_id AND b.aluno_id=v.aluno_id
            AND b.trimestre=part.trimestre AND b.slot=part.slot)
        GROUP BY part.turma_id,d.nome,part.trimestre`,
        [year],
      )
    : [];
  const used = await all(
    tx,
    // What went to Claude is counted where it was paid, also with nothing kept of it. Whoever has something kept
    // of the months before is there too, to be looked at; and whoever left the group still has a name.
    `SELECT u.oid::text,(SELECT c.nome FROM gradebook.professor_conta c WHERE c.oid=u.oid) AS name,
      sum(free)::int AS free,sum(claude)::int AS claude,sum(nobody)::int AS nobody,${paidSqlV1('AND paid.oid=u.oid')}::text AS paid FROM (
      SELECT oid,0 AS free,pedidos AS claude,0 AS nobody FROM gradebook.assistente_uso
      WHERE dia>=date_trunc('month',${SCHOOL_TODAY_SQL_V1})
      UNION ALL SELECT oid,(isnow AND entendeu='portal')::int,0,(isnow AND entendeu='ninguem')::int FROM (
        SELECT oid,entendeu,em>=date_trunc('month',${SCHOOL_TODAY_SQL_V1})::timestamp AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}' AS isnow
        FROM gradebook.assistente_pedido) kept
    ) u GROUP BY u.oid ORDER BY sum(free+claude+nobody) DESC,u.oid`,
  );
  return {
    year,
    open: yesV1(settings?.open),
    pastYears: yesV1(settings?.past),
    portalYears: years.map((row) => ({ year: Number(row.ano), since: String(row.since) })),
    source: fromPortal ? 'portal' : 'planilhas',
    sourceLocked: locked,
    teachers: teachers.map((row) => ({
      oid: String(row.oid),
      name: String(row.nome),
      email: textOrNullV1(row.email) ?? '',
      access: yesV1(row.access),
      lastSeen: textOrNullV1(row.seen),
    })),
    smecel,
    classes: classes.map((row) => ({
      id: String(row.id),
      code: String(row.codigo),
      shift: shiftOfV1(row.turno),
      room: row.sala === null ? null : Number(row.sala),
      offers: offers.get(Number(row.id)) ?? [],
      godparents: (godparents.get(Number(row.id)) ?? []).map(({ oid }) => oid),
    })),
    terms: about.terms.map(({ id, closesOn, state }) => {
      const points = about.points.terms[id - 1]!;
      return {
        id,
        closesOn,
        begun: state !== 'ahead',
        total: points.maximumMilli / 1000,
        activities: points.qualitativeMilli / 1000,
        first: points.firstAssessmentMilli / 1000,
        second: (quantitativeMilliV1(points) - points.firstAssessmentMilli) / 1000,
        secondName: assessmentLabelV1(2, id, about.names, null),
      };
    }),
    recoveryClosesOn: about.recovery.closesOn,
    assessmentsBySchool: about.assessmentsBySchool,
    missing: missing.map((row) => ({
      classId: String(row.turma_id),
      subject: String(row.subject),
      term: termOfV1(row.trimestre),
      count: Number(row.many),
    })),
    releases: await releasesV1(tx, year),
    resources: await resourcesV1(tx),
    bookings: await bookingsV1(tx, year, SCHOOL_TODAY_SQL_V1),
    notices: await noticesV1(tx),
    assistant: {
      ...assistantOfV1(settings),
      speaker: settings!.speaker as SpeakerV1,
      letters: Number(settings!.letters),
      model: settings!.assistente_modelo as AssistantModelV1,
      lessons: String(settings!.assistente_ensino),
      perDay: Number(settings?.pedidos_por_dia),
      monthLimit: Number(settings?.gasto_por_mes),
      tried: await triedEarsV1(tx),
      weeks: await freeWeeksV1(tx),
      spent: Number(settings!.paid) / 1_000_000,
      used: used.map((row) => ({
        oid: String(row.oid),
        name: textOrNullV1(row.name),
        free: Number(row.free),
        claude: Number(row.claude),
        nobody: Number(row.nobody),
        spent: Number(row.paid) / 1_000_000,
      })),
    },
  };
}

/** Where the grades of the year come from. Only before the first one. */
async function changeSourceV1(tx: TxV1, year: number, portal: boolean): Promise<void> {
  const now = await yearV1(tx, year);
  if (now.locked) throw new TeachersPanelRefusalV1(409);
  if (now.fromPortal === portal) return;
  // The importer creates its own subjects, by the teacher's name: those of the portal would stay twice.
  if (!portal) await dropOffersV1(tx, await unusedOffersV1(tx, year));
  await tx.executeNative(
    'UPDATE gradebook.ano_letivo SET notas_no_site=$2::integer::boolean WHERE ano=$1',
    [year, Number(portal)],
  );
  await recordResetWriteV1(tx, year, 'academic-policy', { changed: true });
}

/** The last day of a trimester or, after them, of the final recovery: after the one before and before the
 * one that follows. */
async function changeTermV1(
  tx: TxV1,
  year: number,
  { term, closesOn }: Extract<TeachersPanelChangeV1, { operation: 'term' }>,
): Promise<void> {
  if (closesOn === null) {
    await tx.executeNative('DELETE FROM gradebook.prazo_lancamento WHERE ano=$1 AND trimestre=$2', [
      year,
      term,
    ]);
    return;
  }
  await must(
    tx,
    `INSERT INTO gradebook.prazo_lancamento(ano,trimestre,fecha_em)
    SELECT $1::smallint,$2::smallint,$3::date WHERE extract(year FROM $3::date) BETWEEN $1 AND $1::integer+1
      AND NOT EXISTS(SELECT 1 FROM gradebook.prazo_lancamento o WHERE o.ano=$1
        AND CASE WHEN o.trimestre<$2 THEN o.fecha_em>=$3::date WHEN o.trimestre>$2 THEN o.fecha_em<=$3::date ELSE false END)
    ON CONFLICT(ano,trimestre) DO UPDATE SET fecha_em=EXCLUDED.fecha_em`,
    [year, term, closesOn],
  );
}

/** SQL: the subject of a class ($1 year, $2 class, $3 subject), in a year of the portal: nothing is typed
 * in one of workbooks. */
const OFFER = `SELECT o.id FROM gradebook.oferta o JOIN gradebook.disciplina d ON d.id=o.disciplina_id
  JOIN gradebook.ano_letivo y ON y.ano=o.ano AND y.notas_no_site WHERE o.ano=$1 AND o.turma_id=$2 AND d.nome=$3`;
const ASSISTANT = {
  on: 'assistente',
  grades: 'assistente_notas',
  bookings: 'assistente_reservas',
  voice: 'assistente_voz',
  keeps: 'assistente_registro',
  way: 'assistente_caminho',
  ears: 'assistente_ouvinte',
  model: 'assistente_modelo',
  perDay: 'pedidos_por_dia',
  monthLimit: 'gasto_por_mes',
} as const;
/** What is chosen by another name in the database. */
const NAMES: Readonly<Record<string, string>> = { ...EARS_NAMES_V1, ...WAY_NAMES_V1 };
/** And how it sounds, which is the same in the year of test. */
const ROBOT_VOICE = { speaker: 'voz', pace: 'ritmo', brief: 'curta' } as const;
/** Each one of them that was asked to change. */
async function changeAssistantV1(
  tx: TxV1,
  change: Extract<TeachersPanelChangeV1, { operation: 'assistant' }>,
): Promise<void> {
  for (const [table, columns] of [
    ['gradebook.painel_professores', ASSISTANT],
    ['robo_voz.ajuste', ROBOT_VOICE],
  ] as const)
    for (const [key, column] of Object.entries(columns)) {
      const asked = change[key as keyof typeof ASSISTANT | keyof typeof ROBOT_VOICE];
      if (asked === undefined) continue;
      const value = key === 'ears' || key === 'way' ? NAMES[asked as string]! : asked;
      const cast = { boolean: '::integer::boolean', number: '::integer', string: '' }[
        typeof value as 'boolean' | 'number' | 'string'
      ];
      await must(tx, `UPDATE ${table} SET ${column}=$1${cast}`, [
        typeof value === 'string' ? value : Number(value),
      ]);
    }
}

/** Opens a closed trimester again for the subject of a class, until a day, or closes it: null. */
async function releaseV1(
  tx: TxV1,
  year: number,
  {
    classId,
    subject,
    term,
    until,
  }: Pick<ReleaseV1, 'classId' | 'subject' | 'term'> & { until: string | null },
  actor: ActorV1,
): Promise<void> {
  const [offer] = await tx.query<Row>(OFFER, [year, Number(classId), subject]);
  if (!offer) throw new TeachersPanelRefusalV1(409);
  const at = [Number(offer.id), term];
  const [was] = await tx.query<Row>(
    `SELECT to_char(ate,'YYYY-MM-DD') AS until FROM gradebook.prazo_liberado WHERE oferta_id=$1 AND trimestre=$2`,
    at,
  );
  if (until)
    await must(
      tx,
      `INSERT INTO gradebook.prazo_liberado(oferta_id,trimestre,ate,por) VALUES($1,$2,$3::date,$4::uuid)
      ON CONFLICT(oferta_id,trimestre) DO UPDATE SET ate=EXCLUDED.ate,por=EXCLUDED.por`,
      [...at, until, actor.oid],
    );
  else
    await must(tx, 'DELETE FROM gradebook.prazo_liberado WHERE oferta_id=$1 AND trimestre=$2', at);
  await recordClassChangesV1(tx, actor, [
    {
      classId: Number(classId),
      offerId: Number(offer.id),
      term,
      kind: 'prazo',
      before: was ? { ate: String(was.until) } : null,
      after: until ? { ate: until } : null,
    },
  ]);
}
async function moveRoomV1(
  tx: TxV1,
  year: number,
  { classId, room }: Extract<TeachersPanelChangeV1, { operation: 'room' }>,
  actor: ActorV1,
): Promise<void> {
  const [was] = await tx.query<Row>('SELECT sala FROM gradebook.turma WHERE ano=$1 AND id=$2', [
    year,
    Number(classId),
  ]);
  await must(tx, 'UPDATE gradebook.turma SET sala=$3::smallint WHERE ano=$1 AND id=$2', [
    year,
    Number(classId),
    room,
  ]);
  await recordClassChangesV1(tx, actor, [
    {
      classId: Number(classId),
      kind: 'sala',
      before: was?.sala == null ? null : { sala: Number(was.sala) },
      after: { sala: room },
    },
  ]);
}

/** Only teachers of the class are its godparents, and only in place of the ones that whoever asks was looking at. */
async function changeGodparentsV1(...chosen: Parameters<typeof chooseGodparentsV1>): Promise<void> {
  if (!(await chooseGodparentsV1(...chosen))) throw new TeachersPanelRefusalV1(409);
}

async function applyV1(
  tx: TxV1,
  year: number,
  change: TeachersPanelChangeV1,
  actor: ActorV1,
): Promise<void> {
  switch (change.operation) {
    case 'open':
      return must(
        tx,
        'UPDATE gradebook.painel_professores SET portal_aberto=$1::integer::boolean',
        [Number(change.open)],
      );
    case 'access':
      return must(
        tx,
        'UPDATE gradebook.professor_conta SET acesso=$2::integer::boolean WHERE oid=$1::uuid AND no_grupo',
        [change.oid, Number(change.access)],
      );
    case 'past-years':
      return must(
        tx,
        'UPDATE gradebook.painel_professores SET anos_anteriores=$1::integer::boolean',
        [Number(change.on)],
      );
    case 'since':
      return must(
        tx,
        `UPDATE gradebook.ano_letivo SET portal_desde=$2::date
        WHERE ano=$1 AND extract(year FROM $2::date) BETWEEN ano-1 AND ano`,
        [change.year, change.since],
      );
    case 'link':
      return must(
        tx,
        `UPDATE gradebook.professor_smecel SET oid=$2::uuid WHERE codigo=$1
          AND ($2::uuid IS NULL OR EXISTS(SELECT 1 FROM gradebook.professor_conta WHERE oid=$2::uuid AND no_grupo))`,
        [change.code, change.oid],
      );
    case 'room':
      return moveRoomV1(tx, year, change, actor);
    case 'godparents':
      return changeGodparentsV1(tx, year, change, actor);
    case 'source':
      return changeSourceV1(tx, year, change.source === 'portal');
    case 'term':
      return changeTermV1(tx, year, change);
    case 'release':
      return releaseV1(tx, year, change, actor);
    case 'unrelease':
      return releaseV1(tx, year, { ...change, until: null }, actor);
    case 'second-assessment':
      if (
        !(await yearV1(tx, year)).fromPortal ||
        !(await saveSecondAssessmentV1(tx, year, change, actor))
      )
        throw new TeachersPanelRefusalV1(409);
      return;
    case 'resource':
      return must(tx, 'UPDATE gradebook.recurso SET ativo=$2::integer::boolean WHERE id=$1', [
        change.id,
        Number(change.active),
      ]);
    case 'unbook':
      return must(tx, 'DELETE FROM gradebook.reserva WHERE id=$1::uuid', [change.id]);
    case 'notice':
      return must(
        tx,
        'INSERT INTO gradebook.aviso_professor(texto,ate,por) VALUES($1,$2::date,$3::uuid)',
        [change.text, change.until, actor.oid],
      );
    case 'unnotice':
      return must(tx, 'DELETE FROM gradebook.aviso_professor WHERE id=$1::uuid', [change.id]);
    case 'lessons':
      return must(
        tx,
        'UPDATE gradebook.painel_professores SET assistente_ensino=$2 WHERE assistente_ensino IN ($1,$2)',
        [change.before, change.lessons],
      );
    case 'solved':
      return solveCasesV1(tx, change);
    case 'assistant':
      return changeAssistantV1(tx, change);
  }
}

/** Under the year's lock, as every write of the gradebook. */
const locked = <T>(
  database: GradebookPostgresTransactionalPortV1,
  year: number,
  work: (tx: TxV1) => Promise<T>,
) =>
  database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL READ COMMITTED', []);
    await lockResetWriterV1(tx, year);
    return work(tx);
  });

/**
 * Brings the accounts of the group and the teachers of the Smecel up to date and, in a year of the
 * portal, gives the classes the subjects of their week they still do not have: only then does it wait
 * for the year's lock.
 */
export async function bringTeachersV1(
  database: GradebookPostgresTransactionalPortV1,
  year: number,
  staff: readonly TeacherAccountV1[] | null = null,
): Promise<void> {
  const behind = await database.transaction(async (tx) => {
    const { fromPortal } = await yearV1(tx, year);
    await syncAccountsV1(tx, staff);
    const grids = await classGridsV1(tx, year);
    await syncSmecelTeachersV1(tx, grids);
    return fromPortal && (await planOffersV1(tx, year, grids)).changed;
  });
  if (behind) await locked(database, year, (tx) => writeOffersV1(tx, year));
}

/** The Painel dos Professores of a year. */
export async function openTeachersPanelV1(
  database: GradebookPostgresTransactionalPortV1,
  year: number,
  staff: readonly TeacherAccountV1[] | null,
): Promise<TeachersPanelV1> {
  await bringTeachersV1(database, year, staff);
  return database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    return readPanelV1(tx, year);
  });
}

export function changeTeachersPanelV1(
  database: GradebookPostgresTransactionalPortV1,
  year: number,
  change: TeachersPanelChangeV1,
  actor: ActorV1,
): Promise<TeachersPanelV1> {
  return locked(database, year, async (tx) => {
    await yearV1(tx, year);
    await applyV1(tx, year, change, actor);
    // The portal in place of the workbooks brings the subjects of the Smecel.
    if (change.operation === 'source' && change.source === 'portal') await writeOffersV1(tx, year);
    return readPanelV1(tx, year);
  });
}
