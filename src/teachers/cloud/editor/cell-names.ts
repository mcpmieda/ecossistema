/* The names of the cells, apart from the library that reads a workbook: that one only comes with one of them. */
export const columnName = (column: number): string =>
  (column >= 26 ? columnName(Math.floor(column / 26) - 1) : '') +
  String.fromCodePoint(65 + (column % 26));
export const cellAt = (row: number, column: number) => `${columnName(column)}${row + 1}`;
/** The cell under another one, as in 'Sheet!B3'. */
export const underCell = (at: string) =>
  at.replace(/\d+$/u, (row: string) => String(Number(row) + 1));
