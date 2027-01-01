import type { ActionV1 } from '../../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { isoOf, SCHOOL } from '../../school';
import { ALL, type Known } from '../answers';
import { hear } from '../hearing';
import { nameOf } from '../measures';
import { fluent } from '../speech';
import { asWords, setOf } from '../wordings';
import { daysOffIn, lacksIn, NO_NAME, NOTHING_SAID, weekendsIn, type Draft } from './draft';
import { asWritten, calledIn, leftIn, LINKS, ofIn, plainWord, wordsOf } from './names';
import {
  either,
  inDays,
  inHalves,
  MORE,
  nearDay,
  NUMBER,
  piecesIn,
  sentence,
  whole,
  withoutSubjects,
  type Said,
  type Sentence,
} from './pieces';
import { corrected, respelt } from './spelling';

/*
 * A new activity as it is asked for, "cria uma atividade chamada Mapa do relevo valendo 5 pontos pra sexta", and
 * what changes in the one that waits on the page, "não, é dia 15". Each piece is taken out of the request, and
 * what is left has to be known: with any other word it may be something else, and Claude reads it.
 */
type Action = ActionV1<'activity'> | ActionV1<'say'>;
const say = (line: string): Action => ({ do: 'say', line });

const KIND = either(
  `atividade atv trabalho trabalhinho tarefa exercicio seminario projeto licao dever pesquisa redacao apresentacao
  maquete coluna`,
);
const CREATES =
  '(?:cri(?:a|ar|e|asse)|adicion(?:a|ar|e)|add|inclu(?:i|ir|a)|acrescent(?:a|ar|e)|cadastr(?:a|ar|e)|inser(?:e|ir)|insira)';
/** "Lança a atividade" is of its grades, and "abre a atividade" only shows it. */
const PUTS =
  '(?:lanc(?:a|ar|e)|registr(?:a|ar|e)|coloc(?:a|ar)|coloque|bot(?:a|ar|e)|poe|por|ponha)';
/** "Faz uma atividade" may be to write it, and "marca uma atividade" to remember it. */
const MAKES =
  '(?:faz|faca|fazer|ger(?:a|ar|e)|marc(?:a|ar)|marque|anot(?:a|ar|e)|pass(?:a|ar|e)|abr(?:e|ir|a))';
const GAP = String.raw`[\s|,:]+`;
const LEAD = `robo oi ola opa bom boa dia tarde noite eu quero queria gostaria de preciso voce pode poderia consegue tem como da
  pra para mim por favor gentileza entao agora ai aqui la ja me que vamos vai bora e olha no na nos em tambem pro`;
const leads = (words: string) => `(?:(?:${either(words)})(?:${GAP}|$))*`;
const LEADS = leads(`${LEAD} a o`);
const ONE = `(?:uma|mais uma|outra|um|mais um|outro|1)${GAP}`;
const NEW = `(?:nov[ao]${GAP})?`;
const WHAT_KIND = `(?<kind>${KIND})(?![a-z])(?:${GAP}nov[ao](?![a-z]))?`;
const order = (ways: string) => new RegExp(String.raw`^[\s|,]*${ways}`, 'u');
/** How a new one is asked for. Where it may be something else, `isWorth` says that it is only so with its points said. */
const ORDERS: readonly { words: RegExp; isWorth?: boolean }[] = [
  {
    words: order(
      `${LEADS}${CREATES}${GAP}${LEADS}(?:${ONE}|(?<that>[ao])${GAP})?${NEW}${WHAT_KIND}`,
    ),
  },
  { words: order(`${LEADS}${PUTS}${GAP}${LEADS}${ONE}${NEW}${WHAT_KIND}`) },
  { words: order(`${LEADS}(?:${MAKES}${GAP}${LEADS})?(?:uma${GAP})?nov[ao]${GAP}${WHAT_KIND}`) },
  {
    words: order(
      `${LEADS}(?:${MAKES}${GAP}${LEADS})?(?:uma${GAP})?(?<kind>${KIND})${GAP}nov[ao](?![a-z])`,
    ),
  },
  {
    words: order(`${leads(LEAD)}(?:${MAKES}${GAP}${LEADS}${ONE})?(?:uma${GAP})?${NEW}${WHAT_KIND}`),
    isWorth: true,
  },
  {
    words: order(
      `${LEADS}(?:${CREATES}${GAP}${LEADS}(?:[oa]${GAP}|${ONE})?|${PUTS}${GAP}${LEADS}${ONE})${NEW}`,
    ),
    isWorth: true,
  },
];

