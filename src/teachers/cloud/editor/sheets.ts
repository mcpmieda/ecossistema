import { read, utils, type CellObject, type WorkSheet } from 'xlsx';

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

/** What is in each of its cells, as it is seen. */
function cellsOf(sheet: WorkSheet, rows: number, columns: number): Map<string, Cell> {
  const cells = new Map<string, Cell>();
  for (let place = 0; place < rows * columns; place += 1) {
    const at = utils.encode_cell({ r: Math.floor(place / columns), c: place % columns });
    const cell = sheet[at] as CellObject | undefined;
    if (!cell) continue;
    const text = cell.w ?? String(cell.v ?? '');
    if (text || cell.f) cells.set(at, { text, isFormula: cell.f !== undefined });
  }
  return cells;
}
/** The cells that are joined to others, and the ones that are under them. */
function joinedOf(sheet: WorkSheet): Pick<Sheet, 'joined' | 'covered'> {
  const joined = new Map<string, readonly [number, number]>();
  const covered = new Set<string>();
  for (const { s: from, e: to } of sheet['!merges'] ?? []) {
    const [rows, columns] = [to.r - from.r + 1, to.c - from.c + 1];
    joined.set(utils.encode_cell(from), [rows, columns]);
    // The first one is the one that is seen.
    for (let place = 1; place < rows * columns; place += 1) {
      const [down, across] = [Math.floor(place / columns), place % columns];
      covered.add(utils.encode_cell({ r: from.r + down, c: from.c + across }));
    }
  }
  return { joined, covered };
}
export function sheetsOf(bytes: ArrayBuffer): Sheet[] {
  const book = read(new Uint8Array(bytes), { type: 'array', cellNF: true, sheetRows: MOST.rows });
  const states = book.Workbook?.Sheets ?? [];
  return book.SheetNames.flatMap((name, index): Sheet[] => {
    const sheet = book.Sheets[name];
    if (!sheet || states[index]?.Hidden) return [];
    const { e: end } = utils.decode_range(sheet['!ref'] ?? 'A1');
    const { e: whole } = utils.decode_range(sheet['!fullref'] ?? sheet['!ref'] ?? 'A1');
    const rows = Math.min(end.r + 1 + MORE, MOST.rows);
    const columns = Math.min(end.c + 1, MOST.columns);
    return [
      {
        name,
        rows,
        columns,
        widths: Array.from({ length: columns }, (_, c) => sheet['!cols']?.[c]?.wpx ?? 76),
        cells: cellsOf(sheet, rows, columns),
        ...joinedOf(sheet),
        isCut: whole.r + 1 > MOST.rows || whole.c + 1 > MOST.columns,
      },
    ];
  });
}
