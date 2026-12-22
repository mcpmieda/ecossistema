export interface NormalizedReportRowV1 {
  readonly sourceRow: number;
  readonly name: string;
  readonly nameKey: string;
  readonly birthDate: string;
  readonly filiation1: string | null;
  readonly filiation1Key: string | null;
  readonly inep: string | null;
  readonly inepKey: string | null;
  readonly enrollmentHash: string;
  readonly classLabel: string;
  readonly classKey: string;
  readonly shift: string;
  readonly shiftKey: string;
  readonly stage: number;
  readonly status: string;
  readonly statusKey: string;
  readonly enrolledAt: string | null;
  readonly transferredAt: string | null;
}

export interface ReconciliationReportRowV1 extends NormalizedReportRowV1 {
  readonly classId: number | null;
}

export interface ReconciliationStudentV1 {
  readonly studentUid: string;
  readonly classId: number;
  readonly nameKey: string;
  readonly legacyBirthYear?: number | null;
}

export interface ReconciliationSourceV1 {
  readonly sourceId: string;
  readonly current: NormalizedReportRowV1;
  readonly studentUid: string | null;
  readonly history?: readonly NormalizedReportRowV1[];
  readonly reviewRequired?: boolean;
  readonly profileSelected?: boolean;
  /** Unlinked and kept "Somente no Smecel": its review does not block the name and class rule. */
  readonly smecelOnly?: boolean;
}

interface ReconciliationRejectedPairV1 {
  readonly sourceId: string;
  readonly studentUid: string;
}

export type ReconciliationRuleV1 =
  'continuity' | 'name_class' | 'inep_birth' | 'name_birth_filiation' | 'new_student';

export type ReconciliationPendingReasonV1 =
  | 'birth_conflict'
  | 'homonym'
  | 'identity_conflict'
  | 'source_conflict'
  | 'source_review'
  | 'rejected'
  | 'sibling_candidate'
  | 'no_match';

export interface ReconciliationRowPlanV1 {
  readonly sourceRow: number;
  readonly sourceId: string | null;
  /** Null while pending, and for a new student: applying the report creates the person. */
  readonly studentUid: string | null;
  readonly rule: ReconciliationRuleV1 | null;
  readonly reason: ReconciliationPendingReasonV1 | null;
  readonly candidateUids: readonly string[];
}

interface ReconciliationProfilePlanV1 {
  readonly studentUid: string | null;
  readonly sourceRows: readonly number[];
  readonly selectedSourceRow: number | null;
  readonly reason: 'profile_conflict' | null;
}

interface StudentReconciliationPlanV1 {
  readonly rows: readonly ReconciliationRowPlanV1[];
  readonly profiles: readonly ReconciliationProfilePlanV1[];
}

type FieldComparisonV1 = 'equal' | 'different' | 'empty';

export function compareReconciliationFieldV1(
  left: string | null,
  right: string | null,
): FieldComparisonV1 {
  if (!left || !right) return 'empty';
  return left === right ? 'equal' : 'different';
}

function equalV1(left: string | null, right: string | null): boolean {
  return compareReconciliationFieldV1(left, right) === 'equal';
}

function personalAgreementV1(left: NormalizedReportRowV1, right: NormalizedReportRowV1): number {
  return [
    equalV1(left.nameKey, right.nameKey),
    equalV1(left.birthDate, right.birthDate),
    equalV1(left.inepKey, right.inepKey),
    equalV1(left.filiation1Key, right.filiation1Key),
  ].filter(Boolean).length;
}

function personalKeyV1(row: NormalizedReportRowV1): string {
  return JSON.stringify([row.nameKey, row.birthDate, row.inepKey, row.filiation1Key]);
}

function samePersonalV1(left: NormalizedReportRowV1, right: NormalizedReportRowV1): boolean {
  return personalKeyV1(left) === personalKeyV1(right);
}

function observationsV1(source: ReconciliationSourceV1): readonly NormalizedReportRowV1[] {
  return [source.current, ...(source.history ?? [])];
}

