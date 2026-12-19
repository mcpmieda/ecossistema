import {
  SOURCE_CONTRACT_VERSION_V2,
  SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2,
  SOURCE_QUANTITATIVE_ASSESSMENT_SLOTS_V2,
  classifySourceAssessmentMaximumConfigurationV2,
  classifySourceAssessmentNameV2,
  type SourceAssessmentDefinitionV2,
} from '../../../../shared/gradebook-contracts/source/source-contract-v2';
import type {
  SourceCellProvenanceV1,
  SourceCellRawValueV1,
} from '../../../../shared/gradebook-contracts/source/source-contract-v1';
import type {
  GradebookImportRecoveryApplicabilityObservationV3,
  GradebookImportResultCellObservationV4,
  GradebookImportTermResultObservationsV4,
} from '../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { scalarTextV1 } from '../../../../shared/scalar-text-v1';
import { normalizeStudentNameV1 } from '../../../../shared/student-identity/reconciliation-normalization-v1';
import { classCodeV1 } from './class-code-v1';

/** The error text a cell carries: its value, else its formatted text, when not blank. */
function errorTextOf(cell: { v?: unknown; w?: unknown }) {
  if (typeof cell.v === 'string' && cell.v.trim()) return cell.v;
  return typeof cell.w === 'string' && cell.w.trim() ? cell.w : null;
}

type Cell = {
  v?: unknown;
  w?: string;
  f?: string;
  t?: string;
};

/** Capture only a saved scalar. A saved empty string is blank, not a missing cache. */
function snapshotRawCellV8(
  cell: Cell | undefined,
):
  | import('../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9').GradebookSnapshotCellV8
  | null
  | undefined {
  if (!cell) return undefined;
  if (cell.t === 'e' || (cell.f && (cell.v === undefined || cell.v === null))) return ['u'];
  if (typeof cell.v === 'number') return Number.isFinite(cell.v) ? cell.v : ['u'];
  if (typeof cell.v === 'boolean') return cell.v;
  if (typeof cell.v === 'string') return cell.v.trim() === '' ? undefined : cell.v;
  return cell.v === undefined || cell.v === null ? undefined : ['u'];
}

export type Worksheet = {
  '!ref'?: string;
  [address: string]: Cell | string | undefined;
};

export type Workbook = {
  SheetNames: string[];
  Sheets: Record<string, Worksheet>;
};

export type SheetJs = {
  version: string;
  read: (data: ArrayBuffer, options?: Record<string, unknown>) => Workbook;
  utils: {
    decode_range: (range: string) => {
      s: { r: number; c: number };
      e: { r: number; c: number };
    };
  };
};

type RecoveryResultObservationsV4 = {
  readonly trimester1: GradebookImportResultCellObservationV4;
  readonly trimester2: GradebookImportResultCellObservationV4;
  readonly trimester3: GradebookImportResultCellObservationV4;
  readonly totalAfterRecovery: GradebookImportResultCellObservationV4;
  readonly originalTrimester1: GradebookImportResultCellObservationV4;
  readonly originalTrimester2: GradebookImportResultCellObservationV4;
  readonly originalTrimester3: GradebookImportResultCellObservationV4;
  readonly originalAnnual: GradebookImportResultCellObservationV4;
};

export type RecoveryRecognition = {
  resultObservations: RecoveryResultObservationsV4;
  applicabilityTrimester1: GradebookImportRecoveryApplicabilityObservationV3;
  applicabilityTrimester2: GradebookImportRecoveryApplicabilityObservationV3;
  applicabilityTrimester3: GradebookImportRecoveryApplicabilityObservationV3;
};

export type StudentRecognition = {
  row: number;
  number: string;
  name: string;
  status: string;
  /** Source observations for T/Z/AK/AM/AN of a trimester row; null on other stages. */
  termResultObservations: GradebookImportTermResultObservationsV4 | null;
  recovery: RecoveryRecognition | null;
};

