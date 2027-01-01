import type { ActionV1 } from '../../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import { isoOf, SCHOOL } from '../../school';
import { subjectName } from '../../subjects';
import { ALL, type Known } from '../answers';
import { capital, nameOf } from '../measures';
import { hear } from '../hearing';
import { setOf, TERM, termOf } from '../question-text';
import { fluent } from '../speech';
import { classIn, listIn } from '../understand';
import { asWords } from '../wordings';
import { lacksIn, type Draft } from './draft';

/*
 * A new activity as it is asked for, "cria uma atividade chamada Mapa do relevo valendo 5 pontos pra sexta", and
 * what changes in the one that waits on the page, "não, é dia 15". Each piece is taken out of the request, and
 * what is left has to be known: with any other word it may be something else, and Claude reads it.
 */
type Action = ActionV1<'activity'> | ActionV1<'say'>;
const either = (words: string) => words.trim().split(/\s+/u).join('|');
const whole = (some: string) => new RegExp(String.raw`(?<![a-z\d])(?:${some})(?![a-z\d])`, 'gu');

/** In the place of what was taken. */
const BAR = '|';
/** A request whose pieces are taken one by one, each with as many signs left in its place: a name is then as it was
 * written. */
function sentence(said: string) {
  let text = said;
  return {
    get text() {
      return text;
    },
    get plain() {
      return plainV1(text);
    },
    /** Everything that is so, in its place. */
    take(words: RegExp, isIt: (found: RegExpExecArray) => boolean = () => true) {
      const found = [...plainV1(text).matchAll(words)].filter(isIt);
      for (const { index, 0: piece } of found) this.cut(index, index + piece.length);
      return found;
    },
    cut(from: number, to: number) {
      text = text.slice(0, from) + BAR.padEnd(to - from) + text.slice(to);
    },
  };
}
type Sentence = ReturnType<typeof sentence>;

/** What may come right after a number of points, or a day of the week: "4 pontos cardeais" and "segunda guerra" are
 * part of a name. */
const GOES_ON = String.raw`(?=[\s,.;:!?|]*(?:$|\||(?:${either(
  `e que para pra pro no na nos nas do dia com chamada chamado chama se ela ele o a hoje amanha ontem depois por obrigado
  obrigada ta ok mas ai viu ja ate agora tambem sobre nao robo cada ao valendo vale vai entao so mesmo`,
)})(?![a-z\d])))`;
const NUMBER = String.raw`(\d{1,3}(?:[.,]\d{1,2})?)(?![\d.,/]*\d)(?! ?%| por cento)`;
const POINTS = '(?:pontos?|pts?|pontinhos?)';
const WORTH = [
  whole(
    String.raw`(?:valer|vale|valera|valendo|valha|valeria)(?: (?:so|apenas|ate|no maximo|um total de|uns|de 0 a))* ${NUMBER}(?: ${POINTS})?`,
  ),
  whole(
    String.raw`(?:valor|peso|pontuacao)(?: (?:maxim[oa]|total|dela|dele|da atividade|e|de|para|pra|por|vai ser|sera|fica|seria))* ${NUMBER}(?: ${POINTS})?(?! de [a-z])`,
  ),
  whole(String.raw`(?:de 0 a )?${NUMBER} ?${POINTS}${GOES_ON}`),
];
/** "Aumenta 2 pontos" says how many more, and not how many. */
const MORE =
  /\b(?:(?:aument(?:a|ar|e)|diminu(?:i|ir|a)|tir(?:a|ar|e)|sob(?:e|em)|subir|suba|a?baix(?:a|ar|e)|desc(?:e|er|a)|acrescent(?:a|ar|e)|som(?:a|ar|e))(?! (?:[oa] (?:valor|pontuacao|nota) )?(?:para|pra|por)\b)|mais|menos|metade|dobro)\b/u;
/** With halves in digits: "2 e meio", "um ponto e meio", "meio ponto". */
const inHalves = (text: string) =>
  text
    .replace(/(\d) v[ií]rgula (?=\d)/giu, '$1,')
    .replace(/(?<!\p{L})um(?= ponto)/giu, '1')
    .replace(/(\d+) e meio(?!\p{L})/giu, '$1,5')
    .replace(/(\d+)( pontos?) e meio(?!\p{L})/giu, '$1,5$2')
    .replace(/(?<!\p{L})meio(?= ponto)/giu, '0,5');
