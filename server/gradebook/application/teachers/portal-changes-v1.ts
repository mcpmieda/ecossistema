import { quantitativeMilliV1 } from '../../../../shared/gradebook-contracts/settings/year-points-v1';
import type {
  MarkChangeV1,
  PartV1,
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
} from '../../../../shared/teachers/portal-v1';
import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import {
  ACTIVITY_SLOTS_V1,
  everybodyOfV1,
  IN_CLASSROOM_SQL_V1,
  releasesV1,
  shiftOfV1,
  termOfV1,
  textOrNullV1,
} from './agenda-v1';
import { recordClassChangesV1 } from './class-changes-v1';
import { mustBeGodparentV1 } from './godparents-v1';
import { compareMarksV1, writeMarksV1 } from './marks-v1';
import { arrivalsV1, departuresV1 } from './moves-v1';
import { refuse, RefusedV1, subjectV1, withAuthorsV1, type ScopeV1 } from './portal-scope-v1';
import {
  enterPortalV1,
  lessonsV1,
  PART_COLUMNS_V1,
  partOfV1,
  portalYearV1,
  type PortalEntryV1,
  type PortalPersonV1,
} from './portal-v1';
import { saveRecoveriesV1 } from './recoveries-v1';
import { classGridsV1 } from './sync-teachers-v1';

type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;
type ChangeOf<Name extends TeachersPortalChangeV1['operation']> = Extract<
  TeachersPortalChangeV1,
  { operation: Name }
>;

/** Grades are typed in a trimester that began, until it closes or while the school has it open again
 * for the class. */
async function mustBeOpenV1(tx: TxV1, { entry, about, of }: ScopeV1, terms: Set<number>) {
  const waiting = about.terms.filter(({ id, state }) => terms.has(id) && state !== 'open');
  if (!waiting.length) return;
  if (waiting.some(({ state }) => state === 'ahead')) refuse('not-started');
  const released = (await releasesV1(tx, entry.year)).filter(
    ({ classId, subject }) => classId === String(of.classId) && subject === of.subject,
  );
  if (waiting.some(({ id }) => !released.some(({ term }) => term === id))) refuse('closed');
}
const partsV1 = (tx: TxV1, { of }: ScopeV1) =>
  tx.query<Row>(
    `SELECT ${PART_COLUMNS_V1} FROM gradebook.instrumento i WHERE i.oferta_id=$1 ORDER BY i.trimestre,i.slot`,
    [of.offerId],
  );
/** Who is in the class now. */
async function classroomV1(tx: TxV1, { of }: ScopeV1): Promise<number[]> {
  const rows = await tx.query<Row>(
    `SELECT v.aluno_id FROM gradebook.vinculo v WHERE v.turma_id=$1 AND ${IN_CLASSROOM_SQL_V1}`,
    [of.classId],
  );
  return rows.map((row) => Number(row.aluno_id));
}

type TypedTermsV1 = {
  /** Who went to another class only has the trimester of the change here. */
  readonly only?: number;
  /** The trimesters that had closed when somebody came from outside the school: the teacher still
   * types them, until the last one of the year closes. */
  readonly late: ReadonlySet<number>;
};
const NONE_LATE: ReadonlySet<number> = new Set();
/** For whom the teacher types in the class, and in which trimesters. */
async function typedTermsV1(tx: TxV1, scope: ScopeV1): Promise<Map<number, TypedTermsV1>> {
  const { entry, about, of } = scope;
  const found = new Map<number, TypedTermsV1>(
    (await classroomV1(tx, scope)).map((student) => [student, { late: NONE_LATE }]),
  );
  for (const [key, move] of await arrivalsV1(tx, entry)) {
    const [offer, student] = key.split(' ').map(Number) as [number, number];
    if (offer !== of.offerId || !found.has(student) || move.code !== null) continue;
    if (about.recovery.state !== 'ahead') continue;
    const closed = about.terms.filter(({ closesOn }) => closesOn !== null && closesOn < move.day);
    found.set(student, { late: new Set(closed.map(({ id }) => id)) });
  }
  for (const { row, move } of await departuresV1(tx, entry, about))
    if (Number(row.oferta_id) === of.offerId)
      found.set(Number(row.id), { only: move.term, late: NONE_LATE });
  return found;
}

