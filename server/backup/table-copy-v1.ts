/*
 * A table as the school's copy keeps it (BN-DEC-138): every row in CSV, and the script that puts the
 * rows back in an empty database. The Banco reads its tables here and the Portal reads its own.
 */
export interface TableV1 {
  readonly name: string;
  readonly columns: readonly {
    readonly name: string;
    /** A number, a boolean or a date: it goes without quotes. */
    readonly plain: boolean;
    readonly identity: boolean;
  }[];
}
/** A part of a table, whole in itself: a large table has several, so none weighs on the memory. */
export interface TablePartV1 extends TableV1 {
  readonly part: number;
}
export interface TableCopyV1 extends TablePartV1 {
  readonly csv: string;
}
export const tableFileV1 = ({ name, part }: TablePartV1): string =>
  part === 1 ? `${name}.csv` : `${name}.${part}.csv`;
const PART_ROWS_V1 = 50_000;
export type TableReaderV1 = <Row extends Record<string, unknown>>(
  sql: string,
) => Promise<readonly Row[]>;

/** The rows by key, in the order they came. */
export function groupedV1<Key, Row>(
  rows: readonly Row[],
  keyOf: (row: Row) => Key,
): Map<Key, Row[]> {
  const groups = new Map<Key, Row[]>();
  for (const row of rows) {
    const group = groups.get(keyOf(row));
    if (group) group.push(row);
    else groups.set(keyOf(row), [row]);
  }
  return groups;
}

/**
 * The tables of a condition over schema (`n.nspname`) and table (`c.relname`), one at a time. They
 * come from the catalog: a table created later enters by itself.
 */
export async function* tableCopiesV1(
  read: TableReaderV1,
  condition: string,
  partRows = PART_ROWS_V1,
): AsyncGenerator<TableCopyV1> {
  const rows = await read<{ relation: string; name: string; plain: unknown; identity: unknown }>(
    `SELECT n.nspname||'.'||c.relname AS relation,a.attname AS name,
      t.typcategory IN ('N','B','D') AS plain,a.attidentity<>'' AS identity
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    JOIN pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped AND a.attgenerated=''
    JOIN pg_type t ON t.oid=a.atttypid
    WHERE c.relkind='r' AND (${condition}) ORDER BY 1,a.attnum`,
  );
  for (const [name, found] of groupedV1(rows, (row) => row.relation)) {
    const columns = found.map((column) => ({
      name: column.name,
      plain: Boolean(column.plain),
      identity: Boolean(column.identity),
    }));
    let part = 0;
    let count = partRows;
    while (count === partRows) {
      const lines = await linesV1(read, { name, columns }, partRows * part, partRows);
      count = lines.count;
      part += 1;
      if (part > 1 && count === 0) break;
      const header = columns.map((column) => column.name).join(';');
      const csv = [`\uFEFF${header}`, ...(lines.text ? [lines.text] : []), ''].join('\r\n');
      yield { name, columns, part, csv };
    }
  }
}

/** Rows of the table as COPY reads them: `;` between cells, every text in quotes, an empty cell for
 * NULL. The mark at the start of the file and the `;` make Excel in Portuguese open it in columns. */
async function linesV1(
  read: TableReaderV1,
  table: TableV1,
  offset: number,
  limit: number,
): Promise<{ text: string | null; count: number }> {
  const cells = table.columns.map(({ name, plain }) =>
    plain
      ? `coalesce("${name}"::text,'')`
      : `coalesce('"'||replace("${name}"::text,'"','""')||'"','')`,
  );
  const line = cells.join("||';'||");
  const [row] = await read<{ text: string | null; count: number }>(
    `SELECT string_agg(line,chr(13)||chr(10) ORDER BY line COLLATE "C") AS text,count(*)::integer AS count
    FROM (SELECT line FROM (SELECT ${line} AS line FROM ${table.name}) every_row
      ORDER BY line COLLATE "C" OFFSET ${offset} LIMIT ${limit}) part_rows`,
  );
  return row!;
}

function loadSqlV1(table: TablePartV1): string {
  const list = table.columns.map((column) => `"${column.name}"`).join(',');
  return String.raw`\copy ${table.name} (${list}) FROM '${tableFileV1(table)}' WITH (FORMAT csv, HEADER true, DELIMITER ';')`;
}

/**
 * voltar.sql, for psql: refuses a database where the table `emptyTable` has rows, loads every table
 * as it was, with the numbering going on from there, and runs `after`; all or nothing.
 */
export const restoreSqlV1 = (
  parts: readonly TablePartV1[],
  emptyTable: string,
  after: readonly string[] = [],
): string => {
  const tables = parts.filter(({ part }) => part === 1);
  return [
    '-- Devolve esta cópia a um banco vazio que já tem a estrutura do sistema. Ver LEIA-ME.txt.',
    String.raw`\encoding UTF8`,
    'BEGIN;',
    `DO $$ BEGIN IF EXISTS (SELECT 1 FROM ${emptyTable}) THEN RAISE EXCEPTION 'Este banco já tem dados: use um banco vazio.'; END IF; END $$;`,
    'SET LOCAL session_replication_role=replica;',
    ...tables.map((table) => `DELETE FROM ${table.name};`),
    ...parts.map(loadSqlV1),
    ...tables.flatMap((table) =>
      table.columns
        .filter((column) => column.identity)
        .map(
          ({ name }) =>
            `SELECT setval(pg_get_serial_sequence('${table.name}','${name}'),max("${name}")) FROM ${table.name} HAVING count(*)>0;`,
        ),
    ),
    ...after,
    'COMMIT;',
    'ANALYZE;',
    '',
  ].join('\n');
};
