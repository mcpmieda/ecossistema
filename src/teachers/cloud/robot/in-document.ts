import type { CloudEditV1 } from '../../../../shared/teachers/cloud-v1';
import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { Line } from './pages';
import { any, asWords, whole, withoutEnd } from './ways';

/*
 * What the page understands by itself of the document that is open, at once and for nothing: a question read or taken
 * out, a word for another, the date, a line at the end, and to save it or not. Only what is said whole, of something
 * that is there and in one place alone: anything else goes to Claude.
 */
export type DocumentOrder =
  | { readonly do: 'edit'; readonly edits: readonly CloudEditV1[]; readonly line: string }
  | { readonly do: 'tell'; readonly line: string }
  | { readonly do: 'save' | 'forget' }
  /** With no name it is asked for. */
  | { readonly do: 'save-as'; readonly name: string };

const AROUND = new RegExp(
  `^(?:${any(
    'robo(?:zinho)?|por favor|entao|agora|ai|ei|olha|ta|ok|so|e|tambem|ja|me|pode(?:ria)?',
    'consegue|voce|quero que|quero|queria|preciso|vamos',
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
  `^\\s*${any(
    String.raw`quest(?:ao|oes)\s*(?:n[o.º°]*\s*)?(\d{1,2})\b`,
    String.raw`(\d{1,2})\s*(?:[.)ºª°:–-]|\s-)`,
  )}`,
  'u',
);
/** What goes with a question and not with the end of the page: the ways to answer and the lines for it. */
const OF_QUESTION = new RegExp(
  `^\\s*${any(
    String.raw`\(?\s*[a-e]\s*[).–-]`,
    String.raw`\(\s*\)`,
    String.raw`[_.\s-]{4,}$`,
    String.raw`[ivx]+\s*[).-]`,
  )}`,
  'iu',
);
type Question = { readonly number: number; readonly lines: readonly Line[] };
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
  const said = inDigitsV1(words);
  const place = said === 'ultima' ? all.length - 1 : PLACES.indexOf(said);
  if (place >= 0) return all[place] ?? null;
  const same = all.filter(({ number }) => number === Number(said));
  return same.length === 1 ? same[0]! : null;
}
const ONE = '(?:a )?(?:quest(?:ao|oes)|pergunta)(?: (?:de )?(?:numero )?)?';
/** "A questão 3", "a terceira questão". */
const WHICH = any(String.raw`${ONE} ?(\S+(?: \S+)?)`, String.raw`a (\S+) (?:questao|pergunta)`);
const READS = whole(
  `${any(
    'le|leia|ler|ver|diz|diga|fala|mostra',
    'qual (?:e|eh)|o que (?:diz|tem|fala)(?: n)?',
  )}(?: pra mim)? ${WHICH}`,
);
const TAKES = whole(
  `${any(
    'tir[ae]r?|apag(?:a|ar|ue)|remov(?:e|er|a)|exclu(?:i|ir|a)',
    'delet(?:a|ar|e)|cort(?:a|ar|e)|elimin(?:a|ar|e)',
  )} ${WHICH}`,
);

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
const SWAPS = whole(
  [
    '(?:troc|substitu|mud|alter)[a-z]* ',
    '(?:a palavra |o texto |o nome |a frase |onde (?:esta|ta|tem|diz) )?',
    // "Pra" is also of what is moved: with it, the words have to be between quotes.
    `(.+?) ${any('por', `(?<=["”'’] )(?:para|pra)`)} (.+?)`,
  ].join(''),
);
const QUOTED = /["“”'‘’]/u;
function swapIn(said: Said, lines: readonly Line[]): DocumentOrder | null {
  const [before, after] = groupsOf(said, SWAPS) ?? [];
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
  return { do: 'edit', edits, line: `Troquei “${wanted}” por “${next}”${where}.` };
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
function ofQuestion({ plain }: Said, lines: readonly Line[]): DocumentOrder | null {
  const read = READS.exec(plain);
  const taken = TAKES.exec(plain);
  const words = read ?? taken;
  if (!words) return null;
  const all = questionsOf(lines);
  const one = questionIn((words[1] ?? words[2])!, all);
  if (!one) return null;
  if (read) {
    const text = one.lines
      .map(([, line, mark]) => [mark, line.trim()].filter(Boolean).join(' '))
      .filter((line) => !/^[_.\s-]+$/u.test(line))
      .join('\n');
    return { do: 'tell', line: text.length > TOLD ? `${text.slice(0, TOLD)}…` : text };
  }
  const after = all.slice(all.indexOf(one) + 1);
  // Only when they go on from it: in a second list they begin again.
  const isInOrder = after.every(({ number }, index) => number === one.number + index + 1);
  // Where Word puts the numbers, it puts them right too.
  const typed = after.filter(({ lines: [first] }) => !first![2]);
  const others = (isInOrder ? typed : []).map(({ number, lines }) => {
    const [at, text] = lines[0]!;
    const next = (was: string) =>
      String(number - 1).padStart(was.startsWith('0') ? was.length : 1, '0');
    return { at, text: text.replace(/\d{1,2}/u, next), after: false };
  });
  return {
    do: 'edit',
    edits: [...one.lines.map(([at]) => ({ at, text: null, after: false })), ...others],
    line: `Tirei a questão ${one.number}${others.length ? ' e acertei o número das outras' : ''}.`,
  };
}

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
  return (
    ofQuestion(trimmed, lines) ??
    dateIn(trimmed, lines, thisYear) ??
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
/** Whether it may be of what is written in the document that is open. */
export const mayBeOfDocument = (text: string) => OF_DOCUMENT.test(plainV1(text));