/**
 * Saves the grades typed, each only over the one the teacher saw: one that somebody else changed
 * meanwhile stays, and goes back with what it is now.
 */
async function saveMarksV1(
  tx: TxV1,
  scope: ScopeV1,
  marks: readonly MarkChangeV1[],
): Promise<TeachersPortalAnswerV1> {
  const rows = new Map((await partsV1(tx, scope)).map((row) => [String(row.id), row]));
  const parts = new Map([...rows].map(([id, row]) => [id, partOfV1(row, scope.about)] as const));
  const students = await typedTermsV1(tx, scope);
  /** The trimesters that have to be open, but for who came from outside after they closed. */
  const open = new Set<number>();
  for (const { part, student, to } of marks) {
    const about = parts.get(part);
    const own = students.get(Number(student));
    if (!about || !own || (own.only !== undefined && own.only !== about.term))
      return refuse('not-yours');
    // An activity the school left ready without its points waits for the teacher to say them.
    if (typeof to === 'number' && (about.max === null || to > about.max)) refuse('over-maximum');
    if (!own.late.has(about.term)) open.add(about.term);
  }
  await mustBeOpenV1(tx, scope, open);
  const { changes, stayed } = await compareMarksV1(tx, marks);
  if (changes.length) await writeMarksV1(tx, scope.entry.year, scope.person, changes);
  return {
    state: 'saved',
    ...(stayed.length && { conflicts: await withAuthorsV1(tx, scope, rows, stayed) }),
  };
}
/** An activity as the history of the class keeps it. */
const activityOf = (row: Row) => ({
  nome: textOrNullV1(row.descricao),
  valor: row.maximo === null ? null : Number(row.maximo),
  inicio: textOrNullV1(row.inicio),
  fim: textOrNullV1(row.fim),
});
const placeOf = ({ of }: ScopeV1) => ({ classId: of.classId, offerId: of.offerId });
/** Creates an activity of the teacher or changes one. Together they never go over what the
 * activities of the trimester are worth. */
async function saveActivityV1(
  tx: TxV1,
  scope: ScopeV1,
  { part, term, name, max, from, to }: ChangeOf<'activity'>,
): Promise<void> {
  await mustBeOpenV1(tx, scope, new Set([term]));
  // One day alone is the whole period.
  const start = from ?? to;
  const end = to ?? from;
  const inYear = (day: string | null) => {
    const year = Number(day?.slice(0, 4));
    return year === scope.entry.year || year === scope.entry.year + 1;
  };
  if (!start || !end || start > end || !inYear(start) || !inYear(end)) return refuse('invalid');
  const activities = (await partsV1(tx, scope)).filter(
    (row) => Number(row.slot) > 10 && Number(row.trimestre) === term,
  );
  const own = activities.find((row) => String(row.id) === part);
  let id = Number(part);
  if (part !== null && !own) return refuse('not-yours');
  const milli = Math.round(max * 1000);
  const after = { nome: name, valor: milli, inicio: start, fim: end };
  const typed = JSON.stringify(after);
  // The very same again: it was made, and the answer was lost on the way.
  if (!own && activities.some((row) => JSON.stringify(activityOf(row)) === typed)) return;
  const others = activities
    .filter((row) => row !== own)
    .reduce((sum, row) => sum + Number(row.maximo ?? 0), 0);
  const worth = scope.about.points.terms[term - 1]!.qualitativeMilli / 1000;
  if (others + milli > Math.round(worth * 1000)) return refuse('over-balance');
  if (own) {
    const [highest] = await tx.query<Row>(
      'SELECT max(valor) AS highest FROM gradebook.nota WHERE instrumento_id=$1',
      [Number(own.id)],
    );
    if (Number(highest?.highest ?? 0) > milli) return refuse('over-maximum');
    await tx.executeNative(
      'UPDATE gradebook.instrumento SET descricao=$2,maximo=$3,inicio=$4::date,fim=$5::date WHERE id=$1',
      [Number(own.id), name, milli, start, end],
    );
  } else {
    const used = new Set(activities.map((row) => Number(row.slot)));
    const slot = ACTIVITY_SLOTS_V1.find((place) => !used.has(place));
    if (slot === undefined) return refuse('full');
    const { rows } = await tx.executeNative<{ id: number }>(
      `INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,descricao,maximo,inicio,fim)
      VALUES($1,$2,$3,$4,$5,$6::date,$7::date) RETURNING id`,
      [scope.of.offerId, term, slot, name, milli, start, end],
    );
    id = Number(rows[0]!.id);
  }
  await recordClassChangesV1(tx, scope.person, [
    {
      ...placeOf(scope),
      term,
      part: id,
      kind: 'atividade',
      before: own ? activityOf(own) : null,
      after,
    },
  ]);
}
/** What each of the two assessments is worth in the class, always as much as the school gives them
 * together, in a year it leaves that to the teachers. */
