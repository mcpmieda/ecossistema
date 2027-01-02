import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm, type Part, type SchoolClass } from '../school';
import { subjectName } from '../subjects';

/*
 * The class and the assessment that some words name, as teachers write and say them: in a request, in what Claude asks for and
 * in the papers they send.
 */
const isEdge = (letter = ' ') => !/[a-z\d]/u.test(letter);
/** The text without some words of it, everywhere they are whole, and with as many blanks in their
 * place; null when they are not there. */
function without(text: string, words: string): string | null {
  const said = plainV1(words);
  let rest = text;
  for (let at = plainV1(text).indexOf(said); at >= 0; at = plainV1(text).indexOf(said, at + 1))
    if (isEdge(plainV1(text)[at - 1]) && isEdge(plainV1(text)[at + said.length]))
      rest = rest.slice(0, at) + ' '.repeat(said.length) + rest.slice(at + said.length);
  return rest === text ? null : rest;
}

const YEARS: Record<string, string> = { sexto: '6', setimo: '7', oitavo: '8', nono: '9' };
/** "6a", "turma 6º A", "6º ano b", "sexto A". Apart from the number an "a" or an "e" is a class only with
 * its capital, or with nothing after it: "do 6 a 9" is about students. */
const CLASS_SAID = [
  // "9,6B" is a grade that was not heard well, and "6a aula" is the sixth one.
  /(?<!\d[.,])\b(?:turma\s)?([6-9])[ºo°]?([a-h])\b(?!\s(?:aula|hor[aá]rio)\b)/iu,
  /\b(?:[Tt]urma\s)?([6-9])[ºo°]?\s(?:ano,?\s)?([A-H]|[bcdfgh])\b/u,
  /\b(?:[Tt]urma\s)?([Ss]exto|[Ss][ée]timo|[Oo]itavo|[Nn]ono),?\s(?:ano,?\s)?([A-H]|[bcdfgh])\b/u,
  /\b(sexto|s[ée]timo|oitavo|nono),?\s(?:ano,?\s)?([ae]|d[eê])(?=[\s.,?!]*$)/iu,
  /\b([6-9])(?:º|[o°]? ano),?\s(?:ano,?\s)?([ae]|d[eê])(?=[\s.,?!]*$)/iu,
  // "Mostra o 7 a", and "do sexto ano a no terceiro trimestre".
  /\b([6-9])\s(a)(?=[\s.,?!]*$)/iu,
  /\b(sexto|s[ée]timo|oitavo|nono|[6-9]º?)\s(a)(?=\s(?:est[aã]o|t[aã]o|foram|ficou|ficaram|passou|passaram)\b)/iu,
  // "Do nono a hoje", "no oitavo a na quinta".
  /\b(sexto|s[ée]timo|oitavo|nono|[6-9]º?)\s(a)(?=\s(?:hoje|amanh|agora|n[ao]\s))/iu,
  /\b(sexto|s[ée]timo|oitavo|nono|[6-9]º?)\sano,?\s(a)(?=\s(?:n[ao]|d[ao]|em|est[aá]|t[aá]|com)\b)/iu,
];
/** "A do oitavo", "arte do nono": the year alone is the class, when it is the only one of theirs in it, and nothing
 * else is said of it: "o nono lugar" is of no class, and "nono ano árabe" may be the 9A. */
const AFTER_YEAR =
  'ta|t[aã]o|est[aá]|est[aã]o|foi|foram|tir(?:ou|aram)|falt(?:ou|aram)|pass(?:ou|aram)|ficou|que|quem|e|com|no|na|em|de|do|da|pra|para|hoje|agora|a[ií]|aqui|tamb[eé]m|mesmo';
const YEAR_ALONE = new RegExp(
  String.raw`(^|\s)(?:[dn]?[oa]|pr[oa])\s(sexto|s[ée]timo|oitavo|nono)(?:\sano)?(?=\s*(?:$|[,.?!;]|(?:${AFTER_YEAR})(?!\p{L})))`,
  'iu',
);
const A_YEAR = /(?:sext|s[ée]tim|oitav|non)[oa]/giu;
function onlyIn(year: string, subject: string): string | undefined {
  const ofYear = SCHOOL.classes.filter(({ label }) => label.startsWith(year));
  const own = ofYear.filter((group) => group.subject === subject);
  const labels = new Set((own.length ? own : ofYear).map(({ label }) => label));
  return labels.size === 1 ? [...labels][0] : undefined;
}
/** The subject of theirs that a request names, and the request without it. */
function subjectIn(text: string) {
  const subjects = [...new Set(SCHOOL.classes.map(({ subject }) => subject))];
  const subject = subjects.find((id) => without(text, subjectName(id)) !== null);
  return { subject, rest: subject ? without(text, subjectName(subject))! : text };
}
/** The class a request is about, and the request without it: the one it names, of the subject it names,
 * or the open one. None when it names one that is not of this teacher. */
