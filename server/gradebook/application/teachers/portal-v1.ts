import type {
  MoveV1,
  PartKindV1,
  PartV1,
  PortalClassV1,
  PortalLessonV1,
  PortalRecoveryV1,
  PortalStudentV1,
  PortalTermV1,
  TeachersPortalV1,
} from '../../../../shared/teachers/portal-v1';
import {
  assessmentLabelV1,
  assessmentNamesSchemaV1,
  type AssessmentNamesV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { officialSubjectV1 } from '../../../../shared/student-portal-contracts/official-subjects-v1';
import { schoolBellsDaysV1 } from '../../../../shared/student-portal-contracts/school-bells-v1';
import {
  schoolCalendarDaysV1,
  schoolDaysOffOfV1,
} from '../../../../shared/student-portal-contracts/school-calendar-v1';
import { readTermRangesV2 } from '../../../attendance/student-years-v2';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1, SCHOOL_YEAR_SQL_V1, schoolYearStartedSqlV1 } from '../school-year-v1';
import {
  ASSISTANT_COLUMNS_V1,
  assistantOfV1,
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
import {
  quantitativeMilliV1,
  type YearPointsV1,
} from '../../../../shared/gradebook-contracts/settings/year-points-v1';
import { YEAR_POINTS_SQL_V1, yearPointsOfV1 } from '../settings/year-points-v1';
import { arrivalsV1, departuresV1, elsewhereV1, moveKeyV1 } from './moves-v1';
import { classGridsV1 } from './sync-teachers-v1';

type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** Who is in the portal: a teacher, or the administration, which also types in a teacher's place
 * (`as`, the teacher's account). */
export type PortalPersonV1 = {
  readonly oid: string;
  readonly name: string;
  readonly admin: boolean;
  readonly as?: string;
};
/** The portal is not open to this person: closed for everybody, or without access to it. */
export class TeachersPortalClosedV1 extends Error {
  readonly status = 403;
}

export type PortalEntryV1 = { readonly year: number; readonly oid: string; readonly name: string };
/** Whose classes these are and of which year: the one in course or, before it begins, the next. */
export async function enterPortalV1(tx: TxV1, person: PortalPersonV1): Promise<PortalEntryV1> {
  const oid = (person.admin && person.as) || person.oid;
  const [row] = await tx.query<Row>(
    `SELECT c.nome,c.acesso::int AS access,p.portal_aberto::int AS open,
      (SELECT y.ano FROM gradebook.ano_letivo y WHERE y.notas_no_site
        ORDER BY (y.ano=${SCHOOL_YEAR_SQL_V1}) DESC NULLS LAST,y.ano DESC LIMIT 1) AS ano
    FROM gradebook.painel_professores p LEFT JOIN gradebook.professor_conta c ON c.oid=$1::uuid AND c.no_grupo`,
    [oid],
  );
  if (!person.admin && !(yesV1(row?.open) && yesV1(row?.access)))
    throw new TeachersPortalClosedV1();
  if (row?.ano == null) throw new TeachersPortalClosedV1();
  return { year: Number(row.ano), oid, name: textOrNullV1(row.nome ?? null) ?? person.name };
}

/** SQL: the subjects of an account in the year ($1 year, $2 account). */
export const MINE_SQL_V1 = `SELECT o.id,o.turma_id,o.disciplina_id FROM gradebook.oferta o
  JOIN gradebook.professor p ON p.id=o.professor_id JOIN gradebook.professor_smecel s ON s.codigo=p.smecel_codigo
  WHERE o.ano=$1 AND s.oid=$2::uuid`;

export type PortalYearV1 = {
  readonly today: string;
  readonly names: AssessmentNamesV1;
  readonly points: YearPointsV1;
  /** Otherwise each teacher says what the assessments are worth. */
  readonly assessmentsBySchool: boolean;
  readonly terms: readonly PortalTermV1[];
  readonly recovery: PortalRecoveryV1;
};
/**
 * The trimesters of the year, and which one takes grades today: the first from the first school day
 * on, and each of the others from its own day in the school's calendar or, without one marked, from
 * the day after the one before it closed. One closed closes those before it. The final recovery begins
 * as the last one closes.
 */
export async function portalYearV1(tx: TxV1, year: number): Promise<PortalYearV1> {
  const [row] = await tx.query<Row>(
    `SELECT ${YEAR_POINTS_SQL_V1}::text AS points,y.avaliacoes_da_escola::int AS by_school,y.nomes_avaliacoes::text AS names,
      to_char(${SCHOOL_TODAY_SQL_V1},'YYYY-MM-DD') AS today,(${schoolYearStartedSqlV1('$1')})::int AS started,
      (SELECT json_agg(to_char(p.fecha_em,'YYYY-MM-DD') ORDER BY t) FROM generate_series(1,4) t
        LEFT JOIN gradebook.prazo_lancamento p ON p.ano=y.ano AND p.trimestre=t)::text AS closings
    FROM gradebook.ano_letivo y WHERE y.ano=$1`,
    [year],
  );
  const today = String(row!.today);
  const days = JSON.parse(String(row!.closings)) as (string | null)[];
  const closings = days.slice(0, 3);
  const recoveryClosesOn = days[3] ?? null;
  const isOver = (day: string | null) => day !== null && day < today;
  const ranges = await readTermRangesV2(tx, year);
  const terms: PortalTermV1[] = [];
  for (const [index, closesOn] of closings.entries()) {
    const range = ranges[index] ?? null;
    const before = terms.at(-1);
    let begun = yesV1(row!.started);
    if (before && range) begun = range.from <= today;
    else if (before) begun = isOver(before.closesOn);
    let state: PortalTermV1['state'] = begun ? 'open' : 'ahead';
    if (closings.slice(index).some(isOver)) state = 'closed';
    terms.push({
      id: termOfV1(index + 1),
      from: range?.from ?? null,
      to: range?.to ?? null,
      closesOn,
      state,
    });
  }
  let recovery: PortalRecoveryV1['state'] = 'ahead';
  if (terms.at(-1)!.state === 'closed') recovery = isOver(recoveryClosesOn) ? 'closed' : 'open';
  return {
    today,
    names: assessmentNamesSchemaV1.parse(JSON.parse(String(row!.names))),
    points: yearPointsOfV1(row!.points),
    assessmentsBySchool: yesV1(row!.by_school),
    terms,
    recovery: { closesOn: recoveryClosesOn, state: recovery },
  };
}

const KINDS: Readonly<Record<number, PartKindV1>> = { 1: 'primeira', 2: 'segunda', 3: 'paralela' };
/** SQL: what `partOfV1` reads of an assessment (`i`). */
export const PART_COLUMNS_V1 = `i.id,i.trimestre,i.slot,i.maximo,i.descricao,
  to_char(i.inicio,'YYYY-MM-DD') AS inicio,to_char(i.fim,'YYYY-MM-DD') AS fim`;
/** The parallel test takes the place of the two assessments, so it is worth what they are. */
export function partOfV1(row: Row, { names, points }: PortalYearV1): PartV1 {
  const slot = Number(row.slot);
  const term = termOfV1(row.trimestre);
  const own = row.maximo === null ? null : Number(row.maximo) / 1000;
  return {
    id: String(row.id),
    term,
    kind: KINDS[slot] ?? 'atividade',
    name: assessmentLabelV1(slot, term, names, textOrNullV1(row.descricao)),
    max: slot === 3 ? quantitativeMilliV1(points.terms[term - 1]!) / 1000 : own,
    from: textOrNullV1(row.inicio),
    to: textOrNullV1(row.fim),
  };
}
const markOf = (value: unknown) => (value === null ? 'NF' : Number(value) / 1000);
const SEXES: Readonly<Record<string, 'F' | 'M'>> = { F: 'F', M: 'M' };

async function classesV1(
  tx: TxV1,
  entry: PortalEntryV1,
  about: PortalYearV1,
): Promise<PortalClassV1[]> {
  const mine = [entry.year, entry.oid];
  const offers = await tx.query<Row>(
    `SELECT m.id,m.turma_id,t.codigo,t.turno,t.sala,d.nome AS subject,p.lugares::text AS seats
    FROM (${MINE_SQL_V1}) m JOIN gradebook.turma t ON t.id=m.turma_id JOIN gradebook.disciplina d ON d.id=m.disciplina_id
    LEFT JOIN gradebook.mapa_sala p ON p.turma_id=t.id ORDER BY t.codigo,d.nome`,
    mine,
  );
  const parts = await tx.query<Row>(
    `SELECT i.oferta_id,${PART_COLUMNS_V1} FROM (${MINE_SQL_V1}) m JOIN gradebook.instrumento i ON i.oferta_id=m.id
    ORDER BY i.trimestre,i.slot`,
    mine,
  );
  const marks = await tx.query<Row>(
    `SELECT i.oferta_id,n.instrumento_id,n.aluno_id,n.valor FROM (${MINE_SQL_V1}) m
    JOIN gradebook.instrumento i ON i.oferta_id=m.id JOIN gradebook.nota n ON n.instrumento_id=i.id`,
    mine,
  );
  const students = await tx.query<Row>(
    `SELECT v.turma_id,v.numero,a.id,a.nome,upper(left(f.profile_json->>'sex',1)) AS sex
    FROM (SELECT DISTINCT turma_id FROM (${MINE_SQL_V1}) m) c
    JOIN gradebook.vinculo v ON v.turma_id=c.turma_id AND ${IN_CLASSROOM_SQL_V1} JOIN gradebook.aluno a ON a.id=v.aluno_id
    LEFT JOIN gradebook.student_report_profile_v1 p ON p.academic_year=a.ano AND p.student_uid=a.student_uid
    LEFT JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id
    LEFT JOIN attendance.student_report_profile_v2 f ON f.academic_year=a.ano AND f.enrollment_hash=o.enrollment_hash
    ORDER BY v.numero`,
    mine,
  );
  const [arrivals, departures, elsewhere] = [
    await arrivalsV1(tx, entry),
    await departuresV1(tx, entry, about),
    await elsewhereV1(tx, entry),
  ];
  const typed = new Map<string, Record<string, number | 'NF'>>();
  for (const { oferta_id, instrumento_id, aluno_id, valor } of marks) {
    const key = moveKeyV1(oferta_id, aluno_id);
    if (!typed.has(key)) typed.set(key, {});
    typed.get(key)![String(instrumento_id)] = markOf(valor);
  }
  const studentOf = (offer: unknown, row: Row, move?: MoveV1): PortalStudentV1 => {
    const key = moveKeyV1(offer, row.id);
    const other = elsewhere.get(key);
    return {
      id: String(row.id),
      number: Number(row.numero),
      name: String(row.nome),
      sex: SEXES[String(row.sex)] ?? null,
      marks: typed.get(key) ?? {},
      ...(move && { move }),
      ...(other && { elsewhere: other }),
    };
  };
  return offers.map((offer) => ({
    id: String(offer.id),
    classId: String(offer.turma_id),
    code: String(offer.codigo),
    subject: String(offer.subject),
    shift: shiftOfV1(offer.turno),
    room: offer.sala === null ? null : Number(offer.sala),
    parts: parts.filter((part) => part.oferta_id === offer.id).map((part) => partOfV1(part, about)),
    students: [
      ...students
        .filter((student) => student.turma_id === offer.turma_id)
        .map((row) => studentOf(offer.id, row, arrivals.get(moveKeyV1(offer.id, row.id)))),
      // Who left comes after the class.
      ...departures
        .filter(({ row }) => row.oferta_id === offer.id)
        .map(({ row, move }) => studentOf(offer.id, row, move)),
    ],
    seats: offer.seats === null ? [] : (JSON.parse(String(offer.seats)) as PortalClassV1['seats']),
  }));
}

/** The lessons of the week in which the class has the subject. */
export async function lessonsV1(
  tx: TxV1,
  year: number,
  classes: readonly Pick<PortalClassV1, 'id' | 'classId' | 'subject' | 'shift'>[],
): Promise<PortalLessonV1[]> {
  const grids = new Map((await classGridsV1(tx, year)).map((grid) => [grid.classId, grid]));
  return classes.flatMap(({ id, classId, subject, shift }) =>
    (grids.get(Number(classId))?.lessons ?? [])
      .filter((lesson) => officialSubjectV1(lesson.subject) === subject)
      .map(({ weekday, slot }) => ({ weekday, shift, lesson: slot, id })),
  );
}

export async function readTeachersPortalV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
): Promise<TeachersPortalV1> {
  // The Painel shows when each teacher was last here; every few minutes is enough.
  await database.executeNative(
    `UPDATE gradebook.professor_conta SET visto_em=now() WHERE oid=$1::uuid AND no_grupo
      AND (visto_em IS NULL OR visto_em<now()-interval '5 minutes')`,
    [person.oid],
  );
  return database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    const entry = await enterPortalV1(tx, person);
    const { year, oid, name } = entry;
    const about = await portalYearV1(tx, year);
    const classes = await classesV1(tx, entry, about);
    const mine = new Set(classes.map(({ classId, subject }) => `${classId} ${subject}`));
    const [school] = await tx.query<Row>(
      `SELECT ${ASSISTANT_COLUMNS_V1},(SELECT bells_json::text FROM student_portal.school_bells_v1 WHERE academic_year=$1) AS bells,
        (SELECT days_json::text FROM student_portal.school_calendar_v1 WHERE academic_year=$1) AS calendar,
        (SELECT lembretes::text FROM gradebook.professor_conta WHERE oid=$2::uuid) AS reminders
      FROM gradebook.painel_professores`,
      [year, oid],
    );
    return {
      year,
      today: about.today,
      teacher: { oid, name },
      points: about.points,
      assessmentsBySchool: about.assessmentsBySchool,
      terms: about.terms,
      recovery: about.recovery,
      classes,
      lessons: await lessonsV1(tx, year, classes),
      bells:
        school?.bells == null ? null : schoolBellsDaysV1.parse(JSON.parse(String(school.bells))),
      daysOff:
        school?.calendar == null
          ? []
          : schoolDaysOffOfV1(schoolCalendarDaysV1.parse(JSON.parse(String(school.calendar)))).map(
              ({ date, note }) => ({ day: date, text: note ?? null }),
            ),
      releases: (await releasesV1(tx, year)).filter(({ classId, subject }) =>
        mine.has(`${classId} ${subject}`),
      ),
      resources: await resourcesV1(tx),
      bookings: await bookingsV1(tx, year, `date_trunc('week',${SCHOOL_TODAY_SQL_V1})::date`),
      notices: await noticesV1(tx),
      reminders: JSON.parse(String(school?.reminders ?? '[]')) as TeachersPortalV1['reminders'],
      assistant: assistantOfV1(school),
    };
  });
}