/** What it is worth; null when that is said in two ways. */
function worthIn(text: Sentence): number | null | undefined {
  const said = WORTH.flatMap((words) => text.take(words)).map(([, points]) =>
    Number(points!.replace(',', '.')),
  );
  const [worth, ...others] = new Set(said);
  if (worth === undefined) return undefined;
  return others.length ? null : worth;
}

const MONTHS = setOf(
  'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro',
);
const MONTH = [...MONTHS].join('|');
const WEEKDAYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const FIRST = String.raw`(\d{1,2}|primeiro)[ºo°]?`;
const dayNumber = (said: string) => (said === 'primeiro' ? 1 : Number(said));
/** So many days from today. */
const after = (days: number) => {
  const { date } = SCHOOL.today;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
};
/** A day of the year of the school; null when there is none. Before the first month is the last one of the year before. */
function dayIn(day: number, month: number, year = SCHOOL.year): Date | null {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === SCHOOL.year && date.getDate() === day ? date : null;
}
const IS_PAST = /\b(?:foi|passad[oa])\b/u;
const IS_COMING =
  /\b(?:vai ser|sera|entreg\w+|(?:para|pra|pro|ate)(?: o| a| entregar| entrega)* dia)\b/u;
/** "Dia 15": of this month or, by what is said around it or by what is nearer, of the one beside it. */
function nearDay(day: number, said: string): Date | null {
  const { date } = SCHOOL.today;
  const all = [0, 1, 2].flatMap(
    (month) => dayIn(day, date.getMonth() + month, date.getFullYear()) ?? [],
  );
  const away = (one: Date) => one.getTime() - date.getTime();
  const isPossible = (one: Date) => {
    if (IS_PAST.test(said)) return away(one) <= 0;
    return !IS_COMING.test(said) || away(one) >= 0;
  };
  // Of two as near, the one to come.
  const near = all.sort(
    (one, other) => Math.abs(away(one)) - Math.abs(away(other)) || away(other) - away(one),
  );
  return near.find(isPossible) ?? null;
}
const NEAR: Readonly<Record<string, number>> = {
  'depois de amanha': 2,
  amanha: 1,
  hoje: 0,
  ontem: -1,
  anteontem: -2,
};
/** The one to come, "sexta da semana que vem" or the last one. */
function weekDay(name: string, which = ''): Date {
  const { weekday } = SCHOOL.today;
  const day = WEEKDAYS.indexOf(name);
  const ahead = (day - weekday + 7) % 7 || 7;
  if (which.includes('passada')) return after(ahead - 7 || -7);
  // The next week begins on its Monday.
  return after(which.includes('semana') ? ((day + 6) % 7) - ((weekday + 6) % 7) + 7 : ahead);
}
type DayRead = (found: RegExpExecArray, said: string) => Date | null;
/** The ways to say a day, the longest first. */
const DAYS: readonly (readonly [RegExp, DayRead])[] = [
  [
    whole(String.raw`(?:dia )?(\d{1,2})/(\d{1,2})(?:/(\d{4}|\d{2}))?`),
    ([, day, month, year]) =>
      dayIn(Number(day), Number(month), year ? Number(year.padStart(4, '20')) : undefined),
  ],
  [
    whole(String.raw`(?:dia )?${FIRST} de (${MONTH})(?: d[eo] (\d{4}))?`),
    ([, day, month, year]) =>
      dayIn(dayNumber(day!), [...MONTHS].indexOf(month!) + 1, year ? Number(year) : undefined),
  ],
  [
    whole(String.raw`dia ${FIRST} (?:d[eo]|n[eo])(?:ste| proximo)? mes( que vem)?`),
    ([said, day, next]) =>
      dayIn(
        dayNumber(day!),
        SCHOOL.today.date.getMonth() + 1 + Number(next !== undefined || said.includes('proximo')),
        SCHOOL.today.date.getFullYear(),
      ),
  ],
  [
    whole(String.raw`dia ${FIRST}(?! (?:d[oe] )?(?:mes|\d))`),
    ([, day], said) => nearDay(dayNumber(day!), said),
  ],
  [whole(Object.keys(NEAR).join('|')), ([day]) => after(NEAR[day]!)],
  [
    whole(
      String.raw`(?:proxim[ao] )?(${WEEKDAYS.join('|')})(?:[ -]feira)?( (?:que vem|passada|d[ae] (?:outra|proxima) semana|da semana que vem))?${GOES_ON}`,
    ),
    ([, day, which]) => weekDay(day!, which),
  ],
];
/** "De 10 a 15 de março", "do dia 10 ao 15": each of them as a day. */
const inDays = (text: string) =>
  text
    .replace(
      new RegExp(
        String.raw`(?<!\p{L})(?:d[eo]s?|entre(?: os)?)(?: dias?)? (\d{1,2}) (?:a|ao|at[eé]|at[eé] o|e)(?: dia)? (\d{1,2})(?= de (${MONTH.replace('marco', 'mar[cç]o')}))`,
        'giu',
      ),
      'dia $1 de $3 até dia $2',
    )
    .replace(
      /(?<!\p{L})(?:(?:d[eo]s? |n?os |entre (?:os )?)?dias?) (\d{1,2}) (?:a|ao|at[eé]|at[eé] o) (?=\d{1,2}(?!\d))/giu,
      'dia $1 até dia ',
    );
