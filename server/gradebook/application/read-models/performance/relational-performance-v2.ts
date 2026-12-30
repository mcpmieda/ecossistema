import {
  assessmentLabelV1,
  assessmentNamesSchemaV1,
} from '../../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { STUDENT_STATUS_LABELS_V1 } from '../../../../../shared/gradebook-contracts/student-status-v1';
import { INSTRUMENT_DESCRIPTION_MAX_CHARS_V9 } from '../../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { ACTIVE_INSTRUMENT_PREDICATE_V1 } from '../../../persistence/postgres/active-instrument-predicate-v1';
import { createGradebookPostgresParametersV1 as parameters } from '../../../persistence/postgres/postgres-parameters-v1';
import {
  compareSourceSubjectPresentationV1,
  sourceSubjectAbbreviationV1,
} from '../../../../../shared/gradebook-contracts/source/subject-abbreviations-v1';
import { withBroughtMarksV1 } from '../../../../../src/gradebook-domain/calculations/simplified/brought-marks-v1';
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

import { SCHOOL_TODAY_SQL_V1 } from '../../school-year-v1';
import { YEAR_POINTS_SQL_V1, yearPointsOfV1 } from '../../settings/year-points-v1';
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
const STATUS_LABELS = { ...STUDENT_STATUS_LABELS_V1, 7: 'Estava no' } as const;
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
    source.previous_council === true || source.previous_council === 1;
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
        noShowPending: request.noShowPending === true,
        councilDecision:
          request.operation !== 'cell-detail' && request.councilTotal === true ? decision : null,
        recovered: request.operation === 'matrix' && request.recovered === true,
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
    context: PerformanceMatrixV2['context'];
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

/** What one reading covers: a whole year (the Conselho's list of classes), one class of it, or one
 * student of the class. The same statements read all three; only their filter changes. */
type PerformanceScopeV2 = {
  readonly year: number;
  readonly classId?: number;
  readonly studentId?: number;
};

/** The rows a reading may bring: one more than a class's limit, or than the year's classes'. */
function scopeLimitV2(scope: PerformanceScopeV2, perClass: number): number {
  return (
    (scope.classId === undefined ? PERFORMANCE_LIMITS_V2.classesPage * perClass : perClass) + 1
  );
}

/** The enrolments of the scope, as `v`. */
function enrolmentFilterV2(query: ReturnType<typeof parameters>, scope: PerformanceScopeV2) {
  return [
    `v.ano=${query.param(scope.year)}`,
    ...(scope.classId === undefined ? [] : [`v.turma_id=${query.param(scope.classId)}`]),
    'v.situacao IS DISTINCT FROM 6',
    ...(scope.studentId === undefined ? [] : [`v.aluno_id=${query.param(scope.studentId)}`]),
  ].join(' AND ');
}

/** The classes of the scope, each with what its grades of the 3º trimestre start to count. */
async function readClassRowsV2(db: GradebookPostgresReadPortV1, scope: PerformanceScopeV2) {
  const query = parameters();
  const classFilter = scope.classId === undefined ? '' : `AND t.id = ${query.param(scope.classId)}`;
  return all(
    db,
    `SELECT t.id, t.codigo, t.nome, ${THIRD_TERM_READY_SQL_V2} AS third_term_ready,
      EXISTS (SELECT 1 FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id AND i.trimestre=3
        JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.valor IS NOT NULL WHERE o.turma_id=t.id) AS third_term_begun
    FROM gradebook.turma t WHERE t.ano = ${query.param(scope.year)} ${classFilter}`,
    query.values,
  );
}