async function saveAssessmentsV1(
  tx: TxV1,
  scope: ScopeV1,
  { term, first }: ChangeOf<'assessments'>,
): Promise<void> {
  if (scope.about.assessmentsBySchool) refuse('by-school');
  await mustBeOpenV1(tx, scope, new Set([term]));
  const milli = Math.round(first * 1000);
  const second = quantitativeMilliV1(scope.about.points.terms[term - 1]!) - milli;
  if (second <= 0) refuse('invalid');
  const [above] = await tx.query<Row>(
    `SELECT n.aluno_id FROM gradebook.instrumento i JOIN gradebook.nota n ON n.instrumento_id=i.id
    WHERE i.oferta_id=$1 AND i.trimestre=$2 AND n.valor>CASE i.slot WHEN 1 THEN $3::integer WHEN 2 THEN $4::integer END LIMIT 1`,
    [scope.of.offerId, term, milli, second],
  );
  if (above) refuse('over-maximum');
  const were = await partsV1(tx, scope);
  const worthOf = (slot: number) =>
    Number(were.find((row) => row.trimestre === term && row.slot === slot)?.maximo ?? 0);
  await tx.executeNative(
    `UPDATE gradebook.instrumento SET maximo=CASE slot WHEN 1 THEN $3::integer ELSE $4::integer END
    WHERE oferta_id=$1 AND trimestre=$2 AND slot IN (1,2)`,
    [scope.of.offerId, term, milli, second],
  );
  await recordClassChangesV1(tx, scope.person, [
    {
      ...placeOf(scope),
      term,
      kind: 'avaliacoes',
      before: { primeira: worthOf(1), segunda: worthOf(2) },
      after: { primeira: milli, segunda: second },
    },
  ]);
}
async function dropActivityV1(
  tx: TxV1,
  scope: ScopeV1,
  { part }: ChangeOf<'drop-activity'>,
): Promise<TeachersPortalAnswerV1> {
  const own = (await partsV1(tx, scope)).find(
    (row) => String(row.id) === part && Number(row.slot) > 10,
  );
  if (!own) return refuse('not-yours');
  await mustBeOpenV1(tx, scope, new Set([Number(own.trimestre)]));
  const { changes } = await tx.executeNative(
    'DELETE FROM gradebook.instrumento i WHERE i.id=$1 AND NOT EXISTS(SELECT 1 FROM gradebook.nota n WHERE n.instrumento_id=i.id)',
    [Number(part)],
  );
  if (changes === 0) return refuse('has-grades');
  await recordClassChangesV1(tx, scope.person, [
    {
      ...placeOf(scope),
      term: termOfV1(own.trimestre),
      part: Number(part),
      kind: 'atividade',
      before: activityOf(own),
      after: null,
    },
  ]);
  return partsAfterV1(tx, [scope]);
}
/** The same thing in the class and in the teacher's others it was asked for too: in all of them, or in
 * none. */
async function inClassesV1(
  tx: TxV1,
  scope: ScopeV1,
  also: readonly string[],
  save: (scope: ScopeV1) => Promise<void>,
): Promise<TeachersPortalAnswerV1> {
  const scopes = [scope];
  for (const id of new Set(also))
    if (id !== String(scope.of.offerId))
      scopes.push({ ...scope, of: await subjectV1(tx, scope.entry, id) });
  for (const one of scopes)
    await save(one).catch((cause: unknown) => {
      if (cause instanceof RefusedV1 && scopes.length > 1)
        throw new RefusedV1(cause.reason, String(one.of.offerId));
      throw cause;
    });
  return partsAfterV1(tx, scopes);
}
/** What each class has a grade in now. Its families see it. */
async function partsAfterV1(tx: TxV1, scopes: readonly ScopeV1[]): Promise<TeachersPortalAnswerV1> {
  const parts: Record<string, readonly PartV1[]> = {};
  for (const scope of scopes) {
    const rows = await partsV1(tx, scope);
    parts[scope.of.offerId] = rows.map((row) => partOfV1(row, scope.about));
  }
  const studentIds = await everybodyOfV1(
    tx,
    scopes.map(({ of }) => of.classId),
  );
  if (studentIds.length)
    await recordResetWriteV1(tx, scopes[0]!.entry.year, 'marks', { changed: true, studentIds });
  return { state: 'saved', parts };
}

