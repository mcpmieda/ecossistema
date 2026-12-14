import type {
  GradebookImportDiagnosticAuditItemV1,
  GradebookImportDiagnosticsAuditRequestV1,
} from '../../../shared/gradebook-contracts/imports/import-diagnostics-v1';
import type {
  GradebookImportCellV9,
  GradebookNotesImportRequestV9,
  GradebookRelationMovementEndpointV9,
  GradebookRelationMovementReviewV9,
} from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { gradebookImportDiagnosticTextV1 } from '../../../shared/gradebook-contracts/imports/import-diagnostic-texts-v1';

/**
 * The two BN-DEC-046 rules that need context outside the workbook: the academic year of the
 * folder (rule 3) and the system's Relação (rule 14). Both only hold and report; nothing is fixed.
 */
const HELD: readonly ['u'] = ['u'];

/** Rule 3: CONFIGURAÇÃO!C2 is not the year of the folder. Reported under the expected year. */
export function wrongYearAuditV1(
  audit: GradebookImportDiagnosticsAuditRequestV1,
  expectedYear: number,
  foundYear: number | null,
): GradebookImportDiagnosticsAuditRequestV1 {
  const item: GradebookImportDiagnosticAuditItemV1 = {
    key: `wrong-year|${audit.fileName}`.slice(0, 320),
    severity: 'blocking-error',
    code: 'wrong-year',
    message: 'Ano da planilha diferente do ano da pasta.',
    recommendedAction: `Corrija o ano em CONFIGURAÇÃO!C2 para ${expectedYear}. Nada desta planilha foi lançado.`,
    fieldKind: 'file',
    ...(foundYear === null ? {} : { foundValue: String(foundYear) }),
    sheetName: 'CONFIGURAÇÃO',
    cellAddress: 'C2',
  };
  return { ...audit, academicYear: expectedYear, diagnostics: [...audit.diagnostics, item] };
}

/**
 * BN-DEC-072: each class/subject of this workbook that another workbook of the folder owns, with
 * that workbook's name. Nothing of it is written from here while the owner is in the folder.
 */
export function offerOwnedElsewhereItemsV1(
  offers: readonly { readonly turmaCodigo: string; readonly disciplina: string }[],
  ownerOf: (offer: { readonly turmaCodigo: string; readonly disciplina: string }) => string,
): GradebookImportDiagnosticAuditItemV1[] {
  return offers.map((offer) => {
    const owner = ownerOf(offer);
    return {
      key: `offer-owned-elsewhere|${offer.turmaCodigo}|${offer.disciplina}`.slice(0, 320),
      severity: 'blocking-error',
      code: 'offer-owned-elsewhere',
      message: 'Turma/disciplina já lançada por outra planilha da mesma pasta.',
      recommendedAction:
        `Já vem de "${owner}". Apague ou tire da pasta a planilha que não vale; a outra passa a lançar sozinha. As notas desta turma/disciplina não foram lançadas daqui.`.slice(
          0,
          500,
        ),
      classCode: offer.turmaCodigo,
      subject: offer.disciplina,
      fieldKind: 'file',
      foundValue: owner.slice(0, 200),
    };
  });
}

const PARTICLES = new Set(['DE', 'DA', 'DO', 'DAS', 'DOS', 'E']);
/** Generation suffixes: often left out or abbreviated ("JR.") in a teacher's sheet. */
const SUFFIXES = new Set([
  'FILHO',
  'FILHA',
  'JUNIOR',
  'JR',
  'NETO',
  'NETA',
  'SOBRINHO',
  'SOBRINHA',
  'SEGUNDO',
  'TERCEIRO',
  'II',
  'III',
]);
/** Notes a teacher writes after the name; never a surname. */
const NOTES = new Set([
  'AEE',
  'TRANSFERIDO',
  'TRANSFERIDA',
  'TRANSF',
  'DESISTENTE',
  'REMANEJADO',
  'REMANEJADA',
  'EVADIDO',
  'EVADIDA',
  'LAUDO',
  'NOVATO',
  'NOVATA',
]);
const APOSTROPHES = ["'", '’', '`', '´'];

/** "JOÃO SILVA (AEE)" → "JOÃO SILVA  ": each "(...)" becomes a space, in one pass (an unclosed one stays). */
function withoutParenthesesV1(text: string): string {
  let out = '';
  let index = 0;
  while (index < text.length) {
    const open = text.indexOf('(', index);
    const close = open < 0 ? -1 : text.indexOf(')', open + 1);
    if (close < 0) return out + text.slice(index);
    out += `${text.slice(index, open)} `;
    index = close + 1;
  }
  return out;
}