/** Whether some report already brought this registration under the origin. */
export function hasHashV1(source: ReconciliationSourceV1, hash: string): boolean {
  return hash !== '' && observationsV1(source).some((entry) => entry.enrollmentHash === hash);
}

function continuationCompatibleV1(
  row: NormalizedReportRowV1,
  source: ReconciliationSourceV1,
): boolean {
  if (personalAgreementV1(row, source.current) < 2) return false;
  // Equal name/birth can belong to homonyms. Two explicit conflicts cannot be explained by a hash.
  if (
    compareReconciliationFieldV1(row.inepKey, source.current.inepKey) === 'different' &&
    compareReconciliationFieldV1(row.filiation1Key, source.current.filiation1Key) === 'different'
  )
    return false;
  if (row.birthDate === source.current.birthDate) {
    // Birth and filiation alone also match siblings; a reused hash cannot settle their identity.
    return row.nameKey === source.current.nameKey || equalV1(row.inepKey, source.current.inepKey);
  }
  // The only automatic birth correction is within a uniquely retained origin.
  return (
    row.nameKey === source.current.nameKey &&
    (equalV1(row.inepKey, source.current.inepKey) ||
      equalV1(row.filiation1Key, source.current.filiation1Key))
  );
}

function rejectedOriginConflictsV1(
  sources: readonly ReconciliationSourceV1[],
  rejectedPairs: readonly ReconciliationRejectedPairV1[],
): ReadonlyMap<string, readonly ReconciliationSourceV1[]> {
  const byId = new Map(sources.map((source) => [source.sourceId, source]));
  const byUid = new Map<string, ReconciliationSourceV1[]>();
  for (const source of sources) {
    if (!source.studentUid) continue;
    const linked = byUid.get(source.studentUid) ?? [];
    linked.push(source);
    byUid.set(source.studentUid, linked);
  }
  const conflicts = new Map<string, ReconciliationSourceV1[]>();
  const add = (left: ReconciliationSourceV1, right: ReconciliationSourceV1) => {
    const others = conflicts.get(left.sourceId) ?? [];
    others.push(right);
    conflicts.set(left.sourceId, others);
  };
  for (const pair of rejectedPairs) {
    const rejected = byId.get(pair.sourceId);
    if (!rejected) continue;
    for (const linked of byUid.get(pair.studentUid) ?? []) {
      if (linked.sourceId === rejected.sourceId) continue;
      add(linked, rejected);
      add(rejected, linked);
    }
  }
  return conflicts;
}

function rejectionContestsOriginV1(
  row: NormalizedReportRowV1,
  origin: ReconciliationSourceV1,
  conflicts: ReadonlyMap<string, readonly ReconciliationSourceV1[]>,
): boolean {
  // The same registration with the same data is the origin's own: nobody else can claim it.
  if (row.enrollmentHash === origin.current.enrollmentHash && samePersonalV1(row, origin.current))
    return false;
  const agreement = personalAgreementV1(row, origin.current);
  // A rejection separates both origins. Do not consume either one's observation, even as pending,
  // when the other person's current/history explains the row at least as well or owns its INEP.
  // These exact-field comparisons only veto continuity; neither counts nor hashes prove identity.
  return (conflicts.get(origin.sourceId) ?? []).some((source) =>
    observationsV1(source).some(
      (previous) =>
        (equalV1(row.inepKey, previous.inepKey) && !equalV1(row.inepKey, origin.current.inepKey)) ||
        ((row.nameKey === previous.nameKey || equalV1(row.inepKey, previous.inepKey)) &&
          personalAgreementV1(row, previous) >= agreement),
    ),
  );
}