/** Whether a student who went to another class may still have a grade to come from this one. */
const isLeavingV1 = async (tx: TxV1, { entry, about, of }: ScopeV1, student: string) =>
  (await departuresV1(tx, entry, about)).some(
    ({ row }) => Number(row.oferta_id) === of.offerId && String(row.id) === student,
  );
/** The teacher of the class a student left has nothing more to type for them. */
async function settleV1(
  tx: TxV1,
  scope: ScopeV1,
  { student }: ChangeOf<'settle'>,
): Promise<TeachersPortalAnswerV1> {
  const { person, of } = scope;
  if (!(await isLeavingV1(tx, scope, student))) return refuse('not-yours');
  const { changes } = await tx.executeNative(
    'INSERT INTO gradebook.mudanca_encerrada(oferta_id,aluno_id,por) VALUES($1,$2,$3::uuid) ON CONFLICT DO NOTHING',
    [of.offerId, Number(student), person.oid],
  );
  if (changes)
    await recordClassChangesV1(tx, person, [
      {
        ...placeOf(scope),
        student: Number(student),
        kind: 'saida',
        before: null,
        after: { aluno: Number(student) },
      },
    ]);
  return { state: 'saved' };
}

/** They have some after all: back to the list, while the trimester of the change takes grades. */
async function unsettleV1(
  tx: TxV1,
  scope: ScopeV1,
  { student }: ChangeOf<'unsettle'>,
): Promise<TeachersPortalAnswerV1> {
  const { changes } = await tx.executeNative(
    'DELETE FROM gradebook.mudanca_encerrada WHERE oferta_id=$1 AND aluno_id=$2',
    [scope.of.offerId, Number(student)],
  );
  if (!changes) return refuse('not-yours');
  if (!(await isLeavingV1(tx, scope, student))) return refuse('closed');
  await recordClassChangesV1(tx, scope.person, [
    {
      ...placeOf(scope),
      student: Number(student),
      kind: 'saida',
      before: { aluno: Number(student) },
      after: null,
    },
  ]);
  return { state: 'saved' };
}

/** shortcut: the last godparent to arrange a class wins, without a version; give the map one if two
 * ever move the same class at the same time. */
async function saveSeatsV1(
  tx: TxV1,
  scope: ScopeV1,
  { seats }: ChangeOf<'seats'>,
): Promise<TeachersPortalAnswerV1> {
  await mustBeGodparentV1(tx, scope);
  const classroom = new Set(await classroomV1(tx, scope));
  const placed = seats.filter((id) => id !== null).map(Number);
  if (new Set(placed).size !== placed.length || placed.some((id) => !classroom.has(id)))
    return refuse('not-yours');
  const [was] = await tx.query<Row>(
    'SELECT lugares::text AS seats FROM gradebook.mapa_sala WHERE turma_id=$1',
    [scope.of.classId],
  );
  await tx.executeNative(
    `INSERT INTO gradebook.mapa_sala(turma_id,lugares,por) VALUES($1,$2::text::jsonb,$3::uuid)
    ON CONFLICT(turma_id) DO UPDATE SET lugares=EXCLUDED.lugares,por=EXCLUDED.por,em=now()`,
    [scope.of.classId, JSON.stringify(seats), scope.person.oid],
  );
  await recordClassChangesV1(tx, scope.person, [
    {
      classId: scope.of.classId,
      kind: 'mapa',
      after: seats,
      before: was ? (JSON.parse(String(was.seats)) as (string | null)[]) : null,
    },
  ]);
  return { state: 'saved' };
}
/** Lends something of the school for one lesson of the teacher, from today on. */
async function bookV1(
  tx: TxV1,
  { entry, of }: ScopeV1,
  { id, resource, day, lesson }: ChangeOf<'book'>,
): Promise<TeachersPortalAnswerV1> {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  const mine = lessonsV1(await classGridsV1(tx, entry.year), [
    { id, classId: String(of.classId), subject: of.subject, shift: shiftOfV1(of.turno) },
  ]);
  if (!mine.some((item) => item.weekday === weekday && item.lesson === lesson))
    return refuse('not-yours');
  // Asked again because the answer was lost on the way, it is the one there already.
  const { rows } = await tx.executeNative<{ id: string }>(
    `WITH made AS (INSERT INTO gradebook.reserva(recurso,dia,aula,turno,turma_id,oid)
      SELECT r.id,$2::date,$3::smallint,$4,$5,$6::uuid FROM gradebook.recurso r
      WHERE r.id=$1 AND r.ativo AND $2::date>=${SCHOOL_TODAY_SQL_V1} ON CONFLICT DO NOTHING RETURNING id)
    SELECT id::text FROM made UNION ALL SELECT id::text FROM gradebook.reserva
    WHERE recurso=$1 AND dia=$2::date AND aula=$3::smallint AND turno=$4 AND turma_id=$5 AND oid=$6::uuid`,
    [resource, day, lesson, of.turno, of.classId, entry.oid],
  );
  return rows[0] ? { state: 'saved', booking: rows[0].id } : refuse('taken');
}