/** What may be left of a request for a new one, and of one that changes what waits. */
const AROUND = setOf(
  `${[...LINKS].join(' ')} nome titulo data prazo final periodo entrega entregar entregue marcada marcado valor turma turmas
  alunos pessoal galera turminha todo toda eles elas inteira bom boa dia tarde noite oi ola quero queria preciso pode poderia
  voce eu me nova novo desta dessa nessa nesta minha deles valendo deixa marca total cada ate ao entre dias inicio fim comeca
  comecando termina terminando proxima proximo`,
);
const CHANGES = setOf(
  `nao sao muda mude mudar troca troque trocar altera altere alterar corrige corrija corrigir coloca coloque colocar bota bote
  botar poe ponha deixa deixe deixar passa passe passar ajusta ajuste arruma arrume marca marque adia adie adianta
  adiante aumenta aumente diminui diminua sobe desce baixa abaixa errei errado desculpa opa ops alias verdade quer dizer
  digo sim era seria pontuacao peso vale valer somente apenas cartao atividade trabalho falei disse ficou
  inclui inclua adiciona adicione acrescenta acrescente faz faca antecipa antecipe esqueci falar tudo renomeia renomeie`,
);
/** Whether nothing else was said. Of the subject, that it is theirs. */
const isAll = (text: Sentence, ...known: readonly ReadonlySet<string>[]) =>
  wordsOf(withoutSubjects(text.text).replace(/#+/gu, ' ')).every((word) => {
    const plain = plainWord(word);
    return !plain || known.some((words) => words.has(plain));
  });

const ASKS = asWords(
  'quem|qual|quais|quant[oa]s?|quando|onde|como|cade|por que|porque|(?:de )?que (?:turma|dia|hora|sala)',
);
const isOf = (said: Said) =>
  [said.name, said.max, said.from, said.when, said.classes.length].some(Boolean);
