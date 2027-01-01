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
  schoolSaturdaysOfV1,
} from '../../../../shared/student-portal-contracts/school-calendar-v1';
import { readTermRangesV2 } from '../../../attendance/student-years-v2';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1, schoolYearStartedSqlV1 } from '../school-year-v1';
import {
  ASSISTANT_COLUMNS_V1,
  assistantOfV1,
  bookingsV1,
  IN_CLASSROOM_SQL_V1,
  MINE_SQL_V1,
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
import { asksV1 } from './asks-v1';
import { godparentsV1 } from './godparents-v1';
import { arrivalsV1, departuresV1, elsewhereV1, moveKeyV1 } from './moves-v1';
import { refuse } from './portal-scope-v1';
import { offersOfGridV1, type ClassGridV1 } from './school-grid-v1';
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
  /** The year asked for, when it is not the one the portal opens on by itself. */
  readonly year?: number;
};
/** The portal is not open to this person: closed for everybody, or without access to it. With the one of the
 * test year open to them (BN-DEC-187), how far behind its day is. */
export class TeachersPortalClosedV1 extends Error {
  readonly status = 403;
  constructor(readonly testWeeks: number | null = null) {
    super('teachers-portal-closed');
  }
}

/** SQL: the day from which the portal opens on a year (`y`): 2 January, unless the school says another. */
export const PORTAL_SINCE_SQL_V1 = 'COALESCE(y.portal_desde,make_date(y.ano,1,2))';
/** A year and the ids of what a teacher has in it; of one of workbooks, `typed` is off and they are in
 * the grid (`taughtInV1`). */
type YearTaughtV1 = {
  readonly year: number;
  readonly typed: boolean;
  readonly offers: readonly number[];
};
export type PortalEntryV1 = {
  readonly year: number;
  readonly oid: string;
  readonly name: string;
  /** What the teacher has in the year, as `MINE_SQL_V1` takes it. */
  readonly offers: string;
  /** The years the portal has come to and the teacher may see, the newest first. */
  readonly come: readonly YearTaughtV1[];
};

/** What a teacher has in a year. In one of workbooks, whose teachers are names of theirs, it is what the
 * Smecel's grid says. */
async function taughtInV1(
  tx: TxV1,
  { year, typed, offers }: YearTaughtV1,
  oid: string,
): Promise<readonly number[]> {
  if (typed) return offers;
  const codes = await tx.query<Row>(
    'SELECT codigo FROM gradebook.professor_smecel WHERE oid=$1::uuid',
    [oid],
  );
  if (!codes.length) return [];
  const own = new Set(codes.map((row) => String(row.codigo)));
  const mine = new Set(
    (await classGridsV1(tx, year)).flatMap((grid) =>
      offersOfGridV1(grid)
        .filter((offer) => offer.codes.some((code) => own.has(code)))
        .map(({ subject }) => `${grid.classId} ${subject}`),
    ),
  );
  const rows = await tx.query<Row>(
    `SELECT o.id,o.turma_id,d.nome AS subject FROM gradebook.oferta o
    JOIN gradebook.disciplina d ON d.id=o.disciplina_id WHERE o.ano=$1`,
    [year],
  );
  return rows
    .filter((row) => mine.has(`${Number(row.turma_id)} ${String(row.subject)}`))
    .map((row) => Number(row.id));
}

/** The first of these years in which the teacher has something or, without any, the first. */
async function firstTaughtV1(
  tx: TxV1,
  years: readonly YearTaughtV1[],
  oid: string,
): Promise<Pick<PortalEntryV1, 'year' | 'offers'>> {
  const [first] = years;
  if (!first) throw new TeachersPortalClosedV1();
  for (const one of years) {
    const offers = await taughtInV1(tx, one, oid);
    if (offers.length) return { year: one.year, offers: JSON.stringify(offers) };
  }
  return { year: first.year, offers: '[]' };
}

/** Refuses whoever the portal is not open to: a teacher without the access, or with it closed for everybody. */
export async function mustBeOpenV1(
  tx: TxV1,
  { admin }: PortalPersonV1,
  oid: string,
  row: Row | undefined,
): Promise<void> {
  if (admin || (yesV1(row?.open) && yesV1(row?.access))) return;
  const [test] = await tx.query<{ semanas: number }>(
    'SELECT semanas FROM ano_teste.estado WHERE ano_teste.aberto_v1($1::uuid)',
    [oid],
  );
  throw new TeachersPortalClosedV1(test?.semanas);
}

/**
 * Whose classes these are and of which year: the one of the class it is about (`offer`), the one asked
 * for or, without either, the newest the portal has come to. A teacher with no class in that one yet
 * goes on with the year before. The administration also sees a year still to come.
 */