async function applyV1(
  tx: TxV1,
  person: PortalPersonV1,
  entry: PortalEntryV1,
  change: TeachersPortalChangeV1,
): Promise<TeachersPortalAnswerV1> {
  if (change.operation === 'unbook') {
    const { changes } = await tx.executeNative(
      'DELETE FROM gradebook.reserva WHERE id=$1::uuid AND oid=$2::uuid',
      [change.booking, entry.oid],
    );
    return changes === 0 ? refuse('not-yours') : { state: 'saved' };
  }
  if (change.operation === 'reminders') {
    if (entry.oid !== person.oid) return refuse('not-yours');
    await tx.executeNative(
      'UPDATE gradebook.professor_conta SET lembretes=$2::text::jsonb WHERE oid=$1::uuid',
      [entry.oid, JSON.stringify(change.reminders)],
    );
    return { state: 'saved' };
  }
  const scope: ScopeV1 = {
    entry,
    person,
    about: await portalYearV1(tx, entry.year),
    of: await subjectV1(tx, entry, change.id),
  };
  switch (change.operation) {
    case 'marks':
      return saveMarksV1(tx, scope, change.marks);
    case 'activity':
      if (change.part !== null && change.also.length) return refuse('invalid');
      return inClassesV1(tx, scope, change.also, (one) => saveActivityV1(tx, one, change));
    case 'assessments':
      return inClassesV1(tx, scope, change.also, (one) => saveAssessmentsV1(tx, one, change));
    case 'drop-activity':
      return dropActivityV1(tx, scope, change);
    case 'recoveries':
      return saveRecoveriesV1(tx, scope, change.marks);
    case 'settle':
      return settleV1(tx, scope, change);
    case 'unsettle':
      return unsettleV1(tx, scope, change);
    case 'seats':
      return saveSeatsV1(tx, scope, change);
    case 'book':
      return bookV1(tx, scope, change);
  }
}

/** What the families and the other screens read: it waits for the year's lock. */
const ACADEMIC = new Set<TeachersPortalChangeV1['operation']>([
  'marks',
  'activity',
  'drop-activity',
  'assessments',
  'recoveries',
]);
export async function changeTeachersPortalV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  change: TeachersPortalChangeV1,
): Promise<TeachersPortalAnswerV1> {
  try {
    return await database.transaction(async (tx) => {
      await tx.executeNative('SET TRANSACTION ISOLATION LEVEL READ COMMITTED', []);
      // A grade is of the year of its class, whichever the page is on.
      const entry = await enterPortalV1(tx, person, 'id' in change ? Number(change.id) : undefined);
      if (ACADEMIC.has(change.operation)) await lockResetWriterV1(tx, entry.year);
      return applyV1(tx, person, entry, change);
    });
  } catch (cause) {
    if (cause instanceof RefusedV1)
      return { state: 'refused', reason: cause.reason, ...(cause.at && { at: cause.at }) };
    throw cause;
  }
}