export interface WorkbookRecognitionSourceV2 {
  readonly fileSha256: string;
}

export type GradeStage = 'overview' | 'trimester-1' | 'trimester-2' | 'trimester-3' | 'recovery';

export type GradeSheetRecognition = {
  snapshotCellsV8?: Readonly<
    Record<
      string,
      | import('../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9').GradebookSnapshotCellV8
      | null
    >
  >;
  name: string;
  className: string;
  discipline: string;
  disciplineIndex: string;
  stage: GradeStage;
  declaredStage: string;
  declaredStudents: number | null;
  assessmentDefinitions: readonly SourceAssessmentDefinitionV2[];
  students: StudentRecognition[];
  /** Header and row facts the audit rules (BN-DEC-046) read; nothing else uses them. */
  auditV1?: SheetAuditFactsV1;
};

export type SheetAuditFactsV1 = {
  /** The class in the sheet name, to compare with K3. */
  readonly sheetClass: string;
  /** L1: "1 AVALIAÇÃO" or "2 AVALIAÇÕES". */
  readonly assessmentMode: string;
  /** T3 / Y3 / AK3: quantitative, work and qualitative ceilings of the term. */
  readonly quantitativeCeiling: number | null;
  readonly workCeiling: number | null;
  readonly qualitativeCeiling: number | null;
  /** Student rows with a work grade (U:X). */
  readonly workRows: readonly number[];
  /** Rows 5–50 with a typed grade but no student number or name. */
  readonly orphanRows: readonly number[];
};

export type WorkbookSummary = {
  fileName: string;
  format: string;
  size: number;
  parserVersion: string;
  academicYear?: number | null;
  teacherName?: string | null;
  gradeSheets: GradeSheetRecognition[];
  auxiliarySheets: string[];
  unrecognizedSheets: string[];
};

export function fileExtension(name: string): string {
  return name.split('.').pop()?.trim().toLowerCase() ?? '';
}

const isSpace = (character: string) => /\s/u.test(character);

/**
 * The text without a year at its end and the separators before it ("MARIA - 2026" → "MARIA"),
 * read from the end in place of /\s*[-–—_:]*\s*20\d{2}\s*$/u (Sonar S8786); same result.
 */
export function withoutTrailingYearV1(text: string): string {
  let end = text.length;
  while (end > 0 && isSpace(text[end - 1]!)) end -= 1;
  if (end < 4 || !/^20\d{2}$/u.test(text.slice(end - 4, end))) return text;
  end -= 4;
  while (end > 0 && isSpace(text[end - 1]!)) end -= 1;
  while (end > 0 && '-–—_:'.includes(text[end - 1]!)) end -= 1;
  while (end > 0 && isSpace(text[end - 1]!)) end -= 1;
  return text.slice(0, end);
}

export function teacherNameFromFileName(name: string): string | null {
  const withoutExtension = name.replace(/\.[^.]+$/u, '');
  const withoutPrefix = withoutExtension.replace(
    /^(?:BANCO\s+DE\s+NOTAS|CONTROLE\s+DE\s+NOTAS|NOTAS)\s*[-–—_:]*\s*/iu,
    '',
  );
  const candidate = withoutTrailingYearV1(withoutPrefix).replaceAll(/\s+/gu, ' ').trim();
  return candidate.length > 0 ? candidate : null;
}

function cellAt(sheet: Worksheet, address: string): Cell | undefined {
  const value = sheet[address];
  return value && typeof value === 'object' ? value : undefined;
}

function rawValueAt(sheet: Worksheet, address: string): SourceCellRawValueV1 | undefined {
  const value = cellAt(sheet, address)?.v;
  return value === null || ['string', 'number', 'boolean'].includes(typeof value)
    ? (value as SourceCellRawValueV1)
    : undefined;
}

