import { isPlainRecordV1 as isObject } from '../../plain-record-v1';

export const GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1 = 1 as const;

export const GRADEBOOK_IMPORT_DIAGNOSTIC_SEVERITIES_V1 = ['warning', 'blocking-error'] as const;
export type GradebookImportDiagnosticSeverityV1 =
  (typeof GRADEBOOK_IMPORT_DIAGNOSTIC_SEVERITIES_V1)[number];

/**
 * Warnings that ask a person to act on the spreadsheet: kept in the Auditoria and shown in the
 * import panel, unlike technical warnings (formula without cache, "*" maximum).
 */
export const GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1: ReadonlySet<string> = new Set([
  'above-maximum',
  'qualitative-maxima-over-ceiling',
  'grade-without-student',
]);

export const GRADEBOOK_IMPORT_DIAGNOSTIC_CODES_V1 = [
  'invalid-text',
  'negative-grade',
  'invalid-precision',
  'invalid-maximum',
  'duplicate-student-number',
  'source-unavailable',
  'above-maximum',
  // BN-DEC-046 audit rules.
  'activity-without-description',
  'activity-without-maximum',
  'qualitative-over-ceiling',
  'qualitative-maxima-over-ceiling',
  'header-mismatch',
  'recovery-above-maximum',
  'work-without-weight',
  'one-assessment-mode',
  'manual-term-result',
  'grade-without-student',
  'wrong-year',
  'student-name-mismatch',
  'student-not-in-relation',
  // OneDrive sync of the Relação: a class move the system cannot pair by itself.
  'class-move-review',
  // OneDrive sync: a class/subject another workbook of the same folder launches (BN-DEC-072).
  'offer-owned-elsewhere',
] as const;
export type GradebookImportDiagnosticCodeV1 = (typeof GRADEBOOK_IMPORT_DIAGNOSTIC_CODES_V1)[number];

export const GRADEBOOK_IMPORT_DIAGNOSTIC_FIELD_KINDS_V1 = [
  'assessment',
  'term-result',
  'recovery',
  'configuration',
  'student',
  'file',
] as const;
export type GradebookImportDiagnosticFieldKindV1 =
  (typeof GRADEBOOK_IMPORT_DIAGNOSTIC_FIELD_KINDS_V1)[number];

export interface GradebookImportDiagnosticAuditItemV1 {
  readonly key: string;
  readonly severity: GradebookImportDiagnosticSeverityV1;
  readonly code: GradebookImportDiagnosticCodeV1;
  readonly message: string;
  readonly recommendedAction: string;
  readonly classCode?: string;
  readonly subject?: string;
  readonly period?: string;
  readonly studentNumber?: number;
  readonly fieldKind: GradebookImportDiagnosticFieldKindV1;
  readonly slot?: number;
  readonly fieldLabel?: string;
  readonly foundValue?: string;
  readonly cause?: string;
  readonly sheetName?: string;
  readonly cellAddress?: string;
}

export interface GradebookImportDiagnosticsAuditRequestV1 {
  readonly version: typeof GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1;
  readonly academicYear: number | null;
  readonly fileName: string;
  readonly sha256: string;
  /** Whose snapshot this is: 'manual' (default) or 'onedrive:<Graph item id>'. */
  readonly origin?: string;
  readonly diagnostics: readonly GradebookImportDiagnosticAuditItemV1[];
}

/** 'manual' or 'onedrive:' and the Graph item id; the database checks the same rule. */
export const GRADEBOOK_IMPORT_DIAGNOSTICS_ORIGIN_PATTERN_V1 = /^(?:manual|onedrive:[!-~]{1,200})$/u;

/**
 * One current finding. firstObservedAt, lastObservedAt and observations were retired (audit BD-019,
 * owner decision D19 of 29/11/2026): each snapshot replaces the previous one, so they were always
 * constant and no screen read them.
 */
export interface GradebookImportDiagnosticsAuditRecordV1 extends Omit<
  GradebookImportDiagnosticAuditItemV1,
  'code' | 'fieldKind'
> {
  /** Read as bounded text: a tab older than the server still lists a code it does not know. */
  readonly code: string;
  readonly fieldKind: string;
  readonly id: number;
  readonly academicYear: number | null;
  readonly fileName: string;
  readonly studentName: string | null;
}

export type GradebookImportDiagnosticsAuditWriteResponseV1 =
  | {
      readonly version: typeof GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1;
      readonly state: 'recorded';
      readonly affected: number;
    }
  | {
      readonly version: typeof GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1;
      readonly state: 'not-authorized' | 'invalid-request' | 'unavailable';
    };

export type GradebookImportDiagnosticsAuditListResponseV1 =
  | {
      readonly version: typeof GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1;
      readonly state: 'ready';
      readonly items: readonly GradebookImportDiagnosticsAuditRecordV1[];
      readonly nextOffset: number | null;
      /** Current problems of the year, each once whatever the origin that read it (absent from older servers). */
      readonly total?: number;
    }
  | {
      readonly version: typeof GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1;
      readonly state: 'not-authorized' | 'invalid-request' | 'unavailable';
    };

const GRADEBOOK_IMPORT_DIAGNOSTICS_MAX_ITEMS_V1 = 5000;
export const GRADEBOOK_IMPORT_DIAGNOSTICS_BODY_BYTES_V1 = 1_500_000;

function stringWithin(value: unknown, maximum: number, allowEmpty = false): value is string {
  return (
    typeof value === 'string' && value.length <= maximum && (allowEmpty || value.trim().length > 0)
  );
}

