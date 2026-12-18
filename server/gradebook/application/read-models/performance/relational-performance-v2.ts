import {
  assessmentLabelV1,
  assessmentNamesSchemaV1,
} from '../../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { INSTRUMENT_DESCRIPTION_MAX_CHARS_V9 } from '../../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { ACTIVE_INSTRUMENT_PREDICATE_V1 } from '../../../persistence/postgres/active-instrument-predicate-v1';
import { createGradebookPostgresParametersV1 as parameters } from '../../../persistence/postgres/postgres-parameters-v1';
import {
  compareSourceSubjectPresentationV1,
  sourceSubjectAbbreviationV1,
} from '../../../../../shared/gradebook-contracts/source/subject-abbreviations-v1';
import { termRecoveryVisibilityV1 } from '../../../../../src/gradebook-domain/calculations/simplified/term-recovery-visibility-v1';
import {
  performanceRequestSchemaV2,
  performanceResponseSchemaV2,
  performanceResponseMatchesV2,
  PERFORMANCE_LIMITS_V2,
  type PerformanceMatrixV2,
  type PerformanceRequestV2,
  type PerformanceResponseV2,
  type PerformanceRowV2,
  type PerformanceOfferV2,
  type PerformanceFailureV2,
} from '../../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import {
  councilRecordV1,
  effectiveCouncilDecisionV1,
  resolveSimplifiedAnnualOutcomeV1,
} from '../../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1';
import {
  gradesDecideYearV1,
  specialStudentV1,
  resolveSimplifiedRegimentV1,
  type SimplifiedInstrumentSlotV1,
  type SimplifiedAcademicTermV1,
  type SimplifiedRecoveryValueV1,
} from '../../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import {
  type GradebookPostgresWritePortV1,
  type GradebookPostgresScalarV1,
  type GradebookPostgresReadPortV1,
  transactionalDatabaseV1,
} from '../../../persistence/postgres/postgres-database-v1';

import {
  projectPerformanceFactsV2,
  performanceCellV2,
  performanceRecoveryCellIsRelevantV2,
  EMPTY_PERFORMANCE_CLOSING_V2,
  type PerformanceFactV2,
  type PerformanceClosingV2,
  type PerformanceProjectionV2,
} from '../../results/relational-performance-facts-v2';

type Row = Record<string, unknown>;
const fail = (state: PerformanceFailureV2): PerformanceResponseV2 => ({
  transportVersion: 2,
  state,
});
const integer = (value: unknown): number => {
  if (typeof value !== 'number' || !Number.isSafeInteger(value))
    throw new Error('invalid-performance-row');
  return value;
};
const nullable = (value: unknown): number | null =>
  value === null || value === undefined ? null : integer(value);