function recognizeOriginsV1(
  rows: readonly ReconciliationReportRowV1[],
  sources: readonly ReconciliationSourceV1[],
  rejectedPairs: readonly ReconciliationRejectedPairV1[],
): ReadonlyMap<number, ReconciliationSourceV1> {
  const rejectedOrigins = rejectedOriginConflictsV1(sources, rejectedPairs);
  const proposals = new Map<number, readonly ReconciliationSourceV1[]>();
  const hashes = new Set(rows.map((row) => row.enrollmentHash));
  for (const row of rows) {
    const byHash = sources.filter((source) => hasHashV1(source, row.enrollmentHash));
    if (byHash.length > 0) {
      // A registration whose data changed too much started another origin: the last one it fits.
      const fits = byHash.filter(
        (source) =>
          continuationCompatibleV1(row, source) &&
          !rejectionContestsOriginV1(row, source, rejectedOrigins),
      );
      proposals.set(row.sourceRow, fits.slice(-1));
    } else {
      proposals.set(
        row.sourceRow,
        sources.filter(
          (source) =>
            !observationsV1(source).some((observation) => hashes.has(observation.enrollmentHash)) &&
            samePersonalV1(row, source.current) &&
            !rejectionContestsOriginV1(row, source, rejectedOrigins),
        ),
      );
    }
  }
  const usage = new Map<string, number>();
  for (const candidates of proposals.values()) {
    for (const source of candidates)
      usage.set(source.sourceId, (usage.get(source.sourceId) ?? 0) + 1);
  }
  const result = new Map<number, ReconciliationSourceV1>();
  for (const [row, candidates] of proposals) {
    const source = candidates[0];
    if (candidates.length === 1 && source && usage.get(source.sourceId) === 1)
      result.set(row, source);
  }
  return result;
}

interface RowCandidatesV1 {
  readonly row: ReconciliationReportRowV1;
  readonly origin: ReconciliationSourceV1 | undefined;
  readonly rules: ReadonlyMap<string, ReconciliationRuleV1>;
  readonly candidates: ReadonlySet<string>;
  /** Its own origin or its own data name somebody; not only the name and class of the Relação. */
  readonly recognized: boolean;
  readonly priorBirthConflict: boolean;
  readonly homonym: boolean;
  readonly rejected: boolean;
  /** Another origin brought its registration, and nobody decided yet whose it is. */
  readonly sourceConflict: boolean;
  /** Somebody it resembles is under review. */
  readonly peopleReview: boolean;
  readonly sibling: boolean;
}

function rejectionEvidenceV1(row: NormalizedReportRowV1, source: ReconciliationSourceV1): boolean {
  return observationsV1(source).some(
    (previous) =>
      previous.enrollmentHash === row.enrollmentHash ||
      equalV1(previous.inepKey, row.inepKey) ||
      personalAgreementV1(row, previous) >= 2 ||
      (previous.nameKey === row.nameKey && previous.classKey === row.classKey),
  );
}

function legacyBirthConflictV1(
  row: ReconciliationReportRowV1,
  origin: ReconciliationSourceV1 | undefined,
  students: readonly ReconciliationStudentV1[],
  nameMatches: ReadonlySet<string>,
): boolean {
  const year = Number(row.birthDate.slice(0, 4));
  return students.some(
    (student) =>
      nameMatches.has(student.studentUid) &&
      student.legacyBirthYear !== null &&
      student.legacyBirthYear !== undefined &&
      student.legacyBirthYear !== year &&
      origin?.studentUid !== student.studentUid,
  );
}

/** How two rows agree. The set of data decides, never one field. */
interface ResemblanceV1 {
  /** Same birth and two more of INEP, name and Filiação 1: the same person. */
  readonly rule: ReconciliationRuleV1 | null;
  /** Enough for the operator to compare, the same person included. */
  readonly partial: boolean;
  /** Only birth and Filiação 1: a twin, or a corrected name. */
  readonly sibling: boolean;
  readonly sameBirth: boolean;
}

function resemblanceV1(row: NormalizedReportRowV1, other: NormalizedReportRowV1): ResemblanceV1 {
  const sameInep = equalV1(row.inepKey, other.inepKey);
  const sameName = row.nameKey === other.nameKey;
  const sameBirth = row.birthDate === other.birthDate;
  const sameFiliation = equalV1(row.filiation1Key, other.filiation1Key);
  const samePerson = sameBirth && personalAgreementV1(row, other) >= 3;
  const samePersonRule = sameInep ? 'inep_birth' : 'name_birth_filiation';
  return {
    rule: samePerson ? samePersonRule : null,
    partial: sameInep || (sameName && (sameBirth || sameFiliation)),
    sibling: sameBirth && sameFiliation && !samePerson,
    sameBirth,
  };
}

