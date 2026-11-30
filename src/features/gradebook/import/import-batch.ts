import type {
  ImportFileDiagnosticV1,
  SourceFileManifestV1,
} from '../../../../shared/gradebook-contracts/imports/import-contract-v1';
import type {
  ImportBatchId,
  ImportFileDiagnosticId,
  ImportFileId,
} from '../../../../shared/gradebook-contracts/imports/import-ids-v1';
import { createSourceFileManifest, type FileManifestRuntime } from './file-manifest';
import {
  ACCEPTED_EXTENSIONS,
  fileExtension,
  type SheetJs,
  type WorkbookSummary,
} from './spreadsheet-recognizer';
import { elapsedMs, nowMs, readWorkbookData, type WorkbookReadTimingV1 } from './workbook-reader';

export const MAX_NOTES_IMPORT_FILES = 50;
/** Same ceiling as the Relatório reader: a larger file is refused before it is read into memory. */
export const MAX_NOTES_IMPORT_FILE_BYTES = 25 * 1024 * 1024;

export type BatchSuccess = {
  id: ImportFileId;
  summary: WorkbookSummary;
  manifest: SourceFileManifestV1;
};

export type BatchFailureStage = 'preparation' | 'recognition';

export type BatchFailureDetail = {
  id: ImportFileId;
  fileName: string;
  message: string;
  stage: BatchFailureStage;
  manifest: SourceFileManifestV1 | null;
  diagnostic: ImportFileDiagnosticV1;
};

type BatchProgress = {
  current: number;
  total: number;
  fileName: string;
  stage: 'preparing';
};

export interface ImportWorkbookFileTimingV1 {
  readonly fileIndex: number;
  readonly current: number;
  readonly total: number;
  readonly fileReadMs: number | null;
  readonly manifestMs: number | null;
  readonly yieldMs: number | null;
  readonly recognitionMs: number | null;
  readonly workbookReadMs: number | null;
  readonly xlsxReadMs: number | null;
  readonly masterRelationRecognitionMs: number | null;
  readonly recognizeWorkbookMs: number | null;
  readonly canonicalRostersMs: number | null;
  readonly outcome: 'recognized' | 'failed';
  readonly failureStage:
    | 'unsupported-format'
    | 'file-read'
    | 'manifest'
    | NonNullable<WorkbookReadTimingV1['failureStage']>
    | null;
}

type BatchResult = {
  successes: BatchSuccess[];
  failureDetails: BatchFailureDetail[];
  /** Every file in selection order, recognized or not. */
  fileIds: ImportFileId[];
};

interface ImportBatchRuntime extends FileManifestRuntime {
  readonly captureValues?: boolean;
  readonly yieldBeforeRecognition?: () => Promise<void>;
  readonly onFileTiming?: (timing: ImportWorkbookFileTimingV1) => void;
}

export function validateBatchSize(files: File[]): string | null {
  return files.length > MAX_NOTES_IMPORT_FILES
    ? `Selecione no máximo ${MAX_NOTES_IMPORT_FILES} planilhas por lote.`
    : null;
}

export function failureMessage(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback;
}

function observeDiagnostic<Value>(
  observer: ((value: Value) => void) | undefined,
  value: Value,
): void {
  try {
    observer?.(value);
  } catch {
    // Optional diagnostics must not alter import progress, results or failures.
  }
}

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => globalThis.setTimeout(resolve, 0));
}

function createDiagnostic(
  batchId: ImportBatchId,
  importFileId: ImportFileId,
  manifest: SourceFileManifestV1 | null,
  code: string,
  message: string,
): ImportFileDiagnosticV1 {
  return {
    id: `import-file-diagnostic:${String(importFileId)}:${code}` as ImportFileDiagnosticId,
    importBatchId: batchId,
    importFileId,
    sourceFileManifestId: manifest?.id,
    severity: 'blocking-error',
    code,
    message,
    location: { kind: 'file' },
  };
}

type FailureRecord = {
  readonly batchId: ImportBatchId;
  readonly importFileId: ImportFileId;
  readonly fileName: string;
  readonly message: string;
  readonly stage: BatchFailureStage;
  readonly manifest: SourceFileManifestV1 | null;
  readonly code: string;
};

function failureDetail(record: FailureRecord): BatchFailureDetail {
  return {
    id: record.importFileId,
    fileName: record.fileName,
    message: record.message,
    stage: record.stage,
    manifest: record.manifest,
    diagnostic: createDiagnostic(
      record.batchId,
      record.importFileId,
      record.manifest,
      record.code,
      record.message,
    ),
  };
}

