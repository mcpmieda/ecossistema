import * as XLSX from 'xlsx';
import { STUDENT_STATUS_LABELS_V1 } from '../../shared/gradebook-contracts/student-status-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../shared/school-time-zone-v1';
import {
  CONDITION_LABELS,
  statusLabel,
  type Condition,
  type Kind,
  type Status,
} from '../../shared/library/library';
import { zipFilesV1 } from '../gradebook/onedrive-sync/links/zip-package-v1';
import type {
  GradebookPostgresDatabaseV1,
  GradebookPostgresReadPortV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';
import { PLACES, STUDENTS } from '../library/db';
import {
  groupedV1,
  restoreSqlV1,
  tableCopiesV1,
  tableFileV1,
  type TableCopyV1,
  type TablePartV1,
} from './table-copy-v1';

/*
 * What the school's copy has (BN-DEC-137 and 138): workbooks for people, and every table with the
 * script that puts them back in an empty database. The photos go apart (photos-backup-v1.ts). The
 * students' cards and passwords stay out, and so does what the system makes again by itself.
 */
type FileV1 = readonly [name: string, content: Uint8Array];
const encoder = new TextEncoder();

/** A zip of files read as the database was at one instant. */
const snapshotZipV1 = (
  database: GradebookPostgresDatabaseV1,
  files: (db: GradebookPostgresReadPortV1) => AsyncIterable<FileV1>,
): Promise<Uint8Array> =>
  database.transaction(async (db) => {
    await db.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    return zipFilesV1(files(db));
  });

/** The Banco, the Biblioteca, what each person sees and may do in the Centro and where each photo is;
 * and `portalTables`, which only the Portal reads. */
export const schoolBackupV1 = (
  database: GradebookPostgresDatabaseV1,
  day: string,
  portalTables: () => Promise<readonly TableCopyV1[]>,
): Promise<Uint8Array> =>
  snapshotZipV1(database, async function* (db) {
    const years = await db.query<{ year: number }>(
      'SELECT ano AS year FROM gradebook.ano_letivo ORDER BY 1 DESC',
      [],
    );
    // A workbook per class: one with the whole year does not fit in the Worker's 128 MB (measured).
    for (const { year } of years) {
      const rows = await marksV1(db, year);
      for (const [name, students] of groupedV1(rows, (row) => row.class_name))
        yield [`Notas ${year}/${name}.xlsx`, marksWorkbookV1(name, students)];
      yield [`Notas ${year}/Conselho.xlsx`, await councilWorkbookV1(db, year)];
    }
    yield ['Biblioteca.xlsx', await libraryWorkbookV1(db)];
    yield ['LEIA-ME.txt', encoder.encode(readmeV1(day))];
    yield* tableFilesV1(
      [ownTablesV1(db, SCHOOL_TABLES_V1), await portalTables()],
      'gradebook.aluno',
      AFTER_SCHOOL_V1,
    );
  });

/** The frequency, the timetable and the occurrences: heavy, and the Coletor reads the year again in
 * the Smecel, so once a week.
 * shortcut: every year goes whole each time (46 MB read in 2026), from a Supabase that lets 5 GB a
 * month out for free; leave the closed years out of most weeks when it passes 200 MB. */
export const attendanceBackupV1 = (
  database: GradebookPostgresDatabaseV1,
  day: string,
): Promise<Uint8Array> =>
  snapshotZipV1(database, async function* (db) {
    yield ['LEIA-ME.txt', encoder.encode(attendanceReadmeV1(day))];
    yield* tableFilesV1([ownTablesV1(db, "n.nspname='attendance'")], 'attendance.batch_v2');
  });

/** Without what is not the school's to keep for years, what is read again of the OneDrive, what was asked of the robot, the trail of who changed
 * each access, account or file of the Nuvem and of who asked for it (each has its own term); without a photo being saved at the
 * moment; the Portal gives its own table of the photos. */
const SCHOOL_TABLES_V1 = `n.nspname IN ('library','admin_preferences')
  OR n.nspname='gradebook' AND c.relname NOT IN
    ('assistente_pedido','nuvem_indice','nuvem_leitura','nuvem_mudanca')
  OR n.nspname='admin_access'
    AND c.relname NOT IN
      ('account_change_v1','area_grant_change_v1','group_change_v1','lock_request_v1')
  OR n.nspname='student_photos' AND c.relname NOT IN ('portal_delivery_v1','write_payload_v1')`;

const AFTER_SCHOOL_V1 = [
  // What the Portal keeps of each year to let the Centro write in it, and to prepare the marks.
  'DO $$ DECLARE v_year smallint; BEGIN PERFORM pg_advisory_xact_lock_shared(613,0); FOR v_year IN SELECT ano FROM gradebook.ano_letivo ORDER BY 1 LOOP PERFORM pg_advisory_xact_lock(613,v_year); PERFORM student_portal.ensure_year_coordination_v1(v_year); INSERT INTO student_portal.publication_control_v2(academic_year,enabled) SELECT v_year,true WHERE v_year>=2026 ON CONFLICT DO NOTHING; END LOOP; END $$;',
];

const ownTablesV1 = (db: GradebookPostgresReadPortV1, condition: string) =>
  tableCopiesV1((sql) => db.query(sql, []), condition);

async function* tableFilesV1(
  sources: readonly (AsyncIterable<TableCopyV1> | Iterable<TableCopyV1>)[],
  emptyTable: string,
  after?: readonly string[],
): AsyncGenerator<FileV1> {
  const parts: TablePartV1[] = [];
  for (const source of sources)
    for await (const { csv, ...part } of source) {
      parts.push(part);
      yield [`tabelas/${tableFileV1(part)}`, encoder.encode(csv)];
    }
  yield ['tabelas/voltar.sql', encoder.encode(restoreSqlV1(parts, emptyTable, after))];
}

type SheetV1 = readonly (readonly (string | number | null | undefined)[])[];
/** A workbook with these sheets, each one with its header in the first row. */
function workbookV1(sheets: Readonly<Record<string, SheetV1>>): Uint8Array {
  const book = XLSX.utils.book_new();
  for (const [name, rows] of Object.entries(sheets)) {
    const sheet = XLSX.utils.aoa_to_sheet(rows as (string | number | null)[][]);
    sheet['!autofilter'] = { ref: sheet['!ref']! };
    sheet['!cols'] = rows[0]!.map((_, column) => ({
      wch: Math.min(
        40,
        rows.reduce((widest, row) => Math.max(widest, String(row[column] ?? '').length + 2), 0),
      ),
    }));
    XLSX.utils.book_append_sheet(book, sheet, name);
  }
  return new Uint8Array(XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer);
}

const DECISIONS_V1: Readonly<Record<number, string>> = {
  1: 'Aprovado',
  2: 'Reprovado',
  3: 'Reprovado por falta',
  4: 'Não compareceu (N/C)',
};
/** Every student of the year: what the previous year's Conselho said, the votes and the decision. */
async function councilWorkbookV1(
  db: GradebookPostgresReadPortV1,
  year: number,
): Promise<Uint8Array> {
  const rows = await db.query<{
    class_name: string;
    number: number;
    student: string;
    previous: string;
    votes_for: number | null;
    votes_against: number | null;
    decision: number | null;
    decided_at: string | null;
  }>(
    `SELECT t.codigo AS class_name,v.numero AS number,COALESCE(p.name,a.nome) AS student,
      CASE WHEN pc.approved THEN 'Aprovado' WHEN NOT pc.approved THEN 'Não aprovado' ELSE '' END AS previous,
      w.favoraveis AS votes_for,w.contrarios AS votes_against,d.decisao AS decision,
      to_char(d.registrado_em AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}','DD/MM/YYYY HH24:MI') AS decided_at
    FROM gradebook.vinculo v JOIN gradebook.turma t ON t.id=v.turma_id
    JOIN gradebook.aluno a ON a.id=v.aluno_id
    LEFT JOIN gradebook.student_presentation_v1 p ON p.student_id=a.id AND p.academic_year=a.ano
    LEFT JOIN gradebook.previous_council_v1 pc ON pc.student_id=a.id
    LEFT JOIN gradebook.conselho_votacao w ON w.aluno_id=a.id
    LEFT JOIN gradebook.conselho_decisao d ON d.aluno_id=a.id
    WHERE v.ano=$1 AND v.situacao IS DISTINCT FROM 6 ORDER BY t.codigo,v.numero`,
    [year],
  );
  return workbookV1({
    Conselho: [
      [
        'Turma',
        'Nº',
        'Aluno',
        'Conselho anterior',
        'Votos a favor',
        'Votos contra',
        'Decisão',
        'Registrada em',
      ],
      ...rows.map((row) => [
        row.class_name,
        row.number,
        row.student,
        row.previous,
        row.votes_for,
        row.votes_against,
        row.decision === null ? '' : (DECISIONS_V1[row.decision] ?? ''),
        row.decided_at,
      ]),
    ],
  });
}

/** Every book, copy by copy, and every loan. */
async function libraryWorkbookV1(db: GradebookPostgresReadPortV1): Promise<Uint8Array> {
  const books = await db.query<{
    code: string | null;
    kind: Kind;
    title: string;
    authors: string;
    subject: string | null;
    grade: number | null;
    status: Status | null;
    condition: Condition | null;
    place: string | null;
  }>(
    `WITH ${PLACES}
    SELECT c.code,t.kind,t.name AS title,array_to_string(t.authors,', ') AS authors,s.name AS subject,
      t.grade,c.status,c.condition,p.path AS place
    FROM library.title t LEFT JOIN library.copy c ON c.title_id=t.id
    LEFT JOIN library.subject s ON s.id=t.subject_id
    LEFT JOIN places p ON p.id=COALESCE(c.place_id,t.place_id) ORDER BY c.code,t.name`,
    [],
  );
  const loans = await db.query<Record<string, string | null>>(
    `WITH ${STUDENTS}
    SELECT c.code,t.name AS title,COALESCE(l.teacher_name,st.name) AS reader,
      CASE WHEN l.teacher_name IS NULL THEN st.class_name ELSE 'Professor' END AS class_name,
      to_char(l.out_on,'DD/MM/YYYY') AS out_on,to_char(l.due_on,'DD/MM/YYYY') AS due_on,
      to_char(l.returned_on,'DD/MM/YYYY') AS returned_on,l.note
    FROM library.loan l JOIN library.copy c ON c.id=l.copy_id JOIN library.title t ON t.id=c.title_id
    LEFT JOIN students st ON st.uid=l.student_uid ORDER BY l.out_on,l.id`,
    [],
  );
  return workbookV1({
    Livros: [
      ['Código', 'Livro', 'Autores', 'Matéria', 'Ano', 'Situação', 'Estado', 'Lugar'],
      ...books.map((book) => [
        book.code,
        book.title,
        book.authors,
        book.subject,
        book.grade,
        book.status && statusLabel(book.status, book.kind),
        book.condition && CONDITION_LABELS[book.condition],
        book.place,
      ]),
    ],
    Empréstimos: [
      [
        'Código',
        'Livro',
        'Com quem',
        'Turma',
        'Saiu em',
        'Devolver até',
        'Devolvido em',
        'Observação',
      ],
      ...loans.map((loan) => [
        loan.code,
        loan.title,
        loan.reader,
        loan.class_name,
        loan.out_on,
        loan.due_on,
        loan.returned_on,
        loan.note,
      ]),
    ],
  });
}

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
  ...STUDENT_STATUS_LABELS_V1,
  6: 'Foi para outra turma',
  7: 'Estava em outra turma',
};
const SLOTS_V1: Readonly<Record<number, string>> = { 1: 'Avaliação', 2: 'Simulado', 3: 'Paralela' };
const slotNameV1 = (slot: number) => SLOTS_V1[slot] ?? `Atividade ${slot - 10}`;

