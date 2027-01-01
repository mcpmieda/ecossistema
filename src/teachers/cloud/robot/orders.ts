import type { CloudItemV1, CloudOrderV1 } from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { fluent } from '../../home/speech';
import { askedIn, bareOf, nameIn } from './asks';
import { amongThese, besideIn, calledIn, plainestIn } from './names';
import { any, asWords, whole } from './ways';

/*
 * What the page understands of a request about the files by itself, at once and for nothing. Only what is said whole,
 * of something that is there, and of one thing alone: anything else goes to Claude.
 */
const wordsOf = (text: string): string[] => plainV1(text).match(/[a-z\d]+/gu) ?? [];
const way = (verbs: string) => new RegExp(`^(?:${verbs}) (.+)$`, 'u');
const OPENS = way('abr(?:e|ir|a)|mostr(?:a|ar|e)|ver|entr(?:a|ar)(?: n[ao])?');
const SAVES = way(
  '(?:baix|descarreg|pux)[a-z]*|faz(?:er)? (?:o )?download(?: d[aeo]s?)?|salv(?:a|ar|e)',
);
const FINDS = way(
  'procur(?:a|ar|e)|busc(?:a|ar)|ach(?:a|ar|e)|cade|onde (?:esta|ta|fica|foi parar)|encontr(?:a|ar|e)|localiz(?:a|ar|e)',
);
const DROPS = way(
  'exclu(?:i|ir|a)|apag(?:a|ar|ue)|delet(?:a|ar|e)|jog(?:a|ar) fora|remov(?:e|er|a)',
);
const WHO = way(
  'quem (?:foi que |que )?(?:mandou|enviou|colocou|botou|pos|mudou|mexeu(?: n[ao])?|alterou|fez|compartilhou|subiu)|de quem(?: e| foi)?',
);
const WHO_DID = / (?:foi (?:mudad|alterad|enviad|mandad|colocad|feit)[oa] por|e de) quem$/u;
const GOES = (words: string) => `(?:(?:abr|mostr|ver|vai|ir|volt)[a-z]*(?: (?:${words}))* )?`;
const MAKES = 'cri(?:a|ar|e)|faz(?:er)?|nova|abre';
const NAMED = 'chamada|com (?:o )?nome(?: de)?|de nome|que se chama|para|pra|d[aeo]s?';
const FOLDER = new RegExp(
  `^(?:${MAKES})(?: (?:uma|a|outra|nova))* ?pasta(?: nova)?(?: (?:${NAMED}))* (.+)$`,
  'u',
);
/** "Cria a pasta Poetas e põe os dois dentro" is of two things. */
const DOES =
  '(?:cri|faz|abr|po[er]|bot|coloc|jog|lev|mov|mand|guard|pass|tir|apag|exclu|imprim|renome|copi|baix)[a-z]*';
const TWO_THINGS = new RegExp(String.raw`\b${DOES} .*\b(?:e|depois|dai) (?:ja )?${DOES}\b`, 'u');
const BIN = whole(`${GOES('a|para|pra|na|minha')}(?:minha )?lixeira`);
const SHARED = whole(
  `${GOES('os|o|para|pra|nos')}(?:arquivos )?compartilhados(?: comigo)?`,
  '(?:o que )?(?:me )?enviaram (?:pra|para) mim',
);
const TOP = whole(
  `${GOES('a|os|para|pra|nos|ate|o')}(?:meus arquivos|minha pasta|inicio da nuvem)`,
);
const UP = whole(
  '(?:volt|sob|sai)[a-z]*(?: (?:uma?|a|da|dessa|desta|para|pra|na))* pasta(?: (?:de cima|anterior|de antes))?',
);
const WHAT = whole(
  [
    '(?:o que (?:tem|ha)',
    'quais? (?:sao )?(?:os )?arquivos(?: tem)?',
    'quant[oa]s (?:arquivos|itens|pastas|coisas)(?: tem)?)',
  ].join('|') + '(?: (?:eu|tenho|tem|ha|ai|aqui|dentro|nessa|nesta|na|pasta|dela))*',
);
const PLACES: readonly (readonly [way: RegExp, to: Extract<CloudOrderV1, { do: 'go' }>['to']])[] = [
  [BIN, 'bin'],
  [SHARED, 'shared'],
  [TOP, 'top'],
  [UP, 'up'],
];