export async function importWorkbookBatch(
  files: File[],
  xlsx: SheetJs,
  onProgress: (progress: BatchProgress) => void,
  runtime: ImportBatchRuntime = {},
): Promise<BatchResult> {
  const receivedAt = (runtime.now?.() ?? new Date()).toISOString();
  const batchId = `import-batch:${receivedAt}:${files.length}` as ImportBatchId;
  const successes: BatchSuccess[] = [];
  const failureDetails: BatchFailureDetail[] = [];
  const fileIds: ImportFileId[] = [];

  for (const [index, file] of files.entries()) {
    const current = index + 1;
    const importFileId = `import-file:${String(batchId)}:${index}` as ImportFileId;
    fileIds.push(importFileId);
    const fail = (record: Pick<FailureRecord, 'message' | 'stage' | 'manifest' | 'code'>) => {
      failureDetails.push(failureDetail({ batchId, importFileId, fileName: file.name, ...record }));
    };
    onProgress({ current, total: files.length, fileName: file.name, stage: 'preparing' });

    let fileReadMs: number | null = null;
    let manifestMs: number | null = null;
    let yieldMs: number | null = null;
    let recognitionMs: number | null = null;
    let workbookTiming: WorkbookReadTimingV1 | null = null;
    const emitFileTiming = (
      outcome: ImportWorkbookFileTimingV1['outcome'],
      failureStage: ImportWorkbookFileTimingV1['failureStage'],
    ): void => {
      observeDiagnostic(runtime.onFileTiming, {
        fileIndex: index,
        current,
        total: files.length,
        fileReadMs,
        manifestMs,
        yieldMs,
        recognitionMs,
        workbookReadMs: workbookTiming?.totalMs ?? null,
        xlsxReadMs: workbookTiming?.xlsxReadMs ?? null,
        masterRelationRecognitionMs: workbookTiming?.masterRelationRecognitionMs ?? null,
        recognizeWorkbookMs: workbookTiming?.recognizeWorkbookMs ?? null,
        canonicalRostersMs: workbookTiming?.canonicalRostersMs ?? null,
        outcome,
        failureStage,
      });
    };

    const extension = fileExtension(file.name);
    if (!ACCEPTED_EXTENSIONS.includes(extension as (typeof ACCEPTED_EXTENSIONS)[number])) {
      fail({
        message: 'Formato não suportado.',
        stage: 'preparation',
        manifest: null,
        code: 'UNSUPPORTED-FILE-FORMAT',
      });
      emitFileTiming('failed', 'unsupported-format');
      continue;
    }
    if (file.size > MAX_NOTES_IMPORT_FILE_BYTES) {
      fail({
        message: 'Arquivo maior que 25 MB.',
        stage: 'preparation',
        manifest: null,
        code: 'FILE-SIZE-REJECTED',
      });
      emitFileTiming('failed', 'unsupported-format');
      continue;
    }

    let data: ArrayBuffer;
    const fileReadStartedAt = nowMs();
    try {
      data = await file.arrayBuffer();
    } catch (cause) {
      fileReadMs = elapsedMs(fileReadStartedAt);
      fail({
        message: failureMessage(cause, 'Não foi possível ler o arquivo.'),
        stage: 'preparation',
        manifest: null,
        code: 'FILE-READ-FAILED',
      });
      emitFileTiming('failed', 'file-read');
      continue;
    }
    fileReadMs = elapsedMs(fileReadStartedAt);

    let manifest: SourceFileManifestV1;
    const manifestStartedAt = nowMs();
    try {
      manifest = await createSourceFileManifest(file, data, xlsx.version, runtime);
    } catch (cause) {
      manifestMs = elapsedMs(manifestStartedAt);
      fail({
        message: failureMessage(cause, 'Não foi possível calcular o SHA-256 do arquivo.'),
        stage: 'preparation',
        manifest: null,
        code: 'FILE-HASH-FAILED',
      });
      emitFileTiming('failed', 'manifest');
      continue;
    }
    manifestMs = elapsedMs(manifestStartedAt);

    const yieldStartedAt = nowMs();
    await (runtime.yieldBeforeRecognition?.() ?? yieldToBrowser());
    yieldMs = elapsedMs(yieldStartedAt);

    const recognitionStartedAt = nowMs();
    let outcome: ImportWorkbookFileTimingV1['outcome'] = 'failed';
    try {
      const summary = readWorkbookData(
        file,
        data,
        xlsx,
        manifest,
        (timing) => {
          workbookTiming = timing;
        },
        runtime.captureValues,
      );
      successes.push({ id: importFileId, summary, manifest });
      outcome = 'recognized';
    } catch (cause) {
      fail({
        message: failureMessage(cause, 'Não foi possível reconhecer a planilha.'),
        stage: 'recognition',
        manifest,
        code: 'WORKBOOK-RECOGNITION-FAILED',
      });
    } finally {
      const measuredWorkbookTiming = workbookTiming as WorkbookReadTimingV1 | null;
      recognitionMs = elapsedMs(recognitionStartedAt);
      emitFileTiming(
        outcome,
        outcome === 'recognized'
          ? null
          : (measuredWorkbookTiming?.failureStage ?? 'workbook-recognition'),
      );
    }
  }

  return { successes, failureDetails, fileIds };
}