/**
 * Known definition cells inside the worksheet range are observations even when
 * SheetJS omits an empty XML/XLSB cell. A real formula/error without a saved
 * scalar remains unavailable and must never be reinterpreted as deletion.
 */
function definitionRawValueAt(sheet: Worksheet, address: string): SourceCellRawValueV1 | undefined {
  const cell = cellAt(sheet, address);
  if (!cell) return addressWithinWorksheetRange(sheet, address) ? null : undefined;
  if (cell.t === 'e' || (cell.f && (cell.v === undefined || cell.v === null))) return undefined;
  return rawValueAt(sheet, address);
}

function a1Coordinates(address: string): { readonly row: number; readonly column: number } | null {
  const match = /^\$?([A-Z]+)\$?(\d+)$/iu.exec(address.trim());
  if (!match?.[1] || !match[2]) return null;
  let column = 0;
  for (const character of match[1].toUpperCase()) {
    column = column * 26 + character.codePointAt(0)! - 64;
  }
  const row = Number(match[2]);
  return Number.isInteger(row) && row > 0 ? { row, column } : null;
}

function addressWithinWorksheetRange(sheet: Worksheet, address: string): boolean {
  const reference = sheet['!ref'];
  if (!reference) return false;
  const [startReference, endReference = startReference] = reference.split(':');
  if (!startReference || !endReference) return false;
  const start = a1Coordinates(startReference);
  const end = a1Coordinates(endReference);
  const candidate = a1Coordinates(address);
  if (!start || !end || !candidate) return false;
  return (
    candidate.row >= Math.min(start.row, end.row) &&
    candidate.row <= Math.max(start.row, end.row) &&
    candidate.column >= Math.min(start.column, end.column) &&
    candidate.column <= Math.max(start.column, end.column)
  );
}

function provenance(
  fileName: string,
  fileSha256: string,
  sheetName: string,
  cellAddress: string,
): SourceCellProvenanceV1 {
  return { fileName, fileSha256, sheetName, cellAddress };
}

function textAt(sheet: Worksheet, address: string): string {
  const cell = cellAt(sheet, address);
  if (!cell) return '';
  if (typeof cell.v === 'string') return cell.v.trim();
  if (typeof cell.v === 'number') return String(cell.v);
  if (typeof cell.w === 'string') return cell.w.trim();
  return '';
}