export async function enterPortalV1(
  tx: TxV1,
  person: PortalPersonV1,
  offer?: number,
): Promise<PortalEntryV1> {
  const oid = (person.admin && person.as) || person.oid;
  const [row] = await tx.query<Row>(
    `SELECT c.nome,c.acesso::int AS access,p.portal_aberto::int AS open,p.anos_anteriores::int AS past,
      (SELECT o.ano FROM gradebook.oferta o WHERE o.id=$2::integer) AS of_offer,
      (SELECT COALESCE(json_agg(json_build_object('year',y.ano,'typed',y.notas_no_site,
        'come',${PORTAL_SINCE_SQL_V1}<=${SCHOOL_TODAY_SQL_V1},
        'offers',(SELECT COALESCE(json_agg(o.id),'[]') FROM gradebook.oferta o JOIN gradebook.professor t ON t.id=o.professor_id
          JOIN gradebook.professor_smecel s ON s.codigo=t.smecel_codigo WHERE o.ano=y.ano AND s.oid=$1::uuid))
        ORDER BY y.ano DESC),'[]') FROM gradebook.ano_letivo y)::text AS years
    FROM gradebook.painel_professores p LEFT JOIN gradebook.professor_conta c ON c.oid=$1::uuid AND c.no_grupo`,
    [oid, offer ?? null],
  );
  await mustBeOpenV1(tx, person, oid, row);
  const all = JSON.parse(row!.years as string) as (YearTaughtV1 & { come: boolean })[];
  const reached = all.filter((one) => one.come);
  // Without the years before, only the newest in which the teacher has a class: a year just made does not hide it.
  const newest = yesV1(row!.past) || !reached.length ? null : await firstTaughtV1(tx, reached, oid);
  const come = newest ? reached.filter(({ year }) => year === newest.year) : reached;
  const asked = offer === undefined ? person.year : row!.of_offer;
  const found = (person.admin ? all : come).filter(({ year }) => year === asked);
  if (offer !== undefined && !found.length) refuse(asked === null ? 'not-yours' : 'closed');
  const years = found.length ? found : come;
  const isNewest = newest !== null && (found[0]?.year ?? newest.year) === newest.year;
  return {
    ...(isNewest ? newest : await firstTaughtV1(tx, years, oid)),
    oid,
    name: textOrNullV1(row!.nome ?? null) ?? person.name,
    come,
  };
}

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
 * the day after the one before it closed. One closed closes those before it, and without a last day it
 * closes with the year. The final recovery begins as the last one closes. A year of workbooks takes no
 * grade here.
 */
