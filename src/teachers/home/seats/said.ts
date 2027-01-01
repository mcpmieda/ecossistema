import type {
  ActionV1,
  AssistantActionV1,
  SeatMoveV1,
} from '../../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { NAMED, type Hearing } from '../hearing';
import { asWords, setOf } from '../wordings';

/*
 * Who is to sit where, "troca o Davi de lugar com a Ana", and who sits there, "quem senta do lado do Davi?". It is read
 * whole or not at all: the first place of the class is of its grades, "troca a nota do Davi com a da Ana" too, and
 * "muda de lugar, menino" is said to a student.
 */
type Seat = ActionV1<'seat'>;

const any = (...ways: string[]) => `(?:${ways.join('|')})`;
const words = (some: string) => any(...some.trim().split(/\s+/u));
/** Somebody by the name or by the number in the call, each as "@0", with what comes before. */
const WHO = String.raw`(?:(?:[dn]?[oa]s?|a[oa]?|pel[oa]|pr[oa]|para|pra|de|com|alun[oa]|menin[oa]) )*@(\d+)`;
const CHAIR = words('carteira cadeira mesa assento banca');
const PLACE = words('lugar lugares carteira carteiras cadeira cadeiras mesa mesas posicao assento');
const LINE = words('fila fileira coluna');
const EMPTY = words('vazio vazia livre vago vaga desocupado desocupada');
const NTH =
  '(primeir[oa]|segund[oa]|terceir[oa]|quart[oa]|quint[oa]|sext[oa]|ultim[oa]|[1-6]|uma?)(?: ?[oa](?![a-z]))?';
const ORDER = ['primeir', 'segund', 'terceir', 'quart', 'quint', 'sext'];
/** The last of a line, or of them, is the sixth: every room has six lines of six. */
const LAST = 6;
function nth(said: string): number {
  if (/^\d/u.test(said)) return Number(said[0]);
  if (said.startsWith('um')) return 1;
  return said.startsWith('ultim') ? LAST : ORDER.findIndex((one) => said.startsWith(one)) + 1;
}
const AT = '(?:(?:la )?(?:(?:n|d|pr)[oa]|para [oa]|ate [oa]|em|[oa]) )';
const OF_ROOM = '(?: d[aeo] (?:sala|turma|quadro|classe|lousa))?(?: perto d[oa] (?:quadro|lousa))?';
/** "A fila da porta", "a segunda fila", "a fila 3". */
const IN_LINE = any(
  `${LINE} (?:d[ao] lado d?a?|perto da|ao lado da|da) ?(porta)`,
  `${NTH} ${LINE}(?! d[aeo] )`,
  String.raw`${LINE} (?:numero )?([1-6](?!\d)|uma?(?![a-z]))`,
);

type To = Pick<SeatMoveV1, 'to' | 'of' | 'line' | 'desk'>;
const TO: To = { to: 'desk', of: '', line: 0, desk: 0 };
type Found = readonly (string | undefined)[];
type Who = (said: string | undefined) => string;
const lineOf = ([door, line, number]: Found) => (door ? 1 : nth((line ?? number)!));
const near =
  (to: SeatMoveV1['to']) =>
  ([of]: Found, who: Who): To => ({ ...TO, to, of: who(of) });
