import { z } from 'zod';

/** Biblioteca: what the Centro's page and server share (docs/biblioteca/ESPECIFICACAO.md). */

export type Kind = 'lit' | 'did';
export const STATUSES = ['disponivel', 'emprestado', 'sumiu', 'perdido'] as const;
export type Status = (typeof STATUSES)[number];
export const CONDITIONS = ['otimo', 'bom', 'regular', 'ruim'] as const;
export type Condition = (typeof CONDITIONS)[number];

export const CONDITION_LABELS: Record<Condition, string> = {
  otimo: 'ÓTIMO',
  bom: 'BOM',
  regular: 'REGULAR',
  ruim: 'RUIM',
};
export const statusLabel = (status: Status, kind: Kind): string =>
  ({
    disponivel: 'DISPONÍVEL',
    emprestado: kind === 'did' ? 'ENTREGUE' : 'EMPRESTADO',
    sumiu: 'SUMIU',
    perdido: 'PERDIDO',
  })[status];

/** A return in a worse state than the copy had asks for a short sentence. */
export const isWorse = (before: Condition | null, after: Condition | null): boolean =>
  before !== null && after !== null && CONDITIONS.indexOf(after) > CONDITIONS.indexOf(before);

/** The address printed in every label's QR; the page there is public and the same for all books. */
export const LABEL_URL = 'https://admin.escolaieda.com/l/';
const plain = (value: string) => value.toUpperCase().replaceAll(/\s/gu, '');

/**
 * The copy code in a scanned QR (the label's link, /l/MAT7-0042) or typed in any short way:
 * "lit42" is LIT-00042; "mat742" and "mat7-42" are MAT7-0042 (the first digit is the grade).
 * Null when it is not a code.
 */
export function codeFromScan(value: string): string | null {
  const text = plain(value);
  const match = /^([A-Z]{2,5})(\d*)(?:-(\d+))?$/u.exec(text.slice(text.lastIndexOf('/') + 1));
  if (!match) return null;
  const [, letters = '', head = '', tail] = match;
  const lit = letters === 'LIT';
  if (lit && head && tail !== undefined) return null;
  // Where the grade ends: before the dash (LIT has nothing there), or else after the first digit
  // of a textbook (none for LIT).
  const cut = tail === undefined ? Number(!lit) : head.length;
  const grade = head.slice(0, cut);
  const seq = Number(tail ?? head.slice(cut));
  if ((!lit && !/^\d{1,2}$/u.test(grade)) || !Number.isSafeInteger(seq) || seq < 1) return null;
  return `${letters}${grade}-${String(seq).padStart(lit ? 5 : 4, '0')}`;
}

/**
 * The numbers of the codes typed for printing, "5-6, 7, 9" or "5 a 7": each one once, in order.
 * Null when the text is not that (or asks for more than `limit` labels).
 */
const RANGE_JOINS = new Set(['-', '–', 'a', 'até']);
export function labelNumbers(value: string, limit = 1000): number[] | null {
  // Numbers and words; spaces, commas and semicolons only separate them.
  const tokens = value.toLowerCase().match(/\d+|[^\d\s,;]+/gu) ?? [];
  if (!tokens.length) return null;
  const found = new Set<number>();
  const number = (token: string | undefined) =>
    token !== undefined && /^\d{1,6}$/u.test(token) ? Number(token) : null;
  for (let at = 0; at < tokens.length;) {
    const from = number(tokens[at]);
    const joined = RANGE_JOINS.has(tokens[at + 1] ?? '');
    const to = joined ? number(tokens[at + 2]) : from;
    if (from === null || to === null || from < 1 || to < from || to - from >= limit) return null;
    for (let each = from; each <= to; each += 1) found.add(each);
    if (found.size > limit) return null;
    at += joined ? 3 : 1;
  }
  return [...found].sort((x, y) => x - y);
}

/** The number at the end of a copy's code: 42 for MAT7-0042 and LIT-00042. */
export const codeNumber = (code: string): number => Number(code.slice(code.lastIndexOf('-') + 1));

/**
 * A typed code in a search: the copy it names ("mat742" is MAT7-0042), a subject's grade ("mat7")
 * and the number in any grade ("mat42" is nº 42 of any MAT; "42" of any book). Null for words.
 */
