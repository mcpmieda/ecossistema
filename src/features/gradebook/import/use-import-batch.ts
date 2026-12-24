import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  GradebookImportPersistenceRequestV9,
  GradebookImportPersistenceResponseV9,
  GradebookRelationMovementConfirmationV9,
  GradebookRelationMovementReviewV9,
} from '../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import type { GradebookImportDiagnosticsAuditRequestV1 } from '../../../../shared/gradebook-contracts/imports/import-diagnostics-v1';
import { isGradebookAcademicYearV2 } from '../../../../shared/gradebook-contracts/academic-year-v2';
import {
  failureMessage,
  importWorkbookBatch,
  validateBatchSize,
  type BatchFailureDetail,
  type BatchSuccess,
} from './import-batch';
import { loadSheetJs, preloadSheetJs } from './sheetjs-loader';
import {
  createGradebookCanonicalImportRequestV9,
  unavailableCellsV9,
  type CanonicalImportWarningV9,
} from './canonical-import-v9';
import {
  blockingGradebookImportDiagnosticsV1,
  collectGradebookImportDiagnosticsV1,
  gradebookImportDiagnosticsAuditRequestV1,
  sourceUnavailableGradebookImportDiagnosticsV1,
  studentNameMismatchDiagnosticV1,
  studentNotInRelationDiagnosticV1,
  type GradebookImportDiagnosticV1,
} from './import-diagnostics-v1';
import { persistGradebookImportDiagnosticsAuditV1 } from './import-diagnostics-client-v1';
import { createFastTeacherSheetJsV1 } from './workbook-fast-read-v1';
import { gradebookSheetStudentNamesV1 } from './sheet-student-names-v1';
import { persistGradebookCanonicalImportV9 } from './import-persistence-client-v9';
import { useGradebookYear } from '../../../platform/gradebook-year-context';

export type ImportPersistenceStateV9 =
  | { readonly state: 'recognized' | 'processing' | 'persisting' | 'auth-required' }
  | { readonly state: 'completed'; readonly response: GradebookImportPersistenceResponseV9 }
  | {
      readonly state: 'movement-review';
      readonly review: GradebookRelationMovementReviewV9 | null;
      readonly message: string;
      readonly cancelled: boolean;
    }
  | {
      readonly state: 'failed' | 'confirmation-required';
      readonly message: string;
      readonly kind?: 'validation' | 'runtime';
    };

export type ImportFlowProgressStageV9 = 'preparing' | 'saving' | 'completed';

export interface ImportFlowProgressV9 {
  readonly current: number;
  readonly total: number;
  readonly fileName: string;
  readonly stage: ImportFlowProgressStageV9;
}

type ImportPersistenceRunResultV1 =
  'completed' | 'auth-required' | 'confirmation-required' | 'blocked' | 'review-required';
type LocalPreparationBaseV9 = {
  readonly result: BatchSuccess;
  readonly diagnostics: readonly GradebookImportDiagnosticV1[] | null;
  readonly auditRequest: GradebookImportDiagnosticsAuditRequestV1 | null;
  readonly unavailableCells: number;
  readonly maximumWarnings: readonly CanonicalImportWarningV9[];
};
type LocalPreparationV9 = LocalPreparationBaseV9 &
  (
    | { readonly kind: 'ready'; readonly request: GradebookImportPersistenceRequestV9 }
    | { readonly kind: 'blocked'; readonly message: string }
    | { readonly kind: 'failed'; readonly message: string }
  );
type MovementReviewSessionV9 = {
  readonly prepared: LocalPreparationV9;
  readonly review: GradebookRelationMovementReviewV9 | null;
};
type MovementReviewSubmissionV9 = {
  readonly resultId: string;
  readonly confirmation: GradebookRelationMovementConfirmationV9;
};
type RelationFollowUpV9 = {
  readonly result: BatchSuccess;
  readonly diagnostics: readonly GradebookImportDiagnosticV1[];
  readonly year: number;
};
/** One run of the batch: no longer current once a newer run starts or the screen leaves; a stop
 * ends its dispatches. */
type BatchObservationV1 = {
  readonly generation: number;
  processedItems: number;
  stop: 'auth-required' | 'confirmation-required' | null;
};

