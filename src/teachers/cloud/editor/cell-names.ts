/* The names of the cells, apart from the library that reads a workbook: that one only comes with one of them. */
export const columnName = (column: number): string =>
  (column >= 26 ? columnName(Math.floor(column / 26) - 1) : '') +
  String.fromCodePoint(65 + (column % 26));
export const cellAt = (row: number, column: number) => `${columnName(column)}${row + 1}`;
/** The cell under another one, as in 'Sheet!B3'. */
export function underCell(at: string): string {
  let row = at.length;
  while (row > 0 && /\d/u.test(at.charAt(row - 1))) row -= 1;
  return at.slice(0, row) + String(Number(at.slice(row)) + 1);
}