export function codeSearch(
  query: string,
): { code: string | null; prefix: string | null; letters: string; seq: number | null } | null {
  const text = plain(query);
  const code = codeFromScan(text);
  const match = /^([A-Z]{2,5})?(\d{1,6})$/u.exec(text);
  if (!match) return code ? { code, prefix: null, letters: '', seq: null } : null;
  const [, letters = '', digits = ''] = match;
  const number = Number(digits);
  return {
    code,
    prefix: letters && letters !== 'LIT' && number >= 1 && number <= 12 ? letters + digits : null,
    letters,
    // One digit after a subject is its grade, not a number.
    seq: !letters || letters === 'LIT' || digits.length > 1 ? number || null : null,
  };
}

/** Short typed fields are kept in capitals (title, author, publisher, place). */
export const upper = (value: string): string =>
  value.trim().replaceAll(/\s+/gu, ' ').toLocaleUpperCase('pt-BR');

/** "LOBATO, MONTEIRO" (the publishers' register) becomes "MONTEIRO LOBATO", as people write it. */
export function naturalName(name: string): string {
  const parts = name.split(',').map((part) => part.trim());
  return parts.length === 2 && parts[0] && parts[1] ? `${parts[1]} ${parts[0]}` : name;
}

const shortText = (max: number) => z.string().trim().min(1).max(max).transform(upper);
const optionalShort = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value ? upper(value) : null))
    .nullable()
    .optional();
const id = z.number().int().positive();
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u);
const condition = z.enum(CONDITIONS);

export const titleInput = z
  .object({
    kind: z.enum(['lit', 'did']),
    name: shortText(200),
    authors: z.array(shortText(120).transform(naturalName)).max(10).default([]),
    publisher: optionalShort(120),
    year: z.number().int().min(1500).max(2100).nullable().optional(),
    volume: optionalShort(20),
    isbn: z
      .string()
      .regex(/^(\d{9}[\dX]|\d{13})$/u)
      .nullable()
      .optional(),
    placeId: id.nullable().optional(),
    subjectId: id.nullable().optional(),
    grade: z.number().int().min(1).max(12).nullable().optional(),
    cycleStart: z.number().int().min(2000).max(2100).nullable().optional(),
    cycleEnd: z.number().int().min(2000).max(2100).nullable().optional(),
    /** Only when creating: how many copies, and the ones not in the default state. */
    quantity: z.number().int().min(1).max(500).optional(),
    conditions: z.partialRecord(condition, z.number().int().min(0).max(500)).optional(),
    /** Registers even when it looks repeated (the librarian saw the warning). */
    confirmed: z.boolean().optional(),
  })
  .strict();
export type TitleInput = z.input<typeof titleInput>;

export const person = z.discriminatedUnion('type', [
  z.object({ type: z.literal('student'), id: z.string().uuid() }).strict(),
  z.object({ type: z.literal('teacher'), id: z.string().uuid() }).strict(),
]);
export type PersonRef = z.infer<typeof person>;

export const lendInput = z
  .object({
    person,
    copyIds: z.array(id).min(1).max(30),
    dueOn: isoDate.nullable().optional(),
    note: z.string().trim().max(300).optional(),
    /** Confirmed: a copy still with someone is returned first and handed over. */
    replace: z.boolean().optional(),
    /** The state of a copy that has none yet. */
    condition: condition.nullable().optional(),
  })
  .strict();
export const returnInput = z
  .object({
    // A whole class at the end of the year: 40 students with a dozen books each.
    loanIds: z.array(id).min(1).max(1000),
    condition: condition.nullable().optional(),
    note: z.string().trim().max(300).optional(),
  })
  .strict();
export const copiesInput = z
  .object({
    copyIds: z.array(id).min(1).max(1000),
    placeId: id.nullable().optional(),
    condition: condition.optional(),
  })
  .strict();
export const inventoryInput = z
  .object({
    found: z.array(z.object({ id, condition: condition.nullable() }).strict()).max(5000),
    missing: z.array(id).max(5000),
  })
  .strict();
export const nameInput = z
  .object({ name: shortText(60), code: z.string().optional(), parentId: id.nullable().optional() })
  .strict();

export type CopyRow = {
  id: number;
  code: string;
  status: Status;
  condition: Condition | null;
  place: string | null;
  holder: Holder | null;
  /** The copy's label was printed (and the owner said it came out right) or marked by hand. */
  labelPrinted: boolean;
};
/** A copy whose label is still to print: none yet, and the book is not lost with a reader. */
export const needsLabel = (copy: Pick<CopyRow, 'labelPrinted' | 'status'>): boolean =>
  !copy.labelPrinted && copy.status !== 'perdido';