const BY_SIDE = any(
  `(?:${AT}|ao )?(?:${CHAIR} )?(?:ao |do )?(?:lado|ladinho)(?: (?:esquerdo|direito))?`,
  'junt(?:o|inho)|pert(?:o|inho)|(?:encostad|colad|grudad)[oa]',
);
const AT_BACK = any(`${AT}?(?:fundo|fundao|final)`, '(?:la )?(?:(?:pra|para) )?(?:atras|tras)');
const IS_BY = '(?:(?:encostad|junt|colad|grudad)[oa] )?';
/** A place, as it is said after who goes there, and what it says from its groups. */
const WAYS: readonly { way: string; read: (found: Found, who: Who) => To }[] = [
  { way: `${AT}?${PLACE} (?:que e )?${WHO}`, read: near('swap') },
  { way: `(?:pra |para )?onde (?:senta|ta|esta|fica) ${WHO}`, read: near('swap') },
  { way: `(?:pra |para )?onde ${WHO} (?:senta|ta|esta|fica)(?: sentad[oa])?`, read: near('swap') },
  {
    way: `${IS_BY}${BY_SIDE} ${WHO}(?: do lad(?:o|inho))?`,
    read: near('beside'),
  },
  { way: `(?:${AT}|a )?(?:${CHAIR} d[ae] )?frente ${WHO}`, read: near('ahead') },
  {
    way: `(?:${AT}${CHAIR} (?:de )?|pra |para )?(?:atras|detras|tras) ${WHO}`,
    read: near('behind'),
  },
  {
    way: `${AT}?${NTH} (?:(?:${CHAIR}|lugar) )?${AT}?${IN_LINE}`,
    read: ([desk, ...line]) => ({ ...TO, desk: nth(desk!), line: lineOf(line) }),
  },
  {
    way: `${AT}?${IN_LINE} ${AT}?${NTH} (?:${CHAIR}|lugar)`,
    read: ([door, line, number, desk]) => ({
      ...TO,
      desk: nth(desk!),
      line: lineOf([door, line, number]),
    }),
  },
  {
    way: String.raw`${AT}?(?:${CHAIR}|lugar) (?:numero )?([1-6](?!\d)|uma?(?![a-z])) ${AT}?${IN_LINE}`,
    read: ([desk, ...line]) => ({ ...TO, desk: nth(desk!), line: lineOf(line) }),
  },
  {
    way: String.raw`${AT}?${IN_LINE} ${AT}?(?:${CHAIR}|lugar) (?:numero )?([1-6](?!\d)|uma?(?![a-z]))`,
    read: ([door, line, number, desk]) => ({
      ...TO,
      desk: nth(desk!),
      line: lineOf([door, line, number]),
    }),
  },
  { way: '(?:do lado|ao lado|pert(?:o|inho)|junto) da porta', read: () => ({ ...TO, line: 1 }) },
  { way: `${AT}${IN_LINE}`, read: (line) => ({ ...TO, line: lineOf(line) }) },
  { way: `${AT}${NTH} ${CHAIR}${OF_ROOM}`, read: ([desk]) => ({ ...TO, desk: nth(desk!) }) },
  {
    way: any(
      `${AT}?frente${OF_ROOM}`,
      '(?:la )?(?:pra |para )frente(?: d[ao] (?:sala|quadro))?',
      'pert(?:o|inho) d[oa] (?:quadro|lousa)',
    ),
    read: () => ({ ...TO, to: 'front' }),
  },
  {
    way: `${AT_BACK}${OF_ROOM}`,
    read: () => ({ ...TO, to: 'back' }),
  },
  {
    way: any(
      `(?:n?uma?|em|pr[oa]|para|pra|[oa]|outr[oa]|qualquer|algum|alguma| )*${PLACE} (?:que (?:esteja|ta|esta|tiver) )?${EMPTY}`,
      `(?:em|pr[oa]|para|pra)(?: um| uma)? outr[oa] ${PLACE}`,
    ),
    read: () => ({ ...TO, to: 'free' }),
  },
];

/** What changes nothing, wherever it is. */
const everywhere = (some: string) =>
  new RegExp(String.raw`(?<![a-z\d@])(?:${some})(?![a-z\d])`, 'gu');
const FILLERS = everywhere(
  any(
    'por (?:favor|gentileza)|(?:pra|para) mim|robo(?:zinho)?|de novo',
    'ai|agora|entao|rapidinho|rapido|mesmo|logo|bem|mais|tambem|so|ne|viu|ok|ah|hum|opa',
  ),
);
const ON_MAP = everywhere('(?:la )?(?:no|pelo) mapa(?: d[ae] sala)?');
const BEFORE =
  '(?:(?:pode|poderia|consegue|quero|queria|preciso|gostaria de|que|voce|sabe|me|eu|e|vai|vamos|(?:sera que )?da (?:pra|para)|tem como|sera que|depois|diz|fala|mostra|na sala|na turma) )*';
const AFTER = '(?: (?:na sala|hoje|ta|vai|um pouco))*';
/** "Põe", "traz": an order. And "vai", "senta": what somebody is to do. */
const PUTS =
  '(?:poem?|ponha|por|coloc[a-z]*|coloque|bot[a-z]+|pass[ae]r?|mud[ae]r?|mov[ae]|mover|lev[ae]r?|mand[ae]r?|sent[ae]r?|tra[zg]a?|trazer|troc[ae]r?|troque|deix[ae]r?|joga|pux[ae]r?|empurr[ae]r?|faz|faca|fazer)';