/** Whether two rows have enough in common for the operator to compare them. */
export function resemblesV1(row: NormalizedReportRowV1, other: NormalizedReportRowV1): boolean {
  const { partial, sibling } = resemblanceV1(row, other);
  return partial || sibling;
}

interface RowContextV1 {
  readonly row: ReconciliationReportRowV1;
  readonly origin: ReconciliationSourceV1 | undefined;
  readonly sources: readonly ReconciliationSourceV1[];
  /** An origin already linked and not under review identifies the row by itself. A relative with
   * the same birth and filiation, or a rejection recorded for another pairing, does not reopen it. */
  readonly settledUid: string | null;
}

/** Everybody already linked to a report, by the chosen profile when there is one. */
export function linkedPeopleV1(
  sources: readonly ReconciliationSourceV1[],
): readonly ReconciliationSourceV1[] {
  const selected = new Set(
    sources.filter((source) => source.profileSelected).map((source) => source.studentUid),
  );
  return sources.filter(
    (source) => source.studentUid && (source.profileSelected || !selected.has(source.studentUid)),
  );
}

function rejectedCandidatesV1(
  context: RowContextV1,
  rejectedPairs: readonly ReconciliationRejectedPairV1[],
): readonly string[] {
  const { row, origin, sources, settledUid } = context;
  return rejectedPairs
    .filter(
      (pair) =>
        settledUid === null ||
        (pair.sourceId === origin?.sourceId && pair.studentUid === settledUid),
    )
    .filter((pair) => {
      const rejectedSource = sources.find((source) => source.sourceId === pair.sourceId);
      return (
        rejectedSource !== undefined &&
        (origin?.sourceId === pair.sourceId || rejectionEvidenceV1(row, rejectedSource))
      );
    })
    .map((pair) => pair.studentUid);
}

/** Whom a row names, and by which rule: its own origin over its data, and these over the Relação. */
function rulesV1(
  nameMatches: ReadonlySet<string>,
  people: readonly { readonly uid: string; readonly rule: ReconciliationRuleV1 | null }[],
  origin: ReconciliationSourceV1 | undefined,
): ReadonlyMap<string, ReconciliationRuleV1> {
  const rules = new Map<string, ReconciliationRuleV1>();
  for (const uid of nameMatches) rules.set(uid, 'name_class');
  for (const { uid, rule } of people) if (rule) rules.set(uid, rule);
  if (origin?.studentUid) rules.set(origin.studentUid, 'continuity');
  return rules;
}

function candidatesForRowV1(
  row: ReconciliationReportRowV1,
  origin: ReconciliationSourceV1 | undefined,
  students: readonly ReconciliationStudentV1[],
  sources: readonly ReconciliationSourceV1[],
  people: readonly ReconciliationSourceV1[],
  rejectedPairs: readonly ReconciliationRejectedPairV1[],
): RowCandidatesV1 {
  const nameMatches = new Set(
    students
      .filter((student) => student.classId === row.classId && student.nameKey === row.nameKey)
      .map((student) => student.studentUid),
  );
  const settled = origin?.studentUid && !origin.reviewRequired ? origin : null;
  const settledUid = settled?.studentUid ?? null;
  // Once settled, an origin is only put in doubt by who agrees with the row at least as much.
  const evidence = people
    .filter(
      (source) =>
        !settled ||
        source.studentUid === settledUid ||
        personalAgreementV1(row, source.current) >= personalAgreementV1(row, settled.current),
    )
    .map((source) => ({
      uid: source.studentUid!,
      source,
      ...resemblanceV1(row, source.current),
    }));
  const recognized = Boolean(origin?.studentUid) || evidence.some((person) => person.rule);
  // A recognized row is not put in doubt by who only partly agrees: a twin, or a mistyped INEP.
  const relevant = evidence.filter(
    (person) =>
      person.rule ||
      nameMatches.has(person.uid) ||
      (!recognized && (person.partial || person.sibling)),
  );
  const rules = rulesV1(nameMatches, relevant, origin);
  const rejectedUids = rejectedCandidatesV1({ row, origin, sources, settledUid }, rejectedPairs);
  return {
    row,
    origin,
    rules,
    candidates: new Set([...rules.keys(), ...relevant.map(({ uid }) => uid), ...rejectedUids]),
    recognized,
    // The only automatic birth correction is within the row's own origin.
    priorBirthConflict:
      legacyBirthConflictV1(row, origin, students, nameMatches) ||
      relevant.some(({ sameBirth, source }) => !sameBirth && source.sourceId !== origin?.sourceId),
    homonym: nameMatches.size > 1,
    rejected: rejectedUids.length > 0,
    sourceConflict:
      !origin?.studentUid &&
      sources.some((source) => source !== origin && hasHashV1(source, row.enrollmentHash)),
    peopleReview: relevant.some(({ source }) => source.reviewRequired === true),
    sibling: relevant.some((person) => person.sibling),
  };
}