/** The students of the scope, in class order, bounded to one more than the limit. */
async function readStudentsV2(db: GradebookPostgresReadPortV1, scope: PerformanceScopeV2) {
  const query = parameters();
  const filter = enrolmentFilterV2(query, scope);
  return all(
    db,
    `SELECT v.turma_id,a.id,COALESCE(presentation.name,a.nome) AS nome,v.numero,v.situacao,tr.codigo AS turma_relacionada_codigo,cd.decisao,pc.approved AS previous_council
    FROM gradebook.vinculo v
    JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    LEFT JOIN gradebook.student_presentation_v1 presentation ON presentation.student_id=a.id AND presentation.academic_year=a.ano
    LEFT JOIN gradebook.turma tr ON tr.id=v.turma_relacionada_id AND tr.ano=v.ano
    LEFT JOIN gradebook.conselho_decisao cd ON cd.aluno_id=a.id
    LEFT JOIN gradebook.previous_council_v1 pc ON pc.student_id=a.id
    WHERE ${filter}
    ORDER BY v.turma_id,v.numero,a.id LIMIT ${query.param(scopeLimitV2(scope, PERFORMANCE_LIMITS_V2.students))}`,
    query.values,
  );
}

/** The offers of the scope's classes, bounded to one more than the limit. One component's detail
 * needs them all too, for the regimento counts the recoveries of every component. */