const SIT = '(?: (?:pra |para )?(?:sentar|sentad[oa]|ficar|ir))?';
const GOES =
  '(?:(?:vai|va|vem|passa|muda|pode|tem que|fica|fique|volta|ir|senta|sente|sentar|ficar|passar|mudar) )+';
const CHANGES =
  '(?:tro[ck][ae]r?|troque[m]?|trocam|trocarem|trocassem|invert[ae]r?|permut[ae]r?|mud[ae]r?|mudarem)';
const OF_PLACE = `(?: (?:[oa]s? |de |entre si )?${PLACE})`;
/** "Os dois", "um no lugar do outro". */
const EACH_OTHER = `(?: ${any(
  'os dois|as duas|eles|elas|entre si',
  '(?:um|uma) (?:com|pel[oa]|(?:no|pro|para o) lugar d[oa]) ?(?:[oa] )?(?:outro|outra)',
)})`;
/** Two of them, each in the place of the other. Without "de lugar" it is so only with "com": "troca o Davi pela Ana" may
 * be whose a grade is. */
const SWAPS = [
  `${CHANGES}${OF_PLACE}? ${WHO}${OF_PLACE}? (?:com|e|x) ${WHO}${OF_PLACE}?`,
  // "A Ana no lugar do Davi e ele no dela".
  `(?:${PUTS} )?${WHO} (?:${GOES})?${AT}${PLACE} ${WHO} e (?:${WHO}|ele|ela) (?:${GOES})?(?:n[oa]|pr[oa]) (?:dele|dela|${WHO})`,
  `${CHANGES}${OF_PLACE} ${WHO} (?:e|com|por|pel[oa]) ${WHO}`,
  `(?:faz )?${CHANGES}? ?${WHO} (?:e|pel[oa]|por) ${WHO}(?: ${CHANGES})?${any(OF_PLACE, EACH_OTHER)}`,
  `${WHO}(?: e| com| por)? ${WHO} ${CHANGES}(?:${OF_PLACE}|${EACH_OTHER})*`,
  `${WHO} ${CHANGES}${OF_PLACE} com ${WHO}`,
  `${any('inverte|inverter|permuta')} ${WHO} (?:e|com) ${WHO}`,
];
const exactly = (some: string) => new RegExp(`^${BEFORE}(?:${some})${AFTER}$`, 'u');
const SWAP_WORDS = SWAPS.map(exactly);
/** "E o Caio com a Lara", after two others. */
const MORE_SWAPS = exactly(`${WHO} com ${WHO}${OF_PLACE}?`);

/** "Acha um lugar pra ele", "separa o Davi": wherever there is room. */
const ROOM_FOR = [
  `(?:ach|arrum|arranj|escolh|procur)[ae]r? (?:uma? |outr[oa] )?${PLACE}(?: ${EMPTY})? ${WHO}`,
  `(?:separ[ae]r?|afast[ae]r?) ${WHO}`,
].map(exactly);
/** The same, of whoever shares a seat: "tira ele daí", "muda ele de lugar". */
const OUT_OF_IT = [
  `tir[ae]r? ${WHO}(?: (?:dai|dali|daqui|de la|d?ess[ea] ${PLACE}))?`,
  `${PUTS} ${WHO} de ${PLACE}`,
].map(exactly);
/** "Qual tá vazia?", "tem lugar livre?": which desks have nobody. */
const ARE_EMPTY = setOf('vazio vazia vazios vazias livre livres vago vaga vagos vagas sobrando');
const ARE_PLACES = setOf(
  'lugar lugares carteira carteiras cadeira cadeiras mesa mesas posicao posicoes',
);
const OF_EMPTY = setOf(
  `qual quais que quantas quantos onde tem ha cade mostra me diz fala e ta tao esta estao sao ficou ficaram sobrou ainda
  alguma algum outra outro outras outros a as o os de da do na no sala turma mapa nenhuma nenhum uma um`,
);
function isOfEmpty(said: string, isOnMap: boolean): boolean {
  const all = said.split(' ');
  const has = (some: ReadonlySet<string>) => all.some((word) => some.has(word));
  const isKnown = (word: string) =>
    [ARE_EMPTY, ARE_PLACES, OF_EMPTY].some((some) => some.has(word));
  const isAsked = has(ARE_EMPTY) || / ?\btem (?:lugar|carteira|cadeira)$/u.test(said);
  return isAsked && (isOnMap || has(ARE_PLACES)) && all.every(isKnown);
}

