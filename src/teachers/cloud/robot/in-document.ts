import type { CloudEditV1 } from '../../../../shared/teachers/cloud-v1';
import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { Line } from './pages';
import { any, asWords, whole, withoutEnd } from './ways';

/*
 * What the page understands by itself of the document that is open, at once and for nothing: questions read or taken
 * out, how much one is worth, a word for another, the date, a line at the end, and to save it or not. Only what is said
 * of something that is there and in one place alone, and what is missing is asked: anything else goes to Claude, with the
 * part of the document that it is of.
 */
export type DocumentOrder =
  | { readonly do: 'edit'; readonly edits: readonly CloudEditV1[]; readonly line: string }
  | { readonly do: 'tell'; readonly line: string }
  /** What is still to be said, which goes after what `begins`. */
  | { readonly do: 'ask'; readonly line: string; readonly begins: string }
  /** To be changed, with nothing said yet of what; or to be looked through for what is wrong in it. */
  | { readonly do: 'open' | 'review' | 'sum' }
  | { readonly do: 'save' | 'forget' }
  /** With no name it is asked for. */
  | { readonly do: 'save-as'; readonly name: string };

const AROUND = new RegExp(
  `^(?:${any(
    'robo(?:zinho)?|por favor|entao|agora|ai|ei|olha|ta|ok|so|e|tambem|ja|me|pode(?:ria)?',
    'consegue|voce|quero que|quero|queria|preciso|vamos|deixa eu',
  )}[,.]? )+`,
  'iu',
);
const AFTER = new RegExp(
  `(?:,? ${any(
    'por favor|pra mim|para mim|robo(?:zinho)?|ta(?: bom)?|ai|viu|agora',
    'em voz alta|obrigad[oa]',
  )})+[.!?]*$`,
  'iu',
);
/** The words of the teacher, letter by letter, with the same ones in plain letters beside them. */
type Said = { readonly raw: string; readonly plain: string };
/** Plain letters, each in the place of the one it is of. */
const beside = (text: string) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u00df-\u024f]/gu, (one) => plainV1(one).charAt(0) || one);
function saidIn(text: string): Said {
  let raw = text.normalize('NFC').replace(/\s+/gu, ' ').trim();
  const before = AROUND.exec(beside(raw))?.[0].length ?? 0;
  raw = raw.slice(before);
  const after = AFTER.exec(beside(raw))?.index ?? raw.length;
  raw = raw.slice(0, after);
  return { raw, plain: beside(raw) };
}
/** What was said in the place of each group, as the teacher wrote it. */
function groupsOf({ raw, plain }: Said, way: RegExp): string[] | null {
  const found = new RegExp(way.source, `${way.flags}d`).exec(plain);
  if (!found) return null;
  return found.indices!.slice(1).map((at) => (at ? raw.slice(at[0], at[1]).trim() : ''));
}
const QUOTES = '"“”\'‘’';
function unquoted(text: string): string {
  let from = 0;
  while (from < text.length && QUOTES.includes(text.charAt(from))) from += 1;
  return withoutEnd(text.slice(from), QUOTES).trim();
}
const capital = (text: string) => text.charAt(0).toLocaleUpperCase('pt-BR') + text.slice(1);