/** The name's words: no accents, no particles, no notes ("(AEE)", "- TRANSFERIDO"), no generation suffix. */
function nameTokens(name: string): string[] {
  let base = withoutParenthesesV1(name.normalize('NFD').replace(/[̀-ͯ]/gu, '').toUpperCase());
  // "JOÃO SILVA - TRANSFERIDO": a dash between spaces starts a note (MARIA-CLARA has no spaces).
  const note = /\s[-–]\s/u.exec(base);
  if (note) base = base.slice(0, note.index);
  for (const apostrophe of APOSTROPHES) base = base.replaceAll(apostrophe, ''); // SANT'ANA = SANTANA
  const tokens = base
    .replace(/[^A-Z. ]/gu, ' ')
    .split(/\s+/u)
    .filter((token) => token && !PARTICLES.has(token));
  while (tokens.length > 1 && NOTES.has(tokens.at(-1)!)) tokens.pop();
  // "ANA NETO": with only two words the last one is the surname, kept.
  while (tokens.length > 2 && SUFFIXES.has(tokens.at(-1)!.replace(/\.$/u, ''))) tokens.pop();
  return tokens;
}

function sameToken(a: string, b: string): boolean {
  const initial = (token: string) =>
    token.length === 1 || (token.length === 2 && token.endsWith('.'));
  if (initial(a) || initial(b)) return a.startsWith(b.charAt(0));
  const bare = (token: string) => (token.endsWith('.') ? token.slice(0, -1) : token);
  return bare(a) === bare(b);
}

/** Every word of `short` appears in `long`, in order ("PEDRO HENRIQUE" in "PEDRO HENRIQUE ALVES"). */
function wordsInOrder(short: readonly string[], long: readonly string[]): boolean {
  let at = 0;
  for (const word of short) {
    while (at < long.length && !sameToken(word, long[at]!)) at += 1;
    if (at === long.length) return false;
    at += 1;
  }
  return true;
}

/**
 * Same person: same first name and same last surname ("S." matches by its initial), or one name is
 * the other with words left out ("PEDRO HENRIQUE" × "PEDRO HENRIQUE ALVES"). A different first or
 * last name with nothing to explain it is held.
 */
export function sameStudentNameV1(sheetName: string, relationName: string): boolean {
  const a = nameTokens(sheetName);
  const b = nameTokens(relationName);
  if (a.length === 0 || b.length === 0) return true;
  if (!sameToken(a[0]!, b[0]!)) return false;
  if (a.length === 1 || b.length === 1) return true;
  if (sameToken(a.at(-1)!, b.at(-1)!)) return true;
  return a.length <= b.length ? wordsInOrder(a, b) : wordsInOrder(b, a);
}

export const studentKeyV1 = (classCode: string, number: number) =>
  `${classCode.trim().toUpperCase()}|${number}`;

/**
 * Rule 14: a student whose name in the sheet is not the Relação's name for that number is held
 * in that class/subject (every term and the final recovery), so no grade reaches someone else.
 */
export function holdNameMismatchesV1(
  request: GradebookNotesImportRequestV9,
  sheetNames: ReadonlyMap<string, string>,
  relationNames: ReadonlyMap<string, string>,
): {
  readonly request: GradebookNotesImportRequestV9;
  readonly items: GradebookImportDiagnosticAuditItemV1[];
} {
  const items: GradebookImportDiagnosticAuditItemV1[] = [];
  const classes = new Set(
    [...relationNames.keys()].map((key) => key.slice(0, key.lastIndexOf('|'))),
  );
  const nameMismatch = gradebookImportDiagnosticTextV1('student-name-mismatch');
  const ofertas = request.ofertas.map((offer) => {
    const held = new Set<number>();
    // A student the system's Relação does not have for this class: the database would refuse
    // the whole file, so only that student is left out (and shown in the Auditoria).
    const missing = new Set<number>();
    // A class the Relação does not have at all stays in the request, so the database refuses the
    // file as in the manual import (BN-DEC-046, 14b): one finding for the class, not one per student.
    if (relationNames.size > 0 && !classes.has(offer.turmaCodigo.trim().toUpperCase())) {
      items.push(classNotInRelationItemV1(offer));
      return offer;
    }
    if (relationNames.size > 0) {
      for (const item of studentsNotInRelationV1(offer, sheetNames, relationNames)) {
        missing.add(item.studentNumber!);
        items.push(item);
      }
    }
    for (const [numero] of offer.trimestres[0].alunos) {
      const key = studentKeyV1(offer.turmaCodigo, numero);
      const sheetName = sheetNames.get(key);
      const relationName = relationNames.get(key);
      if (!sheetName || !relationName || sameStudentNameV1(sheetName, relationName)) continue;
      held.add(numero);
      items.push({
        key: `student-name-mismatch|${offer.turmaCodigo}|${offer.disciplina}|${numero}`.slice(
          0,
          320,
        ),
        severity: 'blocking-error',
        code: 'student-name-mismatch',
        message: nameMismatch.message,
        recommendedAction: nameMismatch.action,
        classCode: offer.turmaCodigo,
        subject: offer.disciplina,
        studentNumber: numero,
        fieldKind: 'student',
        foundValue: sheetName.slice(0, 240),
      });
    }
    if (held.size === 0 && missing.size === 0) return offer;
    return withHeldAndMissingV1(offer, held, missing);
  });
  return { request: { ...request, ofertas }, items };
}

type OfferV1 = GradebookNotesImportRequestV9['ofertas'][number];

