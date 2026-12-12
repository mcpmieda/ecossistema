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
import { SOURCE_FILE_EXTENSIONS_V1 } from '../../../../shared/gradebook-contracts/source/source-contract-v1';
import { fileExtension, type SheetJs } from './spreadsheet-recognizer';
import { readWorkbookData, type WorkbookSummaryWithRelationV9 } from './workbook-reader';

export const MAX_NOTES_IMPORT_FILES = 50;
/** Same ceiling as the Relatório reader: a larger file is refused before it is read into memory. */
export const MAX_NOTES_IMPORT_FILE_BYTES = 25 * 1024 * 1024;

export type BatchSuccess = {
  id: ImportFileId;
  summary: WorkbookSummaryWithRelationV9;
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

type BatchResult = {
  successes: BatchSuccess[];
  failureDetails: BatchFailureDetail[];
  /** Every file in selection order, recognized or not. */
  fileIds: ImportFileId[];
};

interface ImportBatchRuntime extends FileManifestRuntime {
  readonly yieldBeforeRecognition?: () => Promise<void>;
}

export function validateBatchSize(files: File[]): string | null {
  return files.length > MAX_NOTES_IMPORT_FILES
    ? `Selecione no máximo ${MAX_NOTES_IMPORT_FILES} planilhas por lote.`
    : null;
}

export function failureMessage(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback;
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

    const extension = fileExtension(file.name);
    if (
      !SOURCE_FILE_EXTENSIONS_V1.includes(extension as (typeof SOURCE_FILE_EXTENSIONS_V1)[number])
    ) {
      fail({
        message: 'Formato não suportado.',
        stage: 'preparation',
        manifest: null,
        code: 'UNSUPPORTED-FILE-FORMAT',
      });
      continue;
    }
    if (file.size > MAX_NOTES_IMPORT_FILE_BYTES) {
      fail({
        message: 'Arquivo maior que 25 MB.',
        stage: 'preparation',
        manifest: null,
        code: 'FILE-SIZE-REJECTED',
      });
      continue;
    }

    let data: ArrayBuffer;
    try {
      data = await file.arrayBuffer();
    } catch (cause) {
      fail({
        message: failureMessage(cause, 'Não foi possível ler o arquivo.'),
        stage: 'preparation',
        manifest: null,
        code: 'FILE-READ-FAILED',
      });
      continue;
    }

    let manifest: SourceFileManifestV1;
    try {
      manifest = await createSourceFileManifest(file, data, xlsx.version, runtime);
    } catch (cause) {
      fail({
        message: failureMessage(cause, 'Não foi possível calcular o SHA-256 do arquivo.'),
        stage: 'preparation',
        manifest: null,
        code: 'FILE-HASH-FAILED',
      });
      continue;
    }

    await (runtime.yieldBeforeRecognition?.() ?? yieldToBrowser());

    try {
      const summary = readWorkbookData(file, data, xlsx, manifest);
      successes.push({ id: importFileId, summary, manifest });
    } catch (cause) {
      fail({
        message: failureMessage(cause, 'Não foi possível reconhecer a planilha.'),
        stage: 'recognition',
        manifest,
        code: 'WORKBOOK-RECOGNITION-FAILED',
      });
    }
  }

  return { successes, failureDetails, fileIds };
}