/** Every mark of a year as it was given, and the totals the teacher's workbook brought: a row per
 * student and subject; of the class a student left, only the subjects with a mark. Nothing is
 * calculated here. */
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
    WHERE v.ano=$1 AND (v.situacao IS DISTINCT FROM 6 OR EXISTS(SELECT 1 FROM gradebook.instrumento i
      JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.aluno_id=a.id WHERE i.oferta_id=o.id))
    ORDER BY t.codigo,v.numero,d.nome`,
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
  return workbookV1({
    [name]: [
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
    ],
  });
}

const dateV1 = (day: string) => day.split('-').reverse().join('/');
const RESTORE_README_V1 = [
  'PARA RECUPERAR O BANCO (para quem cuida do sistema)',
  '1. Num PostgreSQL vazio, aplique as migrations do repositório ecossistema, na ordem de',
  '   tests/support/school-database-v1.ts.',
  '2. Na pasta "tabelas": psql "<endereço do banco>" -v ON_ERROR_STOP=1 -f voltar.sql',
  '3. Siga docs/infra/BACKUP.md, no repositório.',
  '',
];
const readmeV1 = (day: string): string =>
  [
    `CÓPIA DE SEGURANÇA DO ECOSSISTEMA, ${dateV1(day)}`,
    '',
    'PARA LER',
    'Pastas "Notas": cada turma é um arquivo do Excel, e cada linha é um aluno numa matéria.',
    '"Conselho", nas mesmas pastas: o conselho anterior, os votos e a decisão de cada aluno.',
    '"Biblioteca": os livros e os empréstimos.',
    '',
    ...RESTORE_README_V1,
    'NÃO ESTÁ AQUI',
    'As fotos (pasta "fotos") e a frequência (pasta "frequencia"), que ficam ao lado desta.',
    'As chaves que fazem valer os cartões e as senhas dos alunos: só a Cloudflare as tem.',
    '',
  ].join('\r\n');
const attendanceReadmeV1 = (day: string): string =>
  [
    `CÓPIA DE SEGURANÇA DA FREQUÊNCIA, DO HORÁRIO E DAS OCORRÊNCIAS, ${dateV1(day)}`,
    '',
    'Volta depois da cópia do banco (pasta "banco"), no mesmo banco.',
    '',
    ...RESTORE_README_V1,
  ].join('\r\n');