/** A class the Relação does not have at all: one finding for the class (BN-DEC-046, 14b). */
function classNotInRelationItemV1(offer: OfferV1): GradebookImportDiagnosticAuditItemV1 {
  const text = gradebookImportDiagnosticTextV1('student-not-in-relation');
  return {
    key: `student-not-in-relation|${offer.turmaCodigo}|${offer.disciplina}`.slice(0, 320),
    severity: 'blocking-error',
    code: 'student-not-in-relation',
    message: text.message,
    recommendedAction: text.action,
    classCode: offer.turmaCodigo,
    subject: offer.disciplina,
    fieldKind: 'file',
    foundValue: offer.turmaCodigo.slice(0, 240),
  };
}

/** The students of a class the Relação has, whose number it does not have: one finding each. */
function studentsNotInRelationV1(
  offer: OfferV1,
  sheetNames: ReadonlyMap<string, string>,
  relationNames: ReadonlyMap<string, string>,
): GradebookImportDiagnosticAuditItemV1[] {
  const text = gradebookImportDiagnosticTextV1('student-not-in-relation');
  const numbers = new Set([
    ...offer.trimestres.flatMap((term) => term.alunos.map(([numero]) => numero)),
    ...(offer.recuperacao ?? []).map(([numero]) => numero),
  ]);
  return [...numbers]
    .filter((numero) => !relationNames.has(studentKeyV1(offer.turmaCodigo, numero)))
    .map((numero) => {
      const sheetName = sheetNames.get(studentKeyV1(offer.turmaCodigo, numero));
      return {
        key: `student-not-in-relation|${offer.turmaCodigo}|${offer.disciplina}|${numero}`.slice(
          0,
          320,
        ),
        severity: 'blocking-error' as const,
        code: 'student-not-in-relation' as const,
        message: text.message,
        recommendedAction: text.action,
        classCode: offer.turmaCodigo,
        subject: offer.disciplina,
        studentNumber: numero,
        fieldKind: 'student' as const,
        ...(sheetName ? { foundValue: sheetName.slice(0, 240) } : {}),
      };
    });
}
type TermRowV1 = OfferV1['trimestres'][number]['alunos'][number];
type RecoveryRowV1 = NonNullable<OfferV1['recuperacao']>[number];

/** A held student's term row: every value and the result kept as they are in the database. */
function heldTermRowV1([numero, values]: TermRowV1): TermRowV1 {
  return [numero, values.map((): GradebookImportCellV9 => HELD), HELD] as unknown as TermRowV1;
}

function heldRecoveryRowV1([numero]: RecoveryRowV1): RecoveryRowV1 {
  return [numero, HELD, HELD, HELD, HELD] as unknown as RecoveryRowV1;
}

/** Leaves out the students missing from the Relação and holds the ones whose name does not match. */
function withHeldAndMissingV1(
  offer: OfferV1,
  held: ReadonlySet<number>,
  missing: ReadonlySet<number>,
): OfferV1 {
  const present = (row: readonly [number, ...unknown[]]) => !missing.has(row[0]);
  return {
    ...offer,
    trimestres: offer.trimestres.map((term) => ({
      ...term,
      alunos: term.alunos
        .filter(present)
        .map((row) => (held.has(row[0]) ? heldTermRowV1(row) : row)),
    })) as unknown as OfferV1['trimestres'],
    recuperacao:
      offer.recuperacao
        ?.filter(present)
        .map((row) => (held.has(row[0]) ? heldRecoveryRowV1(row) : row)) ?? null,
  };
}

const endpointV1 = (item: GradebookRelationMovementEndpointV9) =>
  `${item.classCode} nº ${item.number} ${item.name}`.trim();

/**
 * A Relação the database asks to review (a class move it cannot pair by itself, or a position
 * with evidence of another student): nothing of it was written. One finding per doubtful move,
 * so only that doubt needs a look; the confirmation is the manual import's movement review.
 */
export function relationReviewItemsV1(
  fileName: string,
  reason: string,
  review: GradebookRelationMovementReviewV9 | undefined,
): GradebookImportDiagnosticAuditItemV1[] {
  const text = gradebookImportDiagnosticTextV1('class-move-review');
  const action = text.action;
  const groups = review?.groups ?? [];
  if (groups.length === 0) {
    return [
      {
        key: `class-move-review|${fileName}`.slice(0, 320),
        severity: 'blocking-error',
        code: 'class-move-review',
        message: text.message,
        recommendedAction: action,
        fieldKind: 'file',
        foundValue: reason.slice(0, 240),
      },
    ];
  }
  return groups.flatMap((group) =>
    group.origins.map((origin) => ({
      key: `class-move-review|${origin.classCode}|${origin.number}|${group.destinations[0]?.classCode ?? ''}`.slice(
        0,
        320,
      ),
      severity: 'blocking-error' as const,
      code: 'class-move-review' as const,
      message: text.message,
      recommendedAction: action,
      classCode: origin.classCode,
      studentNumber: origin.number,
      fieldKind: 'student' as const,
      // Where this student may have gone: the system does not guess which one.
      foundValue:
        `${endpointV1(origin)} → ${group.destinations.map(endpointV1).join(' ou ')}`.slice(0, 240),
    })),
  );
}