/** Between the two days of a period. */
const UNTIL =
  /^[\s,]*(?:e )?(?:a|ao|ate|ate o|ate a|(?:vai |termina |terminando |acaba |fecha )+(?:em|no|na|ate|ate o|ate a)?)?[\s,]*$/u;
/** The day, or the first and the last; null when a day is none, or nobody here knows which of them it is. */
function daysIn(text: Sentence): { from: string; to: string } | null | undefined {
  const { plain } = text;
  const found = DAYS.flatMap(([words, read]) =>
    text
      .take(words)
      .map((one) => ({ at: one.index, end: one.index + one[0].length, day: read(one, plain) })),
  ).sort((one, other) => one.at - other.at);
  const [first, last, ...more] = found;
  if (!first) return undefined;
  if (more.length || found.some(({ day }) => !day)) return null;
  const from = isoOf(first.day!);
  if (!last) return { from, to: '' };
  const between = plain.slice(first.end, last.at);
  const isPeriod = UNTIL.test(between) && /\S/u.test(between.replace(/\be\b|,/gu, ''));
  const to = isoOf(last.day!);
  return isPeriod && from < to ? { from, to } : null;
}

/** Every class of theirs, or of a year of the school. */
const EVERY = whole(
  '(?:para |pra |em |n?as |pras )*(?:todas (?:as )?(?:minhas )?turmas|(?:as )?minhas turmas|todas elas)',
);
const YEARS = ['sextos', 'setimos', 'oitavos', 'nonos'];
const EVERY_OF = whole(`(?:tod[oa]s )?(?:[np]?r?os |todos os )?(${YEARS.join('|')})(?: anos)?`);
/** As many signs in the place of the subjects of theirs: only the class is then found. */
const withoutSubjects = (text: string) =>
  SCHOOL.classes.reduce((now, { subject }) => {
    const name = plainV1(subjectName(subject));
    const at = plainV1(now).indexOf(name);
    return at < 0 ? now : now.slice(0, at) + '#'.repeat(name.length) + now.slice(at + name.length);
  }, text);
/** The classes it is for, as the page calls them; null when one is not theirs. */
function classesIn(text: Sentence, { group }: Known): string[] | null | undefined {
  if (text.take(EVERY).length) return [ALL];
  const years = text.take(EVERY_OF).map(([, year]) => String(YEARS.indexOf(year!) + 6));
  const said = withoutSubjects(text.text);
  const list = listIn(said);
  const one = list ? null : classIn(said, group);
  const labels = list?.labels ?? (one?.isSaid ? [one.label] : []);
  if (years.length && labels.length) return null;
  if (years.length) {
    const own = SCHOOL.classes.filter(({ label }) => years.includes(label[0]!));
    return own.length ? [...new Set(own.map(({ label }) => label))] : null;
  }
  if (!labels.length) return undefined;
  // What is no longer there, between what is the same on both sides.
  const rest = list?.rest ?? one!.rest;
  let [from, left] = [0, 0];
  while (said[from] === rest[from]) from += 1;
  while (said.at(-1 - left) === rest.at(-1 - left) && left < said.length - from) left += 1;
  text.cut(from, said.length - left);
  const isTheirs = (label: string) => SCHOOL.classes.some((own) => own.label === label);
  return labels.every(isTheirs) ? labels : null;
}

