import {
  LESSON_WORTH_V1,
  type LessonPieceV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';

/*
 * What a test is worth, and each of its questions (BN-DEC-231). It is added up here, and never by who writes it: what does
 * not close is said before it is printed.
 */
const ON_PAPER = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});
/** "2,0", as it is on a test. */
export const pointsOf = (worth: number): string => ON_PAPER.format(worth);
const inWords = (worth: number) => `${pointsOf(worth)} ${worth < 2 ? 'ponto' : 'pontos'}`;
/** None at all is as if it was never said. */
export const weight = (worth: number | undefined): number | undefined =>
  worth && worth > 0 ? Math.min(LESSON_WORTH_V1, Math.round(worth * 100) / 100) : undefined;

/** What was said that it is worth, what its questions add up to, and how many of them have no worth yet. */
export function weightsOf(sheet: LessonSheetV1) {
  const title = sheet[0]?.piece;
  const each = sheet.flatMap(({ piece }) =>
    piece.is === 'question' ? [weight(piece.worth) ?? 0] : [],
  );
  return {
    all: title?.is === 'title' ? weight(title.worth) : undefined,
    sum: weight(each.reduce((sum, one) => sum + one, 0)) ?? 0,
    missing: each.filter((one) => !one).length,
    many: each.length,
  };
}
/** What goes in the field of the school's paper: what was said or, when each question has its own, what they add up to. */
export function worthOf(sheet: LessonSheetV1): number | undefined {
  const { all, sum, missing } = weightsOf(sheet);
  return all ?? (missing ? undefined : weight(sum));
}
/** What the questions add up to, in words; null while none has a worth. */
export function summed(sheet: LessonSheetV1): { line: string; isRight: boolean } | null {
  const { all, sum, missing, many } = weightsOf(sheet);
  if (!sum) return null;
  const line = `As questões somam ${inWords(sum)}`;
  if (missing) return { line: `${line}, e ${missing} de ${many} sem valor.`, isRight: false };
  const rest = all === undefined ? 0 : Math.round((all - sum) * 100) / 100;
  if (!rest) return { line: `${line}.`, isRight: true };
  const how = rest > 0 ? `faltam ${pointsOf(rest)}` : `passam ${pointsOf(-rest)}`;
  return { line: `${line}: ${how}.`, isRight: false };
}
/** The same for each question, in tenths; what is left over goes to the first ones. */
export function split(sheet: LessonSheetV1, all: number): LessonSheetV1 {
  const { many } = weightsOf(sheet);
  const parts = Math.round(all * 100) % 10 || all * 10 < many ? 100 : 10;
  const units = Math.round(all * parts);
  let at = 0;
  return sheet.map((one) => {
    if (one.piece.is !== 'question') return one;
    const own = Math.floor(units / many) + (at < units % many ? 1 : 0);
    at += 1;
    return { ...one, piece: { ...one.piece, worth: weight(own / parts) } };
  });
}
/** Worth another: its questions share it while none has a worth of its own. */
export function weighed(sheet: LessonSheetV1, all: number | undefined): LessonSheetV1 {
  const next = sheet.map((one): { id: number; piece: LessonPieceV1 } =>
    one.piece.is === 'title' ? { ...one, piece: { ...one.piece, worth: weight(all) } } : one,
  );
  const { sum, many } = weightsOf(sheet);
  return all && many && !sum ? split(next, all) : next;
}