/** "Volta o mapa pra ordem alfabética", with no other word. It is the order of the call too. */
const SORTS = new RegExp(
  `^(?:(?:pode|quero|me|e) )*${any(
    'poem?|coloc[ae]r?|coloque|bot[ae]r?|volt[ae]r?|arrum[ae]r?|(?:re)?organiz[ae]r?',
    'deix[ae]r?|sent[ae]r?|refaz|monta|ordena',
  )}(?= )`,
  'u',
);
const IN_ORDER = asWords(
  'ordem (?:alfabetica|d[aeo] (?:chamada|diario))|pela chamada|(?:numero|lugar) da chamada',
);
const OF_ORDER = setOf(
  `a o as os de da do das dos em no na nos nas por pra pro para pela pelo ordem alfabetica chamada diario numero turma
  todos todo mundo cada um aluno alunos eles tudo mapa sala lugar lugares carteira carteiras cadeira cadeiras sentado
  sentados sentar volta como era ser`,
);
const OF_SEATS = asWords('mapa|lugar|lugares|carteiras?|cadeiras?|sentad[oa]s?|sentar|sala');
function isCallOrder(said: string, isOnMap: boolean): boolean {
  const rest = said.replace(SORTS, '').trim();
  const isToSort =
    rest !== said || /^(?:[oa]s? )?(?:mapa|lugares|carteiras|cadeiras)\b/u.test(said);
  const isSorted = isToSort && IN_ORDER.test(rest) && (isOnMap || OF_SEATS.test(said));
  return isSorted && rest.split(' ').every((word) => OF_ORDER.has(word));
}

const SITS = '(?:se )?(?:sentam?|ta sentad[oa]|esta sentad[oa]|fica sentad[oa]|sentou)';
const IS_IN = any(SITS, 'ta|esta|fica');
const IS = '(?:(?:e que|que e|e|que) )*';
const WHICH = `(?:em )?(?:que|qual) ${IS}(?:[oa] )?`;
/** Where somebody sits. "Onde tá o Davi" is so only of the map. */
const WHERE = [
  `a?onde ${IS}(?:${WHO} ${SITS}|${SITS} ${WHO})`,
  `${WHICH}(?:${PLACE}|${LINE}) ${IS}(?:${WHO} ${IS_IN}|${IS_IN} ${WHO})`,
  `(?:(?:qual|onde|cade|localiz[ae]|acha|procura)? ?${IS})(?:[oa] )?(?:${PLACE}|${LINE}) ${WHO}`,
  `${WHO} ${IS_IN} em (?:que|qual) (?:${PLACE}|${LINE})(?: sentad[oa])?`,
  `${WHO} ${SITS} a?onde`,
  `${WHO} a?onde ${IS}${SITS}`,
].map(exactly);
const WHERE_ON_MAP = exactly(`(?:a?onde|cade) ${IS}(?:${WHO}(?: ${IS_IN})?|${IS_IN} ${WHO})`);
/** "A Sofia senta do lado de quem": behind somebody is who has them ahead. */
const BY_WHOM = [
  {
    words: exactly(`${WHO} ${SITS} (?:d?ao?|do|perto|junto) ?(?:lado)? ?(?:de|com) quem`),
    to: 'beside',
  },
  {
    words: exactly(`quem ${IS}(?:sao )?(?:[oa]s? )?vizinh[oa]s?(?: de ${CHAIR})? ${WHO}`),
    to: 'beside',
  },
  { words: exactly(`${WHO} ${SITS} (?:atras|detras) de quem`), to: 'ahead' },
  { words: exactly(`${WHO} ${SITS} (?:na|a) frente de quem`), to: 'behind' },
] as const;
const BY_SOMEBODY: ReadonlySet<SeatMoveV1['to']> = new Set(['beside', 'ahead', 'behind']);

