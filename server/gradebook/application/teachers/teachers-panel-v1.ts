import type {
  SchoolClassV1,
  TeachersPanelChangeV1,
  TeachersPanelV1,
  TermIdV1,
} from '../../../../shared/teachers/panel-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import { normalizeStudentNameV1 } from '../../../../shared/student-identity/reconciliation-normalization-v1';
import type { TeacherAccountV1 } from '../../../platform/groups/teachers-group-v1';
import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { offersOfGridV1 } from './school-grid-v1';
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
/** The BN database answers booleans as 1/0. */
const yes = (value: unknown) => value === true || value === 1;
const textOrNull = (value: unknown) => (value === null ? null : String(value));
const all = (tx: TxV1, sql: string, parameters: (string | number)[] = []) =>
  tx.query<Row>(sql, parameters);
/** Something was there to change. */
async function must(tx: TxV1, sql: string, parameters: (string | number | null)[]): Promise<void> {
  const { changes } = await tx.executeNative(sql, parameters);
  if (changes === 0) throw new TeachersPanelRefusalV1(409);
}

/** SQL: a student (`v`) who is in the classroom. */
const IN_CLASSROOM = '(v.situacao IS NULL OR v.situacao IN (1,2,7))';
/** SQL: a trimester of the year already has a grade. */
const TERM_HAS_GRADES = (year: string, term: string) => `EXISTS(SELECT 1 FROM gradebook.oferta g
  JOIN gradebook.instrumento gi ON gi.oferta_id=g.id AND gi.trimestre=${term}
  JOIN gradebook.nota gn ON gn.instrumento_id=gi.id AND gn.valor IS NOT NULL WHERE g.ano=${year})`;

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
  // The years of before the Smecel list never had their grades in the portal.
  const report = isReportYearV1(year);
  return { fromPortal: report && yes(row.from_portal), locked: !report || yes(row.locked) };
}

/** Who teaches what: as the Smecel has it or, in a year of workbooks, as they had it. */
async function teachingV1(tx: TxV1, year: number, fromPortal: boolean) {
  const offers = new Map<number, SchoolClassV1['offers']>();
  if (fromPortal) {
    for (const grid of await classGridsV1(tx, year))
      offers.set(
        grid.classId,
        offersOfGridV1(grid).map(({ subject, codes }) => ({ subject, teachers: codes })),
      );
    const smecel = await all(tx, 'SELECT codigo,nome,oid::text FROM gradebook.professor_smecel');
    const used = new Set([...offers.values()].flat().flatMap(({ teachers }) => teachers));
    return {
      offers,
      smecel: smecel
        .map((row) => ({
          code: String(row.codigo),
          name: String(row.nome),
          oid: textOrNull(row.oid),
        }))
        .filter(({ code }) => used.has(code)),
    };
  }
  const rows = await all(
    tx,
    `SELECT o.turma_id,d.nome AS subject,p.id AS code FROM gradebook.oferta o
    JOIN gradebook.disciplina d ON d.id=o.disciplina_id JOIN gradebook.professor p ON p.id=o.professor_id WHERE o.ano=$1`,
    [year],
  );
  for (const row of rows) {
    const id = Number(row.turma_id);
    const offer = { subject: String(row.subject), teachers: [String(row.code)] };
    offers.set(id, [...(offers.get(id) ?? []), offer]);
  }
  const accounts = await all(tx, 'SELECT oid::text,nome FROM gradebook.professor_conta');
  const byName = new Map(
    accounts.map((row) => [normalizeStudentNameV1(String(row.nome)), String(row.oid)]),
  );
  const names = await all(tx, 'SELECT id,nome FROM gradebook.professor WHERE ano=$1', [year]);
  return {
    offers,
    smecel: names.map((row) => ({
      code: String(row.id),
      name: String(row.nome),
      oid: byName.get(normalizeStudentNameV1(String(row.nome))) ?? null,
    })),
  };
}

