import {
  lockResetWriterV1,
  recordImportResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import { lockYearResetV1 } from '../../../student-portal/integration/year-reset/proof-v1';
import { relationMovementDigestV9 } from './relation-movement-review-v9';
import type {
  GradebookImportCellV9,
  GradebookImportOfferV9,
  GradebookImportTermV9,
  GradebookImportPersistenceRequestV9,
  GradebookImportPersistenceResponseV9,
  GradebookNotesImportRequestV9,
  GradebookRelationImportRequestV9,
  GradebookRelationMovementReviewV9,
} from '../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import {
  resolveRelationalClosingUpdateV9,
  type RelationalClosingPatchV9,
  type RelationalClosingStateV9,
} from './import-relational-closing-v9';
import {
  isRelationalInstrumentActiveV9,
  resolveRelationalNoteMutationV9,
} from './import-relational-instrument-decisions-v9';
import {
  buildRelationPlanV9,
  normalizeRelationNameV9,
  RelationPlanErrorV9,
  relationBindingKeyV9,
  type ExistingRelationBindingV9,
  type RelationComponentV9,
  type RelationMovementWarningV9,
  type RelationPlanV9,
  type RelationSourceBindingV9,
} from './import-relational-relation-plan-v9';
import { buildRelationalImportInstrumentPlanV11 } from './import-relational-instrument-plan-v11';
import { materializeRelationalImportInstrumentPlanV11 } from '../../persistence/postgres/relational-import-instrument-batch-v11';
import { BUFFERED_IMPORT_SQL_V11 as SQL } from '../../persistence/postgres/relational-import-write-buffer-v11';
import {
  IMPORT_OFFER_READ_BLOCK_SIZE_V11,
  loadRelationalImportReadSetV11,
  resolveRelationalImportCatalogV11,
  type ImportInstrumentStateV11,
  type ImportOfferReadStateV11,
} from '../../persistence/postgres/relational-import-read-set-v11';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresReadPortV1,
  type GradebookPostgresScalarV1,
  type GradebookPostgresWritePortV1,
} from '../../persistence/postgres/postgres-database-v1';
import { isReportYearV1, yearToOpenV1 } from '../../../../shared/student-identity/report-year-v1';

type Row = Record<string, unknown>;

type ImportStateV9 = {
  importId: number | null;
  writes: number;
  academicWrites: number;
  /** Note and closing rows written: what the summary reports as grades. */
  gradeWrites: number;
  sourceStudentIds: Set<number>;
  globalAcademicChange: boolean;
  warnings: readonly RelationMovementWarningV9[];
};

class RelationalImportErrorV9 extends Error {
  constructor(
    readonly state: 'blocked' | 'conflict' | 'review-required',
    readonly reason: string,
    readonly movementReview?: GradebookRelationMovementReviewV9,
    readonly waitsFor?: 'relation',
  ) {
    super(reason);
  }

  response(): GradebookImportPersistenceResponseV9 {
    return {
      transportVersion: 9,
      state: this.state,
      reason: this.reason,
      ...(this.movementReview ? { movementReview: this.movementReview } : {}),
      ...(this.waitsFor ? { waitsFor: this.waitsFor } : {}),
    };
  }
}

/** A refusal the list of students resolves: until 2026 the Relação, for which the screen holds the
 * workbook, and from 2027 on the report of the Smecel. */
function missingFromListV9(
  year: number,
  relation: string,
  report: string,
): RelationalImportErrorV9 {
  return isReportYearV1(year)
    ? new RelationalImportErrorV9('blocked', report)
    : new RelationalImportErrorV9('blocked', relation, undefined, 'relation');
}

function dbNameKey(value: string): string {
  return value.trim().toLocaleLowerCase('pt-BR');
}

function classKey(value: string): string {
  return value.trim().toUpperCase();
}

function asNumber(value: unknown, label: string): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isSafeInteger(number)) throw new Error(`invalid-${label}`);
  return number;
}

