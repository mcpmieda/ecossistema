import * as XLSX from 'xlsx';
import { zipFilesV1 } from '../gradebook/onedrive-sync/links/zip-package-v1';
import type {
  GradebookPostgresDatabaseV1,
  GradebookPostgresReadPortV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';

/**
 * The school's data in one zip (BN-DEC-137): a workbook of marks per class, for people, and
 * every table of the Banco and of the Biblioteca, with the script that puts them back in an empty
 * database. The photos, the attendance (the Coletor reads it again in the Smecel) and the students'
 * cards and passwords stay out.
 */
export function schoolBackupV1(
  database: GradebookPostgresDatabaseV1,
  day: string,
): Promise<Uint8Array> {
  return database.transaction(async (db) => {
    // Everything as it was at the same instant.
    await db.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    return zipFilesV1(filesV1(db, day));
  });
}

async function* filesV1(
  db: GradebookPostgresReadPortV1,
  day: string,
): AsyncGenerator<readonly [string, Uint8Array]> {
  const encoder = new TextEncoder();
  const years = await db.query<{ year: number }>(
    'SELECT ano AS year FROM gradebook.ano_letivo ORDER BY 1 DESC',
    [],
  );
  // A workbook per class: one with the whole year does not fit in the Worker's 128 MB (measured).
  for (const { year } of years) {
    const rows = await marksV1(db, year);
    for (const [name, students] of groupedV1(rows, (row) => row.class_name))
      yield [`Notas ${year}/${name}.xlsx`, marksWorkbookV1(name, students)];
  }
  yield ['LEIA-ME.txt', encoder.encode(readmeV1(day))];
  const tables = await tablesV1(db);
  for (const table of tables)
    yield [`tabelas/${table.name}.csv`, encoder.encode(await tableCsvV1(db, table))];
  yield ['tabelas/voltar.sql', encoder.encode(restoreSqlV1(tables))];
}

/** The rows by key, in the order they came. */
function groupedV1<Key, Row>(rows: readonly Row[], keyOf: (row: Row) => Key): Map<Key, Row[]> {
  const groups = new Map<Key, Row[]>();
  for (const row of rows) {
    const group = groups.get(keyOf(row));
    if (group) group.push(row);
    else groups.set(keyOf(row), [row]);
  }
  return groups;
}

interface TableV1 {
  readonly name: string;
  readonly columns: readonly { name: string; plain: boolean; identity: boolean }[];
}

/** Read from the catalog: a table created later enters by itself. */
async function tablesV1(db: GradebookPostgresReadPortV1): Promise<TableV1[]> {
  const rows = await db.query<{ relation: string; name: string; plain: number; identity: number }>(
    `SELECT n.nspname||'.'||c.relname AS relation,a.attname AS name,
      t.typcategory IN ('N','B','D') AS plain,a.attidentity<>'' AS identity
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    JOIN pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped AND a.attgenerated=''
    JOIN pg_type t ON t.oid=a.atttypid
    WHERE c.relkind='r' AND (n.nspname IN ('gradebook','library')
      OR n.nspname='student_portal' AND c.relname='school_calendar_v1')
    ORDER BY 1,a.attnum`,
    [],
  );
  const tables = groupedV1(rows, (row) => row.relation);
  return Array.from(tables, ([name, columns]) => ({
    name,
    columns: columns.map((column) => ({
      name: column.name,
      plain: Boolean(column.plain),
      identity: Boolean(column.identity),
    })),
  }));
}

/** The table as COPY reads it: `;` between cells, every text in quotes, an empty cell for NULL. The
 * mark at the start and the `;` make Excel in Portuguese open it in columns, accents included. */
async function tableCsvV1(db: GradebookPostgresReadPortV1, table: TableV1): Promise<string> {
  const cells = table.columns.map(({ name, plain }) =>
    plain
      ? `coalesce("${name}"::text,'')`
      : `coalesce('"'||replace("${name}"::text,'"','""')||'"','')`,
  );
  const line = cells.join("||';'||");
  const [row] = await db.query<{ lines: string | null }>(
    `SELECT string_agg(line,chr(13)||chr(10) ORDER BY line COLLATE "C") AS lines
    FROM (SELECT ${line} AS line FROM ${table.name}) rows`,
    [],
  );
  const header = table.columns.map((column) => column.name).join(';');
  return [`\uFEFF${header}`, ...(row?.lines ? [row.lines] : []), ''].join('\r\n');
}

function loadSqlV1({ name, columns }: TableV1): string {
  const list = columns.map((column) => `"${column.name}"`).join(',');
  return String.raw`\copy ${name} (${list}) FROM '${name}.csv' WITH (FORMAT csv, HEADER true, DELIMITER ';')`;
}

const restoreSqlV1 = (tables: readonly TableV1[]): string =>
  [
    '-- Devolve esta cópia a um banco vazio que já tem a estrutura do sistema. Ver LEIA-ME.txt.',
    String.raw`\encoding UTF8`,
    'BEGIN;',
    "DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.aluno) THEN RAISE EXCEPTION 'Este banco já tem alunos: use um banco vazio.'; END IF; END $$;",
    'SET LOCAL session_replication_role=replica;',
    ...tables.map((table) => `DELETE FROM ${table.name};`),
    ...tables.map(loadSqlV1),
    ...tables.flatMap((table) =>
      table.columns
        .filter((column) => column.identity)
        .map(
          ({ name }) =>
            `SELECT setval(pg_get_serial_sequence('${table.name}','${name}'),max("${name}")) FROM ${table.name} HAVING count(*)>0;`,
        ),
    ),
    // What the Portal keeps of each year to let the Centro write in it, and to prepare the marks.
    'DO $$ DECLARE v_year smallint; BEGIN PERFORM pg_advisory_xact_lock_shared(613,0); FOR v_year IN SELECT ano FROM gradebook.ano_letivo ORDER BY 1 LOOP PERFORM pg_advisory_xact_lock(613,v_year); PERFORM student_portal.ensure_year_coordination_v1(v_year); INSERT INTO student_portal.publication_control_v2(academic_year,enabled) SELECT v_year,true WHERE v_year>=2026 ON CONFLICT DO NOTHING; END LOOP; END $$;',
    'COMMIT;',
    'ANALYZE;',
    '',
  ].join('\n');

interface MarksRowV1 extends Record<string, unknown> {
  readonly class_name: string;
  readonly number: number;
  readonly student: string;
  readonly status: number | null;
  readonly subject: string;
  readonly teacher: string;
  /** `term:slot` to thousandths of a point; null when the student did not do it. */
  readonly marks_json: string | null;
  readonly totals_json: string;
}

const TERMS_V1 = [1, 2, 3] as const;
const STATUS_V1: Readonly<Record<number, string>> = {
  1: 'Especial',
  2: 'Assistido',
  3: 'Desistente',
  4: 'Transferido',
  5: 'Falecido',
  7: 'Estava em outra turma',
};
const SLOTS_V1: Readonly<Record<number, string>> = { 1: 'Avaliação', 2: 'Simulado', 3: 'Paralela' };
const slotNameV1 = (slot: number) => SLOTS_V1[slot] ?? `Atividade ${slot - 10}`;

/** Every mark of a year as it was given, and the totals the teacher's workbook brought: a row per
 * student and subject. Nothing is calculated here. */
const marksV1 = (db: GradebookPostgresReadPortV1, year: number) =>
  db.query<MarksRowV1>(
    `SELECT t.codigo AS class_name,v.numero AS number,COALESCE(p.name,a.nome) AS student,
      v.situacao AS status,d.nome AS subject,pr.nome AS teacher,
      (SELECT jsonb_object_agg(i.trimestre||':'||i.slot,n.valor) FROM gradebook.instrumento i
        JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.aluno_id=a.id WHERE i.oferta_id=o.id) AS marks_json,
      jsonb_build_object('terms',jsonb_build_array(f.am1_fonte,f.am2_fonte,f.am3_fonte),
        'recoveries',jsonb_build_array(f.rec1,f.rec2,f.rec3),'absent',f.rec_nc_mask,
        'regiment',f.rec_rr_mask,'year',f.u_fonte) AS totals_json
    FROM gradebook.vinculo v JOIN gradebook.turma t ON t.id=v.turma_id
    JOIN gradebook.aluno a ON a.id=v.aluno_id
    LEFT JOIN gradebook.student_presentation_v1 p ON p.student_id=a.id AND p.academic_year=a.ano
    JOIN gradebook.oferta o ON o.turma_id=t.id
    JOIN gradebook.disciplina d ON d.id=o.disciplina_id
    JOIN gradebook.professor pr ON pr.id=o.professor_id
    LEFT JOIN gradebook.fechamento f ON f.oferta_id=o.id AND f.aluno_id=a.id
    WHERE v.ano=$1 AND v.situacao IS DISTINCT FROM 6 ORDER BY t.codigo,v.numero,d.nome`,
    [year],
  );

function marksWorkbookV1(name: string, rows: readonly MarksRowV1[]): Uint8Array {
  const lines = rows.map((row) => ({
    row,
    marks: JSON.parse(row.marks_json ?? '{}') as Record<string, number | null>,
    totals: JSON.parse(row.totals_json) as {
      terms: (number | null)[];
      recoveries: (number | null)[];
      absent: number | null;
      regiment: number | null;
      year: number | null;
    },
  }));
  const given = new Set(lines.flatMap(({ marks }) => Object.keys(marks)));
  const slots = TERMS_V1.map((term) =>
    Array.from({ length: 20 }, (_, index) => index + 1).filter((slot) =>
      given.has(`${term}:${slot}`),
    ),
  );
  const header = [
    'Nº',
    'Aluno',
    'Situação',
    'Disciplina',
    'Professor',
    ...TERMS_V1.flatMap((term, index) => [
      ...slots[index]!.map((slot) => `${term}º tri: ${slotNameV1(slot)}`),
      `${term}º tri: Total`,
    ]),
    ...TERMS_V1.map((term) => `Recuperação do ${term}º tri`),
    'Total do ano',
  ];
  const points = (value: number | null | undefined) =>
    typeof value === 'number' ? value / 1000 : null;
  const sheet = XLSX.utils.aoa_to_sheet([
    header,
    ...lines.map(({ row, marks, totals }) => [
      row.number,
      row.student,
      row.status === null ? '' : (STATUS_V1[row.status] ?? ''),
      row.subject,
      row.teacher,
      ...TERMS_V1.flatMap((term, index) => [
        ...slots[index]!.map((slot) => {
          const mark = marks[`${term}:${slot}`];
          return mark === null ? 'Não fez' : points(mark);
        }),
        points(totals.terms[index]),
      ]),
      ...TERMS_V1.map((_, index) => {
        if ((totals.absent ?? 0) & (1 << index)) return 'N/C';
        if ((totals.regiment ?? 0) & (1 << index)) return 'R/R';
        return points(totals.recoveries[index]);
      }),
      points(totals.year),
    ]),
  ]);
  sheet['!autofilter'] = { ref: sheet['!ref']! };
  sheet['!cols'] = header.map((title, index) => ({ wch: index === 1 ? 40 : title.length + 2 }));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, name);
  return new Uint8Array(XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer);
}

const readmeV1 = (day: string): string =>
  [
    `CÓPIA DE SEGURANÇA DAS NOTAS, ${day.split('-').reverse().join('/')}`,
    '',
    'PARA LER',
    'Nas pastas "Notas", cada turma é um arquivo do Excel, e cada linha é um aluno numa matéria.',
    '',
    'PARA RECUPERAR O BANCO (para quem cuida do sistema)',
    '1. Num PostgreSQL vazio, aplique as migrations do repositório ecossistema, na ordem de',
    '   tests/support/school-database-v1.ts.',
    '2. Na pasta "tabelas": psql "<endereço do banco>" -v ON_ERROR_STOP=1 -f voltar.sql',
    '3. Siga docs/infra/BACKUP.md, no repositório.',
    '',
    'NÃO ESTÁ AQUI',
    'Fotos, senhas e cartões dos alunos, frequência e ocorrências (o Coletor lê de novo no Smecel).',
    '',
  ].join('\r\n');