function overlapV1(left: ReadonlySet<string>, right: ReadonlySet<string>): boolean {
  return [...left].some((uid) => right.has(uid));
}

/**
 * Whether the row's own origin waits for the operator. With nobody linked to it, a corrected report
 * that is the roster settles it by itself, as the Relação does for a row kept "Somente no Smecel".
 */
function originReviewV1(
  origin: ReconciliationSourceV1 | undefined,
  reportIsRoster: boolean,
): boolean {
  if (!origin?.reviewRequired) return false;
  return Boolean(origin.studentUid) || !(reportIsRoster || origin.smecelOnly);
}

/** Name and class say nothing about birth: rows of different births cannot claim one student. */
function birthDisputedV1(entry: RowCandidatesV1, others: readonly RowCandidatesV1[]): boolean {
  return (
    !entry.recognized &&
    others.some(
      (other) =>
        other.row.birthDate !== entry.row.birthDate &&
        overlapV1(entry.candidates, other.candidates),
    )
  );
}

/**
 * A report carries one registration per person: two names for one student are two people, such as
 * twins typed with the same INEP.
 */
function nameDisputedV1(entry: RowCandidatesV1, others: readonly RowCandidatesV1[]): boolean {
  return (
    !entry.origin?.studentUid &&
    others.some(
      (other) =>
        other.row.nameKey !== entry.row.nameKey &&
        [...entry.rules.keys()].some((uid) => other.rules.has(uid)),
    )
  );
}

/** Why a row that names nobody waits; null when it is of a new student. */
function unknownReasonV1(
  entry: RowCandidatesV1,
  others: readonly RowCandidatesV1[],
  reportIsRoster: boolean,
): ReconciliationPendingReasonV1 | null {
  if (entry.sibling) return 'sibling_candidate';
  if (entry.candidates.size > 0) return 'identity_conflict';
  if (!reportIsRoster) return 'no_match';
  // Nobody here resembles it: a new student, unless another row partly agrees with it.
  return others.some(
    (other) => resemblanceV1(entry.row, other.row).partial && !samePersonalV1(entry.row, other.row),
  )
    ? 'identity_conflict'
    : null;
}

function reasonV1(
  entry: RowCandidatesV1,
  all: readonly RowCandidatesV1[],
  reportIsRoster: boolean,
): ReconciliationPendingReasonV1 | null {
  // "Não estuda aqui" lasts until the operator takes it back.
  if (reportIsRoster && entry.origin?.smecelOnly) return 'no_match';
  const others = all.filter((other) => other.row.sourceRow !== entry.row.sourceRow);
  if (entry.priorBirthConflict || birthDisputedV1(entry, others)) return 'birth_conflict';
  if (entry.homonym) return 'homonym';
  if (entry.rejected) return 'rejected';
  if (entry.peopleReview || originReviewV1(entry.origin, reportIsRoster)) return 'source_review';
  if (entry.sourceConflict) return 'source_conflict';
  if (entry.candidates.size > 1 || nameDisputedV1(entry, others)) return 'identity_conflict';
  return entry.rules.size > 0 ? null : unknownReasonV1(entry, others, reportIsRoster);
}