const many = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;
function countLine(items: readonly CloudItemV1[]): string {
  if (!items.length) return 'Nada aqui ainda.';
  const folders = items.filter(({ kind }) => kind === 'folder').length;
  return `${many(folders, 'pasta')} e ${many(items.length - folders, 'arquivo')} aqui.`;
}
/** What is done with one thing of the list: how it is asked, its name on a card and the order. */
const OF_ONE: readonly (readonly [
  way: RegExp,
  verb: string,
  orderOf: (n: number) => CloudOrderV1,
])[] = [
  [OPENS, 'Abrir', (n) => ({ do: 'open', n })],
  [SAVES, 'Baixar', (n) => ({ do: 'save', n: [n] })],
  [DROPS, 'Excluir', (n) => ({ do: 'drop', n: [n] })],
  [WHO, 'Quem enviou', (n) => ({ do: 'who', n })],
];
const PLACES_IN_LIST = ['primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'setim', 'oitav'];
const KIND = '(?: (?:arquivo|documento|item|pasta|da lista|daqui|dessa pasta))*';
const IN_LIST = new RegExp(
  `^(?:[oa] )?(?:(${PLACES_IN_LIST.join('|')})[oa]|(ultim)[oa])${KIND}$`,
  'u',
);
const DID = any(
  ...'mexi mudei salvei fiz editei abri enviei mandei botei coloquei subi baixei trabalhei'.split(
    ' ',
  ),
);
const NEWEST = whole(
  '(?:[oa] )?(?:arquivo |documento )?mais (?:nov[oa]|recente)',
  `(?:[oa] )?ultim[oa](?: (?:arquivo|documento|coisa|que))* ${DID}(?: n(?:ele|ela|isso))?`,
);
/** "O segundo", "o último que eu mexi": by the place in the list, or by when it was changed. */
function inPlace(words: string, items: readonly CloudItemV1[]): number | null {
  const [found, nth] = IN_LIST.exec(words) ?? [];
  if (found) return (nth ? PLACES_IN_LIST.indexOf(nth) : items.length - 1) + 1;
  if (!NEWEST.test(words)) return null;
  const files = items.filter(({ kind }) => kind === 'file');
  const newest = files.reduce<CloudItemV1 | undefined>(
    (last, one) => (!last || one.changedAt > last.changedAt ? one : last),
    undefined,
  );
  return newest ? items.indexOf(newest) + 1 : null;
}
const MOVES = whole(
  [
    `${any('mand', 'mov', 'lev', 'coloc', 'bot', 'po[er]', 'guard', 'pass', 'jog', 'transfer')}[a-z]*`,
    ' (?:(.+?) )?',
    `${any('para', 'pra', 'na', 'no', 'dentro da')} (?:a )?pasta `,
    '(?:(?:chamada|d[aeo]s?) )*(.+)',
  ].join(''),
);
const NAMES = whole(
  [
    any('renome(?:ia|ie|ar)', '(?:mud|troc|alter)(?:a|ar|e) o nome'),
    ' (?:d[aeo]s? )?(.+?) ',
    '(?:para|pra|por|como) (.+)',
  ].join(''),
);
/** How much there is in it. */
const SIZES = whole(
  '(?:qual(?: e)? )?(?:o )?tamanho(?: (?:d[aeo]s? |d)?(.+))?',
  '(?:quanto|quantos gigas?|quantos megas?) (?:pesa|tem|ocupa|da)(?: de tamanho)? ?(.+)?',
  '(?:qual(?: e)? )?(?:o )?tamanho (?:que )?tem (.+)',
  'quant[oa]s arquivos (?:tem|ha) (?:dentro )?(?:n[ao]s? |em |d[ao]s? )(.+)',
);
/** With more than these in doubt the teacher looks at the list. */
const FEW = 4;
/** A name is short: with more words, something else is asked. */
const LONGEST = { search: 6, folder: 6, name: 8 };
const isShort = (words: string | undefined, most: number): words is string =>
  words !== undefined && words.split(' ').length <= most;

/** What is at hand besides the list. */
export type AtHand = {
  /** The one that is open over the page or the ones that are chosen, by their places in the list. */
  readonly picked: readonly number[];
  /** The names of the folders the school shows to every teacher. */
  readonly everybody: readonly string[];
  /** What was last spoken of: "essa" is one of them, when nothing is open or chosen. */
  readonly last?: readonly number[];
};
const NOTHING: AtHand = { picked: [], everybody: [] };

/** Which ones are told. */
type Which = (words: string) => readonly number[];
/** Of the folder of everybody, a whole folder and the bin. */
function ofAsked(
  said: string,
  items: readonly CloudItemV1[],
  { picked, everybody }: AtHand,
  which: Which,
): CloudOrderV1 | null {
  const asked = askedIn(
    said,
    everybody.map((name) => wordsOf(name).join(' ')),
  );
  if (asked?.do === 'give') {
    const { do: what, name, ...of } = asked;
    const given = which(name);
    return given.length ? { do: what, n: [...given], ...of } : null;
  }
  if (asked?.do !== 'save-all') return asked;
  // "Essa pasta" is the one that is chosen or, without one, the one that is open.
  const isOfChosen = picked.every((n) => items[n - 1]!.kind === 'folder');
  return { do: 'save', n: isOfChosen ? [...picked] : [] };
}
/** Of one of the list; undefined when it is of none of these. */
function ofOne(
  said: string,
  items: readonly CloudItemV1[],
  which: Which,
): CloudOrderV1 | null | undefined {
  const whose = said.replace(WHO_DID, '');
  const wanted = whose === said ? said : `de quem ${whose}`;
  const [way, verb, orderOf] = OF_ONE.find(([one]) => one.test(wanted)) ?? [];
  if (!way) return undefined;
  const words = way.exec(wanted)![1]!;
  const place = inPlace(words, items);
  const all = place ? [place] : which(words);
  // To open one is not to lose the others: what is done to them is asked about.
  const plain = way === OPENS && all.length > 1 ? plainestIn(items, all) : null;
  const found = plain ? [plain] : all;
  if (found.length === 1) return orderOf!(found[0]!);
  if (!found.length) return null;
  // With many, the page shows all that have it in the name.
  if (found.length > FEW)
    return way === OPENS ? { do: 'find', text: nameIn(words) || words } : null;
  const choices = found.map((n) => `${verb} ${items[n - 1]!.name}`);
  return { do: 'ask', line: 'Qual deles?', choices };
}
/** How much there is in one of them or, with none at hand, in the folder that is open. */
function ofSize(said: string, { picked }: AtHand, which: Which): CloudOrderV1 | null | undefined {
  const sized = SIZES.exec(said);
  if (!sized) return undefined;
  const words = sized.slice(1).find(Boolean);
  const some = words ? which(words) : picked;
  return some.length || !words || !nameIn(words) ? { do: 'size', n: [...some] } : null;
}
/** One of them to a folder of the list. */
function ofMove(
  said: string,
  items: readonly CloudItemV1[],
  which: Which,
): CloudOrderV1 | null | undefined {
  const moved = MOVES.exec(said);
  if (!moved) return undefined;
  const some = which(moved[1] ?? '');
  const into = calledIn(items, moved[2]!).filter((n) => items[n - 1]!.kind === 'folder');
  return some.length === 1 && into.length === 1 && some[0] !== into[0]
    ? { do: 'move', n: [...some], into: into[0]!, up: false, folder: '' }
    : null;
}
function ofNewName(said: string, text: string, which: Which): CloudOrderV1 | null | undefined {
  const renamed = NAMES.exec(said);
  if (!renamed) return undefined;
  // "O nome dele".
  const some = which(renamed[1]!.replace(/^d(?=el[ea]|iss|ess|est)/u, ''));
  return some.length === 1 && isShort(renamed[2], LONGEST.name)
    ? { do: 'name', n: some[0]!, name: spelled(text, renamed[2]) }
    : null;
}
/** To look for something, or to make a folder. */
function ofWords(said: string, text: string): CloudOrderV1 | null {
  const searched = FINDS.exec(said)?.[1];
  const name = searched && (nameIn(searched) || searched);
  if (isShort(name || undefined, LONGEST.search)) return { do: 'find', text: name! };
  const folder = FOLDER.exec(said)?.[1];
  return isShort(folder, LONGEST.folder) ? { do: 'folder', name: spelled(text, folder) } : null;
}
/** "Passa pra próxima", "volta pra anterior", with one of them open: the file that is beside it in the folder. */
const BESIDE = whole(
  '(?:(?:ok|pronto|passa|vai|abre|ir|mostra|agora|volta) )*(?:(?:para|pra|pro|[ao]) )*(?:(proxim[oa]|seguinte|outr[oa] de baixo)|(anterior|de antes|de cima))(?: (?:arquivo|documento|prova|atividade|da pasta|dessa pasta))*',
);
/** "Agora a do oitavo", "a mesma do 7º B": the one that is the same as this one, of another class. "A prova do oitavo"
 * is of any. */
const SAME_OF = whole(
  '(?:(?:ok|pronto|abre|proxim[oa]|passa|vai|mostra|da|entao) )*(?:(?:para|pra) )?(?:[ao] )?(?:mesm[ao] (?:prova |atividade |sequencia )?)?d[ao] (sexto|setimo|oitavo|nono|[6-9])(?: ano)? ?([a-h])?',
);
const YEARS: Readonly<Record<string, string>> = { sexto: '6', setimo: '7', oitavo: '8', nono: '9' };
function besideIt(
  said: string,
  items: readonly CloudItemV1[],
  { picked }: AtHand,
): CloudOrderV1 | null | undefined {
  const [at, ...others] = picked;
  if (!at || others.length || items[at - 1]!.kind !== 'file') return undefined;
  const [, year, letters = ''] = SAME_OF.exec(said) ?? [];
  if (year) {
    const same = besideIn(items, at, { year: YEARS[year] ?? year, letters });
    return same ? { do: 'open', n: same } : null;
  }
  const [found, next] = BESIDE.exec(said) ?? [];
  if (!found) return undefined;
  const counted = besideIn(items, at, { step: next ? 1 : -1 });
  if (counted) return { do: 'open', n: counted };
  const files = items.flatMap(({ kind }, index) => (kind === 'file' ? [index + 1] : []));
  const n = files[files.indexOf(at) + (next ? 1 : -1)];
  if (n) return { do: 'open', n };
  return {
    do: 'say',
    line: next ? 'Este é o último arquivo da pasta.' : 'Este é o primeiro arquivo da pasta.',
  };
}
/** What was asked, when it is clear; null when it takes more than the page knows. */
export function orderIn(
  text: string,
  items: readonly CloudItemV1[],
  hand: AtHand = NOTHING,
): CloudOrderV1 | null {
  const said = bareOf(wordsOf(fluent(text)).join(' '));
  /** The ones at hand or the ones with that name, only folders when it says so. */
  const which: Which = (words) => {
    const name = nameIn(words);
    if (!name) return hand.picked.length ? hand.picked : (hand.last ?? []);
    const found = calledIn(items, name);
    const folders = found.filter((n) => items[n - 1]!.kind === 'folder');
    return folders.length && /^(?:\S+ )?pastas? /u.test(words) ? folders : found;
  };
  if (TWO_THINGS.test(wordsOf(fluent(text)).join(' '))) return null;
  const beside = besideIt(said, items, hand);
  if (beside !== undefined) return beside;
  const place = PLACES.find(([way]) => way.test(said));
  if (place) return { do: 'go', to: place[1] };
  const asked = ofAsked(said, items, hand, which);
  if (asked) return asked;
  if (WHAT.test(said)) return { do: 'say', line: countLine(items) };
  // One that is understood, and is not clear of which, is not looked for any further.
  for (const order of [
    ofSize(said, hand, which),
    ofMove(said, items, which),
    ofNewName(said, text, which),
    ofOne(said, items, which),
  ])
    if (order !== undefined) return order;
  return ofWords(said, text) ?? ofName(said, items, hand, TO_DEVICE.test(plainV1(text)));
}
/** "Quero os planos no meu celular": it is to be downloaded. */
const TO_DEVICE = asWords('(?:no|pro|para o) (?:meu )?(?:celular|computador|notebook|pc)');
/** "A do sexto ano", "aquela de arte". */
const OF_THOSE = whole('(?:[oa]|aquel[ea]|ess[ea]) (?:d[aeo]s?|n[ao]) .+');
/** Only a name: "o terceiro trimestre", "atividade", or "a do sexto ano", of the ones that were just told. */
function ofName(
  said: string,
  items: readonly CloudItemV1[],
  { last = [] }: AtHand,
  isToKeep: boolean,
): CloudOrderV1 | null {
  const name = nameIn(said);
  // "3" or "sim" are not of a file.
  if (!isShort(name || undefined, LONGEST.search) || !/[a-z]{3}|\d[a-h]\b|\d\d/u.test(name))
    return null;
  const told = OF_THOSE.test(said)
    ? amongThese(
        last.map((n) => items[n - 1]!),
        name,
      ).map((n) => last[n - 1]!)
    : [];
  const found = told.length ? told : calledIn(items, name);
  if (found.length === 1)
    return isToKeep ? { do: 'save', n: [...found] } : { do: 'open', n: found[0]! };
  if (!found.length) return null;
  if (found.length > FEW) return { do: 'find', text: name };
  return {
    do: 'ask',
    line: 'Qual deles?',
    choices: found.map((n) => `Abrir ${items[n - 1]!.name}`),
  };
}
/** What is to be opened and is not in the list, by its name: it may be in another folder. */
export function soughtIn(text: string): string | null {
  const said = bareOf(wordsOf(fluent(text)).join(' '));
  const name = nameIn(OPENS.exec(said)?.[1] ?? '');
  return isShort(name || undefined, LONGEST.search) ? name : null;
}
/** Words as the teacher wrote or said them, with their accents and the "e" between them, from how they were compared. */
function spelled(text: string, words: string): string {
  const original = fluent(text).match(/[\p{L}\d]+/gu) ?? [];
  const wanted = words.split(' ');
  let from = original.length;
  while (wanted.length && from > 0) {
    from -= 1;
    const [word = ''] = wordsOf(original[from]!);
    if (word === wanted.at(-1)) wanted.pop();
    else if (word !== 'e') break;
  }
  const name = wanted.length ? words : original.slice(from).join(' ');
  return name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1);
}