/** "“Mapa do relevo”", said as it is. */
const QUOTED = /["“”]([^"“”|]{1,80})["“”]/u;
/** The request made ready to be read, and the name in quotes, which is as it is. */
function readied(request: string) {
  const spelt = respelt(request);
  const said = fluent(spelt.text)
    .replaceAll('\n', ' ; ')
    .replaceAll(/\s+/gu, ' ')
    .replaceAll(' / ', ' ; ')
    .replace(/(?<!\p{L})(nome|valor|dia|data|vale|turma|prazo):/giu, '$1');
  const text = sentence(inDays(inHalves(said)));
  const quoted = QUOTED.exec(text.text);
  if (quoted) text.cut(quoted.index, quoted.index + quoted[0].length);
  return { text, quoted: quoted?.[1]!.trim() ?? '', spelt: fluent(spelt.word) };
}
/** What a new one is called, in what comes after its order: as it is said, as what it is of or, when something else of it
 * was `isTold`, as all that is left. Null when nobody here knows. */
function nameIn(text: Sentence, known: Known, { from, kind, isTold }: Order): string | null {
  const called = calledIn(text);
  if (called !== undefined) return called;
  const of = ofIn(text, from, kind);
  if (of !== undefined) return of;
  return isTold || isAll(text, AROUND) ? leftIn(text, known, AROUND, kind) : null;
}
/** Where the order of a new one ends, what it is, and whether more was said of it. */
type Order = { from: number; kind: string; isTold: boolean };
/** The order is taken out of the request; null when there is none. */
function orderIn(text: Sentence, said: Said): Order | null {
  const { plain } = text;
  const isIt = ({ words, isWorth }: (typeof ORDERS)[number]) =>
    (!isWorth || said.max > 0) && words.test(plain);
  const asked = ORDERS.find(isIt)?.words.exec(plain);
  if (!asked) return null;
  const [all] = asked;
  const { kind = '', that } = asked.groups ?? {};
  const at = all.lastIndexOf(kind);
  const isNext = /^[:,]/u.test(plain.slice(all.trimEnd().length - 1));
  const order = {
    from: all.length,
    kind: text.text.slice(at, at + kind.length),
    isTold: said.max > 0 || said.from !== '' || that !== undefined || isNext,
  };
  text.cut(0, all.length);
  return order;
}
/** "Cria uma atividade nova, o nome dela é Mapa do relevo, vale 5"; null when it is something else, or not all of it
 * is understood. */
function created(request: string, known: Known, now: Draft | null): Action | null {
  const { text, quoted } = readied(request);
  const said = ASKS.test(text.plain) ? null : piecesIn(text, known);
  const asked = said && orderIn(text, said);
  if (!asked) return null;
  const name = quoted || nameIn(text, known, asked);
  // Without what it is, its name has to say it.
  if (name === null || !(asked.kind || name) || !isAll(text, AROUND)) return null;
  const written = asWritten(name, request);
  // The one that waits is not lost for another.
  if (now?.name && written && plainV1(written) !== plainV1(now.name))
    return say(`Antes, grave ou cancele a atividade “${now.name}”.`);
  return { do: 'activity', ...said, name: written };
}

/** "Também no 7B", "e no 7B", and not "é no 7B". */
const ADDS =
  /(?<!\p{L})(?:tamb[eé]m|mais|inclu[ia]|adicion[ae]|acrescent[ae])(?!\p{L})|^[\s,]*e\s/iu;
const OUT = 'tira tire tirar remove remova menos sem exclui exclua';
const TAKES_OUT = asWords(either(OUT));
const OUT_WORDS = setOf(OUT);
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
    /^(?:mud|troc|coloc|bot|poe|deix|aument|dimin|sao$)/u.test(word),
  );
  // "O 7" may be a class whose letter was not heard.
  const isOfSomebody = /(?:^|\s)(?:[dn]?o|pro|ao) \|/u.test(plain) && !/\bvalor\b/u.test(plain);
  if (more.length || !number || isOfSomebody) return null;
  if (isOfDay) {
    const day = nearDay(number, plain, now.from ?? null);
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
/** "Não é cinco, é seis": the last one is it. Without the accent it may be an "e". */
const RIGHTED = /(?<!\p{L})n[ãa]o (?:é|são|vale) [^,]{1,40}?,? (?=(?:é|são|vale) )/iu;
/** "Vai pro 7C" may be to open it. */
const GOES = /^[\s|,]*(?:vai|vamos|ir|abr[a-z]+|volt[a-z]+|quero ir)\b/u;
/** "Não, é C A E D": without saying what it is, a word that was spelt is of the name. */
function speltIn(text: Sentence, word: string, { name }: Draft): string {
  const at = word ? text.text.indexOf(word) : -1;
  if (at < 0) return '';
  text.cut(at, at + word.length);
  return corrected(name, word);
}
/** What is said of the one that waits, with the classes alone as they were said; null when not all of it is understood. */
function saidOf(request: string, known: Known, now: Draft): Said | null {
  const { text, quoted, spelt } = readied(request);
  const { plain } = text;
  const pieces = ASKS.test(plain) ? null : piecesIn(text, known, now.from);
  const called = quoted || calledIn(text);
  const name = called === undefined ? speltIn(text, spelt, now) : called;
  const number = bareNumber(text, now);
  if (!pieces || name === null || !number) return null;
  const said = { ...pieces, ...number, name: asWritten(name, request) };
  if (said.max && MORE.test(plain)) return null;
  return isAll(text, AROUND, CHANGES, OUT_WORDS) ? said : null;
}
const NO_WISH = '(?:nao (?:quero|gostei|queria)|apag(?:a|ar|ue)|tir(?:a|ar|e)|limp(?:a|ar|e))';
/** "Apaga o título", "não quero esse nome", and nothing else. */
const UNNAMES = new RegExp(
  `^(?:(?:nao|ah|hum|entao|pode|voce|robo|por favor) )*${NO_WISH} (?:mais )?(?:(?:d?o|d?ess?e|d?este|d?aquele) )?(?:titulo|nome)(?: (?:ai|dela|da atividade|nao|por favor|robo))*$`,
  'u',
);
/** "Ela vai começar hoje", "eu vou aplicar no 8D também": said in full, it is "começa hoje" and "no 8D também". */
const IN_FULL = [
  [/(?<!\p{L})(?:eu )?vou (?:aplicar|passar|dar|fazer)(?: (?:ela|isso))?(?!\p{L})/iu, ' '],
  [/(?<!\p{L})(?:ela |isso )?vai come[çc]ar(?!\p{L})/iu, 'começa'],
  [/(?<!\p{L})(?:ela |isso )?vai (?:terminar|acabar)(?!\p{L})/iu, 'termina'],
  [/(?<!\p{L})(?:ela |isso )?vai valer(?!\p{L})/iu, 'vale'],
  [/(?<!\p{L})(?:ela |isso )?vai ser(?!\p{L})/iu, 'é'],
] as const;
/** What changes in the one that waits. */
function changed(request: string, known: Known, now: Draft): Action | null {
  const plain = plainV1(fluent(request));
  if (UNNAMES.test(plain.replaceAll(/[^a-z\d]+/gu, ' ').trim()))
    return { do: 'activity', ...NOTHING_SAID, name: NO_NAME };
  const short = IN_FULL.reduce((text, [words, same]) => text.replace(words, same), request);
  const said = saidOf(short.replace(RIGHTED, ''), known, now);
  if (!said) return null;
  const classes = classesAfter(said.classes, request, now);
  const isOnlyOfThem = !isOf({ ...said, classes: [] });
  // Nothing was said of it, or it is taken out of every class there is.
  const isNone = !classes.length && (isOnlyOfThem || said.classes.length > 0);
  if (isNone || (isOnlyOfThem && GOES.test(plain))) return null;
  // "Até o dia 20" is where it ends.
  if (now.from && !said.to && now.from < said.from && /\bate\b/u.test(plain))
    [said.from, said.to] = [now.from, said.from];
  const isNot = /\bnao\b/u.test(plain) && isSame({ ...said, classes }, now);
  return isNot ? say(WHAT) : { do: 'activity', ...said, classes };
}
/** What begins with one of these is asked, or is for the robot to do. */
const NO_ANSWER = new RegExp(
  `^(?:${either(
    `quem qual quais quant[oa]s? quando onde como porque cade sera que abr[a-z]* mostr[a-z]* volt[a-z]* ver vej[a-z]* lanc[a-z]*
    reserv[a-z]* apag[a-z]* desfa[a-z]* grav[a-z]* salv[a-z]* cancel[a-z]* me fal[a-z]* diz diga tir[a-z]* oi ola obrigad[oa]
    valeu brigad[oa] show nao sim`,
  )}|por que|o que)(?![a-z])`,
  'u',
);
/** Whoever only answers says little. */
const FEW_WORDS = 6;
/** "Mapa do relevo", "Mapa do relevo, 5 pontos, dia 15": the name alone, when that is what the robot asked. It is none
 * when the page understands it as something else. */
function answered(request: string, known: Known, now: Draft): Action | null {
  if (!lacksIn(now).includes('name') || request.includes('?')) return null;
  if (hear([request], 'typed', known, { last: null }).alone.isRead) return null;
  const { text } = readied(request);
  const said = piecesIn(text, known);
  const from = /[^\s|,]/u.exec(text.text)?.index;
  if (!said || from === undefined || NO_ANSWER.test(text.plain.slice(from))) return null;
  const name = leftIn(text, known, AROUND);
  // "Redação 10" may be how much it is worth.
  if (!name || wordsOf(name).length > FEW_WORDS || (/\d$/u.test(name) && !said.max)) return null;
  return isAll(text, AROUND) ? { do: 'activity', ...said, name: asWritten(name, request) } : null;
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

const SAVE = new RegExp(
  `^(?:(?:${either(
    'sim ok isso certo esta ta tudo agora entao pode quero claro exato ah bom e pra para mim',
  )}) )*(?:${[
    'sim|ok|certo|correto|isso|isso ai|mesmo|pode|claro|exato|exatamente|perfeito|beleza|positivo|aham|uhum|fechado|com certeza',
    'pode ser|tudo bem|ta bom|ta otimo|sem problema|nao tem problema|confirm(?:a|ar|o|ado)|(?:grav|salv|cri)(?:a|ar|e|ou|ei)',
  ].join(
    '|',
  )})(?: (?:tudo|ela|isso|assim|mesmo|ai|agora|sim|pode|gravar|(?:a|essa) atividade|por favor|robo))*$`,
  'u',
);
const DROP = new RegExp(
  `^(?:(?:nao|pode|quero|entao|agora|melhor) )*(?:${[
    'cancel(?:a|ar|e)|descart(?:a|ar|e)|esquec(?:e|a|er)|desist(?:o|i|ir)|fech(?:a|ar|e)|apag(?:a|ar|ue)|exclu(?:i|ir|a)',
    'deixa(?: isso)? (?:pra|para) la|nao quero(?: mais)?',
  ].join('|')})(?: (?:tudo|isso|ela|mais|(?:a|essa) atividade|o cartao|por favor|robo))*$`,
  'u',
);
const NOT_SO = /^(?:nao|negativo|(?:(?:es)?ta )?errado|nao e isso|nao (?:es)?ta certo)$/u;
const AGREES = asWords('sim|isso|mesmo|pode|certo|exato|claro|letivo');
/** "No feriado mesmo" is a yes; "no feriado", or "é feriado mesmo", may be who only now saw it. */
const MEANS_IT = asWords('sim|isso|pode|gravar?|mesmo (?:no|sem|sendo)|no .*mesmo');
/** "É sábado mesmo", "no feriado mesmo", "isso, dia 13": what is there already, said again. */
function isSaidAgain(text: string, wanted: string, known: Known, now: Draft): boolean {
  if (text.includes('?')) return false;
  const isOff = daysOffIn(now).length > 0 && MEANS_IT.test(wanted);
  const isSaturday = [now.from, now.to].some((day) => day && SCHOOL.saturdays.has(day));
  const names = [
    ...weekendsIn(now).map(({ name }) => plainV1(name)),
    ...(isSaturday && AGREES.test(wanted) ? ['sabado'] : []),
    ...(isOff ? ['feriado', 'recesso', 'sem aula', 'tem aula', 'ter aula'] : []),
  ];
  const isOfIt = names.some((name) =>
    new RegExp(
      `^(?:(?:sim|isso|pode|ser|sendo|vai|e|no|num|um|dia|ta|certo|ok|esse|mesmo|gravar|grava) )*${name}(?: (?:mesmo|letivo|sim|pode|gravar|grava|isso|e|certo|ok|ai))*$`,
      'u',
    ).test(wanted),
  );
  if (isOfIt) return true;
  if (!AGREES.test(wanted) || /\bnao\b/u.test(wanted)) return false;
  const again = changed(text, known, now);
  return again?.do === 'activity' && isSame(again, now);
}
/** A whole answer to whether it may go: to save it, to give it up or that something in it is wrong. Null when it is
 * anything else. Only as it was first heard: "não grava" may also have been "grava". */
export function replyIn(text: string, known: Known, now: Draft): 'save' | 'drop' | 'wrong' | null {
  const wanted = plainV1(fluent(text))
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
  if (DROP.test(wanted)) return 'drop';
  if (NOT_SO.test(wanted)) return 'wrong';
  return SAVE.test(wanted) || isSaidAgain(text, wanted, known, now) ? 'save' : null;
}