/** A stable allowlisted representation; row position never establishes identity. */
export function reportRowContentV1(row: NormalizedReportRowV1): string {
  return JSON.stringify([
    row.name,
    row.nameKey,
    row.birthDate,
    row.filiation1,
    row.filiation1Key,
    row.inep,
    row.inepKey,
    row.enrollmentHash,
    // A report class keeps its first original label; spacing variants share its canonical content.
    row.classKey,
    row.classKey,
    row.shift,
    row.shiftKey,
    row.stage,
    row.status,
    row.statusKey,
    row.enrolledAt,
    row.transferredAt,
  ]);
}

export function reportContentV1(rows: readonly NormalizedReportRowV1[]): string {
  return JSON.stringify({
    normalizationVersion: 1,
    rows: rows.map(reportRowContentV1).sort(compareTextV1),
  });
}

// Canonical content must keep the same ordering regardless of the runtime locale.
function compareTextV1(left: string, right: string): number {
  return left < right ? -1 : Number(left > right);
}

export function planStudentReconciliationV1(input: {
  readonly rows: readonly ReconciliationReportRowV1[];
  /** The Relação's students; null when the report itself is the roster (from 2027 on). */
  readonly students: readonly ReconciliationStudentV1[] | null;
  /** In the order the reports last brought them. */
  readonly sources: readonly ReconciliationSourceV1[];
  /** Who has no origin in this year yet, by the last year they had one: evidence, never an origin. */
  readonly earlierSources: readonly ReconciliationSourceV1[];
  readonly rejectedPairs: readonly ReconciliationRejectedPairV1[];
}): StudentReconciliationPlanV1 {
  const origins = recognizeOriginsV1(input.rows, input.sources, input.rejectedPairs);
  const known = linkedPeopleV1([...input.sources, ...input.earlierSources]);
  const candidates = input.rows.map((row) =>
    candidatesForRowV1(
      row,
      origins.get(row.sourceRow),
      input.students ?? [],
      input.sources,
      known,
      input.rejectedPairs,
    ),
  );
  const rows = candidates.map((entry): ReconciliationRowPlanV1 => {
    const reason = reasonV1(entry, candidates, input.students === null);
    // Nothing pending and nobody recognized: a new student.
    const [studentUid, rule] = [...entry.rules][0] ?? [null, 'new_student' as const];
    return {
      sourceRow: entry.row.sourceRow,
      sourceId: entry.origin?.sourceId ?? null,
      studentUid: reason ? null : studentUid,
      rule: reason ? null : rule,
      reason,
      candidateUids: [...entry.candidates].sort(compareTextV1),
    };
  });
  const people = new Map<
    string,
    { readonly studentUid: string | null; readonly rows: ReconciliationReportRowV1[] }
  >();
  for (const [index, { studentUid, reason }] of rows.entries()) {
    if (reason) continue;
    const row = input.rows[index]!;
    // A new student has no UID yet: rows with the same four data are one person.
    const key = studentUid ?? personalKeyV1(row);
    const person = people.get(key) ?? { studentUid, rows: [] };
    person.rows.push(row);
    people.set(key, person);
  }
  const profiles = [...people]
    .sort(([left], [right]) => compareTextV1(left, right))
    .map(([, person]): ReconciliationProfilePlanV1 => {
      const sorted = [...person.rows].sort(
        (left, right) =>
          compareTextV1(reportRowContentV1(left), reportRowContentV1(right)) ||
          left.sourceRow - right.sourceRow,
      );
      const conflict = !sorted.every((row) => samePersonalV1(row, sorted[0]!));
      return {
        studentUid: person.studentUid,
        sourceRows: person.rows.map((row) => row.sourceRow).sort((left, right) => left - right),
        selectedSourceRow: conflict ? null : sorted[0]!.sourceRow,
        reason: conflict ? 'profile_conflict' : null,
      };
    });
  return { rows, profiles };
}