export type Holder = {
  loanId: number;
  person: PersonRef;
  name: string;
  group: string | null;
  outOn: string;
  dueOn: string | null;
};
export type TitleRow = {
  id: number;
  kind: Kind;
  name: string;
  authors: string[];
  subject: string | null;
  grade: number | null;
  place: string | null;
  copies: number;
  available: number;
  coverId: number | null;
};
export type TitleDetail = TitleRow & {
  publisher: string | null;
  year: number | null;
  volume: string | null;
  isbn: string | null;
  placeId: number | null;
  subjectId: number | null;
  cycleStart: number | null;
  cycleEnd: number | null;
  copyList: CopyRow[];
  /** code: the copy whose state or return the photo shows. */
  photos: { id: number; cover: boolean; fromReturn: boolean; code: string | null }[];
};
export type HistoryRow = {
  loanId: number;
  code: string;
  title: string;
  kind: Kind;
  name: string;
  outOn: string;
  dueOn: string | null;
  returnedOn: string | null;
  condition: Condition | null;
  note: string | null;
  outBy: string;
  inBy: string | null;
};
/**
 * Where a 3×4 cover sits in a photo turned by angle degrees, clockwise: x and y from 0 to 1 along
 * the free travel; zoom from 1.
 */
export type CoverView = { x: number; y: number; zoom: number; angle: number };

/**
 * The 3×4 cover kept from a turned photo, in the photo's pixels: its middle from the photo's
 * middle (x along the photo's width, y along its height) and its size. Zoom 1 keeps the most the
 * turned photo still fills; travel is how far the middle goes along each side.
 */
export function coverCrop(size: { width: number; height: number }, view: CoverView) {
  const turn = (view.angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(turn));
  const sin = Math.abs(Math.sin(turn));
  const width =
    Math.min(size.width / (cos + (4 / 3) * sin), size.height / (sin + (4 / 3) * cos)) / view.zoom;
  const height = (width * 4) / 3;
  // The box around the turned cover, along the photo's sides, stays in the photo.
  const travelX = Math.max(0, size.width - width * cos - height * sin);
  const travelY = Math.max(0, size.height - width * sin - height * cos);
  return {
    x: travelX * (view.x - 0.5),
    y: travelY * (view.y - 0.5),
    width,
    height,
    travelX,
    travelY,
  };
}

/** A series by its number: "6º ANO". */
export const gradeName = (grade: number) => `${grade}º ANO`;

export type CopyDetail = CopyRow & {
  title: { id: number; kind: Kind; name: string };
  history: HistoryRow[];
  /** The copy's state photos and the ones taken at its returns, newest first. */
  photos: { id: number; fromReturn: boolean; takenOn: string }[];
};
export type Reader = {
  person: PersonRef;
  name: string;
  /** A student's newest class, with its year when it is an earlier one: "6º ANO A de 2026". */
  group: string | null;
  /** The newest enrolment ended (desistente, transferido, falecido); a teacher out of the group. */
  left: boolean;
  /** The Biblioteca's year, for a student who did not leave and has no class in it. */
  withoutClassIn: number | null;
};
/** What is said of a reader who is away from the classes; null of the others. */
export function awayLabel(reader: Pick<Reader, 'left' | 'withoutClassIn'>): string | null {
  if (reader.left) return 'saiu da escola';
  return reader.withoutClassIn === null ? null : `sem turma em ${reader.withoutClassIn}`;
}
export type ReaderDetail = Reader & {
  /** A student's photo, by the row the Biblioteca has the student in (server/library/db.ts). */
  photo?: { year: number; studentId: number };
  open: (HistoryRow & { copyId: number; loanId: number; status: Status })[];
  history: HistoryRow[];
};
export type Overview = {
  lit: {
    titles: number;
    copies: number;
    available: number;
    out: number;
    overdue: number;
    missing: number;
    lost: number;
  };
  did: { titles: number; copies: number; delivered: number; lost: number };
  attention: {
    key: string;
    label: string;
    count: number;
    /** A copy opens by its code; a book by its id. */
    items: { label: string; code?: string; titleId?: number }[];
    /** Lines not shown (a line can stand for several copies of one book). */
    more: number;
  }[];
  /** Who left or has no class, with books. */
  away: (Reader & { books: string[] })[];
};
export type Named = { id: number; name: string; code?: string; parentId?: number | null };
export type ClassRow = { id: number; name: string; grade: number };
export type ClassDetail = {
  grade: number;
  /** The class's year: with studentId it finds the student's photo. */
  year: number;
  /** A class of a year before the Biblioteca's: it only gives its books back. */
  returnOnly: boolean;
  kit: { id: number; name: string; subject: string }[];
  students: (Reader & {
    studentId: number;
    number: number;
    books: { titleId: number; loanId: number; code: string; status: Status }[];
  })[];
};
export type ReportRow = Record<string, string | number | null>;