async function readPanelV1(tx: TxV1, year: number): Promise<TeachersPanelV1> {
  const { fromPortal, locked } = await yearV1(tx, year);
  const { offers, smecel } = await teachingV1(tx, year, fromPortal);
  const [settings] = await all(
    tx,
    `SELECT portal_aberto::int AS open,assistente::int AS "on",assistente_notas::int AS grades,
      assistente_reservas::int AS bookings,assistente_voz::int AS voice,pedidos_por_dia,gasto_por_mes
    FROM gradebook.painel_professores`,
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
  const terms = await all(
    tx,
    `SELECT t AS trimestre,to_char(p.fecha_em,'YYYY-MM-DD') AS closes,
      y.trimestre_total[t] AS total,y.trimestre_qualitativo[t] AS activities,y.trimestre_avaliacao1[t] AS first
    FROM gradebook.ano_letivo y CROSS JOIN generate_series(1,3) t
    LEFT JOIN gradebook.prazo_lancamento p ON p.ano=y.ano AND p.trimestre=t WHERE y.ano=$1 ORDER BY t`,
    [year],
  );
  // Only of a trimester already being graded: before it everything is blank.
  const missing = fromPortal
    ? await all(
        tx,
        `SELECT o.turma_id,d.nome AS subject,i.trimestre,count(*)::int AS many
        FROM gradebook.oferta o JOIN gradebook.disciplina d ON d.id=o.disciplina_id
        JOIN gradebook.instrumento i ON i.oferta_id=o.id AND i.slot IN (1,2)
        JOIN gradebook.vinculo v ON v.turma_id=o.turma_id AND ${IN_CLASSROOM}
        LEFT JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.aluno_id=v.aluno_id
        WHERE o.ano=$1 AND n.instrumento_id IS NULL AND ${TERM_HAS_GRADES('$1', 'i.trimestre')}
        GROUP BY o.turma_id,d.nome,i.trimestre`,
        [year],
      )
    : [];
  const releases = await all(
    tx,
    `SELECT o.turma_id,d.nome AS subject,l.trimestre,to_char(l.ate,'YYYY-MM-DD') AS until FROM gradebook.prazo_liberado l
    JOIN gradebook.oferta o ON o.id=l.oferta_id JOIN gradebook.disciplina d ON d.id=o.disciplina_id
    WHERE o.ano=$1 AND l.ate>=${SCHOOL_TODAY_SQL_V1} ORDER BY l.ate`,
    [year],
  );
  const resources = await all(
    tx,
    'SELECT id,nome,tipo,ativo::int AS active FROM gradebook.recurso ORDER BY id',
  );
  const bookings = await all(
    tx,
    `SELECT r.id::text,r.recurso,to_char(r.dia,'YYYY-MM-DD') AS day,r.turno,r.aula,r.turma_id,r.oid::text
    FROM gradebook.reserva r JOIN gradebook.turma t ON t.id=r.turma_id
    WHERE t.ano=$1 AND r.dia>=${SCHOOL_TODAY_SQL_V1} ORDER BY r.dia,r.turno,r.aula`,
    [year],
  );
  const notices = await all(
    tx,
    `SELECT id::text,texto,to_char(ate,'YYYY-MM-DD') AS until FROM gradebook.aviso_professor
    WHERE ate>=${SCHOOL_TODAY_SQL_V1} ORDER BY em`,
  );
  const shiftOf = (turno: unknown) => (String(turno).startsWith('M') ? 'M' : 'T');
  const termOf = (value: unknown) => Number(value) as TermIdV1;
  return {
    year,
    open: yes(settings?.open),
    source: fromPortal ? 'portal' : 'planilhas',
    sourceLocked: locked,
    teachers: teachers.map((row) => ({
      oid: String(row.oid),
      name: String(row.nome),
      email: textOrNull(row.email) ?? '',
      access: yes(row.access),
      lastSeen: textOrNull(row.seen),
    })),
    smecel,
    classes: classes.map((row) => ({
      id: String(row.id),
      code: String(row.codigo),
      shift: shiftOf(row.turno),
      room: row.sala === null ? null : Number(row.sala),
      offers: offers.get(Number(row.id)) ?? [],
    })),
    terms: terms.map((row) => {
      const [total, activities, first] = [row.total, row.activities, row.first].map(
        (milli) => Number(milli) / 1000,
      ) as [number, number, number];
      return {
        id: termOf(row.trimestre),
        closesOn: textOrNull(row.closes),
        total,
        activities,
        first,
        second: (Number(row.total) - Number(row.activities) - Number(row.first)) / 1000,
      };
    }),
    missing: missing.map((row) => ({
      classId: String(row.turma_id),
      subject: String(row.subject),
      term: termOf(row.trimestre),
      count: Number(row.many),
    })),
    releases: releases.map((row) => ({
      classId: String(row.turma_id),
      subject: String(row.subject),
      term: termOf(row.trimestre),
      until: String(row.until),
    })),
    resources: resources.map((row) => ({
      id: String(row.id),
      name: String(row.nome),
      kind: row.tipo === 'sala' ? 'sala' : 'projetor',
      active: yes(row.active),
    })),
    bookings: bookings.map((row) => ({
      id: String(row.id),
      resource: String(row.recurso),
      day: String(row.day),
      shift: shiftOf(row.turno),
      lesson: Number(row.aula),
      classId: String(row.turma_id),
      oid: String(row.oid),
    })),
    notices: notices.map((row) => ({
      id: String(row.id),
      text: String(row.texto),
      until: String(row.until),
    })),
    assistant: {
      on: yes(settings?.on),
      grades: yes(settings?.grades),
      bookings: yes(settings?.bookings),
      voice: yes(settings?.voice),
      perDay: Number(settings?.pedidos_por_dia),
      monthLimit: Number(settings?.gasto_por_mes),
      // The portal does not ask Claude yet.
      spent: 0,
      used: [],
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

/** The last day of a trimester: after the one before and before the one that follows. */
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

/** SQL: the subject of a class of the year ($1 year, $2 class, $3 subject). */
const OFFER = `SELECT o.id FROM gradebook.oferta o JOIN gradebook.disciplina d ON d.id=o.disciplina_id
  WHERE o.ano=$1 AND o.turma_id=$2 AND d.nome=$3`;
const ASSISTANT = {
  on: 'assistente',
  grades: 'assistente_notas',
  bookings: 'assistente_reservas',
  voice: 'assistente_voz',
  perDay: 'pedidos_por_dia',
  monthLimit: 'gasto_por_mes',
} as const;

async function applyV1(
  tx: TxV1,
  year: number,
  change: TeachersPanelChangeV1,
  actor: string,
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
    case 'link':
      return must(
        tx,
        `UPDATE gradebook.professor_smecel SET oid=$2::uuid WHERE codigo=$1
          AND ($2::uuid IS NULL OR EXISTS(SELECT 1 FROM gradebook.professor_conta WHERE oid=$2::uuid AND no_grupo))`,
        [change.code, change.oid],
      );
    case 'room':
      return must(tx, 'UPDATE gradebook.turma SET sala=$3::smallint WHERE ano=$1 AND id=$2', [
        year,
        Number(change.classId),
        change.room,
      ]);
    case 'source':
      return changeSourceV1(tx, year, change.source === 'portal');
    case 'term':
      return changeTermV1(tx, year, change);
    case 'release':
      return must(
        tx,
        `INSERT INTO gradebook.prazo_liberado(oferta_id,trimestre,ate,por) SELECT id,$4::smallint,$5::date,$6::uuid FROM (${OFFER}) o
        ON CONFLICT(oferta_id,trimestre) DO UPDATE SET ate=EXCLUDED.ate,por=EXCLUDED.por`,
        [year, Number(change.classId), change.subject, change.term, change.until, actor],
      );
    case 'unrelease':
      return must(
        tx,
        `DELETE FROM gradebook.prazo_liberado WHERE trimestre=$4 AND oferta_id IN (${OFFER})`,
        [year, Number(change.classId), change.subject, change.term],
      );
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
        [change.text, change.until, actor],
      );
    case 'unnotice':
      return must(tx, 'DELETE FROM gradebook.aviso_professor WHERE id=$1::uuid', [change.id]);
    case 'assistant': {
      for (const [key, column] of Object.entries(ASSISTANT)) {
        const value = change[key as keyof typeof ASSISTANT];
        if (value === undefined) continue;
        const cast = typeof value === 'boolean' ? '::integer::boolean' : '::integer';
        await must(tx, `UPDATE gradebook.painel_professores SET ${column}=$1${cast}`, [
          Number(value),
        ]);
      }
    }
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
 * The Painel dos Professores of a year. Opening it brings the accounts of the group and the
 * teachers of the Smecel up to date and gives the classes the subjects they still do not have; only
 * then does it wait for the year's lock.
 */
export async function openTeachersPanelV1(
  database: GradebookPostgresTransactionalPortV1,
  year: number,
  staff: readonly TeacherAccountV1[] | null,
): Promise<TeachersPanelV1> {
  const behind = await database.transaction(async (tx) => {
    const { fromPortal } = await yearV1(tx, year);
    await syncAccountsV1(tx, staff);
    if (!fromPortal) return false;
    const grids = await classGridsV1(tx, year);
    await syncSmecelTeachersV1(tx, grids);
    return (await planOffersV1(tx, year, grids)).changed;
  });
  if (behind) await locked(database, year, (tx) => writeOffersV1(tx, year));
  return database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    return readPanelV1(tx, year);
  });
}

export function changeTeachersPanelV1(
  database: GradebookPostgresTransactionalPortV1,
  year: number,
  change: TeachersPanelChangeV1,
  actor: string,
): Promise<TeachersPanelV1> {
  return locked(database, year, async (tx) => {
    await yearV1(tx, year);
    await applyV1(tx, year, change, actor);
    // The portal in place of the workbooks brings the subjects of the Smecel.
    if (change.operation === 'source' && change.source === 'portal') await writeOffersV1(tx, year);
    return readPanelV1(tx, year);
  });
}