async function readOffersV2(db: GradebookPostgresReadPortV1, scope: PerformanceScopeV2) {
  const query = parameters();
  const classFilter =
    scope.classId === undefined ? '' : `AND o.turma_id=${query.param(scope.classId)}`;
  return all(
    db,
    `SELECT o.turma_id,o.id,o.disciplina_id,d.nome AS disciplina_nome,o.professor_id,p.nome AS professor_nome
    FROM gradebook.oferta o
    JOIN gradebook.disciplina d ON d.id=o.disciplina_id AND d.ano=o.ano
    JOIN gradebook.professor p ON p.id=o.professor_id AND p.ano=o.ano
    WHERE o.ano=${query.param(scope.year)} ${classFilter}
    ORDER BY o.turma_id,d.nome COLLATE "C",o.id LIMIT ${query.param(scopeLimitV2(scope, PERFORMANCE_LIMITS_V2.offers))}`,
    query.values,
  );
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

/** The marks of a scope, by student and offer (`aluno:oferta`): each instrument with its mark, in
 * term and slot order, and the closing (AM, REC and U of the sheet). */
type PerformanceMarksV2 = {
  readonly facts: ReadonlyMap<string, readonly PerformanceFactV2[]>;
  readonly closings: ReadonlyMap<string, PerformanceClosingV2>;
};
const NO_MARKS_V2: PerformanceMarksV2 = { facts: new Map(), closings: new Map() };
const marksKeyV2 = (studentId: number, offerId: number) => `${studentId}:${offerId}`;

/** What the students who changed class with the lessons going have in the one they left goes to the
 * same subject of the new one. */
async function bringMarksV2(
  db: GradebookPostgresReadPortV1,
  scope: PerformanceScopeV2,
  { common }: PerformanceYearContextV2,
  facts: Map<string, PerformanceFactV2[]>,
) {
  const query = parameters();
  const rows = await all(
    db,
    `SELECT b.aluno_id,b.oferta_id,b.trimestre,b.slot,b.maximo,b.valor,b.turmas
    FROM gradebook.vinculo v JOIN gradebook.oferta o ON o.ano=v.ano AND o.turma_id=v.turma_id
    JOIN gradebook.nota_trazida_v1 b ON b.oferta_id=o.id AND b.aluno_id=v.aluno_id
    WHERE ${enrolmentFilterV2(query, scope)}`,
    query.values,
  );
  const brought = new Map<string, PerformanceFactV2[]>();
  for (const row of rows) {
    const key = marksKeyV2(integer(row.aluno_id), integer(row.oferta_id));
    const fact = {
      term: integer(row.trimestre) as SimplifiedAcademicTermV1,
      slot: integer(row.slot) as SimplifiedInstrumentSlotV1,
      maximumMilli: nullable(row.maximo),
      valueMilli: nullable(row.valor),
      observed: true,
      label: `Atividades do ${text(row.turmas)}`,
    };
    brought.set(key, [...(brought.get(key) ?? []), fact]);
  }
  for (const [key, came] of brought) {
    const mine = facts.get(key) ?? [];
    const terms = TERMS.flatMap((term) => {
      const { own, activities } = withBroughtMarksV1(
        mine.filter((fact) => fact.term === term),
        came.filter((fact) => fact.term === term),
        common.context.terms[term - 1]!.qualitativeMilli,
      );
      return activities ? [...own, activities] : own;
    });
    facts.set(key, terms);
  }
}

/** Every instrument, mark and closing of the bounded scope. A detail restricts SQL to its student,
 * not just its response. The marks of a student in a component come in one row: one row for each
 * took twice the bytes, and this is the reading that brings the most from the database. The closing is read on its own: joined to every instrument row it was
 * about half of what a reading brought. Sorting is left to this side, where it costs
 * nothing. */
async function readMarksV2(
  db: GradebookPostgresReadPortV1,
  scope: PerformanceScopeV2,
  description: (query: ReturnType<typeof parameters>) => string,
  context: PerformanceYearContextV2,
): Promise<PerformanceMarksV2> {
  const factsQuery = parameters();
  const descriptionColumn = description(factsQuery);
  const rows = await all(
    db,
    `SELECT v.aluno_id,o.id AS oferta_id,
    json_agg(json_build_array(i.trimestre,i.slot,i.maximo,n.valor,n.instrumento_id IS NOT NULL,${descriptionColumn})) AS facts_json
    FROM gradebook.vinculo v JOIN gradebook.oferta o ON o.ano=v.ano AND o.turma_id=v.turma_id
    JOIN gradebook.instrumento i ON i.oferta_id=o.id AND ${ACTIVE_INSTRUMENT_PREDICATE_V1}
    LEFT JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.aluno_id=v.aluno_id
    WHERE ${enrolmentFilterV2(factsQuery, scope)}
    GROUP BY v.aluno_id,o.id`,
    factsQuery.values,
  );
  const facts = new Map<string, PerformanceFactV2[]>();
  for (const row of rows) {
    const marks = JSON.parse(String(row.facts_json)) as unknown[][];
    const group = marks.map(([trimestre, slotValue, maximo, valor, observed, descricao]) => {
      const term = integer(trimestre) as SimplifiedAcademicTermV1;
      const slot = integer(slotValue) as SimplifiedInstrumentSlotV1;
      return {
        term,
        slot,
        maximumMilli: nullable(maximo),
        valueMilli: nullable(valor),
        observed: observed === true,
        label: assessmentLabelV1(
          slot,
          term,
          context.assessmentNames,
          typeof descricao === 'string' ? descricao : null,
        ),
      };
    });
    group.sort((a, b) => a.term - b.term || a.slot - b.slot);
    facts.set(marksKeyV2(integer(row.aluno_id), integer(row.oferta_id)), group);
  }
  if (context.onSite) await bringMarksV2(db, scope, context, facts);
  const closingsQuery = parameters();
  const closings = await all(
    db,
    `SELECT f.aluno_id,f.oferta_id,f.am1_fonte,f.am2_fonte,f.am3_fonte,f.rec1,f.rec2,f.rec3,f.rec_nc_mask,f.rec_rr_mask,f.u_fonte
    FROM gradebook.vinculo v JOIN gradebook.oferta o ON o.ano=v.ano AND o.turma_id=v.turma_id
    JOIN gradebook.fechamento f ON f.oferta_id=o.id AND f.aluno_id=v.aluno_id
    WHERE ${enrolmentFilterV2(closingsQuery, scope)}`,
    closingsQuery.values,
  );
  return {
    facts,
    closings: new Map(
      closings.map((row) => [
        marksKeyV2(integer(row.aluno_id), integer(row.oferta_id)),
        closing(row),
      ]),
    ),
  };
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
      instruments: [...projection.facts, ...projection.brought]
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
 * as it stands and, per trimester, whether the class has grades in it; with `yearTotals`, its total
 * before the recoveries and after the Council (`councilDecision`: the student's, in force). */
async function cellDetailYearV2(
  db: GradebookPostgresReadPortV1,
  request: Extract<PerformanceRequestV2, { operation: 'cell-detail' }>,
  projection: PerformanceProjectionV2,
  councilDecision: number | null,
) {
  const terms = cellDetailTermsV2(projection);
  if (request.wholeYear !== true) return { terms };
  const graded = await readClassGradedTermsV2(db, request.offerId);
  return {
    terms: terms.map((term) => ({ ...term, classGraded: graded.has(term.term) })) as typeof terms,
    recoveryTotal: performanceCellV2(projection, 'annual', 'recovery', {
      provisional: true,
      noShowPending: request.noShowPending === true,
    }),
    ...(request.yearTotals === true
      ? {
          yearTotal: performanceCellV2(projection, 'annual', 'regular'),
          councilTotalMilli: performanceCellV2(projection, 'annual', 'regular', { councilDecision })
            .councilTotalMilli,
        }
      : {}),
  };
}

/** Whether every component of the class already has grades of the 3º trimestre in the Banco: the
 * moment the regimento starts to count (owner decision of 09/12/2026). Read with the class. */
const THIRD_TERM_READY_SQL_V2 = `EXISTS (SELECT 1 FROM gradebook.oferta o WHERE o.turma_id=t.id)
  AND NOT EXISTS (SELECT 1 FROM gradebook.oferta o WHERE o.turma_id=t.id
    AND NOT EXISTS (SELECT 1 FROM gradebook.instrumento i
      JOIN gradebook.nota n ON n.instrumento_id=i.id
      WHERE i.oferta_id=o.id AND i.trimestre=3 AND n.valor IS NOT NULL))`;

type PerformanceReadOptionsV2 = PerformanceOptionsV2 & {
  readonly collect?: (values: ReadonlyMap<number, readonly PerformanceProjectionV2[]>) => void;
};

/** The trimesters that closed. Those of a year of workbooks count from their first grade on, as if they
 * had. In one typed in the teachers' portal, where each grade comes as it is given, a trimester closes
 * the day after the last one its grades are typed, and those before it with it. */
const CLOSED_TERMS_SQL_V2 = `CASE WHEN y.notas_no_site THEN COALESCE((SELECT max(p.trimestre)
    FROM gradebook.prazo_lancamento p WHERE p.ano=y.ano AND p.trimestre<4 AND p.fecha_em<${SCHOOL_TODAY_SQL_V1}),0) ELSE 3 END`;
/** Those that have their results from the class's first grade of the 3º on (BN-DEC-152): all but the 1º or
 * the 2º that still takes grades until a day to come, and what comes after it. */
const BEGUN_TERMS_SQL_V2 = `COALESCE((SELECT min(p.trimestre)-1 FROM gradebook.prazo_lancamento p
    WHERE p.ano=y.ano AND p.trimestre<3 AND p.fecha_em>=${SCHOOL_TODAY_SQL_V1}),3)`;

/** The year as every reading of it starts: its rules, and the moment of the snapshot. */
async function readYearContextV2(db: GradebookPostgresReadPortV1, yearId: number) {
  const yearQuery = parameters();
  const [year] = await all(
    db,
    `SELECT ano, max_componentes_conselho, ${YEAR_POINTS_SQL_V1} AS points_json,
    COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS assessment_names,
    COALESCE((to_jsonb(y)->>'max_recuperacoes_regimento')::integer,0) AS regiment_limit,
    COALESCE((to_jsonb(y)->>'bloquear_conselho_anterior')::boolean,false) AS previous_council_rule,
    y.notas_no_site::int AS on_site, ${CLOSED_TERMS_SQL_V2} AS closed_terms, ${BEGUN_TERMS_SQL_V2} AS begun_terms,
    to_char(transaction_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS read_at
    FROM gradebook.ano_letivo y WHERE ano = ${yearQuery.param(yearId)}`,
    yearQuery.values,
  );
  if (!year) return null;
  return {
    assessmentNames: assessmentNamesSchemaV1.parse(year.assessment_names ?? {}),
    /** The grades are typed in the teachers' portal: who changes class brings theirs along. */
    onSite: integer(year.on_site) === 1,
    closedTerms: integer(year.closed_terms),
    begunTerms: integer(year.begun_terms),
    common: {
      transportVersion: 2,
      state: 'ready',
      authority: 'calculated-preview',
      context: {
        ...yearPointsOfV1(year.points_json),
        year: integer(year.ano),
        maxCouncilComponents: integer(year.max_componentes_conselho),
      },
      readAt: text(year.read_at),
    } as const,
    // Not in common.context: that schema is strict and goes in every answer.
    previousCouncilRule: year.previous_council_rule === true || year.previous_council_rule === 1,
    regimentLimit: integer(year.regiment_limit),
  };
}
type PerformanceYearContextV2 = NonNullable<Awaited<ReturnType<typeof readYearContextV2>>>;
/** A class as its reading gives it: its row, students and offers. */
type PerformanceClassRowsV2 = {
  readonly classRow: Row;
  readonly students: readonly Row[];
  readonly offers: PerformanceOfferV2[];
};

/** Why a class's students and offers cannot be answered, before any mark is read. */
function classScopeFailureV2(
  request: PerformanceDetailRequestV2,
  students: readonly Row[],
  offers: readonly PerformanceOfferV2[],
): PerformanceFailureV2 | null {
  if (request.operation !== 'matrix' && students.length === 0) return 'not-found';
  if (students.length > PERFORMANCE_LIMITS_V2.students) return 'scope-too-large';
  if (request.operation === 'cell-detail' && !offers.some(({ id }) => id === request.offerId))
    return 'not-found';
  if (
    offers.length > PERFORMANCE_LIMITS_V2.offers ||
    students.length * offers.length > PERFORMANCE_LIMITS_V2.pairs
  )
    return 'scope-too-large';
  if (new Set(offers.map((value) => value.subject.id)).size !== offers.length)
    return 'ambiguous-offers';
  return null;
}

export async function readRelationalPerformanceV2(
  db: GradebookPostgresReadPortV1,
  request: PerformanceRequestV2,
  options: PerformanceReadOptionsV2 = {},
): Promise<PerformanceResponseV2> {
  const context = await readYearContextV2(db, request.year);
  if (!context) return fail('not-found');
  if (request.operation === 'classes') return readClassesV2(db, request, context.common);
  const scope: PerformanceScopeV2 = {
    year: request.year,
    classId: request.classId,
    ...(request.operation === 'matrix' ? {} : { studentId: request.studentId }),
  };
  const [classRow] = await readClassRowsV2(db, scope);
  if (!classRow) return fail('not-found');
  const students = await readStudentsV2(db, scope);
  const offers = (await readOffersV2(db, scope)).map(offer).sort(orderOffers);
  const failure = classScopeFailureV2(request, students, offers);
  if (failure) return fail(failure);
  // One student in full (the Conselho's phones) names its assessments as one cell does, and one
  // cell names its own.
  const named = request.operation === 'student-detail' && request.detail === true;
  const descriptionOptions =
    request.operation === 'cell-detail' ? { descriptionOfferId: request.offerId } : options;
  const marks =
    students.length && offers.length
      ? await readMarksV2(
          db,
          scope,
          (query) => factsDescriptionV2(query, named, descriptionOptions),
          context,
        )
      : NO_MARKS_V2;
  return performanceOfClassV2(db, request, options, context, { classRow, students, offers }, marks);
}

/** The whole year in one reading (the Conselho's list of classes): the statements of a class's
 * reading without its class, each class then answered exactly as its own reading answers it. The
 * list read class by class took 2 + 7 statements a class; on a slow network each one waited. */
export async function readRelationalPerformanceYearV2(
  db: GradebookPostgresReadPortV1,
  year: number,
) {
  const context = await readYearContextV2(db, year);
  if (!context) return 'not-found';
  const scope: PerformanceScopeV2 = { year };
  const classRows = await readClassRowsV2(db, scope);
  const students = await readStudentsV2(db, scope);
  const offers = await readOffersV2(db, scope);
  if (
    students.length >= scopeLimitV2(scope, PERFORMANCE_LIMITS_V2.students) ||
    offers.length >= scopeLimitV2(scope, PERFORMANCE_LIMITS_V2.offers)
  )
    return 'scope-too-large';
  const marks = await readMarksV2(db, scope, () => 'NULL::text', context);
  const byClass = (rows: readonly Row[]) => {
    const grouped = new Map<number, Row[]>();
    for (const row of rows) {
      const classId = integer(row.turma_id);
      const group = grouped.get(classId);
      if (group) group.push(row);
      else grouped.set(classId, [row]);
    }
    return grouped;
  };
  const studentsByClass = byClass(students);
  const offersByClass = byClass(offers);
  return {
    classIds: classRows.map((row) => integer(row.id)),
    /** A class's matrix, as `readRelationalPerformanceV2` answers the same request. */
    matrix(
      request: Extract<PerformanceRequestV2, { operation: 'matrix' }>,
      options: Pick<PerformanceReadOptionsV2, 'collect'> = {},
    ): Promise<PerformanceResponseV2> {
      if (request.year !== year) throw new Error('performance-year-mismatch');
      const classRow = classRows.find((row) => integer(row.id) === request.classId);
      if (!classRow) return Promise.resolve(fail('not-found'));
      const classStudents = studentsByClass.get(request.classId) ?? [];
      const classOffers = (offersByClass.get(request.classId) ?? []).map(offer).sort(orderOffers);
      const failure = classScopeFailureV2(request, classStudents, classOffers);
      if (failure) return Promise.resolve(fail(failure));
      return performanceOfClassV2(
        db,
        request,
        options,
        context,
        { classRow, students: classStudents, offers: classOffers },
        marks,
      );
    },
  };
}

/** A class's answer from its rows: the calculation every reading shares. */
async function performanceOfClassV2(
  db: GradebookPostgresReadPortV1,
  request: PerformanceDetailRequestV2,
  options: PerformanceReadOptionsV2,
  { common, closedTerms, begunTerms, previousCouncilRule, regimentLimit }: PerformanceYearContextV2,
  { classRow, students, offers }: PerformanceClassRowsV2,
  marks: PerformanceMarksV2,
): Promise<PerformanceResponseV2> {
  const selected = {
    classGroup: {
      id: integer(classRow.id),
      label: text(classRow.codigo),
      name: text(classRow.nome),
    },
    period: request.period,
    mode: request.mode,
  };
  const asked =
    request.operation === 'cell-detail' ? offers.findIndex(({ id }) => id === request.offerId) : 0;
  const isTrue = (value: unknown) => value === true || value === 1;
  const regiment = {
    limit: regimentLimit,
    ready: isTrue(classRow.third_term_ready) && closedTerms === 3,
  };
  // The 1º and the 2º trimestre have their results as they close; those of the year begin with the
  // class's first grade of the 3º (owner decision of 29/12/2026).
  const settledTerms = isTrue(classRow.third_term_begun)
    ? Math.max(closedTerms, begunTerms)
    : closedTerms;
  const project = (value: Row) => {
    // A recovery the sheet left blank and the Conselho recorded as missed (N/C) enters the
    // calculation of every component of the student.
    const { missingRecovery } = councilRecordV1(nullable(value.decisao));
    const special = specialStudentV1(student(value).status);
    const projectAll = (failsRegiment: boolean) =>
      offers.map((offering) => {
        const key = marksKeyV2(integer(value.id), offering.id);
        return projectPerformanceFactsV2(
          offering.id,
          marks.facts.get(key) ?? [],
          marks.closings.get(key) ?? EMPTY_PERFORMANCE_CLOSING_V2,
          common.context,
          { missingRecovery, regiment: failsRegiment, special, settledTerms },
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
  if (request.operation === 'cell-detail') {
    const projections = project(students[0]!);
    const { formalCouncilDecision } = makeRow(
      students[0]!,
      projections,
      request,
      common.context.maxCouncilComponents,
      previousCouncilRule,
    );
    return {
      ...common,
      ...selected,
      operation: 'cell-detail',
      student: student(students[0]!),
      offer: offers[asked]!,
      ...(await cellDetailYearV2(
        db,
        request,
        projections[asked]!,
        formalCouncilDecision?.code ?? null,
      )),
    };
  }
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
                  noShowPending: request.noShowPending,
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