/** "3.", "3)", "03 -", "Questão 3". */
const QUESTION = new RegExp(
  String.raw`^\s*${any(
    String.raw`quest(?:ao|oes)\s*(?:n[o.º°]*\s*)?(\d{1,2})\b`,
    String.raw`(\d{1,2})\s*(?:[.)ºª°:–-]|\s-)`,
  )}`,
  'u',
);
/** What goes with a question and not with the end of the page: the ways to answer and the lines for it. */
const OF_QUESTION = new RegExp(
  String.raw`^\s*${any(
    String.raw`\(?\s*[a-e]\s*[).–-]`,
    String.raw`\(\s*\)`,
    String.raw`[_.\s-]{4,}$`,
    String.raw`[ivx]+\s*[).-]`,
  )}`,
  'iu',
);
export type Question = { readonly number: number; readonly lines: readonly Line[] };
/** The questions of the document, each with its lines. */
export function questionsOf(lines: readonly Line[]): Question[] {
  const starts = lines.flatMap(([, text, mark], index) => {
    const found = QUESTION.exec(beside(text)) ?? (mark ? QUESTION.exec(mark) : null);
    return found ? [{ number: Number(found[1] ?? found[2]), index }] : [];
  });
  return starts.map(({ number, index }, at) => {
    const next = starts[at + 1]?.index;
    if (next !== undefined) return { number, lines: lines.slice(index, next) };
    const rest = lines.slice(index + 1);
    const end = rest.findIndex(([, text, mark]) => !OF_QUESTION.test(mark ?? beside(text)));
    return { number, lines: lines.slice(index, end < 0 ? undefined : index + 1 + end) };
  });
}
const PLACES = ['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta'];
/** Which question was said: by its number, or by its place. */
function questionIn(words: string, all: readonly Question[]): Question | null {
  const said = words === 'um' ? '1' : inDigitsV1(words);
  const place = said === 'ultima' ? all.length - 1 : PLACES.indexOf(said);
  if (place >= 0) return all[place] ?? null;
  const same = all.filter(({ number }) => number === Number(said));
  return same.length === 1 ? same[0]! : null;
}
const QUESTIONS = '(?:quest(?:ao|oes)|perguntas?)(?: (?:de )?(?:numeros? )?)?';
/** "A questão 3", "a terceira questão". */
const WHICH = any(
  String.raw`(?:a )?${QUESTIONS} ?(\S+(?: \S+)?)`,
  String.raw`a (\S+) (?:questao|pergunta)`,
);
const READS = whole(
  `${any(
    'le|leia|ler|ver|diz|diga|fala|mostra',
    'qual (?:e|eh)|o que (?:diz|tem|fala)(?: n)?',
  )}(?: pra mim)? ${WHICH}`,
);
/** Of more than one too: "as questões 4 e 5", "a 4 e a 5". */
const TAKES = whole(
  `${any(
    'tir[ae]r?|apag(?:a|ar|ue)|remov(?:e|er|a)|exclu(?:i|ir|a)',
    'delet(?:a|ar|e)|cort(?:a|ar|e)|elimin(?:a|ar|e)|pul(?:a|ar|e)',
  )} ${any(
    String.raw`a (\S+) (?:questao|pergunta)`,
    String.raw`(?:as? )?(?:${QUESTIONS} ?)?(\S+(?:(?:,| e|, e)(?: as?)?(?: ${QUESTIONS})? ?\S+)*)`,
  )}`,
);
/** Each question that was said, once; null when one of them is not there. */
function questionsIn(words: string, all: readonly Question[]): Question[] | null {
  const said = inDigitsV1(words).replaceAll(
    new RegExp(String.raw`\b(?:as?|${QUESTIONS})\b`, 'gu'),
    ' ',
  );
  const some = said
    .split(/[ ,]+/u)
    .filter((word) => word && word !== 'e')
    .map((word) => questionIn(word, all));
  return some.length && some.every((one) => one !== null) ? [...new Set(some)] : null;
}

