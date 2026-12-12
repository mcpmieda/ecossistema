import type { SourceFileManifestV1 } from '../../../../shared/gradebook-contracts/imports/import-contract-v1';
import { recognizeWorkbook, type SheetJs, type WorkbookSummary } from './spreadsheet-recognizer';
import { recognizeMasterRelationV9, type MasterRelationRecognitionV9 } from './master-relation-v9';
import { isStudentReportWorkbookV1 } from './student-report-reader-v1';

export const WORKBOOK_READ_OPTIONS = {
  type: 'array',
  cellFormula: true,
  cellText: true,
  cellDates: false,
  cellNF: false,
  cellStyles: false,
  cellHTML: false,
  sheetRows: 50,
} as const;

export interface WorkbookSummaryWithRelationV9 extends WorkbookSummary {
  readonly masterRelationV9?: MasterRelationRecognitionV9;
}

export function readWorkbookData(
  file: File,
  data: ArrayBuffer,
  xlsx: SheetJs,
  manifest: SourceFileManifestV1,
): WorkbookSummaryWithRelationV9 {
  const parsed = xlsx.read(data, WORKBOOK_READ_OPTIONS);
  if (parsed.SheetNames.length === 0) {
    throw new Error('A planilha não contém abas reconhecíveis.');
  }
  if (isStudentReportWorkbookV1(parsed, xlsx)) {
    throw new Error('Selecione este arquivo pelo botão Relatório.');
  }

  const masterRelationV9 = recognizeMasterRelationV9(parsed);
  const summary = recognizeWorkbook(file, parsed, xlsx, { fileSha256: manifest.sha256 });
  if (summary.gradeSheets.length === 0 && !masterRelationV9) {
    throw new Error('Nenhuma guia corresponde ao padrão de notas configurado.');
  }

  return {
    ...summary,
    ...(masterRelationV9
      ? { academicYear: masterRelationV9.ano, teacherName: null, masterRelationV9 }
      : {}),
  };
}