/** Each place with what may be around it: who goes there, and who is asked about. */
const PLACES = WAYS.map(({ way, read }) => ({
  read,
  place: new RegExp(way, 'u'),
  /** With who goes first, and then the place; and the other way round. */
  goes: [
    `${PUTS} ${WHO}${SIT} ${way}`,
    `${WHO} ${GOES}${way}`,
    // "O Rafael, coloca ele na frente."
    `${WHO} ${PUTS} (?:ele|ela)${SIT} ${way}`,
  ].map(exactly),
  turned: [`${PUTS} ${way} ${WHO}`, `${way} (?:quero |${PUTS} )${WHO}`].map(exactly),
  alone: exactly(`${WHO}${SIT} ${way}`),
  sits: [
    `(?:quem|que aluno|qual aluno) ${IS}(?:${SITS}|ocupa) ${way}`,
    `${way} (?:${SITS}|e|ta|esta|fica) quem`,
    `de quem ${IS}${way}`,
  ].map(exactly),
  is: [`quem ${IS}(?:ta|esta|fica) ${way}`, `tem (?:alguem|gente) (?:sentad[oa] )?${way}`].map(
    exactly,
  ),
  does: exactly(`${WHO} ${SITS} ${way}`),
}));
/** The places that are in it. The browser builds each expression the first time it is needed, and all of them together
 * would hold the first request for a second. */
const placesIn = (said: string) => PLACES.filter(({ place }) => place.test(said));
/** Without any of these nothing of the seats is said. */
const OF_IT = new RegExp(
  words(`troc trok mud invert permut lugar carteira cadeira mesa assento banca posic fila file coluna sent junt pert encost
  colad grud lad frente tras fund final vizinh ordem chamada mapa porta onde separ afast vazi livre vag sobrando`),
  'u',
);
const firstOf = (ways: readonly RegExp[], said: string) =>
  ways.map((way) => way.exec(said)).find((found) => found !== null) ?? null;

/** "A Ana pro fundo", and not "Davi na frente". */
const TO_THERE = asWords('pr[oa]|para|la|fundo|fundao|final');
const tidy = (text: string) => text.replace(/\s+/gu, ' ').trim();
const clear = (text: string) => tidy(text.replaceAll(',', ''));
/** One thing that is said; null when it is none of them, or only goes on from another (`isNext`). */
function moveIn(said: string, who: Who, isNext: boolean): SeatMoveV1 | null {
  const both = firstOf(isNext ? [...SWAP_WORDS, MORE_SWAPS] : SWAP_WORDS, said)
    ?.slice(1)
    .filter(Boolean);
  if (both) return { ...TO, who: who(both[0]), to: 'swap', of: who(both[1]) };
  const away = firstOf(ROOM_FOR, said);
  if (away) return { ...TO, who: who(away[1]), to: 'free' };
  for (const { read, goes, turned, alone } of placesIn(said)) {
    const ordered = firstOf(goes, said);
    const found = ordered ?? alone.exec(said);
    const to = found && read(found.slice(2), who);
    // "Davi na frente", alone, may be of the grades.
    const isSure = ordered ?? (isNext || to?.of || to?.line || to?.desk || TO_THERE.test(said));
    if (to && isSure) return { who: who(found[1]), ...to };
    const back = firstOf(turned, said);
    if (back) return { who: who(back.at(-1)), ...read(back.slice(1, -1), who) };
  }
  return null;
}
/** All that is said, one thing after the other: "põe o Davi na frente e a Ana no fundo". */
function movesIn(said: string, who: Who, isNext = false): SeatMoveV1[] | null {
  const one = moveIn(clear(said), who, isNext);
  if (one) return [one];
  for (const { index, 0: joint } of said.matchAll(
    / ,(?: e)?(?: depois)? | e (?:depois )?| depois /gu,
  )) {
    const first = moveIn(clear(said.slice(0, index)), who, isNext);
    const more = first && movesIn(said.slice(index + joint.length), who, true);
    if (more) return [first, ...more];
  }
  return null;
}
/** What is asked: where somebody sits, or who sits there. */
function askedIn(said: string, who: Who, isOfMap: boolean, isQuestion: boolean): SeatMoveV1 | null {
  const where = firstOf(isOfMap ? [...WHERE, WHERE_ON_MAP] : WHERE, said);
  if (where) return { ...TO, who: who(where.slice(1).find(Boolean)) };
  for (const { words: some, to } of BY_WHOM) {
    const found = some.exec(said);
    if (found) return { ...TO, who: '', to, of: who(found[1]) };
  }
  for (const { read, sits, is, does } of placesIn(said)) {
    const sitting = firstOf(sits, said);
    const there = sitting ?? firstOf(is, said);
    const place = there && read(there.slice(1), who);
    // "Quem está na frente" may be of the grades.
    const isSure = sitting || (place && (BY_SOMEBODY.has(place.to) || place.desk || place.line));
    if (place && isSure && place.to !== 'swap') return { who: '', ...place };
    const found = isQuestion ? does.exec(said) : null;
    if (found) return { who: who(found[1]), ...read(found.slice(2), who) };
  }
  return null;
}

