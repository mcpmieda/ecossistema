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
 * Null when it is not a code. A USB reader set to an American keyboard types the link's "/" as ";".
 */
export function codeFromScan(value: string): string | null {
  const match = /(?:^|[/;])([A-Z]{2,5})(\d*)(?:-(\d+))?$/u.exec(plain(value));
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

/**
 * Short typed fields are kept in capitals (title, author, publisher, place). Text pasted from a PDF
 * or a Mac may bring each accent apart from its letter, and no search would find it.
 */
export const upper = (value: string): string =>
  value.normalize('NFC').trim().replaceAll(/\s+/gu, ' ').toLocaleUpperCase('pt-BR');

/** "LOBATO, MONTEIRO" (the publishers' register) becomes "MONTEIRO LOBATO", as people write it. */
export function naturalName(name: string): string {
  const parts = name.split(',').map((part) => part.trim());
  return parts.length === 2 && parts[0] && parts[1] ? `${parts[1]} ${parts[0]}` : name;
}

/** An ISBN as it is kept: 10 characters (the last may be X) or 13 digits. */
export const ISBN = /^(\d{9}[\dX]|\d{13})$/u;
/** The ISBN in what was read or typed; the older ones, of ten, may end in X. */
export const isbnDigits = (value: string) => value.toUpperCase().replaceAll(/[^\dX]/gu, '');

/**
 * A typed ISBN in both its forms, the typed one first: 85-7326-988-X is also 9788573269888, the one
 * in the bar code. Empty when it is not an ISBN.
 */
export function isbnForms(typed: string): string[] {
  const isbn = isbnDigits(typed);
  if (!ISBN.test(isbn)) return [];
  const short = isbn.length === 10;
  // Only the ones of 978 have a form of 10.
  if (!short && !isbn.startsWith('978')) return [isbn];
  // The nine digits both forms share: the last character is each form's own check.
  const core = short ? isbn.slice(0, 9) : isbn.slice(3, 12);
  const check = (digits: string, weight: (at: number) => number, modulus: number) =>
    [...digits].reduce((sum, digit, at) => sum + Number(digit) * weight(at), 0) % modulus;
  if (short) {
    const long = '978' + core;
    return [isbn, `${long}${check(long, (at) => (at % 2 ? 7 : 9), 10)}`];
  }
  const last = check(core, (at) => at + 1, 11);
  return [isbn, `${core}${last === 10 ? 'X' : last}`];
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
const isoDate = z.iso.date();
const condition = z.enum(CONDITIONS);

export const titleInput = z
  .object({
    kind: z.enum(['lit', 'did']),
    name: shortText(200),
    authors: z.array(shortText(120).transform(naturalName)).max(10).default([]),
    publisher: optionalShort(120),
    year: z.number().int().min(1500).max(2100).nullable().optional(),
    volume: optionalShort(20),
    isbn: z.string().regex(ISBN).nullable().optional(),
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
    /** As scanned or typed: codeFromScan reads them. */
    codes: z.array(z.string().max(100)).min(1).max(1000),
    dueOn: isoDate.nullable().optional(),
    note: z.string().trim().max(300).optional(),
    /** The state of a copy that has none yet. */
    condition: condition.nullable().optional(),
    /** The keys of the questions already answered yes: up to three for each copy. */
    confirmed: z.array(z.string().max(100)).max(3000).optional(),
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
export const renewInput = z
  .object({ loanIds: z.array(id).min(1).max(1000), dueOn: isoDate })
  .strict();
export const statusInput = z
  .object({
    copyIds: z.array(id).min(1).max(1000),
    status: z.enum(['perdido', 'sumiu', 'found']),
    /** The open loans the screen showed: a copy in another one by now is left alone. */
    loanIds: z.array(id).max(1000).optional(),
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
/** A copy whose label is still to print: none yet, and the book is neither lost nor missing. */
export const needsLabel = (copy: Pick<CopyRow, 'labelPrinted' | 'status'>): boolean =>
  !copy.labelPrinted && copy.status !== 'perdido' && copy.status !== 'sumiu';
export type Holder = {
  loanId: number;
  person: PersonRef;
  name: string;
  group: string | null;
  /** The student's row of the newest year, which has the photo; null for a teacher. */
  photo: Reader['photo'];
  outOn: string;
  dueOn: string | null;
};
export type TitleRow = {
  id: number;
  kind: Kind;
  name: string;
  authors: string[];
  isbn: string | null;
  /** The code on the labels: "MAT". */
  subject: string | null;
  grade: number | null;
  cycleStart: number | null;
  cycleEnd: number | null;
  /** The title's own place, with its full path. */
  place: string | null;
  /** Where its copies are now: a copy's own place, else the title's. */
  placeIds: number[];
  copies: number;
  available: number;
  out: number;
  missing: number;
  lost: number;
  /** Copies that still need a label (needsLabel). */
  unlabeled: number;
  /** A literary title with some copy that has no place, its own nor the title's. */
  placeless: boolean;
  /** A textbook whose cycle ended before the Biblioteca's year. */
  expired: boolean;
  coverId: number | null;
};
export type TitleDetail = TitleRow & {
  publisher: string | null;
  year: number | null;
  volume: string | null;
  placeId: number | null;
  subjectId: number | null;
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
  title: Pick<TitleRow, 'id' | 'kind' | 'name' | 'subject' | 'grade' | 'coverId'>;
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
  /** The student's row of the newest year, which has the photo; null for a teacher. */
  photo: { year: number; studentId: number } | null;
};
/** What is said of a reader who is away from the classes; null of the others. */
export function awayLabel(reader: Pick<Reader, 'left' | 'withoutClassIn'>): string | null {
  if (reader.left) return 'saiu da escola';
  return reader.withoutClassIn === null ? null : `sem turma em ${reader.withoutClassIn}`;
}
export type ReaderDetail = Reader & {
  open: (HistoryRow & { copyId: number; status: Status })[];
  history: HistoryRow[];
};
/** An open literary loan; overdue: past the date, and the book is not lost. */
export type OpenLoan = {
  loanId: number;
  copyId: number;
  code: string;
  title: string;
  status: Status;
  reader: Reader;
  outOn: string;
  dueOn: string | null;
  overdue: boolean;
};
/** A doubt the server asks before a delivery; sent back in `confirmed`, its key answers yes. */
export type Question = { key: string; title: string; name: string | null; detail: string | null };
export type Lent = { loanId: number; code: string; titleId: number };
export type PeopleFound = {
  people: Reader[];
  /** Readers found and not listed. */
  morePeople: number;
};
export type SearchResult = PeopleFound & {
  copy: (CopyRow & { title: string; kind: Kind }) | null;
  titles: TitleRow[];
  /** Titles found and not listed. */
  more: number;
};
/** A copy a shelf check expects; out: with someone now. */
export type InventoryRow = Pick<CopyRow, 'id' | 'code' | 'status' | 'condition'> & {
  title: string;
  out: boolean;
};
export type Overview = {
  /** noPhoto and noPlace count titles (one with a copy that has no place); noLabel, copies. */
  lit: {
    titles: number;
    copies: number;
    available: number;
    out: number;
    overdue: number;
    missing: number;
    lost: number;
    noPhoto: number;
    noPlace: number;
    noLabel: number;
  };
  /** expired counts titles; noLabel, copies. */
  did: {
    titles: number;
    copies: number;
    available: number;
    delivered: number;
    missing: number;
    lost: number;
    expired: number;
    noLabel: number;
  };
  /** Who left or has no class, with books. */
  away: (Reader & { books: string[] })[];
};
export type Named = { id: number; name: string; code?: string; parentId?: number | null };
export type ClassRow = {
  id: number;
  /** "6º ANO A", or "6º ANO A de 2026". */
  name: string;
  /** "6A". */
  code: string;
  grade: number;
  year: number;
  /** A class of a year before the Biblioteca's: it only gives its books back. */
  returnOnly: boolean;
  /** The kit's books for every student who did not leave, and the ones still to deliver: a lost one
   * was delivered. */
  expected: number;
  missing: number;
  /** Textbooks still to come back from the class. */
  open: number;
};
export type ClassDetail = Pick<ClassRow, 'grade' | 'year' | 'returnOnly'> & {
  kit: { id: number; name: string; subject: string }[];
  students: (Reader & {
    number: number;
    books: { titleId: number; loanId: number; code: string; status: Status }[];
  })[];
};
export type ReportRow = Record<string, string | number | null>;