function batchObservation(generation: number): BatchObservationV1 {
  return { generation, processedItems: 0, stop: null };
}

/** Purely local: collecting diagnostics and creating requests never dispatches fetch. */
function stopDispatch(observation: BatchObservationV1, status: ImportPersistenceRunResultV1): void {
  // An uncertain write takes precedence when another active lane loses authorization.
  if (
    status === 'confirmation-required' ||
    (status === 'auth-required' && observation.stop === null)
  )
    observation.stop = status;
}

function prepareLocalPersistenceV9(
  result: BatchSuccess,
  expectedTeacherYear?: number | null,
): LocalPreparationV9 {
  let diagnostics: readonly GradebookImportDiagnosticV1[] | null = null;
  let auditRequest: GradebookImportDiagnosticsAuditRequestV1 | null = null;
  let unavailableCells = 0;
  const maximumWarnings: CanonicalImportWarningV9[] = [];
  const base = (): LocalPreparationBaseV9 => ({
    result,
    diagnostics,
    auditRequest,
    unavailableCells,
    maximumWarnings,
  });
  try {
    diagnostics = collectGradebookImportDiagnosticsV1(result);
    const blocking = blockingGradebookImportDiagnosticsV1(diagnostics);
    unavailableCells = sourceUnavailableGradebookImportDiagnosticsV1(diagnostics).length;
    auditRequest = gradebookImportDiagnosticsAuditRequestV1(result, diagnostics);
    // Partial hold (BN-DEC-045): problems hold only the cells, results or classes they affect;
    // the rest of the workbook is written. The file is blocked only when nothing can be written.
    let request: GradebookImportPersistenceRequestV9;
    try {
      request = createGradebookCanonicalImportRequestV9(result, {
        onWarning: (warning) => maximumWarnings.push(warning),
      });
    } catch (cause) {
      if (blocking.length === 0) throw cause;
      return {
        ...base(),
        kind: 'blocked',
        message: `${blocking.length} problema(s) impedem lançar qualquer turma desta planilha.`,
      };
    }
    if (
      expectedTeacherYear !== undefined &&
      (expectedTeacherYear === null ||
        request.operation !== 'persist-notas' ||
        request.ano !== expectedTeacherYear)
    ) {
      throw new Error('Ano letivo do pacote divergiu do ano reconhecido nesta planilha.');
    }
    unavailableCells = unavailableCellsV9(request);
    // Rule 14 (BN-DEC-046) also in the manual import: the server compares these names with the Relação.
    if (request.operation === 'persist-notas') {
      const nomes = gradebookSheetStudentNamesV1(result);
      if (nomes.length > 0) request = { ...request, nomes };
    }
    return { ...base(), kind: 'ready', request };
  } catch (cause) {
    return {
      ...base(),
      kind: 'failed',
      message: failureMessage(cause, 'Não foi possível preparar esta planilha.'),
    };
  }
}

export const GRADEBOOK_IMPORT_FILE_CONCURRENCY_V1 = 4;

// A property cannot be a type predicate target; callers read the summary as the relation one.
export function isMasterRelationResult(result: BatchSuccess): boolean /* NOSONAR */ {
  return Boolean(result.summary.masterRelationV9);
}

function blockTeacherFiles(
  setPersistence: React.Dispatch<React.SetStateAction<Record<string, ImportPersistenceStateV9>>>,
  results: readonly BatchSuccess[],
  message: string,
): void {
  setPersistence((current) => {
    const next = { ...current };
    for (const result of results) {
      if (!isMasterRelationResult(result)) {
        next[result.id] = { state: 'failed', message, kind: 'validation' };
      }
    }
    return next;
  });
}

export function isGradebookImportAuthorizationRequiredV1(
  response: GradebookImportPersistenceResponseV9,
): boolean {
  return response.state === 'not-authorized';
}

export function selectPendingGradebookImportResultsV1(
  successes: readonly BatchSuccess[],
  persistence: Readonly<Record<string, ImportPersistenceStateV9>>,
): readonly BatchSuccess[] {
  return successes.filter((result) => {
    const state = persistence[result.id];
    return (
      state?.state === 'recognized' ||
      state?.state === 'processing' ||
      state?.state === 'auth-required' ||
      state?.state === 'movement-review' ||
      state?.state === 'confirmation-required'
    );
  });
}