const OF_FILES = new RegExp(
  String.raw`\b(?:${[
    'arquivos?|pastas?|documentos?|planilhas?|slides?|apresentac(?:ao|oes)|pdfs?|word|excel|power ?point',
    String.raw`lixeira|onedrive|nuvem|renome\w*|baix(?:a|ar)|download`,
  ].join('|')})\b`,
  'u',
);
/** Whether it is of the files for sure: with the class around, the robot hears everybody. */
export const isOfFiles = (text: string, items: readonly CloudItemV1[], hand?: AtHand) =>
  orderIn(text, items, hand) !== null || OF_FILES.test(plainV1(text));
/** What is of the other pages, also while the files are on this one: "mostra as notas do 7B", "abre o 7A". */
const OF_CLASSES = asWords(
  'notas?|faltas?|frequencia|alun[oa]s?|turmas?|mapa|salas?|aulas?|horarios?',
  'reserv[a-z]*|projetor|medias?|ocorrencias?',
);
const A_CLASS = whole(String.raw`\S+ (?:[oa] )?\d[a-h]`);
/** Whether it may be: "abre a prova do 7A", with the files on the page, is not of the grades. */
export const mayBeOfFiles = (text: string, items: readonly CloudItemV1[], hand?: AtHand) => {
  if (isOfFiles(text, items, hand)) return true;
  const said = bareOf(wordsOf(fluent(text)).join(' '));
  return (
    !OF_CLASSES.test(said) &&
    !A_CLASS.test(said) &&
    [OPENS, SAVES, FINDS, DROPS].some((one) => one.test(said))
  );
};