async function first<T extends Row>(
  database: GradebookPostgresWritePortV1,
  query: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<T | null> {
  return (await database.executeNative<T>(query, values)).rows[0] ?? null;
}

async function all<T extends Row>(
  database: GradebookPostgresWritePortV1,
  query: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<readonly T[]> {
  return database.query<T>(query, values);
}

async function run(
  database: GradebookPostgresWritePortV1,
  query: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<number> {
  return (await database.executeNative(query, values)).changes;
}

async function academicRun(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  query: string,
  values: readonly GradebookPostgresScalarV1[],
): Promise<number> {
  const changes = await run(database, query, values);
  state.academicWrites += changes;
  return changes;
}

/** A note or closing write, counted as a grade in the summary. */
async function gradeRun(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  query: string,
  values: readonly GradebookPostgresScalarV1[],
): Promise<void> {
  const changes = await academicRun(database, state, query, values);
  state.writes += changes;
  state.gradeWrites += changes;
}

async function lockAcademicYear(
  database: GradebookPostgresWritePortV1,
  ano: number,
): Promise<void> {
  await lockResetWriterV1(database, ano);
}

async function ensureImport(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  request: GradebookImportPersistenceRequestV9,
  tipo: 1 | 2,
): Promise<number> {
  if (state.importId !== null) return state.importId;
  const row = await first<{ id: unknown }>(
    database,
    `INSERT INTO gradebook.importacao (ano, tipo, arquivo, hash)
     VALUES ($1, $2, $3, decode($4, 'hex'))
     RETURNING id`,
    [request.ano, tipo, request.manifest.fileName, request.manifest.sha256],
  );
  if (!row) throw new Error('importacao-insert-without-id');
  state.importId = asNumber(row.id, 'import-id');
  state.writes++;
  return state.importId;
}

/** Whether the year already took a workbook of grades, which finds each student by the number in the
 * class: from then on the numbers are the workbook's too. */
export async function gradesWorkbookReadV1(
  database: GradebookPostgresReadPortV1,
  year: number,
): Promise<boolean> {
  const rows = await database.query(
    'SELECT 1 FROM gradebook.importacao WHERE ano = $1 AND tipo = 2 LIMIT 1',
    [year],
  );
  return rows.length > 0;
}

async function changedRun(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  query: string,
  values: readonly GradebookPostgresScalarV1[],
  affectsAcademic = true,
): Promise<number> {
  const changes = await run(database, query, values);
  state.writes += changes;
  if (affectsAcademic) state.academicWrites += changes;
  return changes;
}

async function changedFirst<T extends Row>(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  query: string,
  values: readonly GradebookPostgresScalarV1[],
  affectsAcademic = true,
): Promise<T> {
  const row = await first<T>(database, query, values);
  if (!row) throw new Error('write-without-returning-row');
  state.writes++;
  if (affectsAcademic) state.academicWrites++;
  return row;
}

interface ExistingClassV9 {
  readonly id: number;
  readonly codigo: string;
  readonly nome: string;
  readonly etapa: number;
  readonly turno: string;
}

/** `classRows` are the year's classes the preview read under the same year lock. */
async function resolveRelationClasses(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  request: GradebookRelationImportRequestV9,
  classRows: readonly Row[],
): Promise<ReadonlyMap<string, ExistingClassV9>> {
  const existingClasses = new Map(classRows.map((row) => [classKey(String(row.codigo)), row]));
  const result = new Map<string, ExistingClassV9>();
  for (const source of request.turmas) {
    const current = existingClasses.get(classKey(source.codigo));
    if (!current) {
      const created = await changedFirst<Row>(
        database,
        state,
        `INSERT INTO gradebook.turma (ano, codigo, nome, etapa, turno) VALUES ($1, $2, $3, $4, $5)
         RETURNING id, codigo, nome, etapa, turno`,
        [
          request.ano,
          source.codigo.trim().toUpperCase(),
          source.nome.trim(),
          source.etapa,
          source.turno.trim(),
        ],
      );
      result.set(classKey(source.codigo), {
        id: asNumber(created.id, 'turma-id'),
        codigo: String(created.codigo),
        nome: String(created.nome),
        etapa: asNumber(created.etapa, 'etapa'),
        turno: String(created.turno),
      });
      continue;
    }
    const id = asNumber(current.id, 'turma-id');
    const expectedCode = source.codigo.trim().toUpperCase();
    const expectedName = source.nome.trim();
    const expectedTurn = source.turno.trim();
    const currentStage = asNumber(current.etapa, 'etapa');
    if (
      String(current.codigo) !== expectedCode ||
      String(current.nome) !== expectedName ||
      currentStage !== source.etapa ||
      String(current.turno) !== expectedTurn
    ) {
      await changedRun(
        database,
        state,
        `UPDATE gradebook.turma
         SET codigo = $1, nome = $2, etapa = $3, turno = $4
         WHERE id = $5`,
        [expectedCode, expectedName, source.etapa, expectedTurn, id],
      );
    }
    result.set(classKey(source.codigo), {
      id,
      codigo: expectedCode,
      nome: expectedName,
      etapa: source.etapa,
      turno: expectedTurn,
    });
  }
  return result;
}

function parseExistingRelationBindingsV9(
  rows: readonly Row[],
): readonly ExistingRelationBindingV9[] {
  return rows.map((row) => ({
    turmaId: asNumber(row.turma_id, 'turma-id'),
    numero: asNumber(row.numero, 'numero'),
    alunoId: asNumber(row.aluno_id, 'aluno-id'),
    situacao: row.situacao === null ? null : asNumber(row.situacao, 'situacao'),
    turmaRelacionadaId:
      row.turma_relacionada_id === null
        ? null
        : asNumber(row.turma_relacionada_id, 'turma-relacionada-id'),
    nome: String(row.nome),
    studentUid: String(row.student_uid),
  }));
}

function relationPlanOrThrowV9(
  request: GradebookRelationImportRequestV9,
  classes: ReadonlyMap<string, ExistingClassV9>,
  existing: readonly ExistingRelationBindingV9[],
) {
  try {
    return buildRelationPlanV9(request, classes, existing);
  } catch (cause) {
    if (cause instanceof RelationPlanErrorV9) {
      throw new RelationalImportErrorV9(cause.state, cause.reason);
    }
    throw cause;
  }
}

function isDatabaseTrueV9(value: unknown): boolean {
  return value === true || value === 1;
}

interface ReportIdentityEvidenceV9 {
  readonly observationsByName: ReadonlyMap<string, readonly Row[]>;
  readonly profilesByUid: ReadonlyMap<string, Row>;
  readonly identitiesByInepBirth: ReadonlyMap<string, ReadonlySet<string>>;
  /** "source:student" pairs whose latest decision is a rejection or a separation. */
  readonly rejected: ReadonlySet<string>;
}

function addToSetMapV9<K, V>(map: Map<K, Set<V>>, key: K, value: V): void {
  const values = map.get(key) ?? new Set<V>();
  values.add(value);
  map.set(key, values);
}

function inepBirthKeyV9(row: Row): string | null {
  return typeof row.inep_key === 'string' && typeof row.birth_date === 'string'
    ? `${row.inep_key}:${row.birth_date}`
    : null;
}

function existingRelationIdentitiesV9(plan: RelationPlanV9) {
  const names = new Map<string, Set<number>>();
  const identities = new Map<number, string>();
  for (const binding of plan.existingByBinding.values()) {
    if (!binding.studentUid || binding.studentUid === 'undefined')
      throw new Error('relation-student-identity-missing');
    identities.set(binding.alunoId, binding.studentUid);
    addToSetMapV9(names, normalizeRelationNameV9(binding.nome), binding.alunoId);
  }
  return { names, identities };
}

async function loadReportIdentityEvidenceV9(
  database: GradebookPostgresWritePortV1,
  year: number,
): Promise<ReportIdentityEvidenceV9> {
  const observations = await all<Row>(
    database,
    `SELECT o.source_id::text,o.name_key,o.birth_date::text,o.inep_key,
      l.student_uid::text,c.gradebook_class_id,(o.id=s.current_observation_id) AS current_observation,
      (p.observation_id=o.id AND NOT p.review_required AND NOT l.review_required) AS selected_profile
    FROM gradebook.student_source_observation_v1 o
    JOIN gradebook.student_source_record_v1 s ON s.id=o.source_id AND s.academic_year=o.academic_year
    JOIN gradebook.student_report_class_v1 c ON c.id=o.report_class_id AND c.academic_year=o.academic_year
    LEFT JOIN gradebook.student_source_link_v1 l ON l.source_id=o.source_id AND l.academic_year=o.academic_year
    LEFT JOIN gradebook.student_report_profile_v1 p ON p.student_uid=l.student_uid AND p.academic_year=l.academic_year
    WHERE o.academic_year=$1`,
    [year],
  );
  const decisions = await all<Row>(
    database,
    `SELECT DISTINCT ON(source_id,student_uid)
      source_id::text,student_uid::text,action
    FROM gradebook.student_reconciliation_decision_v1
    WHERE academic_year=$1 AND source_id IS NOT NULL AND student_uid IS NOT NULL
      AND action IN ('reject','separate','release','associate','confirm')
    ORDER BY source_id,student_uid,sequence DESC,recorded_at DESC,id DESC`,
    [year],
  );
  const rejected = new Set(
    decisions
      .filter((row) => row.action === 'reject' || row.action === 'separate')
      .map((row) => `${String(row.source_id)}:${String(row.student_uid)}`),
  );
  const observationsByName = new Map<string, Row[]>();
  const profilesByUid = new Map<string, Row>();
  const identitiesByInepBirth = new Map<string, Set<string>>();
  for (const row of observations) {
    const key = String(row.name_key);
    const matching = observationsByName.get(key) ?? [];
    matching.push(row);
    observationsByName.set(key, matching);
    if (typeof row.student_uid !== 'string') continue;
    if (isDatabaseTrueV9(row.selected_profile)) profilesByUid.set(row.student_uid, row);
    const personalKey = isDatabaseTrueV9(row.current_observation) ? inepBirthKeyV9(row) : null;
    if (personalKey !== null) addToSetMapV9(identitiesByInepBirth, personalKey, row.student_uid);
  }
  return { observationsByName, profilesByUid, identitiesByInepBirth, rejected };
}

/** Whether an observation of the report says that this name, in this position, is someone else. */
function reportObservationConflictsV9(
  row: Row,
  uid: string,
  turmaId: number,
  profile: Row | undefined,
  evidence: ReportIdentityEvidenceV9,
): boolean {
  if (row.student_uid !== null && row.student_uid !== uid) return true;
  if (evidence.rejected.has(`${String(row.source_id)}:${uid}`)) return true;
  if (!isDatabaseTrueV9(row.current_observation)) return false;
  if (profile && row.gradebook_class_id === turmaId && row.birth_date !== profile.birth_date)
    return true;
  const personalKey = inepBirthKeyV9(row);
  return (
    personalKey !== null &&
    [...(evidence.identitiesByInepBirth.get(personalKey) ?? [])].some(
      (otherUid) => otherUid !== uid,
    )
  );
}

/** Compares the complete previous state before any student name or binding is changed. */
async function assertRelationIdentityEvidenceV9(
  database: GradebookPostgresWritePortV1,
  request: GradebookRelationImportRequestV9,
  plan: RelationPlanV9,
): Promise<void> {
  const { names, identities } = existingRelationIdentitiesV9(plan);
  const evidence = await loadReportIdentityEvidenceV9(database, request.ano);
  for (const component of plan.components) {
    const alunoId = component.seedAlunoId;
    if (alunoId === null) continue;
    const uid = identities.get(alunoId);
    if (!uid) throw new Error('relation-student-identity-missing');
    const profile = evidence.profilesByUid.get(uid);
    const conflicting = component.items.some((item) => {
      const key = normalizeRelationNameV9(item.nome);
      const current = plan.existingByBinding.get(relationBindingKeyV9(item.turmaId, item.numero));
      const nameChanged = current !== undefined && normalizeRelationNameV9(current.nome) !== key;
      const movement = component.items.length > 1 || item.relatedTurmaId !== null;
      if (!nameChanged && !movement) return false;
      const academicConflict =
        nameChanged && [...(names.get(key) ?? [])].some((id) => id !== alunoId);
      return (
        academicConflict ||
        (evidence.observationsByName.get(key) ?? []).some((row) =>
          reportObservationConflictsV9(row, uid, item.turmaId, profile, evidence),
        )
      );
    });
    if (conflicting) {
      throw new RelationalImportErrorV9(
        'review-required',
        'A posição ou movimentação tem evidências de outra identidade. Confira os alunos.',
      );
    }
  }
}

/** `studentNames` holds the year's bound students the preview read; the FK keeps them in the year. */
async function resolveRelationComponentStudentV9(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  request: GradebookRelationImportRequestV9,
  component: RelationComponentV9,
  studentNames: Map<number, string>,
): Promise<number> {
  let alunoId = component.seedAlunoId;
  if (alunoId === null) {
    const created = await changedFirst<Row>(
      database,
      state,
      'INSERT INTO gradebook.aluno (ano, nome) VALUES ($1, $2) RETURNING id',
      [request.ano, component.preferred.nome],
    );
    return asNumber(created.id, 'aluno-id');
  }

  const currentName = studentNames.get(alunoId);
  if (currentName === undefined) throw new Error('relation-seed-student-missing');
  if (currentName !== component.preferred.nome) {
    await changedRun(database, state, 'UPDATE gradebook.aluno SET nome = $1 WHERE id = $2', [
      component.preferred.nome,
      alunoId,
    ]);
    studentNames.set(alunoId, component.preferred.nome);
  }
  return alunoId;
}

async function persistRelationBindingV9(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  request: GradebookRelationImportRequestV9,
  item: RelationSourceBindingV9,
  alunoId: number,
  current: ExistingRelationBindingV9 | undefined,
): Promise<void> {
  if (!current) {
    await changedRun(
      database,
      state,
      `INSERT INTO gradebook.vinculo (ano, turma_id, numero, aluno_id, situacao, turma_relacionada_id) VALUES ($1, $2, $3, $4, $5, $6)`,
      [request.ano, item.turmaId, item.numero, alunoId, item.situacao, item.relatedTurmaId],
    );
    return;
  }
  if (current.alunoId !== alunoId) {
    throw new RelationalImportErrorV9(
      'conflict',
      `Vínculo ${item.turmaCode}/${item.numero} pertence a outro aluno.`,
    );
  }
  if (current.situacao === item.situacao && current.turmaRelacionadaId === item.relatedTurmaId) {
    return;
  }

  const importId = await ensureImport(database, state, request, 1);
  await run(
    database,
    `INSERT INTO gradebook.vinculo_historico (importacao_id, turma_id, numero, situacao_anterior, situacao_nova, turma_rel_anterior, turma_rel_nova) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      importId,
      item.turmaId,
      item.numero,
      current.situacao,
      item.situacao,
      current.turmaRelacionadaId,
      item.relatedTurmaId,
    ],
  );
  state.writes++;
  state.writes += await academicRun(
    database,
    state,
    `UPDATE gradebook.vinculo SET situacao = $1, turma_relacionada_id = $2
     WHERE turma_id = $3 AND numero = $4`,
    [item.situacao, item.relatedTurmaId, item.turmaId, item.numero],
  );
}

/** Classes already stored plus the new ones of the file, the latter under temporary negative ids.
 * Temporary IDs are never sent to the browser. Choices use class code + number. */
function previewRelationClassesV9(
  request: GradebookRelationImportRequestV9,
  classRows: readonly Row[],
): Map<string, ExistingClassV9> {
  const previewClasses = new Map<string, ExistingClassV9>(
    classRows.map((row) => [
      classKey(String(row.codigo)),
      {
        id: asNumber(row.id, 'turma-id'),
        codigo: String(row.codigo),
        nome: String(row.nome),
        etapa: asNumber(row.etapa, 'etapa'),
        turno: String(row.turno),
      },
    ]),
  );
  const sortedClasses = [...request.turmas].sort((a, b) =>
    classKey(a.codigo).localeCompare(classKey(b.codigo)),
  );
  for (const [index, turma] of sortedClasses.entries()) {
    if (!previewClasses.has(classKey(turma.codigo)))
      previewClasses.set(classKey(turma.codigo), {
        id: -index - 1,
        codigo: classKey(turma.codigo),
        nome: turma.nome,
        etapa: turma.etapa,
        turno: turma.turno,
      });
  }
  return previewClasses;
}

/** Read and validate before materializing years/classes: preview and cancellation perform no DML. */
async function previewRelationV9(
  database: GradebookPostgresWritePortV1,
  request: GradebookRelationImportRequestV9,
  actorId: string | undefined,
): Promise<{
  existing: ReturnType<typeof parseExistingRelationBindingsV9>;
  classRows: readonly Row[];
}> {
  const classRows = await all<Row>(
    database,
    'SELECT id, codigo, nome, etapa, turno FROM gradebook.turma WHERE ano=$1 ORDER BY id',
    [request.ano],
  );
  const existingRows = await all<Row>(
    database,
    `SELECT v.turma_id, v.numero, v.aluno_id, v.situacao, v.turma_relacionada_id, a.nome, a.student_uid::text
     FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id
     WHERE v.ano=$1 ORDER BY v.turma_id,v.numero`,
    [request.ano],
  );
  const existing = parseExistingRelationBindingsV9(existingRows);
  const previewClasses = previewRelationClassesV9(request, classRows);
  const digest = () =>
    relationMovementDigestV9(database, request, actorId!, classRows, existingRows);
  if (request.movementReview && (!actorId || request.movementReview.digest !== (await digest())))
    throw new RelationalImportErrorV9(
      'conflict',
      'A conferência mudou. Confira novamente as movimentações deste arquivo.',
    );
  let previewPlan: RelationPlanV9;
  try {
    previewPlan = buildRelationPlanV9(request, previewClasses, existing);
  } catch (cause) {
    if (!(cause instanceof RelationPlanErrorV9)) throw cause;
    const movementReview =
      cause.movementGroups && actorId
        ? { digest: await digest(), groups: cause.movementGroups }
        : undefined;
    throw new RelationalImportErrorV9(cause.state, cause.reason, movementReview);
  }
  await assertRelationIdentityEvidenceV9(database, request, previewPlan);
  return { existing, classRows };
}

async function persistRelation(
  database: GradebookPostgresWritePortV1,
  request: GradebookRelationImportRequestV9,
  state: ImportStateV9,
  actorId: string | undefined,
): Promise<void> {
  if (isReportYearV1(request.ano))
    throw new RelationalImportErrorV9(
      'conflict',
      `A lista de alunos de ${request.ano} vem do relatório do Smecel, sem Relação.`,
    );
  const { existing, classRows } = await previewRelationV9(database, request, actorId);
  await lockAcademicYear(database, request.ano);
  const year = await first<Row>(database, 'SELECT ano FROM gradebook.ano_letivo WHERE ano = $1', [
    request.ano,
  ]);
  if (!year) {
    // With the rules of the nearest year, as a year opened in Configurações takes the last one's.
    const created = await changedRun(
      database,
      state,
      `INSERT INTO gradebook.ano_letivo (ano,notas_no_site,minimo_aprovacao,max_componentes_conselho,
        nomes_avaliacoes,max_recuperacoes_regimento,bloquear_conselho_anterior,
        total_anual,trimestre_total,trimestre_qualitativo,trimestre_avaliacao1)
      SELECT $1::smallint,false,minimo_aprovacao,max_componentes_conselho,
        nomes_avaliacoes,max_recuperacoes_regimento,bloquear_conselho_anterior,
        total_anual,trimestre_total,trimestre_qualitativo,trimestre_avaliacao1
      FROM gradebook.ano_letivo ORDER BY abs(ano-$1),ano LIMIT 1`,
      [request.ano],
    );
    if (created === 0)
      throw new RelationalImportErrorV9(
        'blocked',
        `O Banco não tem nenhum ano letivo de onde ${request.ano} copie os valores das notas.`,
      );
  }

  const classes = await resolveRelationClasses(database, state, request, classRows);
  const plan = relationPlanOrThrowV9(request, classes, existing);
  state.warnings = plan.warnings;

  const studentNames = new Map(existing.map((binding) => [binding.alunoId, binding.nome]));
  const alunoForSource = new Map<number, number>();
  for (const component of plan.components) {
    const alunoId = await resolveRelationComponentStudentV9(
      database,
      state,
      request,
      component,
      studentNames,
    );
    for (const item of component.items) alunoForSource.set(item.index, alunoId);
  }

  for (const item of plan.orderedSource) {
    const alunoId = alunoForSource.get(item.index);
    if (alunoId === undefined) throw new Error('component-aluno-missing');
    const current = plan.existingByBinding.get(relationBindingKeyV9(item.turmaId, item.numero));
    await persistRelationBindingV9(database, state, request, item, alunoId, current);
  }
  await markBindingsOutsideRelationV1(database, request.ano, classes, plan.orderedSource);
}

/**
 * A line deleted from the Relação keeps its student (the import only adds and updates); the place
 * is marked as no longer in the Relação, and cleared when the line comes back. Only the Conciliação's
 * "Excluir aluno lançado por engano" reads it. Not an academic change: it is not counted as a write.
 */
async function markBindingsOutsideRelationV1(
  database: GradebookPostgresWritePortV1,
  year: number,
  classes: ReadonlyMap<string, ExistingClassV9>,
  source: readonly { readonly turmaId: number; readonly numero: number }[],
): Promise<void> {
  // Read first: an unchanged Relação writes nothing.
  const changes = await all<Row>(
    database,
    `SELECT v.turma_id,v.numero,a.fora FROM gradebook.vinculo v
     CROSS JOIN LATERAL (SELECT NOT EXISTS(
       SELECT 1 FROM jsonb_to_recordset($2::text::jsonb) AS f(t integer,n smallint)
       WHERE f.t=v.turma_id AND f.n=v.numero) AS fora) a
     WHERE v.ano=$1 AND v.turma_id IN (SELECT jsonb_array_elements_text($3::text::jsonb)::integer)
       AND v.fora_da_relacao IS DISTINCT FROM a.fora`,
    [
      year,
      JSON.stringify(source.map((item) => ({ t: item.turmaId, n: item.numero }))),
      JSON.stringify([...classes.values()].map((item) => item.id)),
    ],
  );
  if (changes.length === 0) return;
  await run(
    database,
    `UPDATE gradebook.vinculo v SET fora_da_relacao=c.fora
     FROM jsonb_to_recordset($1::text::jsonb) AS c(t integer,n smallint,fora boolean)
     WHERE v.turma_id=c.t AND v.numero=c.n`,
    [
      JSON.stringify(
        changes.map((row) => ({
          t: asNumber(row.turma_id, 'turma-id'),
          n: asNumber(row.numero, 'numero'),
          fora: isDatabaseTrueV9(row.fora),
        })),
      ),
    ],
  );
}

async function resolveProfessor(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  request: GradebookNotesImportRequestV9,
): Promise<number> {
  const current = await first<Row>(
    database,
    `SELECT id, nome FROM gradebook.professor WHERE ano = $1 AND lower(btrim(nome)) = lower(btrim($2))`,
    [request.ano, request.professor],
  );
  if (!current) {
    const created = await changedFirst<Row>(
      database,
      state,
      `INSERT INTO gradebook.professor (ano, nome) VALUES ($1, $2) RETURNING id`,
      [request.ano, request.professor.trim()],
      false,
    );
    return asNumber(created.id, 'professor-id');
  }
  const id = asNumber(current.id, 'professor-id');
  if (String(current.nome) !== request.professor.trim()) {
    await changedRun(
      database,
      state,
      `UPDATE gradebook.professor SET nome = $1 WHERE id = $2`,
      [request.professor.trim(), id],
      false,
    );
  }
  return id;
}

async function resolveDiscipline(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  request: GradebookNotesImportRequestV9,
  name: string,
): Promise<number> {
  const current = await first<Row>(
    database,
    `SELECT id, nome FROM gradebook.disciplina WHERE ano = $1 AND lower(btrim(nome)) = lower(btrim($2))`,
    [request.ano, name],
  );
  if (!current) {
    const created = await changedFirst<Row>(
      database,
      state,
      `INSERT INTO gradebook.disciplina (ano, nome) VALUES ($1, $2) RETURNING id`,
      [request.ano, name.trim()],
    );
    return asNumber(created.id, 'disciplina-id');
  }
  const id = asNumber(current.id, 'disciplina-id');
  if (String(current.nome) !== name.trim()) {
    // A shared subject label may affect classes outside this file's offers.
    state.globalAcademicChange = true;
    await changedRun(database, state, `UPDATE gradebook.disciplina SET nome = $1 WHERE id = $2`, [
      name.trim(),
      id,
    ]);
  }
  return id;
}

type InstrumentStateV9 = ImportInstrumentStateV11;

interface OfferInstrumentReconciliationV9 {
  readonly database: GradebookPostgresWritePortV1;
  readonly state: ImportStateV9;
  readonly request: GradebookNotesImportRequestV9;
  readonly offer: GradebookImportOfferV9;
  readonly ofertaId: number;
  readonly turmaId: number;
  readonly bindings: ReadonlyMap<string, number>;
  readonly existingInstruments: Map<string, InstrumentStateV9>;
  readonly observedInstruments: Set<number>;
  readonly notes: Map<string, number | null>;
}

async function reconcileInstrumentNotesV9(
  scope: OfferInstrumentReconciliationV9,
  term: GradebookImportTermV9,
  column: number,
  instrument: InstrumentStateV9,
  hasValue: boolean,
): Promise<void> {
  const { database, state, request, offer, turmaId, bindings, observedInstruments, notes } = scope;
  const slot = term.instrumentos[column]![0];
  const activeInstrument = isRelationalInstrumentActiveV9({
    slot,
    metadata: instrument,
    hasValue,
    observed: observedInstruments.has(instrument.id),
  });
  const retainBlank = activeInstrument;

  for (const [numero, values] of term.alunos) {
    const alunoId = bindings.get(`${turmaId}:${numero}`);
    if (alunoId === undefined) {
      const missing = `Aluno número ${numero} não existe na turma ${offer.turmaCodigo}.`;
      throw missingFromListV9(request.ano, `${missing} Importe a Relação primeiro.`, missing);
    }
    const noteKey = `${instrument.id}:${alunoId}`;
    const mutation = resolveRelationalNoteMutationV9({
      target: values[column]!,
      previous: notes.get(noteKey) ?? null,
      observed: notes.has(noteKey),
      retainBlank,
    });

    if (mutation.kind === 'preserve') continue;
    if (mutation.kind === 'delete') {
      await gradeRun(database, state, SQL.noteDelete, [instrument.id, alunoId]);
      notes.delete(noteKey);
      continue;
    }
    if (mutation.kind === 'insert') {
      await gradeRun(database, state, SQL.noteInsert, [instrument.id, alunoId, mutation.value]);
      notes.set(noteKey, mutation.value);
      continue;
    }
    await gradeRun(database, state, SQL.noteUpdate, [mutation.value, instrument.id, alunoId]);
    notes.set(noteKey, mutation.value);
  }
}

/** One offer of the spreadsheet, resolved: its class, its offer id, the class's numbers and what is stored. */
type OfferTargetV9 = {
  offer: GradebookImportOfferV9;
  turmaId: number;
  ofertaId: number;
  bindings: ReadonlyMap<string, number>;
  readState: ImportOfferReadStateV11;
};

/** The student's closing row after the change: deleted when it became empty, created or updated. */
async function writeClosingRowV9(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  {
    ofertaId,
    alunoId,
    current,
    next,
    empty,
    closing,
  }: {
    ofertaId: number;
    alunoId: number;
    current: RelationalClosingStateV9;
    next: ReturnType<typeof resolveRelationalClosingUpdateV9>['next'];
    empty: boolean;
    closing: ImportOfferReadStateV11['closing'];
  },
) {
  if (empty && current.exists) {
    await gradeRun(database, state, SQL.closingDelete, [ofertaId, alunoId]);
    closing.delete(alunoId);
    return;
  }
  if (empty) return;
  if (!current.exists) {
    await gradeRun(database, state, SQL.closingInsert, [
      ofertaId,
      alunoId,
      next.am[0],
      next.am[1],
      next.am[2],
      next.rec[0],
      next.rec[1],
      next.rec[2],
      next.ncMask,
      next.rrMask,
      next.u,
    ]);
  } else {
    await gradeRun(database, state, SQL.closingUpdate, [
      next.am[0],
      next.am[1],
      next.am[2],
      next.rec[0],
      next.rec[1],
      next.rec[2],
      next.ncMask,
      next.rrMask,
      next.u,
      ofertaId,
      alunoId,
    ]);
  }
  closing.set(alunoId, { ...next, exists: true });
}

/** Each student's AM per term and REC/U from the file, keyed by the student bound to that number. */
function closingPatchesV9(
  offer: GradebookImportOfferV9,
  turmaId: number,
  bindings: ReadonlyMap<string, number>,
) {
  const patches = new Map<number, RelationalClosingPatchV9>();
  for (const term of offer.trimestres) {
    for (const [numero, , am] of term.alunos) {
      const alunoId = bindings.get(`${turmaId}:${numero}`);
      if (alunoId === undefined)
        throw new RelationalImportErrorV9(
          'blocked',
          `Aluno número ${numero} não existe na turma ${offer.turmaCodigo}.`,
        );
      const patch = patches.get(alunoId) ?? {};
      const ams: [GradebookImportCellV9?, GradebookImportCellV9?, GradebookImportCellV9?] = patch.am
        ? [...patch.am]
        : [];
      ams[term.trimestre - 1] = am;
      patches.set(alunoId, { ...patch, am: ams });
    }
  }
  for (const [numero, rec1, rec2, rec3, u] of offer.recuperacao ?? []) {
    const alunoId = bindings.get(`${turmaId}:${numero}`);
    if (alunoId === undefined)
      throw new RelationalImportErrorV9(
        'blocked',
        `Aluno REC número ${numero} não existe na turma ${offer.turmaCodigo}.`,
      );
    const patch = patches.get(alunoId) ?? {};
    patches.set(alunoId, { ...patch, rec: [rec1, rec2, rec3], u });
  }
  return patches;
}

async function processOffer(
  database: GradebookPostgresWritePortV1,
  state: ImportStateV9,
  request: GradebookNotesImportRequestV9,
  { offer, turmaId, ofertaId, bindings, readState }: OfferTargetV9,
): Promise<void> {
  const { instruments: existingInstruments, notes, observedInstruments, closing } = readState;
  // A repeated SQL identity can occur under collation differences. Refresh only at the
  // offer boundary; instrument activity within this offer uses its original observations.
  observedInstruments.clear();
  for (const key of notes.keys()) observedInstruments.add(Number(key.split(':')[0]));
  const plan = buildRelationalImportInstrumentPlanV11({
    ofertaId,
    offer,
    instruments: existingInstruments,
  });
  const instrumentWrites = await materializeRelationalImportInstrumentPlanV11(
    database,
    request.ano,
    plan,
    readState,
  );
  state.writes += instrumentWrites;
  state.academicWrites += instrumentWrites;
  const scope: OfferInstrumentReconciliationV9 = {
    database,
    state,
    request,
    offer,
    ofertaId,
    turmaId,
    bindings,
    existingInstruments,
    observedInstruments,
    notes,
  };
  for (const entry of plan.entries) {
    const instrument = existingInstruments.get(entry.key);
    if (!instrument) throw new Error('gradebook-import-planned-instrument-unresolved');
    await reconcileInstrumentNotesV9(scope, entry.term, entry.column, instrument, entry.hasValue);
  }

  const patches = closingPatchesV9(offer, turmaId, bindings);

  for (const [alunoId, patch] of patches) {
    const current: RelationalClosingStateV9 = closing.get(alunoId) ?? {
      exists: false,
      am: [null, null, null],
      rec: [null, null, null],
      ncMask: 0,
      rrMask: 0,
      u: null,
    };
    const { next, changes, empty } = resolveRelationalClosingUpdateV9(current, patch);
    if (changes.length === 0) continue;
    const importId = await ensureImport(database, state, request, 2);
    for (const change of changes) {
      state.writes += await run(database, SQL.closingHistory, [
        importId,
        ofertaId,
        alunoId,
        change.campo,
        change.oldValue,
        change.newValue,
        change.oldState,
        change.newState,
      ]);
    }
    await writeClosingRowV9(database, state, { ofertaId, alunoId, current, next, empty, closing });
  }
}

/** Each offer in its class, at most once per class and subject; a missing class blocks the file. */
function preparedOffersV9(
  request: GradebookNotesImportRequestV9,
  classes: ReadonlyMap<string, number>,
) {
  const seen = new Set<string>();
  const prepared: Array<{ sourceIndex: number; offer: GradebookImportOfferV9; turmaId: number }> =
    [];
  for (const [sourceIndex, offer] of request.ofertas.entries()) {
    const turmaId = classes.get(classKey(offer.turmaCodigo));
    if (turmaId === undefined) {
      throw missingFromListV9(
        request.ano,
        `Turma ${offer.turmaCodigo} não existe na Relação ${request.ano}.`,
        `Turma ${offer.turmaCodigo} não está na lista de alunos de ${request.ano}.`,
      );
    }
    const key = `${turmaId}:${dbNameKey(offer.disciplina)}`;
    if (seen.has(key))
      throw new RelationalImportErrorV9(
        'blocked',
        `Oferta duplicada: ${offer.turmaCodigo} / ${offer.disciplina}.`,
      );
    seen.add(key);
    prepared.push({ sourceIndex, offer, turmaId });
  }
  return prepared;
}

/** The classes of the year by their code and, in each, who has every number of the call. */
async function rosterOfV9(database: GradebookPostgresWritePortV1, year: number) {
  const classes = new Map<string, number>();
  for (const row of await all<Row>(
    database,
    `SELECT id, codigo FROM gradebook.turma WHERE ano = $1`,
    [year],
  ))
    classes.set(classKey(String(row.codigo)), asNumber(row.id, 'turma-id'));
  const bindings = new Map<string, number>();
  const classStudents = new Map<number, Set<number>>();
  for (const row of await all<Row>(
    database,
    `SELECT turma_id, numero, aluno_id FROM gradebook.vinculo WHERE ano = $1`,
    [year],
  )) {
    const turmaId = asNumber(row.turma_id, 'turma-id');
    const numero = asNumber(row.numero, 'numero');
    const alunoId = asNumber(row.aluno_id, 'aluno-id');
    bindings.set(`${turmaId}:${numero}`, alunoId);
    const students = classStudents.get(turmaId) ?? new Set<number>();
    students.add(alunoId);
    classStudents.set(turmaId, students);
  }
  return { classes, bindings, classStudents };
}

/** Refuses the workbooks of a year that is not there, or whose grades are typed in the site. */
async function requireWorkbookYearV9(
  database: GradebookPostgresWritePortV1,
  year: number,
): Promise<void> {
  const found = await first<Row>(
    database,
    `SELECT ano, notas_no_site::int AS from_portal FROM gradebook.ano_letivo WHERE ano = $1`,
    [year],
  );
  if (!found)
    throw missingFromListV9(year, `Relação ${year} ainda não foi importada.`, yearToOpenV1(year));
  if (isReportYearV1(year) && asNumber(found.from_portal, 'from-portal') === 1)
    throw new RelationalImportErrorV9(
      'blocked',
      `As notas de ${year} são lançadas no Portal do Professor.`,
    );
}

async function persistNotes(
  database: GradebookPostgresWritePortV1,
  request: GradebookNotesImportRequestV9,
  state: ImportStateV9,
): Promise<void> {
  await requireWorkbookYearV9(database, request.ano);
  const { classes, bindings, classStudents } = await rosterOfV9(database, request.ano);
  const professorId = await resolveProfessor(database, state, request);
  const prepared = preparedOffersV9(request, classes);
  // Until 2026 only a change of a result is registered. From 2027 on the first workbook is too, even
  // blank: it closes "Reorganizar chamada" (registrations/roll-call-v1.ts).
  if (isReportYearV1(request.ano) && !(await gradesWorkbookReadV1(database, request.ano)))
    await ensureImport(database, state, request, 2);
  const catalog = await resolveRelationalImportCatalogV11(
    database,
    request.ano,
    professorId,
    prepared.map(({ sourceIndex, offer, turmaId }) => ({
      sourceIndex,
      turmaId,
      name: offer.disciplina,
    })),
    async (name) => {
      const before = state.academicWrites;
      const id = await resolveDiscipline(database, state, request, name);
      return { id, changed: state.academicWrites > before };
    },
  );
  state.writes += catalog.writes;
  state.academicWrites += catalog.writes;
  state.globalAcademicChange ||= catalog.globalAcademicChange;
  for (let offset = 0; offset < prepared.length; offset += IMPORT_OFFER_READ_BLOCK_SIZE_V11) {
    const block = prepared.slice(offset, offset + IMPORT_OFFER_READ_BLOCK_SIZE_V11);
    const offerIds = [
      ...new Set(block.map(({ sourceIndex }) => catalog.offers.get(sourceIndex)!.ofertaId)),
    ];
    const readSet = await loadRelationalImportReadSetV11(database, request.ano, offerIds);
    for (const { sourceIndex, offer, turmaId } of block) {
      const resolved = catalog.offers.get(sourceIndex)!;
      const before = state.academicWrites;
      await processOffer(database, state, request, {
        offer,
        turmaId,
        ofertaId: resolved.ofertaId,
        bindings,
        readState: readSet.get(resolved.ofertaId)!,
      });
      // Metadata changes can affect every student in the source class, including
      // observations outside the supplied student slice. Keep the Portal scope conservative.
      if (resolved.catalogChanged || state.academicWrites > before) {
        for (const studentId of classStudents.get(turmaId) ?? [])
          state.sourceStudentIds.add(studentId);
      }
    }
  }
}

export function createRelationalImportWriter(
  database: GradebookPostgresWritePortV1,
  actorId?: string,
) {
  return {
    async execute(
      request: GradebookImportPersistenceRequestV9,
    ): Promise<GradebookImportPersistenceResponseV9> {
      try {
        const result = await requireTransactionDatabaseV1(database).transaction(
          async (transaction) => {
            if (request.operation === 'persist-relacao')
              await lockYearResetV1(transaction, request.ano, 'preview');
            else await lockAcademicYear(transaction, request.ano);
            const state: ImportStateV9 = {
              importId: null,
              writes: 0,
              academicWrites: 0,
              gradeWrites: 0,
              sourceStudentIds: new Set(),
              globalAcademicChange: false,
              warnings: [],
            };
            if (request.operation === 'persist-relacao')
              await persistRelation(transaction, request, state, actorId);
            else await persistNotes(transaction, request, state);
            if (state.writes > 0)
              await recordImportResetWriteV1(
                transaction,
                request.ano,
                request.operation === 'persist-relacao' ? 'relation' : 'marks',
                {
                  changed: state.academicWrites > 0,
                  studentIds: state.globalAcademicChange ? [] : [...state.sourceStudentIds],
                },
              );
            return state;
          },
        );
        return {
          transportVersion: 9,
          state: result.writes === 0 ? 'no-changes' : 'applied',
          summary: {
            committedWrites: { academicRecordVersions: result.gradeWrites, total: result.writes },
          },
          ...(result.warnings.length > 0 ? { warnings: result.warnings } : {}),
        };
      } catch (cause) {
        if (cause instanceof RelationalImportErrorV9) {
          return cause.response();
        }
        const code =
          cause !== null && typeof cause === 'object' && 'code' in cause ? String(cause.code) : '';
        if (code === '23505' || code === '23503' || code === '23514') {
          return {
            transportVersion: 9,
            state: 'conflict',
            reason:
              'O estado acadêmico mudou ou violou uma regra de integridade durante a importação.',
          };
        }
        throw cause;
      }
    },
  };
}
