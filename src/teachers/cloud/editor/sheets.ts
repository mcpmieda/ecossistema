import { read, utils, type CellObject } from 'xlsx';

/** A sheet of a workbook as it is seen to be changed: what is in each cell, and the ones that go over others. */
export type Cell = { readonly text: string; readonly isFormula: boolean };
export type Sheet = {
  readonly name: string;
  readonly rows: number;
  readonly columns: number;
  readonly widths: readonly number[];
  readonly cells: ReadonlyMap<string, Cell>;
  /** How many rows and columns each one that is joined to others takes, by the first of them. */
  readonly joined: ReadonlyMap<string, readonly [rows: number, columns: number]>;
  /** The others, that are under it. */
  readonly covered: ReadonlySet<string>;
  readonly isCut: boolean;
};
/** As far as a sheet is shown, and with some rows left for more. */
const MOST = { rows: 400, columns: 40 };
const MORE = 3;

export function sheetsOf(bytes: ArrayBuffer): Sheet[] {
  const book = read(new Uint8Array(bytes), { type: 'array', cellNF: true, sheetRows: MOST.rows });
  const states = book.Workbook?.Sheets ?? [];
  return book.SheetNames.flatMap((name, index): Sheet[] => {
    const sheet = book.Sheets[name];
    if (!sheet || states[index]?.Hidden) return [];
    const { e: end } = utils.decode_range(sheet['!ref'] ?? 'A1');
    const whole = utils.decode_range(sheet['!fullref'] ?? sheet['!ref'] ?? 'A1').e;
    const [rows, columns] = [
      Math.min(end.r + 1 + MORE, MOST.rows),
      Math.min(end.c + 1, MOST.columns),
    ];
    const cells = new Map<string, Cell>();
    for (let r = 0; r < rows; r += 1)
      for (let c = 0; c < columns; c += 1) {
        const at = utils.encode_cell({ r, c });
        const cell = sheet[at] as CellObject | undefined;
        const text = cell?.w ?? (cell?.v === undefined ? '' : String(cell.v));
        if (text || cell?.f) cells.set(at, { text, isFormula: cell?.f !== undefined });
      }
    const joined = new Map<string, readonly [number, number]>();
    const covered = new Set<string>();
    for (const { s: from, e: to } of sheet['!merges'] ?? []) {
      joined.set(utils.encode_cell(from), [to.r - from.r + 1, to.c - from.c + 1]);
      for (let r = from.r; r <= to.r; r += 1)
        for (let c = from.c; c <= to.c; c += 1)
          if (r !== from.r || c !== from.c) covered.add(utils.encode_cell({ r, c }));
    }
    return [
      {
        name,
        rows,
        columns,
        widths: Array.from({ length: columns }, (_, c) => sheet['!cols']?.[c]?.wpx ?? 76),
        cells,
        joined,
        covered,
        isCut: whole.r + 1 > MOST.rows || whole.c + 1 > MOST.columns,
      },
    ];
  });
}
export const cellAt = (r: number, c: number) => utils.encode_cell({ r, c });
export const columnName = (c: number) => utils.encode_col(c);