const text = (value: unknown): string => {
  if (typeof value !== 'string' || !value.trim()) throw new Error('invalid-performance-row');
  return value;
};
const all = (
  db: GradebookPostgresReadPortV1,
  sql: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<readonly Row[]> => db.query<Row>(sql, values);
const STATUS_LABELS = {
  1: 'Especial',
  2: 'Assistido',
  3: 'Desistente',
  4: 'Transferido',
  5: 'Falecido',
  7: 'Estava no',
} as const;
const DECISION_LABELS = {
  1: 'APROVADO PELO CONSELHO',
  2: 'REPROVADO PELO CONSELHO',
  3: 'REPROVADO POR FALTA',
} as const;
const TERMS = [1, 2, 3] as const;

function student(row: Row): PerformanceRowV2['student'] {
  const status = nullable(row.situacao) as PerformanceRowV2['student']['status'];
  const relatedClass =
    typeof row.turma_relacionada_codigo === 'string' && row.turma_relacionada_codigo.trim()
      ? row.turma_relacionada_codigo.trim()
      : null;
  return {
    id: integer(row.id),
    name: text(row.nome),
    number: integer(row.numero),
    status,
    statusLabel: statusLabelV2(status, relatedClass),
    indicatorEligible: gradesDecideYearV1(status),
  };
}
function offer(row: Row): PerformanceOfferV2 {
  return {
    id: integer(row.id),
    subject: {
      id: integer(row.disciplina_id),
      label: text(row.disciplina_nome),
      abbreviation: sourceSubjectAbbreviationV1(text(row.disciplina_nome)),
    },
    teacher: { id: integer(row.professor_id), label: text(row.professor_nome) },
  };
}
function orderOffers(left: PerformanceOfferV2, right: PerformanceOfferV2): number {
  return (
    compareSourceSubjectPresentationV1(left.subject.label, right.subject.label) ||
    left.id - right.id
  );
}
function closing(row: Row): PerformanceClosingV2 {
  const nc = integer(row.rec_nc_mask ?? 0);
  // "R/R" as the teacher typed it in the sheet: only how the recovery reads, never a result.
  const rr = integer(row.rec_rr_mask ?? 0);
  const rec = TERMS.map((term): SimplifiedRecoveryValueV1 => {
    const bit = 1 << (term - 1);
    if ((nc & bit) !== 0) return 'NC';
    if ((rr & bit) !== 0) return 'RR';
    return nullable(row[`rec${term}`]);
  }) as unknown as PerformanceClosingV2['rec'];
  return {
    am: [nullable(row.am1_fonte), nullable(row.am2_fonte), nullable(row.am3_fonte)],
    rec,
    u: nullable(row.u_fonte),
  };
}
function makeRow(
  source: Row,
  projections: readonly PerformanceProjectionV2[],
  request: Exclude<PerformanceRequestV2, { operation: 'classes' }>,
  maxCouncilComponents: number,
  previousCouncilRule: boolean,
): PerformanceRowV2 {
  const approvedByPreviousCouncil =
    source.conselho_anterior === true || source.conselho_anterior === 1;
  const info =
    request.operation !== 'cell-detail' &&
    request.previousCouncil === true &&
    approvedByPreviousCouncil
      ? { ...student(source), previousCouncil: true as const }
      : student(source);
  const completeDefinitions = projections.every((value) => value.recovery !== null);
  // Terminal states are resolved by the central engine even when grade definitions are missing.
  // Missing component definitions are never omitted to manufacture a passing annual result.
  const annual =
    !info.indicatorEligible || completeDefinitions
      ? resolveSimplifiedAnnualOutcomeV1({
          status: info.status,
          components: projections.flatMap((value) => (value.recovery ? [value.recovery] : [])),
          maxCouncilComponents,
          previousCouncilApproval: previousCouncilRule && approvedByPreviousCouncil,
        })
      : null;
  const decision = effectiveCouncilDecisionV1(
    info.status,
    annual,
    councilRecordV1(nullable(source.decisao)).decision,
  );
  return {
    student: info,
    calculatedAnnual: annual
      ? {
          state: annual.state,
          label: annual.visibleResult,
          councilEligibility: annual.councilEligibility,
          councilBlock: annual.councilBlock ?? null,
        }
      : null,
    formalCouncilDecision:
      decision === null ? null : { code: decision, label: DECISION_LABELS[decision] },
    cells: projections.map((value) =>
      performanceCellV2(value, request.period, request.mode, {
        provisional: request.operation !== 'cell-detail' && request.provisional === true,
      }),
    ),
  };
}

/** The enrolment status in words; a transfer names the class the student came from. */
function statusLabelV2(status: keyof typeof STATUS_LABELS | null, relatedClass: string | null) {
  if (status === null) return 'Em curso';
  return status === 7 && relatedClass !== null
    ? `ESTAVA NO ${relatedClass}`
    : STATUS_LABELS[status];
}

type PerformanceDetailRequestV2 = Exclude<PerformanceRequestV2, { operation: 'classes' }>;
type PerformanceOptionsV2 = {
  readonly descriptionOfferId?: number;
  readonly includeInstrumentDescriptions?: boolean;
};

/** The classes of the year, one page at a time, with the status options of the filter. */
async function readClassesV2(
  db: GradebookPostgresReadPortV1,
  request: Extract<PerformanceRequestV2, { operation: 'classes' }>,
  common: {
    transportVersion: 2;
    state: 'ready';
    authority: 'calculated-preview';
    context: { year: number; minimumApprovalMilli: number; maxCouncilComponents: number };
    readAt: string;
  },
): Promise<PerformanceResponseV2> {
  const classesQuery = parameters();
  const classesYear = classesQuery.param(request.year);
  const classesLimit = classesQuery.param(request.limit + 1);
  const classesOffset = classesQuery.param(request.offset);
  const rows = await all(
    db,
    `SELECT id, codigo FROM gradebook.turma WHERE ano = ${classesYear} ORDER BY codigo COLLATE "C", id LIMIT ${classesLimit} OFFSET ${classesOffset}`,
    classesQuery.values,
  );
  const nextOffset = rows.length > request.limit ? request.offset + request.limit : null;
  if (nextOffset !== null && nextOffset > 100_000) return fail('scope-too-large');
  return {
    ...common,
    operation: 'classes',
    statusOptions: [
      { value: null, label: 'Em curso' },
      ...([1, 2, 3, 4, 5, 7] as const).map((value) => ({
        value,
        label: STATUS_LABELS[value],
      })),
    ],
    classes: rows
      .slice(0, request.limit)
      .map((value) => ({ id: integer(value.id), label: text(value.codigo) })),
    nextOffset,
  };
}

/** The class's students (or the one asked for), bounded to one more than the limit. */
async function readStudentsV2(
  db: GradebookPostgresReadPortV1,
  request: PerformanceDetailRequestV2,
) {
  const specificStudent = request.operation !== 'matrix';
  const studentsQuery = parameters();
  const studentsYear = studentsQuery.param(request.year);
  const studentsClass = studentsQuery.param(request.classId);
  const studentsFilter = specificStudent
    ? `AND a.id=${studentsQuery.param(request.studentId)}`
    : '';
  const studentsLimit = studentsQuery.param(PERFORMANCE_LIMITS_V2.students + 1);
  return all(
    db,
    `SELECT a.id,COALESCE(presentation.name,a.nome) AS nome,v.numero,v.situacao,tr.codigo AS turma_relacionada_codigo,cd.decisao,a.conselho_anterior
    FROM gradebook.vinculo v
    JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    LEFT JOIN gradebook.student_presentation_v1 presentation ON presentation.student_id=a.id AND presentation.academic_year=a.ano
    LEFT JOIN gradebook.turma tr ON tr.id=v.turma_relacionada_id AND tr.ano=v.ano
    LEFT JOIN gradebook.conselho_decisao cd ON cd.aluno_id=a.id
    WHERE v.ano=${studentsYear} AND v.turma_id=${studentsClass} AND v.situacao IS DISTINCT FROM 6 ${studentsFilter}
    ORDER BY v.numero,a.id LIMIT ${studentsLimit}`,
    studentsQuery.values,
  );
}

/** The class's offers, in subject order: one component's detail needs them all too, for the
 * regimento counts the recoveries of every component. */
async function readOffersV2(db: GradebookPostgresReadPortV1, request: PerformanceDetailRequestV2) {
  const offersQuery = parameters();
  const offersYear = offersQuery.param(request.year);
  const offersClass = offersQuery.param(request.classId);
  const offersLimit = offersQuery.param(PERFORMANCE_LIMITS_V2.offers + 1);
  return (
    await all(
      db,
      `SELECT o.id,o.disciplina_id,d.nome AS disciplina_nome,o.professor_id,p.nome AS professor_nome
    FROM gradebook.oferta o
    JOIN gradebook.disciplina d ON d.id=o.disciplina_id AND d.ano=o.ano
    JOIN gradebook.professor p ON p.id=o.professor_id AND p.ano=o.ano
    WHERE o.ano=${offersYear} AND o.turma_id=${offersClass}
    ORDER BY d.nome COLLATE "C",o.id LIMIT ${offersLimit}`,
      offersQuery.values,
    )
  )
    .map(offer)
    .sort(orderOffers);
}

/** The instrument description column: every one (one student in full), one chosen offer's, labels
 * within the import limit, or none. */
function factsDescriptionV2(
  factsQuery: ReturnType<typeof parameters>,
  named: boolean,
  options: PerformanceOptionsV2,
) {
  // One SQL expression, chosen by the reading's scope.
  if (named /* NOSONAR */) {
    return 'i.descricao';
  } else if (options.descriptionOfferId !== undefined) {
    return `CASE WHEN o.id=${factsQuery.param(options.descriptionOfferId)} THEN i.descricao ELSE NULL::text END`;
  } else if (options.includeInstrumentDescriptions === true) {
    return `CASE WHEN char_length(i.descricao) <= ${INSTRUMENT_DESCRIPTION_MAX_CHARS_V9} THEN i.descricao ELSE NULL::text END`;
  } else {
    return 'NULL::text';
  }
}

/** Every instrument, mark and closing of the bounded scope, grouped by student and offer. */
async function readGroupedFactsV2(
  db: GradebookPostgresReadPortV1,
  request: PerformanceDetailRequestV2,
  options: PerformanceOptionsV2,
  assessmentNames: ReturnType<typeof assessmentNamesSchemaV1.parse>,
) {
  const specificStudent = request.operation !== 'matrix';
  const grouped = new Map<string, { facts: PerformanceFactV2[]; closing: PerformanceClosingV2 }>();
  // The V6 label budget is the import limit. Do not truncate a compound description into a
  // participation alias: oversized labels keep their original source and use a generic label.
  const factsQuery = parameters();
  // One student in full (the Conselho's phones) names its assessments as one cell does, and one
  // cell names its own.
  const named = request.operation === 'student-detail' && request.detail === true;
  const description = factsDescriptionV2(
    factsQuery,
    named,
    request.operation === 'cell-detail' ? { descriptionOfferId: request.offerId } : options,
  );
  // One query for the entire bounded scope. A detail restricts SQL to its student, not just its
  // response.
  const factsYear = factsQuery.param(request.year);
  const factsClass = factsQuery.param(request.classId);
  const factsStudent = specificStudent
    ? `AND v.aluno_id=${factsQuery.param(request.studentId)}`
    : '';
  const facts = await all(
    db,
    `SELECT v.aluno_id,o.id AS oferta_id,i.trimestre,i.slot,i.maximo,n.valor,n.instrumento_id IS NOT NULL AS observed,
    ${description} AS descricao,
    f.am1_fonte,f.am2_fonte,f.am3_fonte,f.rec1,f.rec2,f.rec3,f.rec_nc_mask,f.rec_rr_mask,f.u_fonte
    FROM gradebook.vinculo v JOIN gradebook.oferta o ON o.ano=v.ano AND o.turma_id=v.turma_id
    LEFT JOIN gradebook.instrumento i ON i.oferta_id=o.id AND ${ACTIVE_INSTRUMENT_PREDICATE_V1}
    LEFT JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.aluno_id=v.aluno_id
    LEFT JOIN gradebook.fechamento f ON f.oferta_id=o.id AND f.aluno_id=v.aluno_id
    WHERE v.ano=${factsYear} AND v.turma_id=${factsClass} AND v.situacao IS DISTINCT FROM 6
      ${factsStudent}
    ORDER BY v.aluno_id,o.id,i.trimestre,i.slot`,
    factsQuery.values,
  );
  for (const row of facts) {
    const key = `${integer(row.aluno_id)}:${integer(row.oferta_id)}`;
    const group = grouped.get(key) ?? { facts: [], closing: closing(row) };
    if (row.slot !== null) {
      const slot = integer(row.slot) as SimplifiedInstrumentSlotV1;
      group.facts.push({
        term: integer(row.trimestre) as SimplifiedAcademicTermV1,
        slot,
        maximumMilli: nullable(row.maximo),
        valueMilli: nullable(row.valor),
        observed: row.observed === true || row.observed === 1,
        label: assessmentLabelV1(
          slot,
          integer(row.trimestre),
          assessmentNames,
          typeof row.descricao === 'string' ? row.descricao : null,
        ),
      });
    }
    grouped.set(key, group);
  }
  return grouped;
}

/** The three terms of a cell detail: grades, recovery visibility, both cells and the instruments. */
function cellDetailTermsV2(projection: PerformanceProjectionV2) {
  return TERMS.map((term) => {
    const outcome = projection.terms[term - 1] ?? null;
    const visibility = termRecoveryVisibilityV1(outcome);
    return {
      term,
      ...visibility,
      regular: performanceCellV2(projection, term, 'regular'),
      recovery: performanceCellV2(projection, term, 'recovery'),
      quantitativeOriginalMilli: outcome?.quantitativeOriginalMilli ?? null,
      quantitativeConsideredMilli: outcome?.quantitativeConsideredMilli ?? null,
      qualitativeMilli: outcome?.qualitativeOperationalMilli ?? null,
      parallelMilli: outcome?.parallelMilli ?? null,
      parallelApplicable: outcome?.parallelApplicable ?? null,
      instruments: projection.facts
        .filter((value) => value.term === term)
        .map(({ slot, label, maximumMilli, valueMilli, observed }) => ({
          slot,
          label,
          maximumMilli: slot === 3 ? (outcome?.quantitativeMaximumMilli ?? null) : maximumMilli,
          valueMilli,
          ...(observed === true && valueMilli === null ? { notDone: true as const } : {}),
        })),
    };
  }) as Extract<PerformanceResponseV2, { operation: 'cell-detail' }>['terms'];
}

/** The trimesters of a component in which its class already has some grade. */
async function readClassGradedTermsV2(db: GradebookPostgresReadPortV1, offerId: number) {
  const query = parameters();
  const offer = query.param(offerId);
  const rows = await all(
    db,
    `SELECT DISTINCT i.trimestre FROM gradebook.instrumento i
    WHERE i.oferta_id = ${offer} AND EXISTS (SELECT 1 FROM gradebook.nota n
      WHERE n.instrumento_id = i.id AND n.valor IS NOT NULL)`,
    query.values,
  );
  return new Set(rows.map((row) => integer(row.trimestre)));
}

/** A component's trimesters and, asked by its window (`wholeYear`), its year: the recoveries' total
 * as it stands and, per trimester, whether the class has grades in it. */
async function cellDetailYearV2(
  db: GradebookPostgresReadPortV1,
  request: Extract<PerformanceRequestV2, { operation: 'cell-detail' }>,
  projection: PerformanceProjectionV2,
) {
  const terms = cellDetailTermsV2(projection);
  if (request.wholeYear !== true) return { terms };
  const graded = await readClassGradedTermsV2(db, request.offerId);
  return {
    terms: terms.map((term) => ({ ...term, classGraded: graded.has(term.term) })) as typeof terms,
    recoveryTotal: performanceCellV2(projection, 'annual', 'recovery', { provisional: true }),
  };
}

/** Whether every component of the class already has grades of the 3º trimestre in the Banco: the
 * moment the regimento starts to count (owner decision of 09/12/2026). Read with the class. */
const THIRD_TERM_READY_SQL_V2 = `EXISTS (SELECT 1 FROM gradebook.oferta o WHERE o.turma_id=t.id)
  AND NOT EXISTS (SELECT 1 FROM gradebook.oferta o WHERE o.turma_id=t.id
    AND NOT EXISTS (SELECT 1 FROM gradebook.instrumento i
      JOIN gradebook.nota n ON n.instrumento_id=i.id
      WHERE i.oferta_id=o.id AND i.trimestre=3 AND n.valor IS NOT NULL))`;

export async function readRelationalPerformanceV2(
  db: GradebookPostgresReadPortV1,
  request: PerformanceRequestV2,
  options: {
    readonly descriptionOfferId?: number;
    /** Internal V6 opt-in; preserve source labels in this same bounded snapshot query. */
    readonly includeInstrumentDescriptions?: boolean;
    readonly collect?: (values: ReadonlyMap<number, readonly PerformanceProjectionV2[]>) => void;
  } = {},
): Promise<PerformanceResponseV2> {
  const yearQuery = parameters();
  const [year] = await all(
    db,
    `SELECT ano, minimo_aprovacao, max_componentes_conselho,
    COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS assessment_names,
    COALESCE((to_jsonb(y)->>'max_recuperacoes_regimento')::integer,0) AS regiment_limit,
    COALESCE((to_jsonb(y)->>'bloquear_conselho_anterior')::boolean,false) AS previous_council_rule,
    to_char(transaction_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS read_at
    FROM gradebook.ano_letivo y WHERE ano = ${yearQuery.param(request.year)}`,
    yearQuery.values,
  );
  if (!year) return fail('not-found');
  const assessmentNames = assessmentNamesSchemaV1.parse(year.assessment_names ?? {});
  const common = {
    transportVersion: 2,
    state: 'ready',
    authority: 'calculated-preview',
    context: {
      year: integer(year.ano),
      minimumApprovalMilli: integer(year.minimo_aprovacao),
      maxCouncilComponents: integer(year.max_componentes_conselho),
    },
    readAt: text(year.read_at),
  } as const;
  // Not in common.context: that schema is strict and goes in every answer.
  const previousCouncilRule =
    year.previous_council_rule === true || year.previous_council_rule === 1;
  if (request.operation === 'classes') return readClassesV2(db, request, common);
  const classQuery = parameters();
  const classYearParam = classQuery.param(request.year);
  const classIdParam = classQuery.param(request.classId);
  const [classRow] = await all(
    db,
    `SELECT t.id, t.codigo, t.nome, ${THIRD_TERM_READY_SQL_V2} AS third_term_ready
    FROM gradebook.turma t WHERE t.ano = ${classYearParam} AND t.id = ${classIdParam}`,
    classQuery.values,
  );
  if (!classRow) return fail('not-found');
  const selected = {
    classGroup: {
      id: integer(classRow.id),
      label: text(classRow.codigo),
      name: text(classRow.nome),
    },
    period: request.period,
    mode: request.mode,
  };
  const specificStudent = request.operation !== 'matrix';
  const students = await readStudentsV2(db, request);
  if (specificStudent && students.length === 0) return fail('not-found');
  if (students.length > PERFORMANCE_LIMITS_V2.students) return fail('scope-too-large');
  const offers = await readOffersV2(db, request);
  const asked =
    request.operation === 'cell-detail' ? offers.findIndex(({ id }) => id === request.offerId) : 0;
  if (asked < 0) return fail('not-found');
  if (
    offers.length > PERFORMANCE_LIMITS_V2.offers ||
    students.length * offers.length > PERFORMANCE_LIMITS_V2.pairs
  )
    return fail('scope-too-large');
  if (new Set(offers.map((value) => value.subject.id)).size !== offers.length)
    return fail('ambiguous-offers');

  const grouped =
    students.length && offers.length
      ? await readGroupedFactsV2(db, request, options, assessmentNames)
      : new Map<string, { facts: PerformanceFactV2[]; closing: PerformanceClosingV2 }>();
  const regiment = {
    limit: integer(year.regiment_limit),
    ready: classRow.third_term_ready === true || classRow.third_term_ready === 1,
  };
  const project = (value: Row) => {
    // A recovery the sheet left blank and the Conselho recorded as missed (N/C) enters the
    // calculation of every component of the student.
    const { missingRecovery } = councilRecordV1(nullable(value.decisao));
    const special = specialStudentV1(student(value).status);
    const projectAll = (failsRegiment: boolean) =>
      offers.map((offering) => {
        const group = grouped.get(`${integer(value.id)}:${offering.id}`);
        return projectPerformanceFactsV2(
          offering.id,
          group?.facts ?? [],
          group?.closing ?? EMPTY_PERFORMANCE_CLOSING_V2,
          common.context.minimumApprovalMilli,
          missingRecovery,
          failsRegiment,
          special,
        );
      });
    const projections = projectAll(false);
    // The regimento is of the students whose year the grades decide.
    return student(value).indicatorEligible &&
      resolveSimplifiedRegimentV1(
        projections.map((item) => item.recovery),
        regiment,
      ).fails
      ? projectAll(true)
      : projections;
  };
  if (request.operation === 'cell-detail')
    return {
      ...common,
      ...selected,
      operation: 'cell-detail',
      student: student(students[0]!),
      offer: offers[asked]!,
      ...(await cellDetailYearV2(db, request, project(students[0]!)[asked]!)),
    };
  if (request.operation === 'student-detail') {
    const projections = project(students[0]!);
    options.collect?.(new Map([[integer(students[0]!.id), projections]]));
    return {
      ...common,
      ...selected,
      operation: 'student-detail',
      offers,
      row: makeRow(
        students[0]!,
        projections,
        request,
        common.context.maxCouncilComponents,
        previousCouncilRule,
      ),
      trajectory: projections.map((value) => ({
        offerId: value.offerId,
        terms: [
          performanceCellV2(value, 1, 'regular'),
          performanceCellV2(value, 2, 'regular'),
          performanceCellV2(value, 3, 'regular'),
        ],
        ...(request.detail === true ? { detail: cellDetailTermsV2(value) } : {}),
        ...(request.recovery === true
          ? {
              recovery: {
                terms: [
                  performanceCellV2(value, 1, 'recovery'),
                  performanceCellV2(value, 2, 'recovery'),
                  performanceCellV2(value, 3, 'recovery'),
                ],
                total: performanceCellV2(value, 'annual', 'recovery', {
                  provisional: request.provisional,
                }),
              },
            }
          : {}),
      })),
    };
  }
  const projections = new Map(students.map((value) => [integer(value.id), project(value)]));
  options.collect?.(projections);
  const allRows = students.map((value) =>
    makeRow(
      value,
      projections.get(integer(value.id))!,
      request,
      common.context.maxCouncilComponents,
      previousCouncilRule,
    ),
  );
  const statusRows = allRows.filter((value) => request.statuses.includes(value.student.status));
  const rows =
    request.mode === 'regular'
      ? statusRows
      : statusRows.filter(
          (value) =>
            value.student.indicatorEligible &&
            value.cells.some(performanceRecoveryCellIsRelevantV2),
        );
  return {
    ...common,
    ...selected,
    operation: 'matrix',
    offers,
    rows,
    statistics: performanceMatrixStatisticsV2(rows, allRows.length, request.mode),
  };
}

/** The matrix counts the screens read, for the matrix and for its projection to another term. */
export function performanceMatrixStatisticsV2(
  rows: readonly PerformanceRowV2[],
  classRows: number,
  mode: PerformanceMatrixV2['mode'],
): PerformanceMatrixV2['statistics'] {
  const consideredCells = rows
    .filter((value) => value.student.indicatorEligible)
    .flatMap((value) => value.cells)
    .filter((value) => mode === 'regular' || performanceRecoveryCellIsRelevantV2(value));
  return {
    classRows,
    visibleRows: rows.length,
    consideredCells: consideredCells.length,
    completeCells: consideredCells.filter((value) => value.state === 'complete').length,
  };
}

/** Authorization belongs to the HTTP boundary; every read shares one PostgreSQL snapshot. */
export function createRelationalPerformanceV2(database: GradebookPostgresWritePortV1) {
  return {
    async execute(input: unknown): Promise<PerformanceResponseV2> {
      const parsed = performanceRequestSchemaV2.safeParse(input);
      if (!parsed.success) return fail('invalid-request');
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return fail('unavailable');
      return transactional.transaction(async (db) => {
        await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
        const response = performanceResponseSchemaV2.parse(
          await readRelationalPerformanceV2(db, parsed.data),
        );
        if (!performanceResponseMatchesV2(parsed.data, response))
          throw new Error('inconsistent-performance-response');
        return response;
      });
    },
  };
}
