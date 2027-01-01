import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { SchoolClass } from '../../school';
import { subjectName } from '../../subjects';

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
/** What a title is made of: the class it is for, and the trimester it is in. */
export type Of = { group: SchoolClass; term: number };
type Made = { kind: Graded; way?: string; number?: number; term?: number; year?: string };

/** In the sheet it has a dash, and in the name of the file a hyphen. */
export function titleOf({ kind, way, number, term, year }: Made, of: Of): string {
  const what = kind === 'test' ? 'AVALIAÇÃO' : 'ATIVIDADE';
  const subject = subjectName(of.group.subject).toLocaleUpperCase('pt-BR');
  const begins = [number && roman(number), what, way].filter(Boolean).join(' ');
  return `${begins} DE ${subject} DO ${roman(term ?? of.term)} TRIMESTRE – ${year ?? of.group.label[0]}º ANO`;
}
export const fileNameOf = (title: string) =>
  title
    .replace(/\s*–\s*/gu, ' - ')
    .replace(/[\\/:*?"<>|\s]+/gu, ' ')
    .trim();

const TERM = new RegExp(String.raw`\b(${ORDINAL}) (?:trimestre|tri)\b`, 'u');
const YEAR = new RegExp(String.raw`\b(${ORDINAL}) ano\b`, 'u');
const ACTIVITY = new RegExp(
  String.raw`\b(${ORDINAL}) atividade\b|\batividade (?:numero )?(\d{1,2}|[ivx]+)\b(?! ?(?:questoes|pontos))`,
  'u',
);
const WAYS = [
  [/\bparalel[ao]\b/u, 'PARALELA'],
  [/\bdiagnostic[ao]\b/u, 'DIAGNÓSTICA'],
  [/\bavaliativ[ao]\b/u, 'AVALIATIVA'],
] as const;
const NAMED =
  /(?:com o t[ií]tulo(?: de)?|t[ií]tulo[: ]+(?:[eé] )?|chamad[ao]|intitulad[ao])\s+["“]?([^"”,;]+)/iu;

/** Whether what is asked is a test or an activity: a plan and a text have the title that Claude gives them. */
export function gradedIn(text: string): Graded | null {
  const said = plainV1(text);
  if (/\b(?:plano de aula|textos?|textinho)\b/u.test(said)) return null;
  return /\b(?:prova|provinha|avaliacao|simulado)\b/u.test(said) ? 'test' : 'activity';
}
/** The title that is in what was said; null when there is none. */
export function titleIn(text: string, of: Of): string | null {
  const own = NAMED.exec(text)?.[1]?.trim();
  if (own) return own;
  const said = plainV1(text).replace(/[^a-z0-9ªº°]+/gu, ' ');
  const way = WAYS.find(([words]) => words.test(said))?.[1];
  const term = TERM.exec(said)?.[1];
  const year = YEAR.exec(said)?.[1];
  const more = {
    way,
    term: term ? numberOf(term) : undefined,
    year: year ? String(numberOf(year)) : undefined,
  };
  const activity = ACTIVITY.exec(said);
  if (activity)
    return titleOf(
      { kind: 'activity', number: numberOf(activity[1] ?? activity[2]!), ...more },
      of,
    );
  const isTest = /\b(?:avaliacao|prova)\b/u.test(said);
  if (isTest && (way || /\btrimestr/u.test(said))) return titleOf({ kind: 'test', ...more }, of);
  return way === 'DIAGNÓSTICA' ? titleOf({ kind: 'activity', ...more }, of) : null;
}
/** What was answered to "Qual é o título?": in the way of the school, when it is one of those, or as it was said. None,
 * when it is left to the robot. */
export function titleSaid(text: string, kind: Graded, of: Of): string | null {
  const found = titleIn(text, of);
  if (found) return found;
  const said = plainV1(text)
    .replace(/[^a-z0-9ªº°]+/gu, ' ')
    .trim();
  const alone = new RegExp(String.raw`^(?:e )?(?:a )?(${ORDINAL})$`, 'u').exec(said)?.[1];
  if (alone && kind === 'activity') return titleOf({ kind, number: numberOf(alone) }, of);
  if (/\b(?:tanto faz|qualquer um|voce (?:escolhe|decide)|sem titulo|pode escolher)\b/u.test(said))
    return null;
  return text.trim().replace(/^(?:(?:o t[ií]tulo )?[eé] |pode ser |coloca |bota |p[oõ]e )/iu, '');
}
/** Which is the next activity, by the names of the files that are there. */
export function nextActivity(names: readonly string[], of: Of): number {
  const ends = plainV1(titleOf({ kind: 'activity' }, of)).replace(/^atividade|\s*–\s*/gu, ' ');
  const [subject, year] = ends.split(/ do [ivx]+ trimestre /u).map((one) => one.trim());
  const numbers = names.flatMap((name) => {
    const plain = plainV1(name);
    const number = /^([ivx]+) atividade\b/u.exec(plain)?.[1];
    return number && plain.includes(subject!) && plain.includes(year!) ? [numberOf(number)] : [];
  });
  return Math.max(0, ...numbers) + 1;
}