const KIND = either(
  'atividade trabalho trabalhinho tarefa exercicio seminario projeto licao dever pesquisa redacao apresentacao maquete coluna',
);
/** Only a place for grades: it has no name of its own. */
const UNNAMED = new Set(['atividade', 'coluna']);
const CREATES =
  '(?:cri(?:a|ar|e|asse)|adicion(?:a|ar|e)|inclu(?:i|ir|a)|acrescent(?:a|ar|e)|cadastr(?:a|ar|e)|inser(?:e|ir)|insira)';
/** "Lança a atividade" is of its grades, and "abre a atividade" only shows it. */
const PUTS =
  '(?:lanc(?:a|ar|e)|registr(?:a|ar|e)|coloc(?:a|ar)|coloque|bot(?:a|ar|e)|poe|por|ponha|ger(?:a|ar|e))';
const GAP = String.raw`[\s|,]+`;
const LEADS = `(?:(?:${either(
  `robo oi ola opa bom boa dia tarde noite eu quero queria gostaria de preciso voce pode poderia consegue tem como da
  pra para mim por favor gentileza entao agora ai aqui la ja me que vamos vai bora e a o olha hoje no na nos pro em
  tambem preciso`,
)})(?:${GAP}|$))*`;
const ORDER = new RegExp(
  String.raw`^[\s|,]*${LEADS}(?:${CREATES}${GAP}${LEADS}(uma|mais uma|outra|um|mais um|outro|1|a|o)?${GAP}?(?:(?:nov[ao]|outr[ao])${GAP})?|${PUTS}${GAP}${LEADS}(?:uma|mais uma|outra|um|mais um|outro|1)${GAP}(?:nov[ao]${GAP})?|(?:uma )?nov[ao]${GAP}|(?=(?:${KIND})${GAP}nov[ao](?![a-z])))(${KIND})(?![a-z])(?:${GAP}nov[ao](?![a-z]))?`,
  'u',
);

/** Before a name, and nothing else. "O nome dos melhores" and "chama a professora" are not. */
const CALLED = whole(
  [
    String.raw`(?:o |com o |com |de |cujo )*(?:nome|titulo)(?: (?:dela|dele|da atividade|do trabalho|da tarefa|desse trabalho|dessa atividade|disso))?(?: (?:e|eh|vai ser|sera|fica|seria|como|de|para|pra|por|pode ser))+`,
    'com (?:o )?(?:nome|titulo)',
    String.raw`(?:que |vai |pode )*se cham(?:a|ar|e)(?: de)?|chamad[ao]|(?:vai |pode )?cham(?:a|ar|e)(?:-se)?(?! [ao]s? )(?: (?:de|como))*|intitulad[ao]|nomead[ao]`,
  ].join('|'),
);
/** Where a name ends. */
const END = /[|;\n]|[,:](?!\d)|[.!?](?=\s|$)/u;
/** What is only between one piece and the next, or is said to the robot. */
const LINKS = setOf(
  `e eh que ela ele vai ser sera fica com para pra pro de do da no na nos nas em a o as os mas essa esse isso foi uma um ai
  ta ok viu beleza certo entao por favor gentileza obrigado obrigada robo mim agora la aqui ja tambem so mesmo`,
);
const wordsOf = (text: string) => text.match(/\S+/gu) ?? [];
const plainWord = (word: string) => plainV1(word).replace(/[^a-z\d]/gu, '');
const AFTER = setOf('entregar entrega marcada marcado data prazo valor');
/** Without what only joins it to what comes next. Before it nothing is taken but what the teacher answers with. */
function named(said: string, { isAnswer = false } = {}): string {
  const words = wordsOf(said.replace(/^[\s:,–-]+|[\s:,–-]+$/gu, ''));
  const isLast = (word: string) => LINKS.has(word) || AFTER.has(word);
  while (words.length > 1 && isLast(plainWord(words.at(-1)!))) words.pop();
  const isLead = (word: string) => isAnswer && ANSWERS.has(plainWord(word));
  while (words.length > 1 && isLead(words[0]!)) words.shift();
  return words.join(' ');
}
const ANSWERS = setOf(
  'e eh ah hum bom entao vai pode ser seria coloca bota poe chama nome o de com ai sei acho que',
);
/** With one of these it is no name, but something else that was said. */
const NO_NAME = asWords(
  String.raw`nao|alias|digo|desculpa|(?:cri|mud|troc|coloc|bot|corrig|apag|grav|salv)(?:a|ar|e|ei|ou)|quero|queria|preciso|val(?:e|er|endo|or)|pontos?|dias? \d+|quem|qual|quais|eu|voce|eles|elas|gente|vou|vao|coisa|caso|(?:so|quando|se) (?:se )?(?:der|puder|chover)|porque|prova|simulado|paralela|recuperacao|avaliacao`,
);
const MOST_WORDS = 8;
const isName = (name: string) =>
  /\p{L}/u.test(name) &&
  // "A chamada da sala 6" is no name.
  !/^[dn][aeo]s?\s/iu.test(name) &&
  name.length <= 80 &&
  wordsOf(name).length <= MOST_WORDS &&
  !LINKS.has(plainWord(name)) &&
  !NO_NAME.test(plainV1(name));
