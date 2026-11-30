import type { GradebookImportPersistenceRequestV9 } from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import type { GradebookImportDiagnosticsAuditRequestV1 } from '../../../shared/gradebook-contracts/imports/import-diagnostics-v1';
import { createGradebookCanonicalImportRequestV9 } from '../../../src/features/gradebook/import/canonical-import-v9';
import { importWorkbookBatch } from '../../../src/features/gradebook/import/import-batch';
import {
  blockingGradebookImportDiagnosticsV1,
  collectGradebookImportDiagnosticsV1,
  gradebookImportDiagnosticsAuditRequestV1,
} from '../../../src/features/gradebook/import/import-diagnostics-v1';
import type { SheetJs } from '../../../src/features/gradebook/import/spreadsheet-recognizer';
import { createFastTeacherSheetJsV1 } from '../../../src/features/gradebook/import/workbook-fast-read-v1';
import { gradebookSheetStudentNamesV1 } from '../../../src/features/gradebook/import/sheet-student-names-v1';
import { refuseOversizedPartsV1 } from './links/zip-package-v1';
import { studentKeyV1 } from './server-audit-v1';

/**
 * Server-side preparation of one teacher workbook, through the browser's own import path
 * (`importWorkbookBatch` → diagnostics → canonical V9), with the fast `.xlsb` read. Nothing is
 * written: the caller decides what to persist. The outcome carries no names or grades in its
 * summary fields, so it can be logged.
 */
export type TeacherWorkbookPreparationV1 =
  | {
      readonly outcome: 'ready';
      readonly request: GradebookImportPersistenceRequestV9;
      readonly audit: GradebookImportDiagnosticsAuditRequestV1;
      readonly summary: PreparationSummaryV1;
      /** Sheet name of each student by `TURMA|número`, for the Relação check (BN-DEC-046 rule 14). */
      readonly studentNames: ReadonlyMap<string, string>;
    }
  | {
      readonly outcome: 'blocked';
      readonly audit: GradebookImportDiagnosticsAuditRequestV1;
      readonly summary: PreparationSummaryV1;
    }
  | {
      readonly outcome: 'unreadable';
      readonly code: string;
      readonly summary: PreparationSummaryV1;
    };

/** What the panel's preview shows of a test read: its time and how many diagnostics it found. */
export type PreparationSummaryV1 = {
  readonly prepareMs: number;
  readonly diagnostics: number;
};

export async function prepareTeacherWorkbookV1(input: {
  bytes: ArrayBuffer;
  fileName: string;
  lastModified: number;
  xlsx: SheetJs;
  now?: () => number;
}): Promise<TeacherWorkbookPreparationV1> {
  // Throws WorkbookTooLargeError before SheetJS inflates more than a read can hold.
  refuseOversizedPartsV1(input.bytes);
  const now = input.now ?? (() => performance.now());
  const started = now();
  const file = new File([input.bytes], input.fileName, { lastModified: input.lastModified });
  const batch = await importWorkbookBatch(
    [file],
    createFastTeacherSheetJsV1(input.xlsx),
    () => {},
    {
      captureValues: true,
      yieldBeforeRecognition: async () => {},
    },
  );
  const success = batch.successes[0];
  if (!success) {
    const code = batch.failureDetails[0]?.diagnostic.code ?? 'WORKBOOK-RECOGNITION-FAILED';
    return { outcome: 'unreadable', code, summary: { prepareMs: now() - started, diagnostics: 0 } };
  }
  const diagnostics = collectGradebookImportDiagnosticsV1(success);
  const blocking = blockingGradebookImportDiagnosticsV1(diagnostics).length;
  const audit = gradebookImportDiagnosticsAuditRequestV1(success, diagnostics);
  let request: GradebookImportPersistenceRequestV9;
  try {
    // BN-DEC-045: the builder holds only the cells, results or classes a problem affects.
    request = createGradebookCanonicalImportRequestV9(success);
  } catch {
    // Same rule as the browser: nothing that the builder refuses is ever persisted.
    const summary = { prepareMs: now() - started, diagnostics: diagnostics.length };
    if (blocking > 0) return { outcome: 'blocked', audit, summary };
    return { outcome: 'unreadable', code: 'CANONICAL-REJECTED', summary };
  }
  const studentNames = new Map(
    gradebookSheetStudentNamesV1(success).map(
      ([classCode, number, name]) => [studentKeyV1(classCode, number), name] as const,
    ),
  );
  return {
    outcome: 'ready',
    request,
    audit,
    studentNames,
    summary: { prepareMs: now() - started, diagnostics: diagnostics.length },
  };
}
