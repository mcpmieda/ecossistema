import { read, utils, type WorkSheet } from 'xlsx';
import type { Grid } from './lists';

/** The list of a class is in the first lines and columns of a sheet, however much the rest was painted. */
const ROWS = 400;
const COLUMNS = 80;

/** A cell that was joined with others is seen over all of them. */
function spread(sheet: WorkSheet): void {
  for (const { s: from, e: to } of sheet['!merges'] ?? []) {
    const cell: unknown = sheet[utils.encode_cell(from)];
    if (!cell) continue;
    for (let r = from.r; r <= Math.min(to.r, ROWS); r += 1)
      for (let c = from.c; c <= Math.min(to.c, COLUMNS); c += 1)
        sheet[utils.encode_cell({ r, c })] = cell;
  }
}
/** The sheets of a workbook as Excel shows them: what is hidden there is not of the list. */
export function gridsOfWorkbook(bytes: ArrayBuffer): Grid[] {
  const book = read(bytes, { type: 'array', sheetRows: ROWS, cellStyles: true });
  const states = book.Workbook?.Sheets ?? [];
  return book.SheetNames.flatMap((name, index): Grid[] => {
    const sheet = book.Sheets[name];
    if (states[index]?.Hidden || !sheet?.['!ref']) return [];
    const range = utils.decode_range(sheet['!ref']);
    range.e.c = Math.min(range.e.c, COLUMNS);
    spread(sheet);
    const rows = utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      range,
      raw: false,
      blankrows: true,
      defval: '',
      skipHidden: true,
    });
    return [{ name, rows: rows.map((row) => Array.from(row, (cell) => String(cell ?? ''))) }];
  });
}