/** "No 7B", taken out of it before. */
const CLASS_GONE = new RegExp(
  String.raw`(?:(?<!\p{L})${any('[dn]?[oa]|em|pr[oa]', '(?:[dn]?a )?turma')})?\s{3,}`,
  'giu',
);
/** "O 5", by the number in the call, and not "a 5ª carteira". */
const BY_NUMBER = new RegExp(
  String.raw`(?<=(?<!\p{L})(?:[dn]?[oa]|a[oa]|com|pel[oa]|pr[oa]) )\d{1,2}(?![ªº\d,.]|[oa]? ?(?:${CHAIR}|${LINE}|lugar))`,
  'giu',
);
/** "E o Caio?", after who sits where: the same of somebody else. */
const AND_OF = /^(?:(?:e|agora) )?(?:[oa] )?@0$/u;
/** "Ele", with nobody named; of the two, only to take one from the other. */
const THEM = everywhere(
  '(?:ess[ea]|est[ea]) (?:alun[oa]|menin[oa])|uma? (?:del[ea]s|d[oa]s (?:dois|duas|2))|(?<=(?:separ|afast)[ae]r? )(?:[oa]s|el[ea]s|ess[ea]s)(?: (?:dois|duas|2))?|el[ea]',
);
/** What a request says of the seats, as the page does it; null when it is something else, or not all of it is understood.
 * With the map in sight (`isOnMap`), "em ordem alfabética" is of the seats, and not of a list; and while two share a
 * seat there, "ele" is who came last to it (`him`). */
export function seatsIn(
  { heard }: Pick<Hearing, 'heard'>,
  {
    isOnMap,
    him,
    last = null,
  }: { isOnMap: boolean; him?: string; last?: AssistantActionV1 | null },
): Seat | null {
  const { label, about, said } = heard;
  if (heard.isLost || said.isOfSeveral) return null;
  const people: string[] = [];
  const add = (one: string) => `@${people.push(one) - 1}`;
  const masked = plainV1(
    said.masked
      .replace(CLASS_GONE, ' ')
      .replace(NAMED, (one) => add(one.replace(/[{}]/gu, '')))
      .replace(BY_NUMBER, (number) => (about ? add(`${label}:${number}`) : number)),
  )
    .replace(/[^a-z\d@,]+/gu, ' ')
    .replace(/ ?,/gu, ' ,');
  // After a name, "ele" is of that one.
  const [before = ''] = masked.split('@', 1);
  const isShared = isOnMap && him !== undefined;
  const plain = isShared
    ? before.replace(THEM, () => add(him)) + masked.slice(before.length)
    : masked;
  const isOfOne = last?.do === 'seat' && last.asks && last.moves.every((one) => one.who || one.of);
  if (isOfOne && AND_OF.test(clear(plain))) {
    const [who] = people as [string];
    const of = ({ who: one, ...move }: SeatMoveV1) =>
      one ? { ...move, who } : { ...move, who: '', of: who };
    return { ...last, class: said.named ? label : '', moves: last.moves.map(of) };
  }
  const isOfMap = / mapa\b/u.test(plain);
  const text = tidy(tidy(plain).replace(FILLERS, '').replace(ON_MAP, ''));
  const who: Who = (at) => people[Number(at)]!;
  const action = (moves: SeatMoveV1[], asks: boolean): Seat => ({
    do: 'seat',
    class: said.named ? label : '',
    moves,
    asks,
  });
  const out = isShared && firstOf(OUT_OF_IT, clear(text));
  if (out) return action([{ ...TO, who: who(out[1]), to: 'free' }], false);
  if (!OF_IT.test(plain)) return null;
  if (isCallOrder(clear(plain.replace(FILLERS, '')), isOnMap))
    return action([{ ...TO, who: '', to: 'alphabetical' }], false);
  if (isOfEmpty(clear(text), isOnMap || isOfMap))
    return action([{ ...TO, who: '', to: 'free' }], true);
  const asked = askedIn(clear(text), who, isOfMap, said.text.includes('?'));
  if (asked) return action([asked], true);
  const moves = movesIn(text, who);
  return moves && action(moves, false);
}
