import type { LessonPieceV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { SCHOOL, type SchoolClass } from '../../school';
import { subjectName } from '../../subjects';
import { withoutEnd } from '../../cloud/robot/ways';
import { capital, together } from '../measures';
import { asStart, asWords } from '../wordings';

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
type Made = { kind: Graded; way?: string; number?: number; term?: number; year?: string };

/** In the sheet it has a dash, and in the name of the file a hyphen. */
export function titleOf({ kind, way, number, term, year }: Made, of: Of): string {
  const what = kind === 'test' ? 'AVALIAÇÃO' : 'ATIVIDADE';
  const subject = subjectName(of.group.subject).toLocaleUpperCase('pt-BR');
  const begins = [number && roman(number), what, way].filter(Boolean).join(' ');
  const own = of.group.label[0];
  const rooms = of.rooms && (!year || year === own) ? ` ${of.rooms}` : '';
  return `${begins} DE ${subject} DO ${roman(term ?? of.term)} TRIMESTRE – ${year ?? own}º ANO${rooms}`;
}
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
const YEAR = new RegExp(String.raw`\b(${ORDINAL}) ano\b`, 'u');
const ACTIVITY = new RegExp(
  String.raw`\b(${ORDINAL}) atividade\b|\batividade (?:numero )?(\d{1,2}|[ivx]+)\b(?! ?(?:questoes|pontos))`,
  'u',
);
/** The trimester that is in a title; null when it has none. */
export const termIn = (title: string): number | null => {
  const said = TERM.exec(plainV1(title))?.[1];
  return (said && numberOf(said)) || null;
};
/** The trimester of a folder, by its own name or by the one of a folder it is in: "ATIVIDADES 2027 › II TRIMESTRE". */
export const termOfPlace = (place: string): number | null =>
  place.split(' › ').reduceRight<number | null>((found, name) => found ?? termIn(name), null);
const WAYS = [
  [/\bparalel[ao]\b/u, 'PARALELA'],
  [/\bdiagnostic[ao]\b/u, 'DIAGNÓSTICA'],
  [/\bavaliativ[ao]\b/u, 'AVALIATIVA'],
] as const;
/** Where a name that is said ends, and what else is asked begins. */
const ENDS = String.raw` (?:com|de) (?:\d+|\p{L}+) (?:quest|pergunt|exerc)| (?:sobre|valendo) | (?:pra|para) [oa]s? (?:\d|turma|sext|s[eé]tim|oitav|non)`;
const NAMED = new RegExp(
  String.raw`(?:com o t[ií]tulo(?: de)?|t[ií]tulo[: ]+(?:[eé] )?|chamad[ao]|intitulad[ao])\s+["“]?([^"”,;]+?)(?=["”,;]|${ENDS}|$)`,
  'iu',
);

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
const plainOf = (text: string) =>
  plainV1(text)
    .replace(/[^a-z0-9ªº°]+/gu, ' ')
    .trim();
/** "Não é nenhum desses dois", and what is only said around a title: neither is in it. "Bullying não é brincadeira" is. */
const REFUSAL = String.raw`(?:(?:e|mas|pois|que) )?(?:nenhum\p{L}*|n[aã]o (?:\p{L}+ ){0,3}?(?:nenhum\p{L}*|d?ess[ea]s?|isso|aquel\p{L}+|[oa]s? que voc\p{L}*))(?!\p{L})`;
const AFTER_IT = new RegExp(
  String.raw`[\s,.;:–-]+(?:${REFUSAL}.*|(?:por favor|viu|t[aá](?: bom)?|ok|beleza|obrigad[oa]|rob[oô]|n[eé]|s[oó] isso|pronto)[\s.!?]*)$`,
  'iu',
);
const BEFORE_IT = new RegExp(String.raw`^${REFUSAL}[^,.;]*[,.;]\s*`, 'iu');
const IS = '(?:[eé]|eh|vai ser|ser[aá]|seja|fica|pode ser)';
const PUTS = 'coloc(?:a|ar|ue)|bot(?:a|ar|e)|us(?:a|ar|e)|deix(?:a|ar|e)|p[oõ]e|p[oô]r|ponha';
const CHANGES = 'mud(?:a|ar|e)|tro(?:ca|car|que)|alter(?:a|ar|e)';
/** "O título é X", "muda o título para X", "chama de X". */
const GIVEN = new RegExp(
  String.raw`(?:^|[\s,.;])(?:${[
    String.raw`(?:o )?(?:t[ií]tulo|nome)(?: d\p{L}{1,4}(?: \p{L}{4,})?)?(?: ${IS}|:)`,
    `(?:${PUTS}|${CHANGES}) o (?:t[ií]tulo|nome)(?: (?:para|pra|por|de|como|assim))?`,
    String.raw`cham[ae]r?(?: (?:ela|ele|isso|a \p{L}+))?(?: de)?`,
  ].join('|')})[\s:]+(.+)$`,
  'iu',
);
/** "Bota X", "pode ser X", which is a title only when that was asked. */
const ANSWERED = new RegExp(
  String.raw`^(?:(?:pode )?(?:${PUTS}|escrev(?:a|e|er))(?: (?:a[ií]|s[oó]|assim|como|de))*|pode ser|quero|prefiro|[eé]|eh)[\s:]+`,
  'iu',
);
const withoutTail = (text: string): string => {
  const next = withoutEnd(text.replace(AFTER_IT, ''), ' .!,;"”\'').replace(/^["“' ]+/u, '');
  return next === text ? text : withoutTail(next);
};
/** What tells that it is not the title alone: somebody is spoken to, it is a question, or something else is asked. */
const IS_TALK = [
  /\?/u,
  asWords(
    'questoes|perguntas|voce|robo|opcao|opcoes|titulo|sugeriu|sugestao|nenhuma?|desses|dessas|acho|aquele|aquela|outro nome|outra coisa',
  ),
  asStart(
    'sobre|abre|abrir|mostra|mostre|volta|fecha|cancela|apaga|tira|faz|faca|cria|monta|deixa|espera|calma|me|nao|sim|quem|qual|quais|quanto|como|onde|porque|por que',
  ),
];
const WORDS_MOST = 8;
/** The way of the school, when it is one of its titles, or as it was said; null when it is not the title alone. */
function cleanTitle(said: string, of: Of): string | null {
  if (!said || IS_TALK.some((one) => one.test(plainV1(said)))) return null;
  return titleIn(said, of) ?? (said.split(/\s+/u).length <= WORDS_MOST ? capital(said) : null);
}
/** "O título é X", said of the sheet that is there. */
export function titleGiven(text: string, of: Of): string | null {
  const given = GIVEN.exec(text);
  return given?.index === 0 ? cleanTitle(withoutTail(given[1]!), of) : null;
}
const AROUND_PLACE =
  'e|eh|foi|quero|prefiro|escolho|pode|ser|usa|bota|coloca|poe|com|[ao]|[dn][ao]|pel[ao]|ess[ea]|aquel[ea]|opcao|botao|numero|sugestao|mesmo|ai|mesma';
const PLACE = new RegExp(
  `^(?:(?:${AROUND_PLACE}) )*(1|2|uma?|dois|duas|primeir[oa]|segund[oa]|ultim[oa]|[12] ?[aoªº°])(?: (?:${AROUND_PLACE}))*$`,
  'u',
);
const SECOND = /^(?:2|d|s|u(?=lt))/u;
/** What was answered to "Qual é o título?". */
export type TitleReply =
  /** One of the two that were there to be touched. */
  | { readonly at: 0 | 1 }
  /** None, when it is left to the robot. */
  | { readonly title: string | null };
/** In the way of the school, when it is one of those, or as it was said, without what was said around it; null when only
 * Claude can tell. With `isNumber`, what was asked is the number of the activity. */
export function titleSaid(
  text: string,
  { kind, of, isNumber = false }: { kind: Graded; of: Of; isNumber?: boolean },
): TitleReply | null {
  const said = text.trim().replace(BEFORE_IT, '');
  const title = withoutTail(GIVEN.exec(said)?.[1] ?? said.replace(ANSWERED, ''));
  const plain = plainOf(title);
  if (/\b(?:tanto faz|qualquer um|voce (?:escolhe|decide)|sem titulo|pode escolher)\b/u.test(plain))
    return { title: null };
  const place = isNumber ? null : PLACE.exec(plain)?.[1];
  if (place) return { at: SECOND.test(place) ? 1 : 0 };
  const alone = new RegExp(`^(?:e )?(?:a )?(${ORDINAL})$`, 'u').exec(plain)?.[1];
  if (alone && kind === 'activity')
    return { title: titleOf({ kind, number: numberOf(alone) }, of) };
  const found = cleanTitle(title, of);
  return found === null ? null : { title: found };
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
