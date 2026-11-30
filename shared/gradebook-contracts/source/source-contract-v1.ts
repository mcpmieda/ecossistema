export const SOURCE_FILE_EXTENSIONS_V1 = ['xlsb', 'xlsx', 'xls'] as const;
export type SourceFileExtensionV1 = (typeof SOURCE_FILE_EXTENSIONS_V1)[number];

export type SourceCellRawValueV1 = string | number | boolean | null;

export type SourceCellProvenanceV1 = {
  fileName: string;
  fileSha256: string;
  sheetName: string;
  cellAddress: string;
};