function optionalStringWithin(value: unknown, maximum: number): boolean {
  return value === undefined || stringWithin(value, maximum);
}

function safeIntegerWithin(value: unknown, minimum: number, maximum: number): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum && value <= maximum
  );
}

function nullableAcademicYear(value: unknown): value is number | null {
  return value === null || safeIntegerWithin(value, 2000, 9999);
}

/** The write keeps to the catalogue; the read takes any bounded code and field kind. */
function isDiagnosticItem(
  value: unknown,
  strictCatalog: boolean,
): value is GradebookImportDiagnosticAuditItemV1 {
  if (!isObject(value)) return false;
  if (!stringWithin(value.key, 320)) return false;
  if (
    typeof value.severity !== 'string' ||
    !GRADEBOOK_IMPORT_DIAGNOSTIC_SEVERITIES_V1.includes(
      value.severity as GradebookImportDiagnosticSeverityV1,
    )
  ) {
    return false;
  }
  if (
    strictCatalog
      ? !GRADEBOOK_IMPORT_DIAGNOSTIC_CODES_V1.includes(
          value.code as GradebookImportDiagnosticCodeV1,
        )
      : !stringWithin(value.code, 64)
  ) {
    return false;
  }
  if (!stringWithin(value.message, 300) || !stringWithin(value.recommendedAction, 500)) {
    return false;
  }
  if (
    strictCatalog
      ? !GRADEBOOK_IMPORT_DIAGNOSTIC_FIELD_KINDS_V1.includes(
          value.fieldKind as GradebookImportDiagnosticFieldKindV1,
        )
      : !stringWithin(value.fieldKind, 32)
  ) {
    return false;
  }
  return isDiagnosticLocationV1(value);
}

/** Where a finding points: class, subject, period, student, slot, field and cell, each optional. */
function isDiagnosticLocationV1(value: Record<string, unknown>): boolean {
  if (!optionalStringWithin(value.classCode, 24)) return false;
  if (!optionalStringWithin(value.subject, 160)) return false;
  if (!optionalStringWithin(value.period, 64)) return false;
  if (value.studentNumber !== undefined && !safeIntegerWithin(value.studentNumber, 1, 9999)) {
    return false;
  }
  if (value.slot !== undefined && !safeIntegerWithin(value.slot, 0, 999)) return false;
  if (!optionalStringWithin(value.fieldLabel, 240)) return false;
  if (!optionalStringWithin(value.foundValue, 240)) return false;
  if (!optionalStringWithin(value.cause, 240)) return false;
  if (!optionalStringWithin(value.sheetName, 80)) return false;
  return optionalStringWithin(value.cellAddress, 24);
}

export function isGradebookImportDiagnosticsAuditRequestV1(
  value: unknown,
): value is GradebookImportDiagnosticsAuditRequestV1 {
  if (!isObject(value) || value.version !== GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1) return false;
  if (!nullableAcademicYear(value.academicYear)) return false;
  if (!stringWithin(value.fileName, 255)) return false;
  if (typeof value.sha256 !== 'string' || !/^[a-f0-9]{64}$/iu.test(value.sha256)) return false;
  if (
    value.origin !== undefined &&
    (typeof value.origin !== 'string' ||
      !GRADEBOOK_IMPORT_DIAGNOSTICS_ORIGIN_PATTERN_V1.test(value.origin))
  )
    return false;
  if (
    !Array.isArray(value.diagnostics) ||
    value.diagnostics.length > GRADEBOOK_IMPORT_DIAGNOSTICS_MAX_ITEMS_V1
  ) {
    return false;
  }
  return value.diagnostics.every((item) => isDiagnosticItem(item, true));
}

function isAuditRecord(value: unknown): value is GradebookImportDiagnosticsAuditRecordV1 {
  if (!isObject(value) || !isDiagnosticItem(value, false)) return false;
  if (!safeIntegerWithin(value.id, 1, Number.MAX_SAFE_INTEGER)) return false;
  if (!nullableAcademicYear(value.academicYear)) return false;
  if (!stringWithin(value.fileName, 255)) return false;
  return value.studentName === null || stringWithin(value.studentName, 240);
}

export function isGradebookImportDiagnosticsAuditWriteResponseV1(
  value: unknown,
): value is GradebookImportDiagnosticsAuditWriteResponseV1 {
  if (!isObject(value) || value.version !== GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1) return false;
  if (value.state === 'recorded') {
    return safeIntegerWithin(value.affected, 0, Number.MAX_SAFE_INTEGER);
  }
  return ['not-authorized', 'invalid-request', 'unavailable'].includes(String(value.state));
}

export function isGradebookImportDiagnosticsAuditListResponseV1(
  value: unknown,
): value is GradebookImportDiagnosticsAuditListResponseV1 {
  if (!isObject(value) || value.version !== GRADEBOOK_IMPORT_DIAGNOSTICS_VERSION_V1) return false;
  if (value.state === 'ready') {
    return (
      Array.isArray(value.items) &&
      value.items.every(isAuditRecord) &&
      (value.nextOffset === null ||
        safeIntegerWithin(value.nextOffset, 1, Number.MAX_SAFE_INTEGER)) &&
      (value.total === undefined || safeIntegerWithin(value.total, 0, Number.MAX_SAFE_INTEGER))
    );
  }
  return ['not-authorized', 'invalid-request', 'unavailable'].includes(String(value.state));
}