/** A Relação the server asks to review (or a conflict on an already reviewed one) goes back to review. */
function needsMovementReviewV1(
  request: Extract<LocalPreparationV9, { kind: 'ready' }>['request'],
  response: GradebookImportPersistenceResponseV9,
): response is Extract<
  GradebookImportPersistenceResponseV9,
  { state: 'blocked' | 'conflict' | 'review-required' }
> {
  return (
    request.operation === 'persist-relacao' &&
    ((response.state === 'review-required' && !!response.movementReview) ||
      (response.state === 'conflict' && !!request.movementReview))
  );
}

/** A refused file blocks the rest of the batch; anything else completed. */
function runResultOfV1(
  state: GradebookImportPersistenceResponseV9['state'],
): ImportPersistenceRunResultV1 {
  return state === 'review-required' ||
    state === 'blocked' ||
    state === 'conflict' ||
    state === 'invalid-request'
    ? 'blocked'
    : 'completed';
}

/** A Relação confirmed in the movement review is sent with that confirmation. */
function withMovementReviewV1(
  local: LocalPreparationV9,
  resultId: string,
  movementSubmission: MovementReviewSubmissionV9 | undefined,
): LocalPreparationV9 {
  if (
    movementSubmission?.resultId !== resultId ||
    local.kind !== 'ready' ||
    local.request.operation !== 'persist-relacao'
  )
    return local;
  return {
    ...local,
    request: { ...local.request, movementReview: movementSubmission.confirmation },
  };
}

/** Teacher files by academic year (each year is one lane), and those whose year is unknown. */
function teacherLanesV1(teacherResults: readonly BatchSuccess[]) {
  const lanes = new Map<number, BatchSuccess[]>();
  const unknownYear: BatchSuccess[] = [];
  for (const result of teacherResults) {
    // V9's producer uses precisely this validated recognition field for docente ano.
    // Each prepared canonical request is checked against its lane before any fetch.
    const year = result.summary.academicYear;
    if (!isGradebookAcademicYearV2(year)) unknownYear.push(result);
    else {
      const lane = lanes.get(year) ?? [];
      lane.push(result);
      lanes.set(year, lane);
    }
  }
  return { lanes, unknownYear };
}