function numberAt(sheet: Worksheet, address: string): number | null {
  const cell = cellAt(sheet, address);
  if (!cell) return null;
  if (typeof cell.v === 'number' && Number.isFinite(cell.v)) return cell.v;
  if (typeof cell.v === 'string') {
    const parsed = Number(cell.v.trim().replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** An absent cell inside the sheet's range is empty; outside it the field is missing. */
function emptyOrMissingV1(sheet: Worksheet, address: string) {
  return addressWithinWorksheetRange(sheet, address)
    ? ({ classification: 'empty', rawValue: null } as const)
    : ({ classification: 'missing-field' } as const);
}

/** The scalar value, else its non-blank formatted text, else nothing. */
function applicabilityRawValueV3(cell: Cell) {
  if (cell.v === null || ['string', 'number', 'boolean'].includes(typeof cell.v))
    return cell.v as SourceCellRawValueV1;
  if (typeof cell.w === 'string' && cell.w.trim()) return cell.w;
  return null;
}

function readResultCellObservationV4(
  sheet: Worksheet,
  address: string,
): GradebookImportResultCellObservationV4 {
  const cell = cellAt(sheet, address);
  if (!cell || (cell.v === undefined && !cell.f)) {
    return emptyOrMissingV1(sheet, address);
  }
  const rawValue =
    cell.v === null || ['string', 'number', 'boolean'].includes(typeof cell.v)
      ? (cell.v as SourceCellRawValueV1)
      : null;

  if (cell.f) return formulaResultObservationV4(cell, cell.f, rawValue);
  return manualResultObservationV4(cell);
}

/** A formula keeps its cached number (zero apart) or its saved empty text, which is blank as in
 * the snapshot; otherwise it reports the error or missing cache. */
function formulaResultObservationV4(
  cell: Cell,
  formula: string,
  rawValue: SourceCellRawValueV1 | null,
): GradebookImportResultCellObservationV4 {
  if (typeof cell.v === 'number' && Number.isFinite(cell.v)) {
    return cell.v === 0
      ? { classification: 'formula-zero', rawValue, formula, cachedValue: 0 }
      : {
          classification: 'formula-nonzero',
          rawValue,
          formula,
          cachedValue: cell.v,
        };
  }
  // The REC tab's U answers "" when there was no recovery: blank, not a value to keep (BN-DEC-112).
  if (cell.t !== 'e' && typeof cell.v === 'string' && cell.v.trim() === '')
    return { classification: 'empty', rawValue: '' };
  return {
    classification: 'formula-error-or-missing-cache',
    rawValue,
    formula,
    cachedValue: null,
    sourceError: errorTextOf(cell),
  };
}

/** A typed value: empty, a legacy zero, a negative or positive number, or text that is no grade. */
function manualResultObservationV4(cell: Cell): GradebookImportResultCellObservationV4 {
  if (cell.v === null || cell.v === '') return { classification: 'empty', rawValue: cell.v };
  if (typeof cell.v === 'number' && Number.isFinite(cell.v)) {
    if (cell.v === 0) return { classification: 'manual-legacy-zero', rawValue: 0 };
    if (cell.v < 0) return { classification: 'manual-negative-number', rawValue: cell.v };
    return { classification: 'manual-positive-number', rawValue: cell.v };
  }
  if (typeof cell.v === 'string') return { classification: 'invalid-text', rawValue: cell.v };
  return { classification: 'invalid-text', rawValue: scalarTextV1(cell.v) };
}

function readRecoveryApplicability(
  sheet: Worksheet,
  address: string,
): GradebookImportRecoveryApplicabilityObservationV3 {
  const cell = cellAt(sheet, address);
  if (!cell) {
    return emptyOrMissingV1(sheet, address);
  }

  const rawValue = applicabilityRawValueV3(cell);
  if (cell.f) {
    return {
      classification: 'formula',
      rawValue,
      formula: cell.f,
      cachedValue: typeof cell.v === 'number' && Number.isFinite(cell.v) ? cell.v : null,
    };
  }
  if (cell.v === undefined) {
    return emptyOrMissingV1(sheet, address);
  }
  if (cell.v === null || cell.v === '') return { classification: 'empty', rawValue: cell.v };
  if (typeof cell.v === 'number' && Number.isFinite(cell.v)) {
    return { classification: 'numeric', rawValue: cell.v };
  }
  if (typeof cell.v === 'string' || typeof cell.v === 'boolean') {
    return { classification: 'unrecognized', rawValue: cell.v };
  }
  return { classification: 'unrecognized', rawValue: scalarTextV1(cell.v) };
}

function isStudentNumber(value: string): boolean {
  return /^\d+$/u.test(value.trim());
}

function stageFromToken(token: string): GradeStage {
  const normalized = token.toUpperCase().replace('°', 'º');
  if (normalized === 'VG') return 'overview';
  if (normalized === '1º') return 'trimester-1';
  if (normalized === '2º') return 'trimester-2';
  if (normalized === '3º') return 'trimester-3';
  return 'recovery';
}

const isTrimesterStageV1 = (
  stage: GradeStage,
): stage is 'trimester-1' | 'trimester-2' | 'trimester-3' =>
  stage === 'trimester-1' || stage === 'trimester-2' || stage === 'trimester-3';

function parseGradeSheetName(name: string): {
  className: string;
  stage: GradeStage;
  disciplineIndex: string;
} | null {
  const match = /^(.*?)(VG|1[º°]|2[º°]|3[º°]|REC)\s*(D\d+)?$/iu.exec(name.trim());
  if (!match) return null;
  const className = match[1]?.trim();
  const stageToken = match[2];
  if (!className || !stageToken) return null;
  return {
    className,
    stage: stageFromToken(stageToken),
    disciplineIndex: match[3]?.toUpperCase() ?? 'D1',
  };
}

function recognizeRecovery(sheet: Worksheet, row: number): RecoveryRecognition {
  return {
    resultObservations: {
      trimester1: readResultCellObservationV4(sheet, `R${row}`),
      trimester2: readResultCellObservationV4(sheet, `S${row}`),
      trimester3: readResultCellObservationV4(sheet, `T${row}`),
      totalAfterRecovery: readResultCellObservationV4(sheet, `U${row}`),
      originalTrimester1: readResultCellObservationV4(sheet, `X${row}`),
      originalTrimester2: readResultCellObservationV4(sheet, `Y${row}`),
      originalTrimester3: readResultCellObservationV4(sheet, `AA${row}`),
      originalAnnual: readResultCellObservationV4(sheet, `AB${row}`),
    },
    applicabilityTrimester1: readRecoveryApplicability(sheet, `AC${row}`),
    applicabilityTrimester2: readRecoveryApplicability(sheet, `AD${row}`),
    applicabilityTrimester3: readRecoveryApplicability(sheet, `AE${row}`),
  };
}

function recognizeAssessmentDefinitions(
  fileName: string,
  fileSha256: string,
  sheetName: string,
  sheet: Worksheet,
  stage: GradeStage,
): readonly SourceAssessmentDefinitionV2[] {
  if (!isTrimesterStageV1(stage)) return [];

  const quantitative = SOURCE_QUANTITATIVE_ASSESSMENT_SLOTS_V2.map((slot) => ({
    contractVersion: SOURCE_CONTRACT_VERSION_V2,
    kind: 'quantitative-assessment' as const,
    sourceSlot: slot.sourceSlot,
    order: slot.order,
    structuralLabel: slot.structuralLabel,
    maximumConfiguration: classifySourceAssessmentMaximumConfigurationV2(
      definitionRawValueAt(sheet, slot.maximumCell),
      provenance(fileName, fileSha256, sheetName, slot.maximumCell),
    ),
  }));

  const qualitative = SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2.map((slot) => ({
    contractVersion: SOURCE_CONTRACT_VERSION_V2,
    kind: 'qualitative-activity' as const,
    sourceSlot: slot.sourceSlot,
    order: slot.order,
    maximumConfiguration: classifySourceAssessmentMaximumConfigurationV2(
      definitionRawValueAt(sheet, slot.maximumCell),
      provenance(fileName, fileSha256, sheetName, slot.maximumCell),
    ),
    name: classifySourceAssessmentNameV2(
      definitionRawValueAt(sheet, slot.nameCell),
      provenance(fileName, fileSha256, sheetName, slot.nameCell),
    ),
  }));

  return [...quantitative, ...qualitative];
}

/** A trimester row's result cells (T, Z, AK, AM, AN). */
function termResultObservationsV1(
  sheet: Worksheet,
  row: number,
): GradebookImportTermResultObservationsV4 {
  return {
    quantitativeTotal: readResultCellObservationV4(sheet, `T${row}`),
    parallelAssessment: readResultCellObservationV4(sheet, `Z${row}`),
    qualitativeTotal: readResultCellObservationV4(sheet, `AK${row}`),
    officialTermGrade: readResultCellObservationV4(sheet, `AM${row}`),
    annualAccumulatedTotal: readResultCellObservationV4(sheet, `AN${row}`),
  };
}

function recognizeStudents(
  sheet: Worksheet,
  stage: GradeStage,
  xlsx: SheetJs,
): StudentRecognition[] {
  const range = sheet['!ref'];
  if (!range) return [];
  const decoded = xlsx.utils.decode_range(range);
  const startRow = Math.max(5, decoded.s.r + 1);
  const endRow = decoded.e.r + 1;
  const readGrades = isTrimesterStageV1(stage);
  const readRecovery = stage === 'recovery';
  const students: StudentRecognition[] = [];

  for (let row = startRow; row <= endRow; row += 1) {
    const number = textAt(sheet, `J${row}`);
    const name = textAt(sheet, `K${row}`);
    if (!name || !isStudentNumber(number)) continue;

    students.push({
      row,
      number,
      name,
      status: textAt(sheet, `G${row}`),
      termResultObservations: readGrades ? termResultObservationsV1(sheet, row) : null,
      recovery: readRecovery ? recognizeRecovery(sheet, row) : null,
    });
  }

  return students;
}

const WORK_COLUMNS_V1 = ['U', 'V', 'W', 'X'] as const;
const TERM_GRADE_COLUMNS_V1 = [
  'R',
  'S',
  'Z',
  ...SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2.map((slot) => slot.sourceSlot),
];
const RECOVERY_GRADE_COLUMNS_V1 = ['R', 'S', 'T'];

/** A number typed in the cell (not a formula result), other than zero. */
function typedNumberAt(sheet: Worksheet, address: string): boolean {
  const cell = cellAt(sheet, address);
  return Boolean(
    cell && !cell.f && typeof cell.v === 'number' && Number.isFinite(cell.v) && cell.v !== 0,
  );
}

function sheetAuditFactsV1(
  sheet: Worksheet,
  stage: GradeStage,
  sheetClass: string,
  students: readonly StudentRecognition[],
): SheetAuditFactsV1 {
  const studentRows = new Set(students.map((student) => student.row));
  const gradeColumns = stage === 'recovery' ? RECOVERY_GRADE_COLUMNS_V1 : TERM_GRADE_COLUMNS_V1;
  const orphanRows: number[] = [];
  // The overview (VG) has no term layout: its cells are never grades for rule 10.
  for (let row = 5; stage !== 'overview' && row <= 50; row += 1) {
    if (
      !studentRows.has(row) &&
      gradeColumns.some((column) => typedNumberAt(sheet, `${column}${row}`))
    )
      orphanRows.push(row);
  }
  const isTerm = isTrimesterStageV1(stage);
  return {
    sheetClass,
    assessmentMode: textAt(sheet, 'L1'),
    quantitativeCeiling: numberAt(sheet, 'T3'),
    workCeiling: numberAt(sheet, 'Y3'),
    qualitativeCeiling: numberAt(sheet, 'AK3'),
    workRows: isTerm
      ? students
          .filter((student) =>
            WORK_COLUMNS_V1.some(
              (column) => (numberAt(sheet, `${column}${student.row}`) ?? 0) !== 0,
            ),
          )
          .map((student) => student.row)
      : [],
    orphanRows,
  };
}

function recognizeGradeSheet(
  fileName: string,
  fileSha256: string,
  name: string,
  sheet: Worksheet,
  xlsx: SheetJs,
): GradeSheetRecognition | null {
  const pattern = parseGradeSheetName(name);
  if (!pattern) return null;

  // K3 is the class the grades are written to: "6ª SÉRIE A" or "6º ANO A" are the class 6A.
  const declaredClass = textAt(sheet, 'K3');
  const className =
    (declaredClass && classCodeV1(declaredClass)) || declaredClass || pattern.className;
  const discipline = textAt(sheet, 'K2');
  const declaredStage = textAt(sheet, 'K4');
  const declaredStudentsValue = numberAt(sheet, 'J1');
  const assessmentDefinitions = recognizeAssessmentDefinitions(
    fileName,
    fileSha256,
    name,
    sheet,
    pattern.stage,
  );
  const students = recognizeStudents(sheet, pattern.stage, xlsx);

  return {
    name,
    className,
    discipline,
    disciplineIndex: pattern.disciplineIndex,
    stage: pattern.stage,
    declaredStage,
    declaredStudents:
      declaredStudentsValue !== null && declaredStudentsValue >= 0
        ? Math.round(declaredStudentsValue)
        : null,
    assessmentDefinitions,
    students,
    auditV1: sheetAuditFactsV1(sheet, pattern.stage, pattern.className, students),
  };
}

/** The raw source cells of every recognized student row, for the values snapshot. */
function snapshotCellsOfV8(recognized: GradeSheetRecognition, sheet: Worksheet) {
  const cells: Record<
    string,
    | import('../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9').GradebookSnapshotCellV8
    | null
  > = {};
  const columns =
    recognized.stage === 'recovery'
      ? ['R', 'S', 'T', 'U', 'X', 'Y', 'AA', 'AB', 'AC', 'AD', 'AE']
      : [
          'R',
          'S',
          'T',
          'Z',
          'AA',
          'AB',
          'AC',
          'AD',
          'AE',
          'AF',
          'AG',
          'AH',
          'AI',
          'AJ',
          'AK',
          'AM',
          'AN',
        ];
  const granularColumns = new Set([
    'R',
    'S',
    'Z',
    ...SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2.map((slot) => slot.sourceSlot),
  ]);
  for (const student of recognized.students)
    for (const col of columns) {
      const addr = `${col}${student.row}`;
      const cell = cellAt(sheet, addr);
      const value = snapshotRawCellV8(cell);
      // Excel may omit an empty cell entirely. The sheet and student row were read,
      // so this is an observed blank, not an unavailable source/cache.
      if (recognized.stage.startsWith('trimester-') && granularColumns.has(col))
        cells[addr] = value ?? null;
      else if (value !== undefined) cells[addr] = value;
    }
  return cells;
}

export function recognizeWorkbook(
  file: File,
  workbook: Workbook,
  xlsx: SheetJs,
  source: WorkbookRecognitionSourceV2,
): WorkbookSummary {
  const gradeSheets = workbook.SheetNames.flatMap((name) => {
    const sheet = workbook.Sheets[name];
    if (!sheet) return [];
    const recognized = recognizeGradeSheet(file.name, source.fileSha256, name, sheet, xlsx);
    // The overview (VG) is read by no rule: only its name and metadata are kept.
    if (recognized && recognized.stage !== 'overview')
      recognized.snapshotCellsV8 = snapshotCellsOfV8(recognized, sheet);
    return recognized ? [recognized] : [];
  });
  const recognizedNames = new Set(gradeSheets.map((sheet) => sheet.name));
  const auxiliarySheets = workbook.SheetNames.filter((name) =>
    ['RELACAO', 'CONFIGURACAO', 'INICIO'].includes(normalizeStudentNameV1(name)),
  );
  const auxiliaryNames = new Set(auxiliarySheets);
  const configurationName = auxiliarySheets.find(
    (name) => normalizeStudentNameV1(name) === 'CONFIGURACAO',
  );
  const configuredYear = configurationName
    ? numberAt(workbook.Sheets[configurationName] ?? {}, 'C2')
    : null;
  const configuredTeacherName = configurationName
    ? textAt(workbook.Sheets[configurationName] ?? {}, 'A2')
    : '';
  const academicYear =
    configuredYear !== null &&
    Number.isSafeInteger(configuredYear) &&
    configuredYear >= 2000 &&
    configuredYear <= 9999
      ? configuredYear
      : null;

  return {
    fileName: file.name,
    format: fileExtension(file.name).toUpperCase(),
    size: file.size,
    parserVersion: xlsx.version,
    academicYear,
    teacherName:
      configuredTeacherName.length > 0 ? configuredTeacherName : teacherNameFromFileName(file.name),
    gradeSheets,
    auxiliarySheets,
    unrecognizedSheets: workbook.SheetNames.filter(
      (name) => !recognizedNames.has(name) && !auxiliaryNames.has(name),
    ),
  };
}
