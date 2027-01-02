import type { LessonPieceV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { SCHOOL, type SchoolClass } from '../../school';
import { subjectName } from '../../subjects';
import { together } from '../measures';

/*
 * The title of what a student gets, as the teachers of the school write it (BN-DEC-200): "AVALIAÇÃO DE ARTE DO III
 * TRIMESTRE – 6º ANO", "I ATIVIDADE DE PORTUGUÊS DO I TRIMESTRE – 6º ANO". Any other is as the teacher says it.
 */
const ROMANS = 'I II III IV V VI VII VIII IX X XI XII XIII XIV XV'.split(' ');
export const roman = (number: number) => ROMANS[number - 1] ?? String(number);
const ORDINALS = 'primeir segund terceir quart quint sext setim oitav non decim'.split(' ');
const ORDINAL = String.raw`(?:${ORDINALS.join('|')})[oa]|\d{1,2} ?[oaªº°]?|[ivx]+`;
/** "primeira", "1ª" and "I" are 1. */
function numberOf(said: string): number {
  const at = ORDINALS.findIndex((one) => said.startsWith(one));
  if (at >= 0) return at + 1;
  return Number.parseInt(said, 10) || ROMANS.indexOf(said.toUpperCase()) + 1;
}

export type Graded = 'test' | 'activity';
/** What a title is made of: the class it is for, the trimester it is in and, when it is not for all the classes of the
 * year, which of them. */
export type Of = { group: SchoolClass; term: number; rooms?: string };
type Made = { kind: Graded; number?: number; term?: number };

/** In the sheet it has a dash, and in the name of the file a hyphen. */
export function titleOf({ kind, number, term }: Made, { group, term: now, rooms }: Of): string {
  const what = kind === 'test' ? 'AVALIAÇÃO' : 'ATIVIDADE';
  const subject = subjectName(group.subject).toLocaleUpperCase('pt-BR');
  const begins = [number && roman(number), what].filter(Boolean).join(' ');
  const which = rooms ? ` ${rooms}` : '';
  return `${begins} DE ${subject} DO ${roman(term ?? now)} TRIMESTRE – ${group.label[0]}º ANO${which}`;
}
/** Whether it is written as the school writes one. */
export const isOfSchool = (title: string) =>
  /^(?:[IVX]+ )?(?:ATIVIDADE|AVALIAÇÃO) DE .+ DO [IVX]+ TRIMESTRE – \dº ANO/u.test(title);
const ofYear = ({ subject, label }: SchoolClass) =>
  SCHOOL.classes.filter((one) => one.subject === subject && one.label.startsWith(label[0]!));
/** What a title says that it is of, however it is written: "II ATIVIDADE", "Primeira atividade", "Prova de maio". */
const KIND = new RegExp(
  String.raw`^(?:(?:${ORDINAL}) )?(?:(atividades?)|provas?|provinha|avaliac(?:ao|oes)|simulado)\b`,
  'u',
);
export function gradedOf(title: string): Graded | null {
  const found = KIND.exec(plainV1(title).trim());
  return found && (found[1] ? 'activity' : 'test');
}
type TitlePiece = Extract<LessonPieceV1, { is: 'title' }>;
/** With another title, which may say that the test is an activity: a plan and a text are still what they are. */
export const titled = (piece: TitlePiece, text: string): TitlePiece => ({
  ...piece,
  text,
  of: piece.of === 'test' || piece.of === 'activity' ? (gradedOf(text) ?? piece.of) : piece.of,
});
/** "C e D", of the classes that were said, when the teacher has others of that year. */
export function roomsOf(labels: readonly string[], group: SchoolClass): string {
  const own = ofYear(group);
  const said = own.filter(({ label }) => labels.includes(label));
  return said.length === own.length ? '' : together.format(said.map(({ label }) => label.slice(1)));
}
/** The classes that a title is for, by their labels: all of the year or the ones it says. */
export function classesIn(title: string, group: SchoolClass): string[] {
  const said = /º ANO ([A-Z](?:(?:, | e )[A-Z])*)$/u.exec(title)?.[1]?.split(/, | e /u);
  return ofYear(group)
    .map(({ label }) => label)
    .filter((label) => !said || said.includes(label.slice(1)));
}
/** What the column of its grade is called: "II Atividade". */
export const columnOf = (title: string): string =>
  [/^([IVX]+) ATIVIDADE\b/u.exec(title)?.[1], 'Atividade'].filter(Boolean).join(' ');
/** As long as the OneDrive takes, with what goes around it. */
const LONGEST = 150;
export const fileNameOf = (title: string) =>
  title
    .replaceAll('–', '-')
    .replace(/[\\/:*?"<>|\s]+/gu, ' ')
    .trim()
    .slice(0, LONGEST)
    .trim();

const TERM = new RegExp(String.raw`\b(${ORDINAL}) (?:trimestre|tri)\b`, 'u');
/** The trimester that is in a title; null when it has none. */
export const termIn = (title: string): number | null => {
  const said = TERM.exec(plainV1(title))?.[1];
  return (said && numberOf(said)) || null;
};
/** The trimester of a folder, by its own name or by the one of a folder it is in: "ATIVIDADES 2027 › II TRIMESTRE". */
export const termOfPlace = (place: string): number | null =>
  place.split(' › ').reduceRight<number | null>((found, name) => found ?? termIn(name), null);
const SHORT = new RegExp(
  `^(?:(${ORDINAL}) )?(atividade|avaliacao) d[eo] (${ORDINAL}) trimestre$`,
  'u',
);
/** "II atividade do I trimestre", as it is on a button, is the school's own title; any other is as it was said. */
export function officialOf(title: string, of: Of): string {
  const [, number, what, term] = SHORT.exec(plainV1(title).trim()) ?? [];
  if (!what) return title.trim();
  const kind = what === 'atividade' ? 'activity' : 'test';
  return titleOf(
    { kind, number: number ? numberOf(number) : undefined, term: numberOf(term!) },
    of,
  );
}
/** Which is the next activity, by the names of the files that are there. */
export function nextActivity(names: readonly string[], { group }: Of): number {
  const subject = ` de ${plainV1(subjectName(group.subject))} `;
  const year = new RegExp(String.raw`\b${group.label[0]} ?[ºª°]? ?ano\b`, 'u');
  const numbers = names.flatMap((name) => {
    const plain = plainV1(name);
    const number = /^([ivx]+) atividade\b/u.exec(plain)?.[1];
    return number && plain.includes(subject) && year.test(plain) ? [numberOf(number)] : [];
  });
  return Math.max(0, ...numbers) + 1;
}