export async function portalYearV1(tx: TxV1, year: number): Promise<PortalYearV1> {
  const [row] = await tx.query<Row>(
    `SELECT ${YEAR_POINTS_SQL_V1}::text AS points,y.avaliacoes_da_escola::int AS by_school,y.nomes_avaliacoes::text AS names,
      y.notas_no_site::int AS typed,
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
  const isOver = (day: string | null) => !yesV1(row!.typed) || (day ?? `${year}-12-31`) < today;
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
/** As the school's register says it, which may not; of a `sex` read with `SEX_SQL_V1`. */
export const sexOfV1 = (sex: unknown) => SEXES[String(sex)] ?? null;
/** SQL: the sex of a student (`a`), and where it is. */
export const SEX_SQL_V1 = {
  column: `upper(left(f.profile_json->>'sex',1)) AS sex`,
  from: `LEFT JOIN gradebook.student_report_profile_v1 p ON p.academic_year=a.ano AND p.student_uid=a.student_uid
    LEFT JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id
    LEFT JOIN attendance.student_report_profile_v2 f ON f.academic_year=a.ano AND f.enrollment_hash=o.enrollment_hash`,
} as const;

async function classesV1(
  tx: TxV1,
  entry: PortalEntryV1,
  about: PortalYearV1,
  grids: readonly ClassGridV1[],
): Promise<PortalClassV1[]> {
  const mine = [entry.year, entry.offers];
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
    `SELECT v.turma_id,v.numero,a.id,a.nome,${SEX_SQL_V1.column}
    FROM (SELECT DISTINCT turma_id FROM (${MINE_SQL_V1}) m) c
    JOIN gradebook.vinculo v ON v.turma_id=c.turma_id AND ${IN_CLASSROOM_SQL_V1} JOIN gradebook.aluno a ON a.id=v.aluno_id
    ${SEX_SQL_V1.from}
    ORDER BY v.numero`,
    mine,
  );
  const [arrivals, departures, elsewhere] = [
    await arrivalsV1(tx, entry),
    await departuresV1(tx, entry, about),
    await elsewhereV1(tx, entry),
  ];
  const godparents = await godparentsV1(tx, entry.year, grids);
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
      sex: sexOfV1(row.sex),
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
    seats:
      offer.seats === null ? [] : (JSON.parse(offer.seats as string) as PortalClassV1['seats']),
    godparents: godparents.get(Number(offer.turma_id)) ?? [],
  }));
}

/** The lessons of the week in which the class has the subject. */
export function lessonsV1(
  grids: readonly Pick<ClassGridV1, 'classId' | 'lessons'>[],
  classes: readonly Pick<PortalClassV1, 'id' | 'classId' | 'subject' | 'shift'>[],
): PortalLessonV1[] {
  const gridOf = new Map(grids.map((grid) => [grid.classId, grid]));
  return classes.flatMap(({ id, classId, subject, shift }) =>
    (gridOf.get(Number(classId))?.lessons ?? [])
      .filter((lesson) => officialSubjectV1(lesson.subject) === subject)
      .map(({ weekday, slot }) => ({ weekday, shift, lesson: slot, id })),
  );
}

/** A grid a class had, until the day the next one was first read in the Smecel. */
type PastGridV1 = Pick<ClassGridV1, 'classId' | 'lessons'> & { readonly until: string };
/** The same as `lessonsV1` until each day one of the classes changed its grid, after the day of the first one that
 * was read (`since`); `past` is in the order of those days. */
function lessonsBeforeV1(
  grids: readonly ClassGridV1[],
  { since, past }: { since: string | null; past: readonly PastGridV1[] },
  classes: Parameters<typeof lessonsV1>[1],
): TeachersPortalV1['lessonsBefore'] {
  const mine = new Set(classes.map(({ classId }) => Number(classId)));
  const changes = past.filter(({ classId }) => mine.has(classId)).map(({ until }) => until);
  const before = [...new Set(changes)].map((until) => {
    const held = grids.map(
      (grid) => past.find((one) => one.classId === grid.classId && one.until >= until) ?? grid,
    );
    return { until, lessons: lessonsV1(held, classes) };
  });
  return since ? [{ until: since, lessons: null }, ...before] : before;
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
    const grids = await classGridsV1(tx, year);
    const classes = await classesV1(tx, entry, about, grids);
    const taught: number[] = [];
    for (const one of entry.come)
      if ((await taughtInV1(tx, one, oid)).length) taught.push(one.year);
    const mine = new Set(classes.map(({ classId, subject }) => `${classId} ${subject}`));
    const [school] = await tx.query<
      Row & Record<'bells' | 'calendar' | 'reminders' | 'since' | 'past', string | null>
    >(
      // The files are the school's also in the test year, and the Centro turns them on for both: see testYearSqlV1.
      `SELECT ${ASSISTANT_COLUMNS_V1},(SELECT nuvem::int FROM "gradebook".painel_professores) AS cloud,(SELECT bells_json::text FROM student_portal.school_bells_v1 WHERE academic_year=$1) AS bells,
        (SELECT days_json::text FROM student_portal.school_calendar_v1 WHERE academic_year=$1) AS calendar,
        (SELECT lembretes::text FROM gradebook.professor_conta WHERE oid=$2::uuid) AS reminders,
        (SELECT (min(observed_at) AT TIME ZONE 'America/Bahia')::date::text FROM attendance.schedule_version_v2
          WHERE academic_year=$1 AND (observed_at AT TIME ZONE 'America/Bahia')::date<=$3::date) AS since,
        (SELECT json_agg(json_build_object('classId',class_id,'until',until,'lessons',lessons_json) ORDER BY until,received_at)::text
          FROM (SELECT class_id,lessons_json,received_at,(lead(observed_at) OVER (PARTITION BY class_id ORDER BY received_at)
              AT TIME ZONE 'America/Bahia')::date AS until
            FROM attendance.schedule_version_v2 WHERE academic_year=$1) version WHERE until<=$3::date) AS past
      FROM gradebook.painel_professores`,
      // The teacher's own notes are not for whoever is in their place. What was read after today is of the test year,
      // whose today is some weeks behind: until then the grids of now are the ones it has.
      [year, oid === person.oid ? oid : null, about.today],
    );
    const calendar = schoolCalendarDaysV1.parse(JSON.parse(school?.calendar ?? '[]'));
    return {
      year,
      years: [...new Set([year, ...taught])].sort((a, b) => b - a),
      current: taught[0] ?? year,
      today: about.today,
      teacher: { oid, name },
      points: about.points,
      assessmentsBySchool: about.assessmentsBySchool,
      terms: about.terms,
      recovery: about.recovery,
      classes,
      lessons: lessonsV1(grids, classes),
      lessonsBefore: lessonsBeforeV1(
        grids,
        {
          since: school?.since ?? null,
          past: JSON.parse(school?.past ?? '[]') as PastGridV1[],
        },
        classes,
      ),
      bells: school?.bells == null ? null : schoolBellsDaysV1.parse(JSON.parse(school.bells)),
      daysOff: schoolDaysOffOfV1(calendar).map(({ date, kind, note }) => ({
        day: date,
        kind,
        text: note ?? null,
      })),
      saturdays: schoolSaturdaysOfV1(calendar),
      releases: (await releasesV1(tx, year)).filter(({ classId, subject }) =>
        mine.has(`${classId} ${subject}`),
      ),
      resources: await resourcesV1(tx),
      bookings: await bookingsV1(tx, year, `date_trunc('week',${SCHOOL_TODAY_SQL_V1})::date`),
      notices: await noticesV1(tx),
      reminders: JSON.parse(school?.reminders ?? '[]') as TeachersPortalV1['reminders'],
      assistant: assistantOfV1(school),
      // The administration looks at it before it is on.
      cloud: yesV1(school?.cloud) || person.admin,
      ...(yesV1(school?.on) && { asks: (await asksV1(tx, person.oid)).leftAfter(0) }),
    };
  });
}