/** Where some words are, as whole words, whatever their accents and capitals. */
function placesOf(text: string, wanted: string): number[] {
  const [own, words] = [beside(text), beside(wanted)];
  const isLetter = (one: string | undefined) => one !== undefined && /[\p{L}\d]/u.test(one);
  const found: number[] = [];
  for (let at = own.indexOf(words); at >= 0; at = own.indexOf(words, at + words.length))
    if (!isLetter(own[at - 1]) && !isLetter(own[at + words.length])) found.push(at);
  return found;
}
/** Puts a text in some places, with the capital of what was there. */
function putIn(text: string, places: readonly number[], length: number, next: string): string {
  const own = text.normalize('NFC');
  let made = '';
  let from = 0;
  for (const at of places) {
    const was = own.charAt(at);
    const isCapital = was !== was.toLocaleLowerCase('pt-BR');
    made += own.slice(from, at) + (isCapital ? capital(next) : next);
    from = at + length;
  }
  return made + own.slice(from);
}
/** "Pra" is also of what is moved: with it, the words have to be between quotes. */
const INTO = any('por', '(?<=["”\'’] )(?:para|pra)');
const SWAPS = whole(
  [
    '(?:troc|substitu|mud|alter)[a-z]* ',
    '(?:a palavra |o texto |o nome |a frase |onde (?:esta|ta|tem|diz) )?',
    `(.+?) ${INTO} (.+?)`,
  ].join(''),
);
const QUOTED = /["“”'‘’]/u;
/** Where in it, at the end of what was said: in one question, or in all of it. */
const ONE = any(WHICH, String.raw`(\d+)`);
const IN_ONE = new RegExp(`^(.+?) (?:n|d)a ${ONE}$`, 'u');
const IN_ALL =
  /^(.+?) (?:em tudo|em todos os lugares|n[ao] (?:prova|texto|documento|arquivo)(?: (?:tod[ao]|inteir[ao]))?)$/u;
/** Of another place, as the title: which lines they are, the page does not know. */
const IN_OTHER =
  / n[ao]s? (?:titulo|cabecalho|rodape|enunciado|primeir|segund|terceir|ultim|linha|paragrafo|comeco|fim|final|alternativa|letra)/u;
function swapIn(said: Said, all: readonly Line[]): DocumentOrder | null {
  const inOne = IN_ONE.exec(said.plain);
  const end = (inOne ?? IN_ALL.exec(said.plain))?.[1]?.length;
  const one = inOne && questionIn((inOne[2] ?? inOne[3] ?? inOne[4])!, questionsOf(all));
  if ((inOne && !one) || (!QUOTED.test(said.raw) && IN_OTHER.test(said.plain))) return null;
  const lines = one ? one.lines : all;
  const [before, after] =
    groupsOf({ raw: said.raw.slice(0, end), plain: said.plain.slice(0, end) }, SWAPS) ?? [];
  if (!before || !after) return null;
  const [wanted, next] = [unquoted(before), unquoted(after)];
  // With words that only tell which, as "a data por outra", it is not the letters that are meant.
  if (!wanted || !next || (!QUOTED.test(before) && wanted.split(' ').length > 6)) return null;
  const edits = lines.flatMap(([at, text]): CloudEditV1[] => {
    const places = placesOf(text, wanted);
    return places.length
      ? [{ at, text: putIn(text, places, wanted.length, next), after: false }]
      : [];
  });
  if (!edits.length) return null;
  const count = lines.reduce((sum, [, text]) => sum + placesOf(text, wanted).length, 0);
  const where = count === 1 ? '' : `, em ${count} lugares`;
  const line = `Troquei “${wanted}” por “${next}”${where}.`;
  return { do: 'edit', edits, line };
}

const MONTHS =
  'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro'.split(
    ' ',
  );
const NAMED_MONTHS = MONTHS.join('|');
const DATES = new RegExp(
  String.raw`(?<![\d/])(?:(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])|(\d{1,2})[oº°]? de (${NAMED_MONTHS})(?: de (\d{4}))?|_{2,} ?\/ ?_{2,}(?: ?\/ ?(?:_{2,}|\d{2,4}))?)`,
  'gu',
);
type Day = { readonly day: number; readonly month: number; readonly year: number | null };
const fullYear = (year: string | undefined) => {
  if (!year) return null;
  return year.length === 2 ? 2000 + Number(year) : Number(year);
};
const isDay = ({ day, month }: Day) => day >= 1 && day <= 31 && month >= 1 && month <= 12;
/** A day said whole: "15 de março", "15/03". */
function dayIn(words: string): Day | null {
  const said = inDigitsV1(words).replace(/^(?:o )?(?:dia )?/u, '');
  const whole = new RegExp(`^(?:${DATES.source})$`, 'u').exec(said);
  const [, d, m, y, day, month, year] = whole ?? [];
  const found: Day = day
    ? { day: Number(day), month: MONTHS.indexOf(month!) + 1, year: fullYear(year) }
    : { day: Number(d ?? 0), month: Number(m ?? 0), year: fullYear(y) };
  return isDay(found) ? found : null;
}
const two = (number: number) => String(number).padStart(2, '0');
const DAYS = whole(
  [
    `${any('troc', 'substitu', 'mud', 'alter', 'corrig', 'bot', 'coloc', 'po[er]', 'pass', 'preench')}[a-z]* `,
    `(?:a )?data(?: d[aeo] ${any('prova', 'avaliacao', 'atividade', 'trabalho', 'entrega', 'documento')})? `,
    '(?:por|para|pra|como|de|com)? ?(.+?)',
  ].join(''),
);
/** As the one that was there was written: in letters, or with two or four numbers for the year, or with none. */
function dayAs({ day, month, year }: Day, found: RegExpMatchArray, thisYear: number): string {
  const [was, , , inNumbers, inLetters, , afterMonth] = found;
  const old = inNumbers ?? afterMonth;
  const whole = String(year ?? (Number(old) || thisYear));
  if (inLetters) {
    const name = MONTHS[month - 1]!.replace('marco', 'março');
    return [day, 'de', name, ...(old || year ? ['de', whole] : [])].join(' ');
  }
  const short = [two(day), two(month)];
  if (was.includes('_')) return [...short, whole].join('/');
  if (!old && !year) return short.join('/');
  return [...short, old?.length === 2 ? whole.slice(-2) : whole].join('/');
}
/** The only date of the document, or the only blank for one, written as it was. */
function dateIn(said: Said, lines: readonly Line[], thisYear: number): DocumentOrder | null {
  const words = DAYS.exec(said.plain)?.[1];
  const next = words ? dayIn(words) : null;
  if (!next) return null;
  const all = lines.flatMap(([at, text]) =>
    [...beside(text).matchAll(DATES)].map((found) => ({ at, text: text.normalize('NFC'), found })),
  );
  const isBlank = ({ found }: (typeof all)[number]) => found[0].includes('_');
  const filled = all.filter((one) => !isBlank(one));
  const [only, ...others] = filled.length ? filled : all;
  if (!only || others.length) return null;
  const made = dayAs(next, only.found, thisYear);
  const { 0: was, index } = only.found;
  const text = only.text.slice(0, index) + made + only.text.slice(index + was.length);
  if (text === only.text) return { do: 'tell', line: `A data já é ${made}.` };
  return {
    do: 'edit',
    edits: [{ at: only.at, text, after: false }],
    line: `A data agora é ${made}.`,
  };
}

const END =
  'n?o (?:fim|final)(?: d(?:a|o|esse|essa|ele|ela)(?: (?:prova|documento|arquivo|texto|pagina|folha|atividade|trabalho))?)?';
const PUTS =
  '(?:po[er]|ponha|bot[ae]r?|coloc[a-z]*|coloque|escrev[a-z]*|acrescent[a-z]*|adicion[a-z]*|inclu[a-z]*)';
const AT_END = [
  new RegExp(`^(?:l[ae] )?${PUTS} (?:a[io]?|la|tambem)? ?a?${END}:? ?(.+)$`, 'u'),
  new RegExp(`^a?${END},? ${PUTS}:? ?(.+)$`, 'u'),
  new RegExp(`^${PUTS}:? ?(.+?),? a?${END}$`, 'u'),
];
/** What only tells what to write, and is for Claude to write. */
const TO_CREATE = new RegExp(
  `^${any(
    String.raw`(?:mais )?(?:uma?s?|dois|duas|tres|\d+) (?:\S+ )?${any(
      ...'quest pergunt linha espaco texto frase paragraf exercici'.split(' '),
    )}`,
    '(?:um |o )?gabarito',
    '(?:a |o |as |os )?(?:mesm|quest|pergunt|resposta)',
  )}`,
  'u',
);
function atEndIn(said: Said, lines: readonly Line[]): DocumentOrder | null {
  for (const way of AT_END) {
    const words = groupsOf(said, way)?.[0];
    if (!words) continue;
    const text = capital(unquoted(words));
    const last = lines.at(-1);
    if (!last || TO_CREATE.test(beside(words))) return null;
    return {
      do: 'edit',
      edits: [{ at: last[0], text, after: true }],
      line: `Pus no fim: “${text}”.`,
    };
  }
  return null;
}

/** As much of a question as is told. */
const TOLD = 900;
function readQuestion({ plain }: Said, all: readonly Question[]): DocumentOrder | null {
  const words = READS.exec(plain);
  const one = words && questionIn((words[1] ?? words[2])!, all);
  if (!one) return null;
  const text = one.lines
    .map(([, line, mark]) => [mark, line.trim()].filter(Boolean).join(' '))
    .filter((line) => !/^[_.\s-]+$/u.test(line))
    .join('\n');
  return { do: 'tell', line: text.length > TOLD ? `${text.slice(0, TOLD)}…` : text };
}
/** Out of the document, with the numbers of the ones after them put right. */
function takeQuestions({ plain }: Said, all: readonly Question[]): DocumentOrder | null {
  const words = TAKES.exec(plain);
  const gone = words && questionsIn((words[1] ?? words[2])!, all);
  if (!gone) return null;
  const first = all.findIndex((one) => gone.includes(one));
  const after = all.slice(first);
  // Only when they go on from it: in a second list they begin again.
  const isInOrder = after.every(({ number }, index) => number === all[first]!.number + index);
  // Where Word puts the numbers, it puts them right too.
  const others = after.filter((one) => isInOrder && !gone.includes(one) && !one.lines[0]![2]);
  const renumbered = others.map(({ number, lines: [line] }) => {
    const [at, text] = line!;
    const less = gone.filter((one) => one.number < number).length;
    const next = (was: string) =>
      String(number - less).padStart(was.startsWith('0') ? was.length : 1, '0');
    return { at, text: text.replace(/\d{1,2}/u, next), after: false };
  });
  const taken = gone.flatMap(({ lines }) =>
    lines.map(([at]) => ({ at, text: null, after: false })),
  );
  const numbers = gone.map(({ number }) => number).join(' e ');
  return {
    do: 'edit',
    edits: [...taken, ...renumbered],
    line: [
      `Tirei ${gone.length === 1 ? 'a questão' : 'as questões'} ${numbers}`,
      `${others.length ? ' e acertei o número das outras' : ''}.`,
    ].join(''),
  };
}

const AMOUNT = any(
  String.raw`\d+(?:[.,]\d+)?(?: pontos?)?(?: e meio)?`,
  'um(?: ponto)?(?: e meio)?|meio(?: ponto)?',
);
/** "Um e meio", "0,5", "2 pontos". */
function amountIn(words: string): number | null {
  const said = inDigitsV1(words)
    .replace(/ (?:virgula|ponto) (?=\d)/u, ',')
    .replace(/ pontos?\b/u, '');
  const [, whole, half] = /^(?:(\d+(?:[.,]\d+)?|um)(?: e (meio))?|meio)$/u.exec(said) ?? [];
  if (whole === undefined) return said === 'meio' ? 0.5 : null;
  return Number(whole === 'um' ? 1 : whole.replace(',', '.')) + (half ? 0.5 : 0);
}
const WORTH = whole(
  [
    `(?:${any('aument', 'diminu', 'mud', 'troc', 'alter', 'baix', 'sub', 'coloc', 'bot', 'po[er]', 'deix', 'pass', 'faz')}[a-z]* )?`,
    '(?:(?:o valor|os pontos|a pontuacao) d)?',
    String.raw`a (?:${QUESTIONS} ?)?(\S+)(?: (?:questao|pergunta))?`,
    '(?: (?:(?:para|pra|por|com|em|a|agora|vai) )*(valendo|valer|vale|o valor de)?(?: por)? ?(.+))?',
  ].join(''),
);
/** What tells how much a question is worth, in its own words: "(1,0)", "Valor: 1,0", "2 pontos". */
const WORTHS = new RegExp(
  any(
    String.raw`(?<=\bval(?:or|e|endo)\s*[:=»›-]?\s*)\d+(?:[.,]\d+)?`,
    String.raw`\d+(?:[.,]\d+)?(?=\s*(?:pontos?|pts?)\b)`,
    String.raw`(?<=\(\s*)\d+[.,]\d+(?=\s*\))`,
  ),
  'gu',
);
/** As the one that was there was written. */
function amountAs(amount: number, was: string): string {
  const [, sign, decimals = ''] = /([.,])(\d+)/u.exec(was) ?? [];
  const least = String(amount).split('.')[1]?.length ?? 0;
  return amount.toFixed(Math.max(least, decimals.length)).replace('.', sign ?? ',');
}
/** How much a question is worth, when it says so in one place alone. */
function worthIn({ plain }: Said, all: readonly Question[]): DocumentOrder | null {
  const [, which, worth, last] = WORTH.exec(plain) ?? [];
  const one = which && questionIn(which, all);
  if (!one) return null;
  // "Muda a 2 para 3" may be of its number.
  const isSaid = /\b(?:valor|pontos?|pontuacao)\b/u.test(plain) || worth !== undefined;
  if (!last) {
    const begins = `muda o valor da questão ${one.number} para `;
    return isSaid ? { do: 'ask', line: `Para quanto?`, begins } : null;
  }
  const amount = new RegExp(`^${AMOUNT}$`, 'u').test(inDigitsV1(last)) ? amountIn(last) : null;
  if (amount === null || !(isSaid || /[.,]\d|meio/u.test(last))) return null;
  const places = one.lines.flatMap(([at, text]) =>
    [...beside(text).matchAll(WORTHS)].map((found) => ({ at, text: text.normalize('NFC'), found })),
  );
  const [only, ...others] = places;
  if (!only || others.length) return null;
  const { 0: was, index } = only.found;
  const made = amountAs(amount, was);
  if (made === was) return { do: 'tell', line: `A questão ${one.number} já vale ${made}.` };
  const text = only.text.slice(0, index) + made + only.text.slice(index + was.length);
  return {
    do: 'edit',
    edits: [{ at: only.at, text, after: false }],
    line: `A questão ${one.number} agora vale ${made}.`,
  };
}

/** "10", "9,5". */
export const amountText = (amount: number) => String(amount).replace('.', ',');

/** What was said without what goes in its place. */
const HALF_DAY = whole(
  String.raw`${any('troc', 'mud', 'alter', 'corrig', 'atualiz')}[a-z]* (?:a )?data(?: d[aeo] \S+)?`,
);
const HALF_SWAP = whole(String.raw`(?:troc|substitu|mud|alter)[a-z]* (?:a|essa|uma) palavra (\S+)`);
function halfOf(said: Said): DocumentOrder | null {
  if (HALF_DAY.test(said.plain))
    return { do: 'ask', line: 'Para que dia?', begins: 'muda a data para ' };
  const word = unquoted(groupsOf(said, HALF_SWAP)?.[0] ?? '');
  return word ? { do: 'ask', line: 'Por qual?', begins: `troca “${word}” por ` } : null;
}
const IT_IS_OPEN = `(?:${any(
  'aqui|isso|nisso|el[ea]|nel[ea]',
  '(?:(?:n?ess[ea]|n?est[ea]|n?[oa]|em) )?(?:arquivo|documento|prova|avaliacao|atividade|trabalho|texto|folha|plano|planilha|lista|slides?)(?: (?:aqui|abert[oa]))?',
)})`;
const TO_EDIT = whole(
  [
    '(?:(?:abr|coloc|bot|entr)[a-z]* (?:n[ao] |em )?(?:modo |para |pra )(?:de )?)?',
    any('edit(?:a|ar|e|ando|cao)', 'mud(?:a|ar)|alter(?:a|ar)|mex(?:e|er)|modific(?:a|ar)'),
    `(?: ${IT_IS_OPEN}){0,2}`,
  ].join(''),
);

const IT = `(?: ${any(
  'isso|ai|assim|tudo|ele|ela',
  'o (?:arquivo|documento|texto)|a (?:prova|planilha)|as (?:mudancas|alteracoes)',
)})*`;
const SAVES = whole(`(?:salv(?:a|ar|e)|grav(?:a|ar|e)|guard(?:a|ar) as mudancas)${IT}`);
const FORGETS = whole(
  `${any(
    'nao (?:precisa )?(?:salv(?:a|ar|e)|grav(?:a|ar|e)|mud(?:a|ar|e))',
    'descart(?:a|ar|e)|esquece|cancel(?:a|ar|e)',
    'deixa (?:como|do jeito que) (?:estava|era|tava)',
  )}${IT}(?: nao)?`,
);
const SAVES_AS = whole(
  [
    '(?:salv|grav|faz|cri)[a-z]* ',
    '(?:isso |ele |ela |uma copia |o arquivo |o documento |a prova )*',
    any(
      '(?:com|em|de) (?:o )?outro nome',
      'como(?: (?:uma )?(?:copia|outro arquivo))?',
      'com o nome(?: de)?|chamad[oa]',
    ),
    '(?:[:,]? (?:como |de |chamad[oa] |com o nome (?:de )?)?(.+))?',
  ].join(''),
);

/** "A soma está certa?", "quanto vale a prova". */
const SUMS = whole(
  '(?:(?:confer|ve|revis|calcul|verific|chec|faz|olh)[a-z]* )?(?:se )?(?:a )?soma(?:toria)?(?: (?:d[aeo]s?|ta|esta|bate|deu|da|certa|errada|valores|notas|pontos|questoes|prova|dez|10|com|o|total))*',
  'quanto (?:que )?(?:da|deu|vale|soma|somam|ta valendo)(?: (?:a|as|o|d[ao]s?|prova|questoes|soma|total|valor|tudo|pontos|valendo))+',
  'som(?:a|ar|e) (?:os |as )?(?:pontos|valores|questoes|notas)(?: d[ao]s? (?:prova|questoes))?',
);
const IN_IT =
  '(?: (?:aqui|nel[ea]|a|n?[ao]s?|n?ess[ea]|isso|tudo|tod[ao]|prova|avaliacao|atividade|documento|arquivo|texto|questoes|perguntas|grave|de novo|outra vez|antes de imprimir))*';
const REVIEWS = whole(
  `(?:revis|confer|verific|chec|analis)[a-z]*${IN_IT}(?: (?:se|e ve se|pra ver se) (?:ta|esta|tem) .+)?`,
  `(?:da|faz) uma (?:revis|olh|confer)[a-z]*${IN_IT}`,
  `(?:ve|olha|diz|me diz)?(?: ?se)? ?(?:tem|ha|existe|achou|encontrou) (?:algum |alguma )?(?:erro|problema|coisa errada|questao errada)s?${IN_IT}`,
  `(?:ach|procur|encontr|mostr)[a-z]* (?:os |algum )?erros?${IN_IT}`,
  `o que (?:ta|esta|tem de) errado${IN_IT}`,
  `(?:ta|esta) (?:tudo )?(?:certo|certa|correto|correta)${IN_IT}`,
  '(?:tudo cert|cert[oa] (?:isso|aqui|(?:a|essa) prova))o?',
);

/** What is asked of the document that is open, when it is clear; null when it takes more than the page knows. */
export function inDocument(
  text: string,
  lines: readonly Line[],
  { isPending = false, thisYear = new Date().getFullYear() } = {},
): DocumentOrder | null {
  const said = saidIn(text);
  const bare = withoutEnd(said.plain, '.!?,;');
  const trimmed = { raw: said.raw.slice(0, bare.length), plain: bare };
  if (isPending && SAVES.test(bare)) return { do: 'save' };
  if (isPending && FORGETS.test(bare)) return { do: 'forget' };
  const named = groupsOf(trimmed, SAVES_AS);
  if (named) return { do: 'save-as', name: unquoted(named[0] ?? '') };
  if (TO_EDIT.test(bare)) return { do: 'open' };
  if (SUMS.test(bare)) return { do: 'sum' };
  if (REVIEWS.test(bare)) return { do: 'review' };
  const all = questionsOf(lines);
  return (
    readQuestion(trimmed, all) ??
    takeQuestions(trimmed, all) ??
    worthIn(trimmed, all) ??
    dateIn(trimmed, lines, thisYear) ??
    halfOf(trimmed) ??
    swapIn(trimmed, lines) ??
    atEndIn(trimmed, lines)
  );
}
const OF_DOCUMENT = asWords(
  'quest(?:ao|oes)|perguntas?|paragrafos?|titulo|cabecalho|linhas?|celulas?|colunas?|datas?',
  'palavras?|frases?|textos?|enunciados?|alternativas?|gabarito|portugues|ortografia|pontuacao',
  'resum[a-z]*|corrig[a-z]*|corrij[a-z]*|le|leia|ler|escrev[a-z]*|acrescent[a-z]*|adicion[a-z]*',
  'troc[a-z]*|substitu[a-z]*|fim|final|comeco|inicio|salv[a-z]*|documento|arquivo',
);
/** Whether it is of what is written in the document that is open. */
export const isOfDocument = (text: string) => OF_DOCUMENT.test(plainV1(text));
/** What is done with files, and not with what is written in them. */
const OF_FILES = asWords(
  'pastas?|lixeira|nuvem|professor[a-z]*|colegas?|imprim[a-z]*|renome[a-z]*|abr(?:e|ir|a)',
  '(?:envi|mand|compartilh|baix|mov|copi|procur)[a-z]*',
);
/** Whether it may be: with it open, whatever is asked is of it, unless it is of files. */
export const mayBeOfDocument = (text: string) =>
  isOfDocument(text) || !OF_FILES.test(plainV1(text));

/** What takes more than the questions that were said. */
const OF_ALL = asWords(
  'outras?|tod[ao]s?|nov[ao]s?|ordem|lugar|inteir[ao]|tudo|titulo|cabecalho|total|numer[a-z]*|antes|depois',
  String.raw`mais (?:uma?s?|duas|dois|tres|\d+) (?:quest|pergunt)[a-z]*|restante|gabarito`,
);
const SAID = new RegExp(
  String.raw`\b(?:${QUESTIONS} ?|(?:d|n)?a )(\d{1,2})\b(?:(?:,| e)(?: a)? (\d{1,2})\b)?`,
  'gu',
);
/** The part of the document that is spoken of, for Claude to answer sooner: the questions that were said, each with the
 * line that comes after it; null when it is of all of it. */
export function partOf(text: string, lines: readonly Line[]): readonly Line[] | null {
  const said = inDigitsV1(beside(text));
  if (OF_ALL.test(said)) return null;
  const all = questionsOf(lines);
  const numbers = [...said.matchAll(SAID)].flatMap(([, one, other]) =>
    other ? [one, other] : [one],
  );
  const some = numbers.map((number) => questionIn(number!, all));
  if (!some.length || some.includes(null)) return null;
  const places = new Set(
    some.flatMap((one) => {
      const last = lines.indexOf(one!.lines.at(-1)!);
      return [...one!.lines, lines[last + 1]].map((line) => line?.[0]);
    }),
  );
  return lines.filter(([at]) => places.has(at));
}