export function classIn(
  text: string,
  open: SchoolClass,
): {
  group: SchoolClass | undefined;
  label: string;
  rest: string;
  /** The class was said, and not only the subject. */
  isSaid: boolean;
  /** The subject was said. */
  isOfSubject: boolean;
} {
  // "Às 8h" is a time.
  const said = CLASS_SAID.map((words) => words.exec(text)).find(
    (found) => found && found[2] !== 'h',
  );
  let [label, whole] = [open.label, text];
  if (said) {
    const [{ length }, year, letter] = said as unknown as [string, string, string];
    label = `${YEARS[plainV1(year)] ?? year[0]!}${letter[0]!.toUpperCase()}`;
    whole = text.slice(0, said.index) + ' '.repeat(length) + text.slice(said.index + length);
  }
  const { subject, rest: left } = subjectIn(whole);
  const year = said || (left.match(A_YEAR)?.length ?? 0) > 1 ? null : YEAR_ALONE.exec(left);
  const only = year && onlyIn(YEARS[plainV1(year[2]!)]!, subject ?? open.subject);
  if (only) label = only;
  const rest = only ? left.replace(year[0], ' '.repeat(year[0].length)) : left;
  const isSaid = said !== undefined || Boolean(only);
  const ofLabel = SCHOOL.classes.filter((group) => group.label === label);
  const wanted = subject ?? open.subject;
  const own = ofLabel.find((group) => group.subject === wanted);
  // "Abre Arte", with a class that has none in sight, is of the first one that has it, as the tab of the subject.
  const first = isSaid ? undefined : SCHOOL.classes.find((group) => group.subject === subject);
  return {
    group: own ?? (subject ? first : ofLabel[0]),
    label: subject ? `${label} de ${subjectName(subject)}` : label,
    rest,
    isSaid,
    isOfSubject: subject !== undefined,
  };
}

/** Whether something names a class that is not of this teacher. */
export function isOfStranger(text: string, open: SchoolClass): boolean {
  let one = classIn(text, open);
  while (one.isSaid && one.group) one = classIn(one.rest, open);
  return one.isSaid;
}

/** What teachers call each kind of assessment. */
const KIND_WORDS = [
  ['segunda avaliação', 'segunda'],
  ['avaliação 2', 'segunda'],
  ['2ª avaliação', 'segunda'],
  ['2a avaliação', 'segunda'],
  ['simulado', 'segunda'],
  ['paralela', 'paralela'],
  ['prl', 'paralela'],
  ['primeira avaliação', 'primeira'],
  ['avaliação 1', 'primeira'],
  ['1ª avaliação', 'primeira'],
  ['1a avaliação', 'primeira'],
  ['prova', 'primeira'],
  ['teste', 'primeira'],
  ['avaliação', 'primeira'],
] as const;
/** The assessment a request names, and the request without it: by its own name or, without it, by what
 * teachers call its kind. */
export function partIn(
  text: string,
  { parts, parallel }: ClassTerm,
): { part: Part; rest: string } | undefined {
  const all = parallel ? [...parts, parallel] : parts;
  // The longest name first: "Mapa mudo" before "Mapa".
  const byName = [...all].sort((a, b) => b.name.length - a.name.length);
  for (const part of byName) {
    const rest = without(text, part.name);
    if (rest !== null) return { part, rest };
  }
  for (const [words, kind] of KIND_WORDS) {
    const rest = without(text, words);
    const part = all.find((item) => item.kind === kind);
    if (rest !== null) return part && { part, rest };
  }
  const activities = parts.filter(({ kind }) => kind === 'atividade');
  const rest = without(text, 'atividade');
  return rest !== null && activities.length === 1 ? { part: activities[0]!, rest } : undefined;
}

/** An assessment by what somebody called it: also a piece of its name, when it is of one alone. */
export function partCalled(name: string, term: ClassTerm): Part | undefined {
  const words = plainV1(name).match(/[a-z\d]+/gu) ?? [];
  const all = term.parallel ? [...term.parts, term.parallel] : term.parts;
  const found = all.filter((part) => words.every((word) => plainV1(part.name).includes(word)));
  return partIn(name, term)?.part ?? (words.length && found.length === 1 ? found[0] : undefined);
}