/** As the teacher wrote it: "Os três porquinhos", and not "Os 3 porquinhos". */
function asWritten(name: string, request: string): string {
  if (!/\d/u.test(name) || request.includes(name)) return name;
  const words = wordsOf(request.normalize('NFC'));
  for (let size = wordsOf(name).length; size <= wordsOf(name).length + 3; size += 1)
    for (let at = 0; at + size <= words.length; at += 1) {
      const piece = words.slice(at, at + size).join(' ');
      if (inDigitsV1(piece) === name) return piece;
    }
  return name;
}
/** "“Mapa do relevo”", said as it is. */
const QUOTED = /["“”]([^"“”|]{1,80})["“”]/u;
/** The name from a place on, until the next piece; nothing when it is none. */
function nameFrom(text: Sentence, from: number): string | null {
  const rest = text.text.slice(from);
  const end = END.exec(rest)?.index ?? rest.length;
  const name = named(rest.slice(0, end));
  if (!isName(name)) return null;
  text.cut(from, from + end);
  return name;
}
/** The name after "o nome é", "chamada"; nothing when it is not said so, and null when nobody here knows it. */
function calledIn(text: Sentence): string | null | undefined {
  const [called] = text.plain.matchAll(CALLED);
  if (!called) return undefined;
  const end = called.index + called[0].length;
  const name = nameFrom(text, end);
  text.cut(called.index, end);
  return name;
}
/** "De leitura", "sobre frações", "em grupo", "para casa": what an activity is of. */
const IS_OF = /^(?:(?:de|do|da|dos|das|sobre|em|com) |(?:para|pra) casa\b)/u;
/** Of these it is not said what it is called. */
const NO_KIND = asWords(
  'semana|mes|ano|turma|aula|bimestre|trimestre|hora|gente|alunos?|todos|todas|minhas?|meus?|ess[ae]|noss[ao]|eles|elas|nota|valor|classe|sala',
);
/** What it is called, when no word says that it is its name: a seminar is one; null when nobody here knows. */
function unsaid(text: Sentence, from: number, isThat: boolean, kind: string): string | null {
  const own = UNNAMED.has(plainV1(kind)) ? '' : capital(kind);
  const rest = text.text.slice(from);
  const [gap = ''] = /^\s*/u.exec(rest) ?? [];
  const after = plainV1(rest).slice(gap.length);
  if (/^[:,]\s*[\p{L}\d]/u.test(after) || (isThat && /^[a-z]/u.test(after) && !IS_OF.test(after))) {
    const begin = from + gap.length + (/^[:,]\s*/u.exec(after)?.[0].length ?? 0);
    const isLink = LINKS.has(plainWord(wordsOf(text.text.slice(begin))[0] ?? ''));
    return isLink ? own : nameFrom(text, begin);
  }
  if (!IS_OF.test(after)) return own;
  const end = END.exec(rest)?.index ?? rest.length;
  const what = named(rest.slice(0, end));
  const words = wordsOf(withoutSubjects(what)).map((word) => (word.includes('#') ? '' : word));
  // "De ciências", of who teaches it, and "de" alone.
  if (words.every((word) => !word || LINKS.has(plainWord(word)))) return own;
  if (NO_KIND.test(plainV1(what)) || !isName(what.replace(/^\S+\s/u, ''))) return null;
  text.cut(from, from + end);
  return `${capital(kind)} ${what}`;
}

/** What may be left of a request for a new one, and of one that changes what waits. */
const AROUND = setOf(
  `${[...LINKS].join(' ')} nome titulo data prazo entrega entregar marcada marcado valor turma turmas alunos pessoal galera
  turminha todo toda eles elas inteira bom boa dia tarde noite oi ola quero queria preciso pode poderia voce eu me nova novo
  desta dessa nessa nesta minha deles chamada chamado chama valendo deixa marca total cada ate ao entre dias inicio fim comeca comecando termina terminando`,
);
const CHANGES = setOf(
  `nao sao muda mude mudar troca troque trocar altera altere alterar corrige corrija corrigir coloca coloque colocar bota bote
  botar poe ponha deixa deixe deixar passa passe passar ajusta ajuste arruma arrume marca marque adia adie adianta
  adiante aumenta aumente diminui diminua sobe desce baixa abaixa errei errado desculpa opa ops alias verdade quer dizer
  digo sim era seria pontuacao peso vale valer somente apenas cartao atividade trabalho falei disse ficou`,
);
/** Whether nothing else was said. Of the subject, that it is theirs. */
const isAll = (text: Sentence, ...known: readonly ReadonlySet<string>[]) =>
  wordsOf(withoutSubjects(text.text).replace(/#+/gu, ' ')).every((word) => {
    const plain = plainWord(word);
    return !plain || known.some((words) => words.has(plain));
  });

/** What was said of each thing; null when one of them is not clear. */
type Said = Omit<ActionV1<'activity'>, 'do'>;
function piecesIn(text: Sentence, known: Known): Said | null {
  const classes = classesIn(text, known);
  const term = text.take(new RegExp(TERM, 'gu'));
  const days = daysIn(text);
  const max = worthIn(text);
  if (classes === null || days === null || max === null || max === 0 || term.length > 1)
    return null;
  const [, number, word] = term[0] ?? [];
  return {
    classes: classes ?? [],
    when: term.length ? (String(termOf(number, word)) as Said['when']) : '',
    name: '',
    max: max ?? 0,
    from: days?.from ?? '',
    to: days?.to ?? '',
  };
}
const say = (line: string): Action => ({ do: 'say', line });
const isOf = (said: Said) =>
  [said.name, said.max, said.from, said.when, said.classes.length].some(Boolean);

/** The request made ready to be read, and the name in quotes, which is as it is. */
function readied(request: string) {
  const said = fluent(request)
    .replace(/\s*\n\s*/gu, '; ')
    .replace(/\s+/gu, ' ');
  const text = sentence(inDays(inHalves(said)));
  const quoted = QUOTED.exec(text.text);
  if (quoted) text.cut(quoted.index, quoted.index + quoted[0].length);
  return { text, quoted: quoted?.[1]!.trim() ?? '' };
}
/** "Cria uma atividade nova, o nome dela é Mapa do relevo, vale 5"; null when it is something else, or not all of it
 * is understood. */
function created(request: string, known: Known, now: Draft | null): Action | null {
  const { text, quoted } = readied(request);
  const said = piecesIn(text, known);
  const order = said && ORDER.exec(text.plain);
  if (!order) return null;
  const [all, article = '', found = ''] = order;
  const at = all.lastIndexOf(found);
  const kind = text.text.slice(at, at + found.length);
  const own = quoted || calledIn(text);
  const name = own === undefined ? unsaid(text, all.length, /^[ao]$/u.test(article), kind) : own;
  text.cut(0, all.length);
  if (name === null || !isAll(text, AROUND)) return null;
  const written = asWritten(name, request);
  // The one that waits is not lost for another.
  if (now?.name && written && plainV1(written) !== plainV1(now.name))
    return say(`Antes, grave ou cancele a atividade “${now.name}”.`);
  return { do: 'activity', ...said, name: written };
}

/** "Também no 7B", "e no 7B", and not "é no 7B". */
const ADDS = /(?<!\p{L})(?:tamb[eé]m|mais)(?!\p{L})|^[\s,]*e\s/iu;
const TAKES_OUT = /\b(?:tira|tire|tirar|remove|remova|menos|sem|exclui|exclua)\b/u;
/** "3", "muda pra 3", "15" for who was asked the day: what a number alone is of. */
function bareNumber(text: Sentence, now: Draft): Partial<Said> | null {
  const numbers = text.take(whole(NUMBER));
  const [number, ...more] = numbers.map(([, digits]) => Number(digits!.replace(',', '.')));
  if (number === undefined) return {};
  const lacks = new Set(lacksIn(now));
  const { plain } = text;
  const isOfDay =
    /\b(?:data|dia|prazo)\b/u.test(plain) || (lacks.has('day') && !lacks.has('worth'));
  const isChange = wordsOf(plain).some((word) =>
    /^(?:mud|troc|coloc|bot|poe|deix|aument|dimin)/u.test(word),
  );
  if (more.length || !number) return null;
  if (isOfDay) {
    const day = nearDay(number, plain);
    return day && { from: isoOf(day) };
  }
  return lacks.has('worth') || isChange ? { max: number } : null;
}
/** The classes there will be, when some are said: these, these too or all but these. */
function classesAfter(said: readonly string[], request: string, now: Draft): string[] {
  if (!said.length || said.includes(ALL)) return [...said];
  const own = now.classes.flatMap((id) => SCHOOL.classes.find((one) => one.id === id) ?? []);
  if (TAKES_OUT.test(plainV1(request)))
    return own.filter(({ label }) => !said.includes(label)).map(nameOf);
  return ADDS.test(request) ? [...new Set([...own.map(nameOf), ...said])] : [...said];
}
/** "Não, é dia 15", of what is there already, says that it is not. */
const isSame = (said: Said, now: Draft) =>
  (!said.max || now.worth === String(said.max).replace('.', ',')) &&
  (!said.from || (now.from === said.from && (now.to ?? '') === said.to)) &&
  (!said.name || plainV1(said.name) === plainV1(now.name)) &&
  !said.classes.length &&
  !said.when;
export const WHAT = 'O que eu mudo? Diga o nome, o valor, o dia ou a turma.';
const ASKS = asWords(
  'quem|qual|quais|quant[oa]s?|quando|onde|como|cade|por que|porque|(?:de )?que (?:turma|dia|hora|sala)',
);
/** What changes in the one that waits. */
function changed(request: string, known: Known, now: Draft): Action | null {
  const { text, quoted } = readied(request);
  const { plain } = text;
  const pieces = ASKS.test(plain) ? null : piecesIn(text, known);
  const called = quoted || calledIn(text);
  const name = called === undefined ? '' : called;
  if (!pieces || name === null) return null;
  const number = bareNumber(text, now);
  if (MORE.test(plain) && (pieces.max || number?.max)) return null;
  const classes = classesAfter(pieces.classes, request, now);
  const isNobody = pieces.classes.length > 0 && !classes.length;
  const takes = TAKES_OUT.test(plain)
    ? setOf('tira tire tirar remove remova menos exclui exclua sem')
    : AROUND;
  if (!number || isNobody || !isAll(text, AROUND, CHANGES, takes)) return null;
  const said: Said = { ...pieces, ...number, classes, name: asWritten(name, request) };
  if (!isOf(said)) return null;
  return /\bnao\b/u.test(plain) && isSame(said, now) ? say(WHAT) : { do: 'activity', ...said };
}
/** What begins with one of these is asked, or is for the robot to do. */
const NO_ANSWER =
  /^(?:quem|qual|quais|quant[oa]s?|quando|onde|como|por ?que|porque|cade|sera|o que|que|abr|mostr|volt|ver\b|vej|lanc|reserv|apag|desfa|grav|salv|cancel|me \w|fal|diz|diga|tir|oi|ola|obrigad|valeu|brigad|legal$|show|nao\b|sim\b)/u;
/** What is asked of the school, or said to the class, has these, and seldom does a name. */
const OF_SCHOOL = asWords(
  'notas?|medias?|faltas?|falt(?:ou|aram)|faltos[oa]s?|aulas?|salas?|turmas?|projetor|reservas?|agenda|alun[oa]s?|trimestre|tri|ta|tem|vai|vamos|anot[a-z]+|marc(?:a|ar)|registr(?:a|ar)|(?:a|re)prov[a-z]+|todo mundo|del[ea]s?',
);
/** Whoever only answers says little. */
const FEW_WORDS = 6;
/** "Mapa do relevo", "Mapa do relevo, 5 pontos, dia 15": the name alone, when that is what the robot asked. It is none
 * when the page understands it as something else, or somebody is named in it. */
function answered(request: string, known: Known, now: Draft): Action | null {
  if (!lacksIn(now).includes('name') || request.includes('?')) return null;
  const { alone, heard } = hear([request], 'typed', known, { last: null });
  if (alone.isRead || heard.said.masked.includes('{')) return null;
  const { text } = readied(request);
  const said = piecesIn(text, known);
  if (!said) return null;
  const from = /[^\s|,]/u.exec(text.text)?.index;
  if (from === undefined || NO_ANSWER.test(text.plain.slice(from))) return null;
  const end = END.exec(text.text.slice(from))?.index ?? text.text.length - from;
  const name = named(text.text.slice(from, from + end), { isAnswer: true });
  text.cut(from, from + end);
  const isShort = wordsOf(name).length <= FEW_WORDS && !OF_SCHOOL.test(plainV1(name));
  if (!isShort || !isName(name) || /\d+[.,]?\d*$/u.test(name) || !isAll(text, AROUND)) return null;
  return { do: 'activity', ...said, name: asWritten(name, request) };
}
/** What a request makes of a new activity, from each way it may have been heard: the action for the page to do, or null
 * when it is something else, or nobody here is sure. */
export function workIn(texts: readonly string[], known: Known, now: Draft | null): Action | null {
  for (const text of texts) {
    const found = created(text, known, now) ?? (now && changed(text, known, now));
    if (found) return found;
  }
  // Only as it was first heard: any words would be a name.
  return now && answered(texts[0]!, known, now);
}

const SAVE =
  /^(?:(?:sim|ok|isso|certo|esta|ta|tudo|agora|entao|pode|quero) )*(?:sim|ok|certo|isso|isso mesmo|pode|confirm(?:a|ar|o|ado)|(?:grav|salv|cri)(?:a|ar|e|ou|ei))(?: (?:tudo|ela|isso|assim|ai|agora|(?:a|essa) atividade|por favor|robo))*$/u;
const DROP =
  /^(?:(?:nao|pode|quero|entao|agora|melhor) )*(?:cancel(?:a|ar|e)|descart(?:a|ar|e)|esquec(?:e|a|er)|desist(?:o|i|ir)|fech(?:a|ar|e)|apag(?:a|ar|ue)|exclu(?:i|ir|a)|deixa(?: isso)? (?:pra|para) la|nao quero(?: mais)?)(?: (?:tudo|isso|ela|mais|(?:a|essa) atividade|o cartao|por favor|robo))*$/u;
const NOT_SO =
  /^(?:nao|negativo|errado|ta errado|esta errado|nao e isso|nao esta certo|nao ta certo)$/u;
/** A whole answer to whether it may go: to save it, to give it up or that something in it is wrong. Null when it is
 * anything else. */
export function replyIn(wanted: string): 'save' | 'drop' | 'wrong' | null {
  if (DROP.test(wanted)) return 'drop';
  if (NOT_SO.test(wanted)) return 'wrong';
  return SAVE.test(wanted) ? 'save' : null;
}