export function useImportBatch() {
  const academicContext = useGradebookYear();
  const inFlight = useRef(false);
  const generation = useRef(0);
  const movementReviews = useRef(new Map<string, MovementReviewSessionV9>());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<BatchSuccess[]>([]);
  const [failures, setFailures] = useState<BatchFailureDetail[]>([]);
  const [progress, setProgress] = useState<ImportFlowProgressV9 | null>(null);
  const [persistence, setPersistence] = useState<Record<string, ImportPersistenceStateV9>>({});
  const [sourceValueWarnings, setSourceValueWarnings] = useState<Record<string, number>>({});
  const [sourceMaximumWarnings, setSourceMaximumWarnings] = useState<
    Record<string, readonly CanonicalImportWarningV9[]>
  >({});
  const [sourceDiagnostics, setSourceDiagnostics] = useState<
    Record<string, readonly GradebookImportDiagnosticV1[]>
  >({});
  const [diagnosticAuditFailures, setDiagnosticAuditFailures] = useState<Record<string, string>>(
    {},
  );
  const [auditAuthorizationRequired, setAuditAuthorizationRequired] = useState(false);
  const [pendingRelationFollowUps, setPendingRelationFollowUps] = useState<
    Record<string, RelationFollowUpV9>
  >({});

  useEffect(() => {
    preloadSheetJs();
    return () => {
      generation.current++;
      inFlight.current = false;
      movementReviews.current.clear();
    };
  }, []);

  const authorizationRequired = useMemo(
    () =>
      auditAuthorizationRequired ||
      Object.values(persistence).some((value) => value.state === 'auth-required'),
    [persistence, auditAuthorizationRequired],
  );

  const pendingPersistenceCount = useMemo(
    () =>
      new Set([
        ...selectPendingGradebookImportResultsV1(results, persistence).map((value) => value.id),
        ...Object.keys(pendingRelationFollowUps),
      ]).size,
    [results, persistence, pendingRelationFollowUps],
  );

  function markAuthorizationRequired(result: BatchSuccess): void {
    setPersistence((current) => ({ ...current, [result.id]: { state: 'auth-required' } }));
    setProgress(null);
  }

  function isCurrent(observation: BatchObservationV1): boolean {
    return generation.current === observation.generation;
  }

  function prepareLocal(
    result: BatchSuccess,
    observation: BatchObservationV1,
    expectedTeacherYear?: number | null,
  ): LocalPreparationV9 {
    if (isCurrent(observation))
      setPersistence((current) => ({ ...current, [result.id]: { state: 'processing' } }));
    const local = prepareLocalPersistenceV9(result, expectedTeacherYear);
    if (isCurrent(observation)) {
      if (local.diagnostics !== null)
        setSourceDiagnostics((current) => ({ ...current, [result.id]: local.diagnostics! }));
      setSourceValueWarnings((current) => ({ ...current, [result.id]: local.unavailableCells }));
      setSourceMaximumWarnings((current) => ({ ...current, [result.id]: local.maximumWarnings }));
    }
    return local;
  }

  async function auditDiagnostics(
    result: BatchSuccess,
    diagnostics: readonly GradebookImportDiagnosticV1[],
    observation: BatchObservationV1,
    request = gradebookImportDiagnosticsAuditRequestV1(result, diagnostics),
    preserveAcademicReceipt = false,
  ): Promise<{ readonly authorizationRequired: boolean }> {
    /** The audit's answer on screen: its failure note; a lost authorization stops the batch. */
    function showAuditResponse(state: typeof auditOutcome) {
      if (state !== 'recorded') {
        setDiagnosticAuditFailures((current) => ({
          ...current,
          [result.id]: 'A Auditoria não confirmou a atualização dos problemas desta planilha.',
        }));
      } else {
        setDiagnosticAuditFailures((current) => {
          const next = { ...current };
          delete next[result.id];
          return next;
        });
      }
      if (state === 'not-authorized') {
        setAuditAuthorizationRequired(true);
        if (!preserveAcademicReceipt) markAuthorizationRequired(result);
        else setProgress(null);
        stopDispatch(observation, 'auth-required');
      }
    }
    // Complete observations, including [], are exclusively owned by this endpoint.
    let auditOutcome: 'recorded' | 'unavailable' | 'failed' | 'not-authorized' | 'invalid-request' =
      'failed';
    if (!isCurrent(observation) || observation.stop !== null)
      return { authorizationRequired: false };
    try {
      const response = await persistGradebookImportDiagnosticsAuditV1(request);
      auditOutcome = response.state;
      if (isCurrent(observation)) showAuditResponse(response.state);
    } catch {
      if (isCurrent(observation))
        setDiagnosticAuditFailures((current) => ({
          ...current,
          [result.id]: 'A Auditoria não confirmou a atualização dos problemas desta planilha.',
        }));
    }
    return { authorizationRequired: auditOutcome === 'not-authorized' };
  }

  async function completeRelationFollowUp(
    followUp: RelationFollowUpV9,
    observation: BatchObservationV1,
  ): Promise<void> {
    if (!isCurrent(observation) || observation.stop !== null) return;
    await auditDiagnostics(
      followUp.result,
      followUp.diagnostics,
      observation,
      gradebookImportDiagnosticsAuditRequestV1(followUp.result, followUp.diagnostics),
      true,
    );
    if (!isCurrent(observation) || observation.stop !== null) return;
    await academicContext?.refreshYears(followUp.year);
    if (!isCurrent(observation)) return;
    setPendingRelationFollowUps((current) => {
      const next = { ...current };
      delete next[followUp.result.id];
      return next;
    });
  }

  /** A file that could not be prepared shows why. */
  function recordLocalOutcome(local: LocalPreparationV9, observation: BatchObservationV1): void {
    if (!isCurrent(observation) || local.kind === 'ready') return;
    setPersistence((current) => ({
      ...current,
      [local.result.id]: {
        state: 'failed',
        message: local.message,
        kind: local.kind === 'blocked' ? 'validation' : 'runtime',
      },
    }));
  }

  async function auditLocal(
    local: LocalPreparationV9,
    observation: BatchObservationV1,
  ): Promise<void> {
    // A prepared Relação has no remote side effects before the movement review.
    // Its complete diagnostic observation is already sent by the committed follow-up.
    const readyRelation = local.kind === 'ready' && local.request.operation === 'persist-relacao';
    if (!readyRelation && local.auditRequest !== null && local.diagnostics !== null)
      await auditDiagnostics(local.result, local.diagnostics, observation, local.auditRequest);
    if (isCurrent(observation) && observation.stop === null) recordLocalOutcome(local, observation);
  }

  /**
   * Students the system's Relação does not have were left out by the database: the Auditoria of
   * this file keeps them, as the OneDrive reading does.
   */
  async function auditUnboundStudents(
    operation: GradebookImportPersistenceRequestV9['operation'],
    local: LocalPreparationV9,
    result: BatchSuccess,
    response: GradebookImportPersistenceResponseV9,
    observation: BatchObservationV1,
  ): Promise<void> {
    if (
      operation !== 'persist-notas' ||
      (response.state !== 'applied' && response.state !== 'no-changes') ||
      local.diagnostics === null
    )
      return;
    const unbound = (response.warnings ?? []).filter(
      (warning) =>
        warning.code === 'student-not-in-relation' || warning.code === 'student-name-mismatch',
    );
    if (unbound.length === 0) return;
    await auditDiagnostics(
      result,
      [
        ...local.diagnostics,
        ...unbound.map((warning) =>
          warning.code === 'student-name-mismatch'
            ? studentNameMismatchDiagnosticV1(warning.classCode, warning.number)
            : studentNotInRelationDiagnosticV1(warning.classCode, warning.number),
        ),
      ],
      observation,
      undefined,
      true,
    );
  }

  async function persistPreparedSingle(
    local: LocalPreparationV9,
    total: number,
    observation: BatchObservationV1,
  ): Promise<ImportPersistenceRunResultV1> {
    if (!isCurrent(observation)) return 'completed';
    if (observation.stop !== null) return observation.stop;
    if (local.kind !== 'ready') return 'blocked';
    const { result, request } = local;
    setPersistence((current) => ({ ...current, [result.id]: { state: 'persisting' } }));
    setProgress({
      current: observation.processedItems,
      total,
      fileName: result.manifest.fileName,
      stage: 'saving',
    });
    /** A saved Relação's follow-up (its audit), kept pending until it completes. */
    async function followUpRelation(
      followUp: Parameters<typeof completeRelationFollowUp>[0],
    ): Promise<ImportPersistenceRunResultV1 | null> {
      setPendingRelationFollowUps((current) => ({ ...current, [followUp.result.id]: followUp }));
      await completeRelationFollowUp(followUp, observation);
      if (!isCurrent(observation)) return 'completed';
      return observation.stop;
    }
    let response: GradebookImportPersistenceResponseV9;
    try {
      const persisted = await persistGradebookCanonicalImportV9(request);
      if (!isCurrent(observation)) return 'completed';
      response = persisted.response;
    } catch (cause) {
      if (!isCurrent(observation)) return 'completed';
      setPersistence((current) => ({
        ...current,
        [result.id]: {
          state: 'confirmation-required',
          message: failureMessage(cause, 'Gravação sem confirmação.'),
          kind: 'runtime',
        },
      }));
      setProgress(null);
      stopDispatch(observation, 'confirmation-required');
      return 'confirmation-required';
    }
    if (isGradebookImportAuthorizationRequiredV1(response)) {
      markAuthorizationRequired(result);
      stopDispatch(observation, 'auth-required');
      return 'auth-required';
    }
    if (response.state === 'unavailable') {
      setPersistence((current) => ({
        ...current,
        [result.id]: {
          state: 'confirmation-required',
          message: 'Não foi possível confirmar a gravação desta planilha.',
          kind: 'runtime',
        },
      }));
      setProgress(null);
      stopDispatch(observation, 'confirmation-required');
      return 'confirmation-required';
    }
    if (needsMovementReviewV1(request, response)) {
      const review = response.movementReview ?? null;
      const original = movementReviews.current.get(result.id)?.prepared ?? local;
      movementReviews.current.set(result.id, { prepared: original, review });
      setPersistence((current) => ({
        ...current,
        [result.id]: {
          state: 'movement-review',
          review,
          cancelled: false,
          message: review
            ? response.reason
            : `${response.reason} Confira novamente antes de aplicar a Relação.`,
        },
      }));
      setProgress(null);
      return 'review-required';
    }
    movementReviews.current.delete(result.id);
    setPersistence((current) => ({ ...current, [result.id]: { state: 'completed', response } }));
    if (
      request.operation === 'persist-relacao' &&
      (response.state === 'applied' || response.state === 'no-changes')
    ) {
      const stopped = await followUpRelation({
        result,
        diagnostics: local.diagnostics ?? [],
        year: request.ano,
      });
      if (stopped !== null) return stopped;
    }
    await auditUnboundStudents(request.operation, local, result, response, observation);
    return runResultOfV1(response.state);
  }

  async function persistRecognizedFiles(
    successes: readonly BatchSuccess[],
    observation: BatchObservationV1,
    movementSubmission?: MovementReviewSubmissionV9,
  ): Promise<ImportPersistenceRunResultV1> {
    const relationResults = successes.filter(isMasterRelationResult);
    const teacherResults = successes.filter((result) => !isMasterRelationResult(result));
    const relations: LocalPreparationV9[] = [];
    let processed = 0;
    /** One Relação's local plan and audit; a status ends the batch before any academic POST. */
    async function preflightRelation(
      result: BatchSuccess,
    ): Promise<ImportPersistenceRunResultV1 | LocalPreparationV9> {
      if (!isCurrent(observation) || observation.stop !== null)
        return observation.stop ?? 'completed';
      const savedReview = movementReviews.current.get(result.id);
      const local = withMovementReviewV1(
        savedReview?.prepared ?? prepareLocal(result, observation),
        result.id,
        movementSubmission,
      );
      if (!savedReview) await auditLocal(local, observation);
      if (!isCurrent(observation) || observation.stop !== null)
        return observation.stop ?? 'completed';
      if (local.kind !== 'ready') {
        blockTeacherFiles(
          setPersistence,
          teacherResults,
          'Não enviada porque a Relação do lote não pôde ser preparada.',
        );
        return 'blocked';
      }
      return local;
    }
    /** The Relações, one at a time; a status other than completed ends the batch. */
    async function sendRelations(): Promise<ImportPersistenceRunResultV1 | null> {
      while (relations.length > 0) {
        const status = await persistPreparedSingle(
          relations.shift()!,
          successes.length,
          observation,
        );
        if (!isCurrent(observation)) return 'completed';
        if (status === 'blocked') {
          blockTeacherFiles(
            setPersistence,
            teacherResults,
            'Não enviada porque a Relação do lote foi bloqueada.',
          );
          return status;
        }
        if (status !== 'completed') return status;
        processed++;
        observation.processedItems = processed;
      }
      return null;
    }
    /** Audit and save one prepared file; a stop is shared with every lane. */
    async function saveInLane(executing: LocalPreparationV9) {
      await auditLocal(executing, observation);
      const status = await persistPreparedSingle(executing, successes.length, observation);
      stopDispatch(observation, status);
      return status;
    }
    /** Yield between local builds, then build the next file; it has no remote side effects. */
    async function prefetchNext(result: BatchSuccess, year: number) {
      await new Promise<void>((resolve) => globalThis.setTimeout(resolve, 0));
      if (!isCurrent(observation) || observation.stop !== null) return null;
      return prepareLocal(result, observation, year);
    }
    /** One year's lane: the next file is built while the current one is saved. False ends the
     * worker (the batch stopped or asked for authorization); true takes the next lane. */
    async function runLane(year: number, items: readonly BatchSuccess[]): Promise<boolean> {
      let current: LocalPreparationV9 | null = prepareLocal(items[0]!, observation, year);
      let next: LocalPreparationV9 | null = null;
      for (let position = 0; current !== null && position < items.length; position++) {
        if (!isCurrent(observation) || observation.stop !== null) return false;
        const executing = current;
        const remote = saveInLane(executing);
        if (position + 1 < items.length) next = await prefetchNext(items[position + 1]!, year);
        const status = await remote;
        current = next;
        next = null;
        if (!isCurrent(observation) || observation.stop !== null) return false;
        processed++;
        observation.processedItems = processed;
        setProgress({
          current: processed,
          total: successes.length,
          fileName: executing.result.manifest.fileName,
          stage: 'saving',
        });
        if (current === null && position + 1 < items.length)
          current = prepareLocal(items[position + 1]!, observation, year);
        if (status === 'auth-required' || status === 'confirmation-required') return false;
      }
      return true;
    }
    try {
      // Global preflight: no academic POST until every Relação has a valid local plan.
      for (const result of relationResults) {
        const step = await preflightRelation(result);
        if (typeof step === 'string') return step;
        relations.push(step);
      }
      const sent = await sendRelations();
      if (sent !== null) return sent;
    } finally {
      relations.length = 0;
    }
    if (!isCurrent(observation) || observation.stop !== null)
      return observation.stop ?? 'completed';

    const { lanes, unknownYear } = teacherLanesV1(teacherResults);
    for (const result of unknownYear) {
      if (!isCurrent(observation) || observation.stop !== null)
        return observation.stop ?? 'completed';
      await auditLocal(prepareLocal(result, observation, null), observation);
      processed++;
      observation.processedItems = processed;
    }
    const pendingLanes = [...lanes.entries()];
    let cursor = 0;
    /** Takes the next year's lane until none is left or the batch stops. */
    async function laneWorker() {
      while (isCurrent(observation) && observation.stop === null) {
        const entry = pendingLanes[cursor++];
        if (!entry) return;
        if (!(await runLane(...entry))) return;
      }
    }
    const workers = Array.from(
      { length: Math.min(GRADEBOOK_IMPORT_FILE_CONCURRENCY_V1, pendingLanes.length) },
      laneWorker,
    );
    // All operations already dispatched are drained, even after another lane stops.
    const settled = await Promise.allSettled(
      workers.map(async (worker) => {
        try {
          await worker;
        } catch (cause) {
          stopDispatch(observation, 'confirmation-required');
          throw cause;
        }
      }),
    );
    const failure = settled.find((result) => result.status === 'rejected');
    if (failure?.status === 'rejected') throw failure.reason;
    if (isCurrent(observation) && observation.stop !== null) setProgress(null);
    return observation.stop ?? 'completed';
  }

  /** The batch's end on screen: done, an uncertain write to resume, or a blocked Relação. */
  function showBatchOutcome(
    outcome: ImportPersistenceRunResultV1,
    successes: readonly BatchSuccess[],
  ) {
    if (outcome === 'completed') {
      setProgress({
        current: successes.length,
        total: successes.length,
        fileName: successes.at(-1)?.manifest.fileName ?? '',
        stage: 'completed',
      });
    } else if (outcome === 'confirmation-required') {
      setProgress(null);
      setError('A resposta de uma gravação ficou incerta. Retome somente os pendentes nesta aba.');
    } else if (outcome === 'blocked') {
      setError(
        'A Relação do lote foi bloqueada; as planilhas de notas desse lote não foram enviadas.',
      );
    }
  }

  /** Nothing runs any more; of the progress stays only that it was all done. */
  function endBatch() {
    setProgress((current) => (current?.stage === 'completed' ? current : null));
    setLoading(false);
    inFlight.current = false;
  }

  async function handleFiles(files: FileList | readonly File[]) {
    if (inFlight.current) return;
    const selected = Array.from(files);
    const sizeError = validateBatchSize(selected);
    if (sizeError) {
      setError(sizeError);
      return;
    }
    if (selected.length === 0) return;

    inFlight.current = true;
    setLoading(true);
    setError(null);
    setResults([]);
    setFailures([]);
    setPersistence({});
    setProgress(null);
    setSourceValueWarnings({});
    setSourceMaximumWarnings({});
    setSourceDiagnostics({});
    setDiagnosticAuditFailures({});
    setAuditAuthorizationRequired(false);
    setPendingRelationFollowUps({});
    movementReviews.current.clear();
    const observation = batchObservation(++generation.current);
    try {
      const xlsx = await loadSheetJs();
      if (!isCurrent(observation)) return;
      const result = await importWorkbookBatch(
        selected,
        createFastTeacherSheetJsV1(xlsx),
        (value) => {
          if (isCurrent(observation)) setProgress({ ...value, fileName: value.fileName });
        },
      );
      if (!isCurrent(observation)) return;
      setResults(result.successes);
      setFailures(result.failureDetails);
      setPersistence(
        Object.fromEntries(
          result.successes.map((success) => [success.id, { state: 'recognized' } as const]),
        ),
      );
      if (result.successes.length === 0) {
        setError('Nenhuma planilha pôde ser reconhecida.');
        return;
      }
      const persistenceResult = await persistRecognizedFiles(result.successes, observation);
      if (!isCurrent(observation)) return;
      showBatchOutcome(persistenceResult, result.successes);
    } catch (cause) {
      if (isCurrent(observation))
        setError(failureMessage(cause, 'Não foi possível concluir a importação.'));
    } finally {
      if (isCurrent(observation)) endBatch();
    }
  }

  async function resumePendingPersistence(movementSubmission?: MovementReviewSubmissionV9) {
    if (inFlight.current) return;
    const pending = selectPendingGradebookImportResultsV1(results, persistence);
    const followUps = Object.values(pendingRelationFollowUps);
    if (pending.length === 0 && followUps.length === 0) return;
    inFlight.current = true;
    setLoading(true);
    setError(null);
    setAuditAuthorizationRequired(false);
    const observation = batchObservation(++generation.current);
    try {
      for (const followUp of followUps) {
        await completeRelationFollowUp(followUp, observation);
        if (!isCurrent(observation) || observation.stop !== null) break;
      }
      const outcome =
        observation.stop ??
        (await persistRecognizedFiles(pending, observation, movementSubmission));
      if (!isCurrent(observation)) return;
      if (outcome === 'completed') {
        setProgress({
          current: pending.length + followUps.length,
          total: pending.length + followUps.length,
          fileName:
            pending.at(-1)?.manifest.fileName ?? followUps.at(-1)?.result.manifest.fileName ?? '',
          stage: 'completed',
        });
      } else if (outcome === 'confirmation-required') {
        setProgress(null);
        setError(
          'A resposta de uma gravação ficou incerta. Os pendentes continuam preservados nesta aba.',
        );
      } else if (outcome === 'blocked') {
        setError(
          'A Relação pendente continua bloqueada; as planilhas de notas não foram enviadas.',
        );
      }
    } catch (cause) {
      if (isCurrent(observation))
        setError(failureMessage(cause, 'Não foi possível retomar as importações pendentes.'));
    } finally {
      if (isCurrent(observation)) endBatch();
    }
  }

  function cancelMovementReview(resultId: string): void {
    if (inFlight.current) return;
    const session = movementReviews.current.get(resultId);
    if (!session) return;
    movementReviews.current.set(resultId, { ...session, review: null });
    setPersistence((current) => ({
      ...current,
      [resultId]: {
        state: 'movement-review',
        review: null,
        cancelled: true,
        message: 'Conferência cancelada.',
      },
    }));
  }

  async function confirmMovementReview(
    resultId: string,
    confirmation: GradebookRelationMovementConfirmationV9,
  ): Promise<void> {
    const session = movementReviews.current.get(resultId);
    if (session?.review?.digest !== confirmation.digest) return;
    await resumePendingPersistence({ resultId, confirmation });
  }

  return {
    authorizationRequired,
    cancelMovementReview,
    confirmMovementReview,
    diagnosticAuditFailures,
    error,
    failures,
    handleFiles,
    loading,
    pendingPersistenceCount,
    progress,
    persistence,
    results,
    resumePendingPersistence,
    sourceDiagnostics,
    sourceMaximumWarnings,
    sourceValueWarnings,
  };
}
